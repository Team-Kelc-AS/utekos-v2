import { isIP } from 'node:net'
import { ipAddress } from '@vercel/functions/headers'

// Stape reads the visitor IP from these headers when sGTM sits behind a
// same-origin proxy. Without them it sees Vercel's egress IP, so GA4 receives
// `_uip=::` and loses geo. https://stape.io/helpdesk/documentation/how-to-use-same-origin-through-vercel
const STAPE_CLIENT_IP_HEADERS = [
  'x-forwarded-for',
  'cf-connecting-ip',
  'x-from-cdn',
  'true-client-ip'
] as const

const REQUEST_HEADERS_TO_REMOVE = [
  'authorization',
  'connection',
  'content-length',
  'host',
  'keep-alive',
  'proxy-authorization',
  'proxy-authenticate',
  'te',
  'trailer',
  'transfer-encoding',
  'upgrade',
  'x-vercel-protection-bypass',
  'x-vercel-oidc-token'
] as const

// Storefront authorization is never an input to Stape cookie restoration.
const PRIVATE_STOREFRONT_COOKIES = new Set([
  'utekos_cart',
  'cartId',
  'utekos_v2_fb_session',
  'utekos_v2_fb_state',
  'utekos_fb_login_oauth',
  'utekos_fb_login_identity'
])

export type ServerGtmClientIpFamily = 'ipv4' | 'ipv6' | 'missing'

// Vercel sets x-real-ip itself; browser-supplied IP headers are never read.
export function resolveServerGtmClientIp(request: Request) {
  const address = ipAddress(request)?.trim()
  const version = address ? isIP(address) : 0
  if (!address || version === 0) {
    return { address: null, family: 'missing' } as const
  }
  return { address, family: version === 6 ? 'ipv6' : 'ipv4' } as const
}

export function buildServerGtmRequestHeaders(
  request: Request,
  clientIp = resolveServerGtmClientIp(request).address
) {
  const headers = new Headers(request.headers)
  const host = headers.get('host')

  for (const name of REQUEST_HEADERS_TO_REMOVE) {
    headers.delete(name)
  }

  // Integration credentials/context belong only to the authenticated backend bridge.
  for (const name of [...headers.keys()]) {
    if (name.startsWith('x-utekos-')) headers.delete(name)
  }

  const cookies = headers.get('cookie')
  if (cookies) {
    const publicCookies = cookies.split(';').filter(part => {
      const separator = part.indexOf('=')
      return separator > 0 && !PRIVATE_STOREFRONT_COOKIES.has(part.slice(0, separator).trim())
    }).map(part => part.trim()).join('; ')
    if (publicCookies) headers.set('cookie', publicCookies)
    else headers.delete('cookie')
  }

  // Never trust browser-supplied IP headers.
  for (const name of STAPE_CLIENT_IP_HEADERS) {
    headers.delete(name)
  }
  if (clientIp) {
    headers.set('x-forwarded-for', clientIp)
    headers.set('cf-connecting-ip', clientIp)
    headers.set('x-from-cdn', 'cf-stape')
  }

  headers.set('accept-encoding', 'identity')
  if (host) headers.set('x-forwarded-host', host)
  if (!headers.has('x-forwarded-proto')) {
    headers.set(
      'x-forwarded-proto',
      new URL(request.url).protocol.replace(':', '')
    )
  }

  return headers
}
