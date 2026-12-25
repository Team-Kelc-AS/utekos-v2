import assert from 'node:assert/strict'
import test from 'node:test'
import { proxyServerGtmRequest } from '../src/lib/analytics/serverGtmGateway/proxyServerGtmRequest'

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 [FBAN/FBIOS;FBAV/500.0]'
const IPAD = 'Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Instagram 350.0'
const CUBOT = 'Mozilla/5.0 (Linux; Android 14; CUBOT KINGKONG) Chrome/140.0 Mobile Safari/537.36'
const VISITOR_IP = '192.0.2.1'
const META_IPS = ['31.13.64.1', '2a03:2880::1']

async function send(method: string, path: string, ip: string, ua: string) {
  let forwarded = 0
  const tags: Array<Record<string, string> | undefined> = []
  const response = await proxyServerGtmRequest(
    new Request(`https://utekos.no/__sgtm${path}`, {
      method,
      headers: { 'X-Real-IP': ip, 'User-Agent': ua },
      ...(method === 'POST' ? { body: '{}' } : {})
    }),
    { params: Promise.resolve({ path: path.slice(1).split('/') }) },
    async () => {
      forwarded++
      return new Response('upstream', { status: 200, headers: { 'Set-Cookie': 'user_id=fixture; Path=/' } })
    },
    (_name, _value, attributes) => { tags.push(attributes) },
    () => {}
  )
  return { forwarded, response, tags }
}

const HITS = [['GET', '/apgqnrnczg'], ['POST', '/apgqnrnczg'], ['POST', '/apgqnrnczg/7sl9'], ['GET', '/g/collect'], ['POST', '/data']] as const
const SCRIPTS = [
  ['GET', '/apgqnrnczg.js'], ['GET', '/apkpgqnrnczg.js'], ['GET', '/stape/dtag/v9.js'], ['GET', '/gtag/js'],
  ['GET', '/fps/container/a'], ['POST', '/fps/container/td'], ['GET', '/_/service_worker/6cg0/sw_iframe.html'], ['HEAD', '/apgqnrnczg.js']
] as const

test('robots load every tag, but their hits are not counted', async () => {
  const robots = [...META_IPS.map(ip => [ip, IPHONE] as const), [VISITOR_IP, 'Mozilla/5.0 (compatible; bingbot/2.0)'] as const]
  for (const [ip, ua] of robots) {
    for (const [method, path] of HITS) {
      const { forwarded, response, tags } = await send(method, path, ip, ua)
      assert.equal(forwarded, 0, `${method} ${path}`)
      assert.equal(response.status, 204)
      assert.equal(response.headers.get('set-cookie'), null)
      assert.equal(tags[0]?.traffic, 'bot')
    }
    for (const [method, path] of SCRIPTS) {
      const { forwarded, response } = await send(method, path, ip, ua)
      assert.equal(forwarded, 1, `${method} ${path}`)
      assert.equal(response.status, 200)
    }
  }
})

test('people and the undocumented Google ads check are measured as before', async () => {
  for (const ua of [IPHONE, IPAD, CUBOT, 'Google-Ads-Conversions']) {
    for (const [method, path] of [...HITS, ...SCRIPTS]) {
      const { forwarded, response, tags } = await send(method, path, VISITOR_IP, ua)
      assert.equal(forwarded, 1, `${ua} ${method} ${path}`)
      assert.equal(response.headers.get('set-cookie'), 'user_id=fixture; Path=/')
      assert.equal(tags[0]?.traffic, 'visitor')
    }
  }
})
