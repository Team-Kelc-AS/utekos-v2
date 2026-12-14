// Match Next's server bootstrap before importing its request/runtime modules.
import 'next/dist/server/node-environment-baseline'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import vm from 'node:vm'
import { NextRequest, NextResponse } from 'next/server'
import { unstable_doesMiddlewareMatch } from 'next/experimental/testing/server'
import { buildServerGtmUpstreamUrl } from '../src/lib/analytics/serverGtmGateway/buildServerGtmUpstreamUrl'
import { proxyServerGtmRequest } from '../src/lib/analytics/serverGtmGateway/proxyServerGtmRequest'
import { applyCookieKeeperUserIdCookie } from '../src/lib/analytics/server/stapeCookieKeeperUserId'
import { withoutTrackingQuery } from '../src/lib/analytics/withoutTrackingQuery'
import { isDocumentNavigation } from '../src/lib/tracking/documentRequest'
import { isTrackingOrigin, trackingEnvironmentAllowsProduction } from '../src/lib/tracking/environment'
import { GOOGLE_TAG_MANAGER_BOOTSTRAP } from '../src/lib/tracking/googleTagManagerBootstrap'
import { STAPE_CUSTOM_LOADER } from '../src/lib/tracking/stapeCustomLoader'
import { transformSync } from 'esbuild'
import * as jsxRuntime from 'react/jsx-runtime'
import * as webCrawler from '../src/lib/tracking/webCrawler'
import { telemetryRewriteUrl } from '../src/lib/tracking/telemetryRoutes'
import { config as proxyConfig, proxy } from '../src/proxy'
import { POST as gatewayPOST } from '../src/app/%5F_sgtm/[[...path]]/route'

test('unsupported URL-encoded fetch actions stop before PPR rendering and identity writes', async () => {
  for (const contentType of ['application/x-www-form-urlencoded', 'application/x-www-form-urlencoded; charset=UTF-8']) {
    const request = new NextRequest('https://utekos.no/', {
      method: 'POST', headers: { 'next-action': 'fixture', 'content-type': contentType }, body: 'fixture=invalid',
    })
    const response = await proxy(request)
    assert.equal(response.status, 400)
    assert.equal(await response.text(), 'Invalid Server Actions request.')
    assert.equal(response.headers.get('x-nextjs-action-not-found'), '1')
    assert.match(response.headers.get('cache-control') ?? '', /no-store/)
    assert.deepEqual(response.headers.getSetCookie(), [])
    assert.equal(request.bodyUsed, false)
  }
  const supportedHeaders: HeadersInit[] = [
    { 'content-type': 'application/x-www-form-urlencoded' },
    { 'next-action': 'fixture', 'content-type': 'text/plain;charset=UTF-8' },
    { 'next-action': 'fixture', 'content-type': 'multipart/form-data; boundary=fixture' },
  ]
  for (const headers of supportedHeaders) {
    const request = new NextRequest('https://utekos.no/', { method: 'POST', headers, body: 'fixture' })
    assert.equal((await proxy(request)).headers.get('x-middleware-next'), '1')
    assert.equal(request.bodyUsed, false)
  }
})

test('action protocol checks cannot be skipped with prefetch or RSC headers', () => {
  const headers = { 'next-action': 'fixture', rsc: '1', 'next-router-prefetch': '1', purpose: 'prefetch' }
  for (const url of ['/', '/kontaktskjema', '/produkter/comfyrobe']) {
    assert.equal(unstable_doesMiddlewareMatch({ config: proxyConfig, nextConfig: {}, url, headers }), true)
  }
  for (const url of ['/api/cart', '/__sgtm/data', '/_next/static/chunk.js']) {
    assert.equal(unstable_doesMiddlewareMatch({ config: proxyConfig, nextConfig: {}, url, headers }), false)
  }
  assert.equal(unstable_doesMiddlewareMatch({ config: proxyConfig, nextConfig: {}, url: '/', headers: { rsc: '1' } }), false)
})

test('Stape gateway sends only the Vercel visitor IP and drops forged IP headers', async () => {
  const forged = {
    'X-Forwarded-For': '198.51.100.9', 'CF-Connecting-Ip': '198.51.100.9',
    'X-From-Cdn': 'cf-stape', 'True-Client-Ip': '198.51.100.9',
  }
  for (const [realIp, expected] of [
    ['2001:db8::7', '2001:db8::7'],
    [undefined, null],
    ['not-an-ip', null],
  ] as const) {
    let calls = 0
    await proxyServerGtmRequest(new Request('https://utekos.no/__sgtm/data', {
      headers: realIp ? { ...forged, 'X-Real-IP': realIp } : forged,
    }), { params: Promise.resolve({ path: ['data'] }) }, async (_url, init) => {
      calls++
      const headers = new Headers(init?.headers)
      assert.equal(headers.get('x-forwarded-for'), expected)
      assert.equal(headers.get('cf-connecting-ip'), expected)
      assert.equal(headers.get('x-from-cdn'), expected ? 'cf-stape' : null)
      assert.equal(headers.get('true-client-ip'), null)
      return new Response(null, { status: 204 })
    })
    assert.equal(calls, 1)
  }
})

test('Stape gateway records one request metric with the IP family, never the IP', async () => {
  const recorded: Array<[string, number, Record<string, string> | undefined]> = []
  const record = (name: string, value: number, tags?: Record<string, string>) => {
    recorded.push([name, value, tags])
  }
  const cases = [
    { ip: '192.0.2.1', path: ['g', 'collect'], upstream: 204, tags: { client_ip: 'ipv4', route: 'collect', status: '204' } },
    { ip: '2001:db8::7', path: ['fps', 'aWQ9R1RNLVRFU1Q'], upstream: 404, tags: { client_ip: 'ipv6', route: 'fps', status: '404' } },
    { ip: undefined, path: ['data'], upstream: 'throw', tags: { client_ip: 'missing', route: 'other', status: '502' } },
    { ip: '192.0.2.1', path: ['..'], upstream: 204, tags: { client_ip: 'ipv4', route: 'invalid', status: '400' } },
  ] as const
  for (const fixture of cases) {
    recorded.length = 0
    const response = await proxyServerGtmRequest(new Request(`https://utekos.no/__sgtm/${fixture.path.join('/')}`, {
      headers: fixture.ip ? { 'X-Real-IP': fixture.ip } : {},
    }), { params: Promise.resolve({ path: [...fixture.path] }) }, async () => {
      if (fixture.upstream === 'throw') throw new Error('fixture upstream failure')
      return new Response(null, { status: fixture.upstream })
    }, record)
    assert.equal(String(response.status), fixture.tags.status)
    assert.deepEqual(recorded, [['sgtm.proxy.request.count', 1, fixture.tags]])
    assert.ok(!JSON.stringify(recorded).includes(fixture.ip ?? 'no-ip'))
  }
  // A failing metric sink must not break the visitor request.
  const response = await proxyServerGtmRequest(new Request('https://utekos.no/__sgtm/data'),
    { params: Promise.resolve({ path: ['data'] }) },
    async () => new Response(null, { status: 204 }),
    () => { throw new Error('fixture metric failure') })
  assert.equal(response.status, 204)
})

test('Stape gateway preserves the body, query, visitor headers and independent cookies', async () => {
  let calls = 0
  const response = await proxyServerGtmRequest(new Request('https://utekos.no/__sgtm/data?v=2', {
    method: 'POST', body: 'fixture-payload', headers: {
      'Host': 'utekos.no', 'Cookie': 'user_id=fixture; _fbp=fixture-browser; utekos_cart=fixture-cart-secret; cartId=fixture-legacy-key; utekos_v2_fb_session=fixture-session; utekos_v2_fb_state=fixture-state',
      'X-Forwarded-For': '198.51.100.9, 192.0.2.1', 'X-Real-IP': '192.0.2.1', 'User-Agent': 'fixture-agent',
      'CF-Connecting-Ip': '198.51.100.9', 'X-From-Cdn': 'fixture-forged',
      'Authorization': 'Bearer fixture-secret', 'X-Vercel-Protection-Bypass': 'fixture-bypass',
      'X-Vercel-Oidc-Token': 'fixture-oidc', 'X-Utekos-Tracking-Context': 'fixture-context',
    },
  }), { params: Promise.resolve({ path: ['data'] }) }, async (url, init) => {
    calls++
    assert.equal(String(url), 'https://edge.utekos.no/data?v=2')
    assert.equal(init?.cache, 'no-store')
    assert.equal(init?.redirect, 'manual')
    assert.ok(init?.signal)
    assert.equal(new TextDecoder().decode(init?.body as ArrayBuffer), 'fixture-payload')
    const headers = new Headers(init?.headers)
    assert.equal(headers.get('cookie'), 'user_id=fixture; _fbp=fixture-browser')
    assert.equal(headers.get('x-forwarded-for'), '192.0.2.1')
    assert.equal(headers.get('cf-connecting-ip'), '192.0.2.1')
    assert.equal(headers.get('x-from-cdn'), 'cf-stape')
    assert.equal(headers.get('user-agent'), 'fixture-agent')
    assert.equal(headers.get('x-forwarded-host'), 'utekos.no')
    for (const name of ['host', 'authorization', 'x-vercel-protection-bypass', 'x-vercel-oidc-token', 'x-utekos-tracking-context']) {
      assert.equal(headers.get(name), null, name)
    }
    const upstream = new Headers({ 'Cache-Control': 'public, max-age=86400', 'Content-Encoding': 'gzip', 'Content-Length': '123' })
    upstream.append('Set-Cookie', '_ga=fixture-ga; Path=/; Secure')
    upstream.append('Set-Cookie', '_fbp=fixture-fbp; Path=/; Secure')
    return new Response('fixture-response', { status: 202, headers: upstream })
  })
  assert.equal(calls, 1)
  assert.equal(response.status, 202)
  assert.equal(await response.text(), 'fixture-response')
  assert.equal(response.headers.getSetCookie().length, 2)
  assert.equal(response.headers.get('cache-control'), 'no-store, max-age=0')
  assert.equal(response.headers.get('cdn-cache-control'), 'no-store')
  assert.equal(response.headers.get('vercel-cdn-cache-control'), 'no-store')
  assert.equal(response.headers.get('content-length'), null)
  assert.equal(response.headers.get('content-encoding'), null)
})

test('Stape FPS tag bootstrap reaches the directory endpoint with its original query', async () => {
  const search = '?id=GT-TEST&cx=c&gtm=a%2Bb&f=1'
  const path = ['fps', 'encoded-container']
  let forwardedUrl: string | undefined
  const response = await proxyServerGtmRequest(new Request(`https://utekos.no/__sgtm/fps/encoded-container${search}`), {
    params: Promise.resolve({ path }),
  }, async url => {
    forwardedUrl = String(url)
    return new Response('fixture')
  })
  assert.equal(forwardedUrl, `https://edge.utekos.no/fps/encoded-container/${search}`)
  assert.equal(await response.text(), 'fixture')
  assert.equal(buildServerGtmUpstreamUrl(path, '')?.pathname, '/fps/encoded-container')
  assert.equal(buildServerGtmUpstreamUrl([...path, 'gtd'], search)?.pathname, '/fps/encoded-container/gtd')
})

test('invalid Stape paths fail without fetch; provider errors have no private details and no retry', async () => {
  for (const path of [['..'], ['.'], ['a/b'], ['a\\b'], ['x'.repeat(257)], Array(33).fill('a')]) {
    assert.equal(buildServerGtmUpstreamUrl(path, ''), null)
  }
  let calls = 0
  const invalid = await proxyServerGtmRequest(new Request('https://utekos.no/__sgtm/x'), {
    params: Promise.resolve({ path: ['..'] }),
  }, async () => { calls++; throw new Error('fixture-private-detail') })
  assert.equal(invalid.status, 400)
  assert.equal(calls, 0)
  const failed = await proxyServerGtmRequest(new Request('https://utekos.no/__sgtm/data'), {
    params: Promise.resolve({ path: ['data'] }),
  }, async () => { calls++; throw new Error('fixture-private-detail') })
  assert.equal(failed.status, 502)
  assert.equal(calls, 1)
  assert.equal(await failed.text(), '')
  assert.equal(failed.headers.get('cache-control'), 'no-store, max-age=0')
})

const googleScriptPath = ['fps', 'encoded-container', 'opaqueGoogleScript0123456789']

test('Google tag scripts retain bounded private browser caching without server/CDN caching', async () => {
  for (const path of [googleScriptPath, ['gtag', 'js']]) {
  for (const method of ['GET', 'HEAD']) {
    const response = await proxyServerGtmRequest(
      new Request(`https://utekos.no/__sgtm/${path.join('/')}`, { method }),
      { params: Promise.resolve({ path }) },
      async (_url, init) => {
        assert.equal(init?.cache, 'no-store')
        return new Response('window.fixtureGoogleTag = true', {
          headers: {
            'Content-Type': 'application/javascript; charset=UTF-8',
            'Cache-Control': 'private, max-age=900',
            'Vary': 'Accept-Encoding, Cookie',
            'ETag': '"fixture-version"',
          },
        })
      }
    )
    assert.equal(response.headers.get('cache-control'), 'private, max-age=900')
    assert.equal(response.headers.get('cdn-cache-control'), 'no-store')
    assert.equal(response.headers.get('vercel-cdn-cache-control'), 'no-store')
    assert.equal(response.headers.get('vary'), 'Accept-Encoding, Cookie')
    assert.equal(response.headers.get('etag'), '"fixture-version"')
    assert.equal(await response.text(), method === 'HEAD' ? '' : 'window.fixtureGoogleTag = true')
  }
  }
})

test('event, Cookie Keeper, unknown and unsafe responses remain no-store', async () => {
  const cases: Array<{
    name: string; method?: string; path?: string[]; status?: number; headers?: HeadersInit
  }> = [
    { name: 'POST', method: 'POST' },
    { name: 'event transport', path: ['fps', 'encoded-container', 'a'] },
    { name: 'Data Tag', path: ['data'] },
    { name: 'Cookie Keeper', path: ['apkpgqnrnczg.js'] },
    { name: 'unknown script', path: ['unknown.js'] },
    { name: 'unknown Google path', path: ['gtag', 'unknown'] },
    { name: 'error', status: 500 },
    { name: 'partial response', status: 206 },
    { name: 'HTML', headers: { 'Content-Type': 'text/html' } },
    { name: 'cookie write', headers: { 'Set-Cookie': 'user_id=fixture; Path=/; Secure' } },
    { name: 'public cache', headers: { 'Cache-Control': 'public, max-age=900' } },
    { name: 'explicit no-store', headers: { 'Cache-Control': 'private, max-age=900, no-store' } },
    { name: 'explicit revalidation', headers: { 'Cache-Control': 'private, max-age=900, no-cache' } },
    { name: 'unbounded age', headers: { 'Cache-Control': 'private' } },
    { name: 'zero age', headers: { 'Cache-Control': 'private, max-age=0' } },
    { name: 'excessive age', headers: { 'Cache-Control': 'private, max-age=901' } },
    { name: 'invalid age', headers: { 'Cache-Control': 'private, max-age=bad' } },
    { name: 'conflicting age', headers: { 'Cache-Control': 'private, max-age=900, max-age=1' } },
    { name: 'Vary wildcard', headers: { 'Vary': '*' } },
  ]
  for (const scriptPath of [googleScriptPath, ['gtag', 'js']]) {
  for (const fixture of cases) {
    const path = fixture.path ?? scriptPath
    const headers = new Headers({ 'Content-Type': 'application/javascript', 'Cache-Control': 'private, max-age=900' })
    new Headers(fixture.headers).forEach((value, key) => headers.set(key, value))
    const response = await proxyServerGtmRequest(
      new Request(`https://utekos.no/__sgtm/${path.join('/')}`, { method: fixture.method ?? 'GET' }),
      { params: Promise.resolve({ path }) },
      async () => new Response('fixture', { status: fixture.status ?? 200, headers })
    )
    assert.equal(response.headers.get('cache-control'), 'no-store, max-age=0', fixture.name)
    assert.equal(response.headers.get('cdn-cache-control'), 'no-store', fixture.name)
    assert.equal(response.headers.get('vercel-cdn-cache-control'), 'no-store', fixture.name)
    assert.deepEqual(response.headers.getSetCookie(), headers.getSetCookie(), fixture.name)
  }
  }
})

test('Cookie Keeper retains valid identity and sets 400-day server cookie with no-store', () => {
  const id = '0123456789abcdef0123456789abcdef'
  const response = applyCookieKeeperUserIdCookie(NextResponse.next(), new NextRequest('https://www.utekos.no/produkter', {
    headers: { cookie: `user_id=${id}` },
  }))
  const cookie = response.cookies.get('user_id')
  assert.equal(cookie?.value, id)
  assert.equal(cookie?.maxAge, 400 * 86400)
  assert.equal(cookie?.domain, 'utekos.no')
  assert.equal(cookie?.httpOnly, false)
  assert.equal(cookie?.secure, true)
  assert.equal(cookie?.sameSite, 'lax')
  assert.match(response.headers.get('cache-control') ?? '', /private.*no-store/)
})

test('only real document navigation qualifies for Cookie Keeper writes', () => {
  const request = (headers: HeadersInit = {}, path = '/') => new NextRequest(`https://utekos.no${path}`, {
    headers: { accept: 'text/html', ...headers },
  })
  assert.equal(isDocumentNavigation(request()), true)
  const nonDocumentHeaders: Record<string, string>[] = [{ rsc: '1' }, { 'next-router-prefetch': '1' }, { purpose: 'prefetch' }, { 'sec-fetch-dest': 'script' }]
  for (const headers of nonDocumentHeaders) {
    assert.equal(isDocumentNavigation(request(headers)), false)
  }
  assert.equal(isDocumentNavigation(request({}, '/asset.js')), false)
})

test('production gate requires explicit opt-in and verified production environment', () => {
  const production = { NEXT_PUBLIC_TRACKING_ENABLED: 'true', NEXT_PUBLIC_VERCEL_ENV: 'production', VERCEL_ENV: 'production' }
  assert.equal(trackingEnvironmentAllowsProduction(production, true), true)
  assert.equal(trackingEnvironmentAllowsProduction(production, false), true)
  assert.equal(trackingEnvironmentAllowsProduction({}, true), false)
  assert.equal(trackingEnvironmentAllowsProduction({ ...production, VERCEL_ENV: 'preview' }, true), false)
  assert.equal(trackingEnvironmentAllowsProduction({ ...production, NEXT_PUBLIC_VERCEL_ENV: 'preview' }, false), false)
  assert.equal(trackingEnvironmentAllowsProduction({ ...production, NEXT_PUBLIC_TRACKING_ENABLED: 'false' }, false), false)
  for (const url of ['http://utekos.no', 'https://utekos.no:444', 'https://backend.utekos.no', 'https://utekos.no.evil.test', 'https://user@utekos.no', 'https://deployment.vercel.app']) {
    assert.equal(isTrackingOrigin(url), false, url)
  }
  assert.equal(isTrackingOrigin('https://utekos.no/produkter?fixture=1'), true)
  assert.equal(isTrackingOrigin('https://www.utekos.no'), true)
})

test('bootstrap sets granted defaults before any vendor starts without forging a user choice', () => {
  const window = { location: { href: 'https://utekos.no/produkter?variant=1#detail' }, dataLayer: [] as unknown[][] }
  vm.runInNewContext(GOOGLE_TAG_MANAGER_BOOTSTRAP, { window, URL })
  const first = Array.from(window.dataLayer[0])
  assert.deepEqual(first.slice(0, 2), ['consent', 'default'])
  assert.deepEqual(JSON.parse(JSON.stringify(first[2])), {
    ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted', analytics_storage: 'granted',
  })
  assert.equal(JSON.stringify(window.dataLayer).includes('cookiebot'), false)
})

test('unchanged Stape loader uses the first-party Cookie Keeper branch with a Safari master cookie', () => {
  const master = '0123456789abcdef0123456789abcdef'
  const load = (userAgent: string, cookie: string) => {
    let script = ''
    const parentNode = { insertBefore: (element: { src: string }) => { script = element.src } }
    const window = { dataLayer: [] }
    vm.runInNewContext(STAPE_CUSTOM_LOADER, {
      window, navigator: { userAgent }, console,
      document: { cookie, getElementsByTagName: () => [{ parentNode }], createElement: () => ({ src: '', async: false }) },
    })
    return new URL(script)
  }
  const safari = load('Version/17.0 Mobile Safari/605.1.15', `user_id=${master}`)
  assert.equal(safari.origin, 'https://utekos.no')
  assert.equal(safari.pathname, '/__sgtm/apkpgqnrnczg.js')
  assert.equal(safari.searchParams.get('bi'), master)
  const noMaster = load('Version/17.0 Mobile Safari/605.1.15', '')
  assert.equal(noMaster.origin, 'https://load.edge.utekos.no')
  assert.equal(noMaster.searchParams.get('bi'), null)
})

test('telemetry mapping is fixed and URL redaction removes query and fragment', () => {
  assert.equal(telemetryRewriteUrl(new URL('https://utekos.no/telemetry/v1/vitals'))?.href, 'https://utekos.no/_vercel/speed-insights/vitals')
  assert.equal(telemetryRewriteUrl(new URL('https://utekos.no/telemetry/v1/arbitrary')), null)
  assert.equal(withoutTrackingQuery('https://utekos.no/p?email=fixture@example.test&fbclid=fixture#secret'), 'https://utekos.no/p')
})

test('generated loader and reviewed contracts match their recorded provenance', () => {
  const manifest = JSON.parse(readFileSync(new URL('../docs/tracking/gateway-source-manifest.json', import.meta.url), 'utf8'))
  assert.equal(manifest.sourceCommit, 'e74e6cd8310c88f2777cbfdf5ad6b431647d7f77')
  for (const file of manifest.files as { target: string; sourceSha256: string; adapted: boolean; reviewedTargetSha256?: string; generatedScriptSha256?: string; reason?: string }[]) {
    if (file.adapted) continue
    const data = readFileSync(new URL(`../${file.target}`, import.meta.url))
    if (file.reviewedTargetSha256) assert.ok(file.reason, 'reviewed target changes require an explanation')
    assert.equal(createHash('sha256').update(data).digest('hex'), file.reviewedTargetSha256 ?? file.sourceSha256, file.target)
    if (file.target === 'src/lib/tracking/stapeCustomLoader.ts') {
      assert.equal(createHash('sha256').update(STAPE_CUSTOM_LOADER).digest('hex'), file.generatedScriptSha256, 'generated executable Stape loader')
    }
  }
})

test('preview/local gateway rejects requests before fetch and the proxy writes no identities', async () => {
  const saved = { enabled: process.env.NEXT_PUBLIC_TRACKING_ENABLED, publicEnv: process.env.NEXT_PUBLIC_VERCEL_ENV, serverEnv: process.env.VERCEL_ENV }
  const originalFetch = globalThis.fetch
  let calls = 0
  globalThis.fetch = async () => { calls++; throw new Error('No network allowed') }
  try {
    process.env.NEXT_PUBLIC_TRACKING_ENABLED = 'true'
    process.env.NEXT_PUBLIC_VERCEL_ENV = 'preview'
    process.env.VERCEL_ENV = 'preview'
    const response = await gatewayPOST(new Request('https://utekos.no/__sgtm/data', { method: 'POST', body: 'fixture' }), { params: Promise.resolve({ path: ['data'] }) })
    assert.equal(response.status, 404)
    assert.equal(calls, 0)
    const document = await proxy(new NextRequest('https://utekos.no/?fbclid=fixture', { headers: { accept: 'text/html' } }))
    assert.equal(document.headers.getSetCookie().length, 0)
    const telemetry = await proxy(new NextRequest('https://utekos.no/telemetry/v1/view', { method: 'POST' }))
    assert.equal(telemetry.status, 404)
    assert.equal(telemetry.headers.get('x-middleware-rewrite'), null)
    process.env.NEXT_PUBLIC_VERCEL_ENV = 'production'
    process.env.VERCEL_ENV = 'production'
    const alias = await gatewayPOST(new Request('https://fixture.vercel.app/__sgtm/data', { method: 'POST', body: 'fixture' }), { params: Promise.resolve({ path: ['data'] }) })
    assert.equal(alias.status, 404)
    assert.equal(calls, 0)
  } finally {
    globalThis.fetch = originalFetch
    for (const [key, value] of Object.entries({ NEXT_PUBLIC_TRACKING_ENABLED: saved.enabled, NEXT_PUBLIC_VERCEL_ENV: saved.publicEnv, VERCEL_ENV: saved.serverEnv })) {
      if (value === undefined) delete process.env[key]
      else process.env[key] = value
    }
  }
})

test('document proxy forwards ?discount= links to the discount route before any tracking cookie', async () => {
  const saved = { ...process.env }
  const link = 'https://utekos.no/?utm_campaign=%F0%9F%9A%90+MedlemsNytt+%E2%80%93++Desember+2026&utm_source=NBCC+Haugaland+og+Sunnhordland+%E2%80%93+MedlemsNytt&utm_medium=email&fbclid=Exact_Click-1&discount=NBCC128'
  const browser = { accept: 'text/html', 'user-agent': 'Mozilla/5.0 Fixture browser' }
  try {
    process.env.NEXT_PUBLIC_TRACKING_ENABLED = 'true'
    for (const environment of ['preview', 'production']) {
      process.env.NEXT_PUBLIC_VERCEL_ENV = environment
      process.env.VERCEL_ENV = environment
      const response = await proxy(new NextRequest(link, { headers: browser }))
      assert.equal(response.status, 307)
      const location = new URL(response.headers.get('location') ?? '')
      assert.equal(location.pathname, '/discount/NBCC128')
      assert.equal(location.searchParams.get('redirect'), link.slice('https://utekos.no'.length).replace('&discount=NBCC128', ''))
      assert.deepEqual(response.headers.getSetCookie(), [])
      assert.equal(response.headers.get('cdn-cache-control'), 'no-store')
      for (const headers of [{ ...browser, 'next-router-prefetch': '1' }, { ...browser, rsc: '1' }, { accept: 'text/html', 'user-agent': 'Googlebot/2.1' }, { accept: 'text/html', 'user-agent': 'facebookexternalhit/1.1' }]) {
        assert.equal((await proxy(new NextRequest(link, { headers }))).headers.get('location'), null)
      }
      assert.equal((await proxy(new NextRequest(link, { headers: { accept: 'text/html', 'user-agent': 'Storebot-Google/1.0' } }))).status, 307)
    }
  } finally {
    for (const key of ['NEXT_PUBLIC_TRACKING_ENABLED', 'NEXT_PUBLIC_VERCEL_ENV', 'VERCEL_ENV']) {
      if (saved[key] === undefined) delete process.env[key]
      else process.env[key] = saved[key]
    }
  }
})

test('document proxy stores the newsletter UTM touch first-party in preview and production', async () => {
  const saved = { ...process.env }
  // The landing page after the discount route has already removed the code.
  const newsletter = 'https://utekos.no/?utm_campaign=%F0%9F%9A%90+MedlemsNytt+%E2%80%93++Desember+2026&utm_source=NBCC+Haugaland+og+Sunnhordland+%E2%80%93+MedlemsNytt&utm_medium=email'
  const browser = { accept: 'text/html', 'user-agent': 'Mozilla/5.0 Fixture browser' }
  try {
    process.env.NEXT_PUBLIC_TRACKING_ENABLED = 'true'
    for (const environment of ['preview', 'production']) {
      process.env.NEXT_PUBLIC_VERCEL_ENV = environment
      process.env.VERCEL_ENV = environment
      const response = await proxy(new NextRequest(newsletter, { headers: browser }))
      const header = response.headers.getSetCookie().find(value => value.startsWith('utekos_utm_v2='))
      assert.ok(header, environment)
      assert.match(header, /HttpOnly/i)
      assert.match(header, /Max-Age=7776000/i)
      assert.match(header, /SameSite=lax/i)
      assert.equal(header.includes('NBCC128'), false)
      assert.equal(response.headers.get('cdn-cache-control'), 'no-store')
      if (environment === 'preview') assert.equal(response.headers.getSetCookie().length, 1)
      const stored = response.cookies.get('utekos_utm_v2')?.value
      // The browser returns exactly the encoded Set-Cookie value.
      const returning = new NextRequest('https://utekos.no/api/cart/checkout', {
        headers: { cookie: header.split(';', 1)[0] },
      })
      assert.equal(returning.cookies.get('utekos_utm_v2')?.value, stored)
      assert.equal(new URLSearchParams(stored).get('l_utm_campaign'), '🚐 MedlemsNytt –  Desember 2026')
      assert.equal(new URLSearchParams(stored).get('f_utm_campaign'), '🚐 MedlemsNytt –  Desember 2026')
      assert.equal(new URLSearchParams(stored).get('l_utm_source'), 'NBCC Haugaland og Sunnhordland – MedlemsNytt')

      const internal = await proxy(new NextRequest('https://utekos.no/produkter', {
        headers: { ...browser, cookie: header.split(';', 1)[0] },
      }))
      assert.equal(internal.headers.getSetCookie().some(value => value.startsWith('utekos_utm_v2=')), false)
      const paidClick = await proxy(new NextRequest('https://utekos.no/?fbclid=fixture-click', {
        headers: { ...browser, cookie: header.split(';', 1)[0] },
      }))
      // A click-ID-only visit keeps both touches; the order carries the click ID separately.
      assert.equal(paidClick.headers.getSetCookie().some(value => value.startsWith('utekos_utm_v2=')), false)
      const laterAd = await proxy(new NextRequest('https://utekos.no/?utm_source=fb&utm_medium=paid&utm_campaign=1202', {
        headers: { ...browser, cookie: header.split(';', 1)[0] },
      }))
      const both = new URLSearchParams(laterAd.cookies.get('utekos_utm_v2')?.value)
      assert.equal(both.get('f_utm_source'), 'NBCC Haugaland og Sunnhordland – MedlemsNytt')
      assert.equal(both.get('l_utm_source'), 'fb')
      const crawler = await proxy(new NextRequest(newsletter, { headers: { accept: 'text/html', 'user-agent': 'Googlebot/2.1' } }))
      assert.deepEqual(crawler.headers.getSetCookie(), [])
      const prefetch = await proxy(new NextRequest(newsletter, { headers: { ...browser, 'next-router-prefetch': '1' } }))
      assert.deepEqual(prefetch.headers.getSetCookie(), [])
    }
  } finally {
    for (const key of ['NEXT_PUBLIC_TRACKING_ENABLED', 'NEXT_PUBLIC_VERCEL_ENV', 'VERCEL_ENV']) {
      if (saved[key] === undefined) delete process.env[key]
      else process.env[key] = saved[key]
    }
  }
})

test('production document proxy captures genuine URL click once and retains browser IDs on return', async () => {
  const saved = { ...process.env }
  try {
    process.env.NEXT_PUBLIC_TRACKING_ENABLED = 'true'
    process.env.NEXT_PUBLIC_VERCEL_ENV = 'production'
    process.env.VERCEL_ENV = 'production'
    for (const userAgent of ['Googlebot/2.1', 'AdsBot-Google', 'Storebot-Google/1.0', 'Google-Agent', 'GoogleOther', 'facebookexternalhit/1.1', 'meta-externalads/1.1', 'meta-webindexer/1.1', 'meta-externalagent/1.1', 'meta-externalfetcher/1.1']) {
      const crawler = await proxy(new NextRequest('https://utekos.no/produkter/comfyrobe?fbclid=fixture', {
        headers: { accept: 'text/html', 'user-agent': userAgent },
      }))
      assert.equal(crawler.status, 200)
      assert.equal(crawler.headers.get('x-middleware-next'), '1')
      assert.deepEqual(crawler.headers.getSetCookie(), [])
    }
    // Execute the actual wrappers rendered by the server, not just the vendor loader.
    // Stub Next Script: its client React context cannot run under react-server conditions.
    const source = readFileSync(new URL('../src/lib/tracking/StapeScripts.tsx', import.meta.url), 'utf8')
    const scriptModule = { exports: {} as { StapeScripts: () => { props: { children: { props: { dangerouslySetInnerHTML: { __html: string } } }[] } } } }
    const dependencies: Record<string, unknown> = {
      'server-only': {}, 'next/script': () => null, 'react/jsx-runtime': jsxRuntime,
      './environment': { productionTrackingEnabled: () => true, previewTrackingEnabled: () => false }, './webCrawler': webCrawler,
      './googleTagManagerBootstrap': { GOOGLE_TAG_MANAGER_BOOTSTRAP }, './stapeCustomLoader': { STAPE_CUSTOM_LOADER },
      './internalTrafficCookie': { INTERNAL_TRAFFIC_COOKIE: 'utekos_internal' },
    }
    vm.runInNewContext(transformSync(source, { loader: 'tsx', format: 'cjs', jsx: 'automatic' }).code, {
      module: scriptModule, exports: scriptModule.exports, require: (name: string) => {
        assert.ok(Object.hasOwn(dependencies, name), name)
        return dependencies[name]
      },
    })
    for (const userAgent of ['Googlebot/2.1', 'AdsBot-Google', 'GoogleMessages', 'Mozilla/5.0 meta-externalads/1.1', 'facebookexternalhit/1.1', 'meta-externalfetcher/1.1', 'meta-externalagent/1.1', 'meta-webindexer/1.1', 'Fixture browser']) {
      const scripts: string[] = []
      const window = { location: { origin: 'https://utekos.no', href: 'https://utekos.no/produkter' }, dataLayer: [] }
      const context = vm.createContext({ window, URL, navigator: { userAgent }, console,
        document: { cookie: '', getElementsByTagName: () => [{ parentNode: { insertBefore: (element: { src: string }) => scripts.push(element.src) } }], createElement: () => ({ src: '', async: false }) },
      })
      for (const child of scriptModule.exports.StapeScripts().props.children) vm.runInContext(child.props.dangerouslySetInnerHTML.__html, context)
      assert.equal(scripts.length, webCrawler.isWebCrawler(userAgent) ? 0 : 1)
      assert.equal(window.dataLayer.length > 0, !webCrawler.isWebCrawler(userAgent))
    }
    // A Utekos-internal browser loads neither GTM nor the Stape loader. Only the
    // exact marker counts: a look-alike cookie must not switch measurement off.
    for (const [cookie, internal] of [
      ['utekos_internal=1', true], ['_ga=GA1.1.1.1; utekos_internal=1', true], ['utekos_internal=1; _ga=GA1.1.1.1', true],
      ['utekos_internal=0', false], ['utekos_internal=10', false], ['not_utekos_internal=1', false], ['_ga=utekos_internal=1', false],
    ] as const) {
      const scripts: string[] = []
      const window = { location: { origin: 'https://utekos.no', href: 'https://utekos.no/produkter' }, dataLayer: [] }
      const context = vm.createContext({ window, URL, navigator: { userAgent: 'Fixture browser' }, console,
        document: { cookie, getElementsByTagName: () => [{ parentNode: { insertBefore: (element: { src: string }) => scripts.push(element.src) } }], createElement: () => ({ src: '', async: false }) },
      })
      for (const child of scriptModule.exports.StapeScripts().props.children) vm.runInContext(child.props.dangerouslySetInnerHTML.__html, context)
      assert.equal(scripts.length, internal ? 0 : 1, cookie)
      assert.equal(window.dataLayer.length > 0, !internal, cookie)
    }
    const response = await proxy(new NextRequest('https://utekos.no/?fbclid=fixture-click-id', { headers: { accept: 'text/html' } }))
    const fbc = response.cookies.get('_fbc')?.value
    const fbp = response.cookies.get('_fbp')?.value
    const master = response.cookies.get('user_id')?.value
    assert.ok(fbc?.includes('fixture-click-id'))
    assert.ok(fbp)
    assert.match(master ?? '', /^[a-f0-9]{32}$/)
    assert.equal(response.headers.get('cdn-cache-control'), 'no-store')
    const returning = await proxy(new NextRequest('https://utekos.no/produkter', { headers: {
      accept: 'text/html', cookie: `_fbc=${fbc}; _fbp=${fbp}; user_id=${master}`,
    } }))
    assert.equal(returning.cookies.get('user_id')?.value, master)
    assert.equal(returning.cookies.get('_fbc'), undefined)
    assert.equal(returning.cookies.get('_fbp'), undefined)
  } finally {
    for (const key of ['NEXT_PUBLIC_TRACKING_ENABLED', 'NEXT_PUBLIC_VERCEL_ENV', 'VERCEL_ENV']) {
      if (saved[key] === undefined) delete process.env[key]
      else process.env[key] = saved[key]
    }
  }
})

test('proxy isolates malformed cookies and never passes an oversized URL click to Meta builder', async () => {
  const saved = {
    enabled: process.env.NEXT_PUBLIC_TRACKING_ENABLED,
    publicEnv: process.env.NEXT_PUBLIC_VERCEL_ENV,
    serverEnv: process.env.VERCEL_ENV,
  }
  try {
    process.env.NEXT_PUBLIC_TRACKING_ENABLED = 'true'
    process.env.NEXT_PUBLIC_VERCEL_ENV = 'production'
    process.env.VERCEL_ENV = 'production'
    const request = new NextRequest('https://utekos.no/?fbclid=ValidNewClick', {
      headers: { accept: 'text/html', cookie: `_fbc=${'x'.repeat(3900)}; _fbp=${'y'.repeat(3900)}` },
    })
    const response = await proxy(request)
    assert.match(response.cookies.get('_fbc')?.value ?? '', /\.ValidNewClick(?:\.|$)/)
    assert.ok(response.cookies.get('_fbp')?.value)
    assert.equal(request.cookies.get('_fbc')?.value, response.cookies.get('_fbc')?.value)
    const malformed = await proxy(new NextRequest('https://utekos.no/?fbclid=AnotherValidClick', {
      headers: { accept: 'text/html', cookie: '_fbc=garbage; _fbp=not-a-meta-cookie' },
    }))
    assert.match(malformed.cookies.get('_fbc')?.value ?? '', /\.AnotherValidClick(?:\.|$)/)
    assert.ok(malformed.cookies.get('_fbp')?.value)
    const invalidUrl = await proxy(new NextRequest(`https://utekos.no/?fbclid=${'z'.repeat(501)}`, {
      headers: { accept: 'text/html' },
    }))
    assert.equal(invalidUrl.cookies.get('_fbc'), undefined)
    assert.ok(invalidUrl.cookies.get('_fbp')?.value)
    const malformedUrl = await proxy(new NextRequest('https://utekos.no/?fbclid=%ZZ', {
      headers: { accept: 'text/html' },
    }))
    assert.equal(malformedUrl.cookies.get('_fbc'), undefined)
    assert.ok(malformedUrl.cookies.get('_fbp')?.value)
    const encodedKey = await proxy(new NextRequest('https://utekos.no/?%66bclid=EncodedKeyClick&fbclid=LiteralClick', {
      headers: { accept: 'text/html' },
    }))
    assert.match(encodedKey.cookies.get('_fbc')?.value ?? '', /\.LiteralClick(?:\.|$)/)
    const invalidFirst = await proxy(new NextRequest('https://utekos.no/?fbclid=%ZZ&fbclid=LaterClick', {
      headers: { accept: 'text/html' },
    }))
    assert.equal(invalidFirst.cookies.get('_fbc'), undefined)
  } finally {
    for (const [key, value] of Object.entries({
      NEXT_PUBLIC_TRACKING_ENABLED: saved.enabled,
      NEXT_PUBLIC_VERCEL_ENV: saved.publicEnv,
      VERCEL_ENV: saved.serverEnv,
    })) {
      if (value === undefined) delete process.env[key]
      else process.env[key] = value
    }
  }
})

test('proxy keeps the matching genuine click when duplicate _fbc cookies disagree', async () => {
  const saved = {
    enabled: process.env.NEXT_PUBLIC_TRACKING_ENABLED,
    publicEnv: process.env.NEXT_PUBLIC_VERCEL_ENV,
    serverEnv: process.env.VERCEL_ENV,
  }
  try {
    process.env.NEXT_PUBLIC_TRACKING_ENABLED = 'true'
    process.env.NEXT_PUBLIC_VERCEL_ENV = 'production'
    process.env.VERCEL_ENV = 'production'
    const observedAt = Date.now() - 24 * 60 * 60 * 1000
    const matching = `fb.1.${observedAt}.MatchingClick`
    const other = `fb.1.${observedAt + 1}.OtherClick`
    const fbp = `fb.1.${observedAt}.BrowserId`
    for (const values of [[matching, other], [other, matching]]) {
      const request = new NextRequest('https://utekos.no/?fbclid=MatchingClick', {
        headers: { accept: 'text/html', cookie: `${values.map(value => `_fbc=${value}`).join('; ')}; session=first; session=second; _fbp=${fbp}` },
      })
      const response = await proxy(request)
      const captured = request.cookies.get('_fbc')?.value
      assert.match(captured ?? '', new RegExp(`^fb\\.1\\.${observedAt}\\.MatchingClick(?:\\.|$)`))
      assert.equal(response.cookies.get('_fbc'), undefined, 'the existing click must not be reminted')
      assert.match(request.headers.get('cookie') ?? '', /session=first; session=second/, 'other cookies keep their original order and values')
      assert.match(response.headers.get('x-middleware-request-cookie') ?? '', /session=first; session=second/, 'rendering receives both unrelated cookies')
    }
    const malformed = new NextRequest('https://utekos.no/produkter', {
      headers: { accept: 'text/html', cookie: `_fbc=${matching}; _fbc=%ZZ; _fbp=${fbp}` },
    })
    await proxy(malformed)
    assert.equal(malformed.cookies.get('_fbc')?.value, matching)
    const ambiguous = new NextRequest('https://utekos.no/produkter', {
      headers: { accept: 'text/html', cookie: `_fbc=${matching}; _fbc=${other}` },
    })
    await proxy(ambiguous)
    assert.equal(ambiguous.cookies.get('_fbc'), undefined, 'no click may be guessed from cookie order')
    const sameClickLater = `fb.1.${observedAt + 1000}.MatchingClick`
    for (const values of [[matching, sameClickLater], [sameClickLater, matching]]) {
      const request = new NextRequest('https://utekos.no/produkter?fbclid=MatchingClick', {
        headers: { accept: 'text/html', cookie: values.map(value => `_fbc=${value}`).join('; ') },
      })
      const response = await proxy(request)
      assert.match(request.cookies.get('_fbc')?.value ?? '',
        new RegExp(`^fb\\.1\\.${observedAt}\\.MatchingClick(?:\\.|$)`),
        'same-click duplicates retain the earliest captured timestamp')
      const responseCookie = response.cookies.get('_fbc')?.value
      if (responseCookie) assert.match(responseCookie,
        new RegExp(`^fb\\.1\\.${observedAt}\\.MatchingClick(?:\\.|$)`),
        'an SDK suffix must not change the original click time')
    }
  } finally {
    for (const [key, value] of Object.entries({
      NEXT_PUBLIC_TRACKING_ENABLED: saved.enabled,
      NEXT_PUBLIC_VERCEL_ENV: saved.publicEnv,
      VERCEL_ENV: saved.serverEnv,
    })) {
      if (value === undefined) delete process.env[key]
      else process.env[key] = value
    }
  }
})
