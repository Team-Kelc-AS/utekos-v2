"""Codex local environment. Run from the project root. Requires Python 3.9+."""
from pathlib import Path
import hashlib, json, os, re, shutil, socket, subprocess as sp, sys, tempfile

root = Path.cwd().resolve()
profile = {'checks': [['node', '--version'], ['node', 'node_modules/next/dist/bin/next', 'typegen']],
 'dirs': ['node_modules',
          '.next',
          '.turbo',
          'dist',
          'build',
          'coverage',
          'test-results',
          'playwright-report'],
 'marker': 'package.json',
 'node': '24',
 'packages': ['.'],
 'pm': 'pnpm',
 'pnpm': '11.15.1',
 'vite': False,
 'warnLinks': ['price']}
commands = {'build': [['corepack', 'pnpm', 'run', 'build']],
 'lint': [['corepack', 'pnpm', 'run', 'lint']],
 'perf:motion': [['corepack', 'pnpm', 'run', 'perf:motion']],
 'test:tracking': [['corepack', 'pnpm', 'run', 'test:tracking']],
 'typecheck': [['corepack', 'pnpm', 'run', 'typecheck']]}
host = '127.0.0.1'
windows = sys.platform == 'win32'
env = dict(os.environ, NEXT_TELEMETRY_DISABLED='1', COREPACK_ENABLE_AUTO_PIN='0',
           HUSKY='0', PYTHONDONTWRITEBYTECODE='1')
for key in ('VIRTUAL_ENV', 'UV_PROJECT_ENVIRONMENT', 'NODE_PATH', 'GIT_DIR', 'GIT_WORK_TREE'):
    env.pop(key, None)


def require(ok, message):
    if not ok:
        raise SystemExit(message)


def run(*args, cwd=root, capture=False):
    if args[:2] == ('corepack', 'pnpm') and profile.get('cli'):
        args = ('corepack', profile['cli'], *args[2:])
    if args[0] == 'python3':
        args = (sys.executable, *args[1:])
    exe = shutil.which(args[0], path=env['PATH'])
    require(exe, f'Mangler {args[0]} i PATH')
    result = sp.run([exe, *args[1:]], cwd=cwd, env=env, check=True, text=True,
                    stdout=sp.PIPE if capture else None)
    return result.stdout.strip() if capture else None


def local(path):
    p = root / path
    require(not p.is_symlink() and p.resolve() == p, f'Stopper ved lenke: {p}')
    return p


def disk():
    print(f'{root} · {shutil.disk_usage(root).free / 2**30:.2f} GiB ledig')
    for name in profile['dirs']:
        p = root / name
        if p.is_symlink() or p.resolve() != p:
            print('Hopper over lenke', name)
        elif p.exists():
            if shutil.which('du') and not windows:
                run('du', '-sh', name)
            else:
                size = sum(f.stat().st_size for f in p.rglob('*') if not f.is_symlink() and f.is_file())
                print(f'{size / 2**20:.1f} MiB', name)


def guard():
    require(sys.version_info >= (3, 9), 'Krever Python 3.9 eller nyere')
    require(local(profile['marker']).is_file(), 'Feil prosjektrot eller manglende manifest')
    for name in profile['dirs']:
        if name not in ('build', 'Cache') or not profile.get('uv'):
            local(name)
    if profile.get('pm'):
        for pattern in ('apps/*', 'packages/*', 'extensions/*', 'providers/*', 'servers/*'):
            for folder in root.glob(pattern):
                if (folder / 'package.json').is_file():
                    local(folder / 'node_modules')
    if profile.get('mac'):
        require(sys.platform == 'darwin', 'Krever macOS')
    if profile.get('node'):
        wanted = profile['node']
        location = Path.home() / '.nvm' / 'versions' / 'node' / ('v' + wanted) / 'bin'
        if location.is_dir() and not windows:
            env['PATH'] = str(location) + os.pathsep + env['PATH']
        actual = run('node', '-p', 'process.versions.node', capture=True)
        require(actual.startswith(wanted + '.') or actual == wanted, f'Bruk Node {wanted}, fant {actual}')
        if profile.get('pm') == 'pnpm':
            env['pnpm_config_verify_deps_before_run'] = 'false'
            pm = json.loads((root / 'package.json').read_text()).get('packageManager')
            profile['cli'] = 'pnpm' if pm else 'pnpm@' + profile['pnpm']
            found = run('corepack', profile['cli'], '--version', capture=True)
            require(found == profile['pnpm'], f"Bruk pnpm {profile['pnpm']}, fant {found}")


def deps(path, pm):
    folder = local(path)
    if not (folder / 'package.json').is_file() and path != '.':
        return
    lock = 'pnpm-lock.yaml' if pm == 'pnpm' else 'package-lock.json'
    require((folder / lock).is_file(), f'Mangler {path}/{lock}')
    modules = local(folder / 'node_modules')
    data = json.loads((folder / 'package.json').read_text(encoding='utf8'))
    direct = {**data.get('dependencies', {}), **data.get('devDependencies', {})}
    if not modules.exists():
        children = [local(child) for pattern in ('apps/*/node_modules', 'packages/*/node_modules',
                    'extensions/*/node_modules', 'servers/*/node_modules', 'providers/*/node_modules')
                    for child in folder.glob(pattern)]
        require(not children, 'Delvis installasjon. Kontroller eksisterende arbeidsområder først.')
        for name, spec in direct.items():
            if spec.startswith('file:'):
                require(local(folder / spec[5:]).exists(), f'Mangler lokal avhengighet: {spec}')

        if pm == 'pnpm':
            flags = ['--ignore-scripts'] if profile.get('skipHooks') else []
            run('corepack', 'pnpm', 'install', '--frozen-lockfile', '--prefer-offline', *flags, cwd=folder)
        else:
            flags = ['--ignore-scripts'] if profile.get('skipHooks') else []
            run('npm', 'ci', '--prefer-offline', '--no-fund', '--no-audit', *flags, cwd=folder)
        record(local(modules))
        if folder == root:
            for name in profile['dirs']:
                if name.endswith('/node_modules') and name.split('/')[0] in ('apps','packages','extensions','servers','providers'):
                    record(local(name))
    else:
        print('Beholder eksisterende', modules)
        if pm == 'pnpm':
            current = local(modules / '.pnpm/lock.yaml')
            require(current.is_file() and current.read_bytes() == (folder / lock).read_bytes(),
                    'Kontroller eksisterende pnpm-installasjon mot låsefilen før bruk')
        elif direct:
            run('npm', 'ls', '--depth=0', '--silent', cwd=folder)
    for name, spec in direct.items():
        if name in profile.get('warnLinks', []) and spec.startswith('link:'):
            print('ADVARSEL: ekstern link er ikke validert:', name, spec, file=sys.stderr)
            continue
        item = modules / name / 'package.json'
        require(item.is_file() and item.resolve().is_relative_to(root), f'Mangler lokal pakke: {name}')


def record(folder):
    """Mark only new dependency trees. Never adopt an existing installation."""
    if folder.is_dir():
        st = folder.stat()
        with (folder / '.codex-local-owner').open('x') as f:
            json.dump([str(folder), st.st_dev, st.st_ino], f)


def park():
    """Explicit, reversible macOS cleanup. Never used by automatic cleanup."""
    require(sys.platform == 'darwin' and sys.stdin.isatty(), 'Krever interaktiv macOS-terminal')
    require((root / '.git').exists(), 'Kan ikke bekrefte Git-status')
    def check():
        require(not run('git', '--no-optional-locks', 'status', '--porcelain', capture=True),
                'Stoppet grunnet lokale endringer')
        pid = 0
        active = run('/usr/sbin/lsof', '-nP', '-d', 'cwd', '-Fpn', cwd=root.parent, capture=True)
        for line in active.splitlines():
            if line.startswith('p'):
                pid = int(line[1:])
            elif line.startswith('n/') and pid not in (os.getpid(), os.getppid()):
                require(not Path(line[1:]).is_relative_to(root), f'Aktiv prosess {pid} i prosjektet')
        items = []
        for name in profile['dirs']:
            if Path(name).name not in ('node_modules', '.venv'):
                continue
            folder = local(name)
            marker = local(folder / '.codex-local-owner')
            if not marker.is_file():
                continue
            st = folder.stat()
            require(json.loads(marker.read_text()) == [str(folder), st.st_dev, st.st_ino],
                    'Ukjent installasjon')
            require(not run('git', 'ls-files', '--', name, capture=True), 'Inneholder sporede filer')
            require(not any(x.name.startswith('.env') or x.name == '.git' for x in folder.iterdir()),
                    'Lokale filer må vurderes først')
            items.append(folder)
        require(items, 'Ingen nye installasjoner tilhører dette miljøet')
        return items
    folders = check()
    run('du', '-sh', *map(str, folders))
    print('Flyttes til Papirkurv. Restore Dependencies kreves. Ingen frigjort plass før tømming.')
    print('Avbryt ved aktive oppgaver, lokale endringer i pakkene eller manglende godkjenning.')
    require(input('Bekreft inaktiv mappe og godkjent flytting ved å skrive hele prosjektstien: ') == str(root),
            'Avbrutt')
    require(check() == folders, 'Mappene ble endret')
    trash = Path.home() / '.Trash'
    require(trash.is_dir() and not trash.is_symlink(), 'Papirkurv utilgjengelig')
    target = Path(tempfile.mkdtemp(prefix='codex-' + root.name + '-', dir=trash))
    print(target)
    for folder in folders:
        dest = target / folder.relative_to(root)
        dest.parent.mkdir(parents=True, exist_ok=True)
        folder.rename(dest)


def setup():
    if profile.get('pm'):
        for path in profile['packages']:
            deps(path, profile['pm'])
    for cmd in profile.get('checks', []):
        run(*cmd, capture=cmd[-1] == 'dump-package')
    print('Kontroll fullført', root)


def port_for(mode):
    if mode == 'device':
        return 3000
    key = (str(root) + mode).encode()
    return 10000 + int(hashlib.sha256(key).hexdigest()[:8], 16) % 30000


def serve(mode):
    port = port_for('dev' if mode == 'open' else mode)
    if mode == 'open':
        pids = run('/usr/sbin/lsof', '-nP', '-t', f'-iTCP:{port}', '-sTCP:LISTEN', capture=True)
        require(pids, 'Start Development Server først')
        for pid in pids.splitlines():
            cwd = run('/usr/sbin/lsof', '-a', '-p', pid, '-d', 'cwd', '-Fn', capture=True)
            require('n' + str(root) in cwd.splitlines(), 'Feil arbeidsmappe på porten')
        return run('open', f'http://{host}:{port}/')
    with socket.socket() as probe:
        try:
            probe.bind((host, port))
        except OSError:
            raise SystemExit(f'Port {port} er opptatt. Ingen prosess stoppet.')
    print(f'http://{host}:{port}/', flush=True)
    if mode == 'device':
        app = Path.home() / 'Applications/Utekos.app'
        require((app / 'Contents/MacOS/utekos-mcp').is_file(), 'Mangler Utekos.app med MCP')
        print('Bruk agentrute i Utekos Shopping med MCP på port 3000.', flush=True)
    if profile.get('vite'):
        run('npm', 'run', 'dev', '--', '--port', str(port), '--strictPort')
    else:
        env.pop('DEBUG', None)
        env.pop('NEXT_PRIVATE_DEBUG_CACHE', None)
        exe = local('node_modules') / 'next/dist/bin/next'
        require(exe.resolve().is_relative_to(root) and exe.is_file(), 'Kjør Restore Dependencies')
        args = ['node', str(exe), 'dev', '--hostname', host, '--port', str(port)]
        if mode != 'device':
            return run(*args)
        import time
        with sp.Popen(args, env=env) as child:
            try:
                for _ in range(150):
                    require(child.poll() is None, 'Next avsluttet under oppstart')
                    with socket.socket() as probe:
                        if probe.connect_ex((host, port)) == 0:
                            break
                    time.sleep(.2)
                else:
                    raise SystemExit('Ingen lokal server etter 30 s')
                pids = run('/usr/sbin/lsof', '-nP', '-t', '-iTCP:3000', '-sTCP:LISTEN', capture=True)
                for pid in pids.splitlines():
                    cwd = run('/usr/sbin/lsof', '-a', '-p', pid, '-d', 'cwd', '-Fn', capture=True)
                    require('n' + str(root) in cwd.splitlines(), 'Feil mappe på port 3000')
                require(pids and child.poll() is None, 'Ingen bekreftet server')
                run('open', str(app))
                require(child.wait() == 0, 'Next avsluttet med feil')
            finally:
                if child.poll() is None:
                    child.terminate()



def main(action):
    if action in ('disk', 'cleanup'):
        if action == 'cleanup':
            print('Kun oversikt. Egne midlertidige filer ryddes når handlingen avsluttes.')
        disk()
        return
    guard()
    if action == 'park':
        return park()
    with tempfile.TemporaryDirectory(prefix='codex-local-', dir='/tmp' if sys.platform == 'darwin' else None) as temp:
        env.update(TMPDIR=temp, TMP=temp, TEMP=temp)
        if action == 'setup':
            setup()
        elif action in ['dev', 'open', 'device']:
            serve(action)
        else:
            require(action in commands, 'Ukjent handling')
            for cmd in commands[action]:
                run(*cmd)


if __name__ == '__main__':
    try:
        main(sys.argv[1] if len(sys.argv) == 2 else 'disk')
    except KeyboardInterrupt:
        raise SystemExit(130)
    except (OSError, sp.CalledProcessError) as error:
        raise SystemExit(f'Lokalt oppsett avbrutt: {error}')
