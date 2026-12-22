// Renders the desktop front page hero stills from the storefront's own GLB files,
// with the same scene.ts, camera and light as the live 3D view. No image is drawn
// or generated: the still and the model must match when one replaces the other.
// Run again after a change to the models or to AURORA in scene.ts. Requires Chrome and cwebp.
//   node scripts/build-hero-posters.mjs [output folder]
import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { build } from 'esbuild';
import { chromium } from 'playwright';

const SCENE = './src/app/(storefront)/produkter/utekos-techdown/3d/sammenlign';
const TARGET = process.argv[2] ?? 'public/images/techdown-3d/nordlys';
const ORIGIN = 'http://poster.localhost';
const [WIDTH, HEIGHT] = [768, 1536];
const names = ['jakke', 'parkas', 'oppjustert', 'forstevisning'];

const { outputFiles: [bundle] } = await build({
  stdin: {
    resolveDir: process.cwd(),
    contents: `
      import { createScene } from ${JSON.stringify(SCENE + '/scene.ts')};
      import { modes } from ${JSON.stringify(SCENE + '/modes.ts')};
      const canvas = document.querySelector('canvas');
      const scene = createScene(canvas, new AbortController().signal, { podium: true });
      scene.relight(true);
      const frames = [...document.querySelectorAll('i')];
      // One wide frame at a time keeps the canvas below the pixel limit in layout().
      window.show = async (shown) => {
        frames.forEach((frame, index) => { frame.style.width = index === shown ? '${WIDTH}px' : '1px'; });
        scene.layout(frames);
        await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      };
      await window.show(0);
      for (const [index, { url }] of modes.entries()) {
        await scene.load(index, await (await fetch(url)).arrayBuffer());
      }
      document.title = 'ready';
    `,
  },
  bundle: true, format: 'esm', write: false, tsconfig: 'tsconfig.json',
});
const html = `<!doctype html><style>*{margin:0}body{width:${WIDTH + 3}px;height:${HEIGHT}px;display:flex;position:relative}
canvas{position:absolute;inset:0;width:100%;height:100%}i{height:${HEIGHT}px}</style>
<canvas></canvas><i></i><i></i><i></i><i></i><script type="module" src="/poster.js"></script>`;

const run = promisify(execFile);
const scratch = await mkdtemp(path.join(tmpdir(), 'utekos-poster-'));
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const page = await browser.newPage({ viewport: { width: WIDTH + 3, height: HEIGHT } });
  page.on('pageerror', (error) => { throw error; });
  await page.route('**/*', async (route) => {
    const { pathname } = new URL(route.request().url());
    if (pathname === '/') return route.fulfill({ contentType: 'text/html', body: html });
    if (pathname === '/poster.js') return route.fulfill({ contentType: 'text/javascript', body: bundle.text });
    if (/^\/3d\/[\w-]+\.glb$/.test(pathname)) return route.fulfill({ body: await readFile('public' + pathname) });
    return route.abort();
  });
  await page.goto(ORIGIN);
  await page.waitForFunction(() => document.title === 'ready', null, { timeout: 45000 });
  await mkdir(TARGET, { recursive: true });
  for (const [index, name] of names.entries()) {
    const png = path.join(scratch, `${name}.png`);
    await page.evaluate((shown) => window.show(shown), index);
    await page.screenshot({ path: png, omitBackground: true, clip: { x: index, y: 0, width: WIDTH, height: HEIGHT } });
    await run('cwebp', ['-quiet', '-q', '84', '-alpha_q', '90', '-m', '6', png, '-o', path.join(TARGET, `${name}.webp`)]);
  }
} finally {
  await browser.close();
  await rm(scratch, { recursive: true });
}
