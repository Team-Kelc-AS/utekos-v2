'use client'

import { metaClientIpResponseSchema } from './metaClientIpContract'

// Dual-stack first-party Stape host (A + AAAA). The response-only sGTM client
// on this exact path echoes the connecting address. Never route this lookup
// through utekos.no or /__sgtm: Vercel is IPv4-only, so a proxied lookup can
// never observe the visitor's IPv6 and Meta flags the CAPI/Pixel mismatch.
export const META_EDGE_CLIENT_IP_URL =
  'https://edge.utekos.no/MeS07gRdh1IMJ8Mtg0'
export const META_SAME_ORIGIN_CLIENT_IP_URL = '/api/meta/client-ip'
// A cold TLS connection to the Netherlands from a mobile in-app browser can
// pass 1.2s. The lookup starts in parallel with the SDK import, and edge plus
// same-origin fallback (4.3s) stays inside the 5s collection bound.
export const META_EDGE_CLIENT_IP_TIMEOUT_MS = 1800
export const META_SAME_ORIGIN_CLIENT_IP_TIMEOUT_MS = 2500

const IPV4_OCTET = '(25[0-5]|2[0-4]\\d|1\\d{2}|[1-9]?\\d)'
const IPV4 = new RegExp(`^${IPV4_OCTET}(\\.${IPV4_OCTET}){3}$`)
const IPV4_MAPPED_IPV6 = /^::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/
// Global unicast (2000::/3) is the only public IPv6 space; 2001:db8::/32 is
// reserved for documentation. Loopback, link-local, unique-local, multicast
// and IPv4-mapped forms all fall outside it.
const GLOBAL_UNICAST_IPV6 = /^[23][0-9a-f]{0,3}:/
const DOCUMENTATION_IPV6 = /^2001:db8(?::|$)/

type Send = (input: string, init: RequestInit) => Promise<Response>
type ReadPersistedFbi = () => string | undefined

let edgeUnavailable = false

/** Returns a canonical bare IPv4/IPv6 address, or '' for any other shape. */
export function normalizeMetaClientIp(value: string): string {
  const candidate = value.trim().toLowerCase()
  const mapped = IPV4_MAPPED_IPV6.exec(candidate)?.[1]
  if (mapped) return IPV4.test(mapped) ? mapped : ''
  if (IPV4.test(candidate)) return candidate
  if (!candidate.includes(':') || !/^[0-9a-f:.]+$/.test(candidate)) return ''
  try {
    const hostname = new URL(`http://[${candidate}]/`).hostname
    const canonical = hostname.slice(1, -1)
    const remapped = IPV4_MAPPED_IPV6.exec(canonical)?.[1]
    return remapped ?? canonical
  } catch {
    return ''
  }
}

async function readClientIp(response: Response) {
  if (!response.ok) return ''
  const parsed = metaClientIpResponseSchema.safeParse(await response.json())
  return parsed.success ? normalizeMetaClientIp(parsed.data.client_ip_address) : ''
}

async function fetchEdgeClientIp(send: Send) {
  if (edgeUnavailable) return ''
  try {
    // CORS-simple request: POST without body or custom headers, so there is no
    // preflight. No credentials: the edge must never set or read cookies, so
    // Stape Cookie Keeper cannot touch _fbc/_fbp.
    const ip = await readClientIp(
      await send(META_EDGE_CLIENT_IP_URL, {
        cache: 'no-store',
        credentials: 'omit',
        method: 'POST',
        mode: 'cors',
        redirect: 'error',
        referrerPolicy: 'no-referrer',
        signal: AbortSignal.timeout(META_EDGE_CLIENT_IP_TIMEOUT_MS)
      })
    )
    if (!ip) edgeUnavailable = true
    return ip
  } catch {
    edgeUnavailable = true
    return ''
  }
}

async function fetchSameOriginClientIp(send: Send, consent: unknown) {
  try {
    return await readClientIp(
      await send(META_SAME_ORIGIN_CLIENT_IP_URL, {
        body: JSON.stringify({ consent }),
        cache: 'no-store',
        credentials: 'same-origin',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        },
        keepalive: true,
        method: 'POST',
        signal: AbortSignal.timeout(META_SAME_ORIGIN_CLIENT_IP_TIMEOUT_MS)
      })
    )
  } catch {
    return ''
  }
}

/**
 * The public IPv6 held by the browser's own `_fbi` cookie, without the
 * Parameter Builder appendix, or '' when it holds IPv4 or nothing usable.
 * The SDK writes `_fbi` as `<ip>.<appendix>`; an IPv6 has no dots of its own.
 */
export function persistedPublicMetaIpv6(fbi: string | undefined): string {
  const candidate = fbi?.trim().split('.', 1)[0] ?? ''
  if (!candidate.includes(':')) return ''
  const ip = normalizeMetaClientIp(candidate)
  return GLOBAL_UNICAST_IPV6.test(ip) && !DOCUMENTATION_IPV6.test(ip) ? ip : ''
}

function readFbiCookie(): string | undefined {
  if (typeof document === 'undefined') return undefined
  let value: string | undefined
  for (const entry of document.cookie.split(/;\s*/)) {
    if (!entry.startsWith('_fbi=')) continue
    try {
      value = decodeURIComponent(entry.slice(5))
    } catch { /* Ignore a malformed cookie; never synthesize an address. */ }
  }
  return value
}

/**
 * Consent-gated getIpFn source for the Meta Parameter Builder. Prefers the
 * dual-stack edge echo (observes IPv6). When the edge gives no answer, the
 * public IPv6 this browser already holds in `_fbi` (at most one day old, the
 * SDK's cookie lifetime) beats the IPv4-only same-origin lookup: the SDK
 * overwrites `_fbi` with whatever is returned here, so falling back to IPv4
 * would erase a valid IPv6 that Meta's Pixel still observes. This matches the
 * Parameter Builder's own rule that a browser-collected IPv6 beats the request
 * IPv4. An address the edge did observe, IPv4 included, always wins.
 * Returns '' when nothing usable is available.
 */
export async function fetchMetaClientIp(
  consent: { marketing?: string },
  send: Send = (input, init) => fetch(input, init),
  readPersistedFbi: ReadPersistedFbi = readFbiCookie
): Promise<string> {
  if (consent.marketing !== 'granted') return ''
  return (
    (await fetchEdgeClientIp(send)) ||
    persistedPublicMetaIpv6(readPersistedFbi()) ||
    (await fetchSameOriginClientIp(send, consent))
  )
}

/** Test-only reset of the per-document edge failure flag. */
export function resetMetaEdgeClientIpForTests() {
  edgeUnavailable = false
}
