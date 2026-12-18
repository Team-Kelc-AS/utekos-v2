import { z } from 'zod'

const serverGtmPathSchema = z
  .array(
    z
      .string()
      .min(1)
      .max(256)
      .refine(
        segment =>
          segment !== '.' &&
          segment !== '..' &&
          !segment.includes('/') &&
          !segment.includes('\\')
      )
  )
  .max(32)
  .refine(segments => segments.join('/').length <= 2048)

const SERVER_GTM_ORIGIN = 'https://edge.utekos.no'
const CANONICAL_GOOGLE_TAG_ID = 'GT-MKRLF5WK'
const GA4_DESTINATION_ID = 'G-FCES3L0M9M'
// Container-level FPS XOR key for GTM-5TWMJQFP used by Google Tag's Of(query, key) obfuscation.
const FPS_XOR_KEY = Buffer.from(
  'NTd8dyMbSJBGxzRssR-UvZH9YKh3lyVDg9I8jElN5oo',
  'base64url'
)

function decodeGtmFpsOpaqueQuery(segment: string): URLSearchParams | null {
  if (!/^[A-Za-z0-9_-]{24,128}$/.test(segment)) return null
  const encoded = Buffer.from(segment, 'base64url')
  if (encoded.length < 10) return null
  const decoded = Buffer.alloc(encoded.length)
  for (let i = 0; i < encoded.length; i += 1) {
    decoded[i] = encoded[i] ^ FPS_XOR_KEY[i % FPS_XOR_KEY.length]
  }
  const inner = decoded.subarray(2, decoded.length - 2).toString('utf8')
  if (!inner.startsWith('?id=')) return null
  return new URLSearchParams(inner.slice(1))
}

export function buildServerGtmUpstreamUrl(
  path: unknown,
  search: string
) {
  const parsedPath = serverGtmPathSchema.safeParse(path ?? [])
  if (!parsedPath.success) return null

  // Web GTM v178 requests child destination G-FCES3L0M9M via /fps/<container>/<xor>,
  // which Google 404s unless requested via the parent Google Tag GT-MKRLF5WK.
  if (
    parsedPath.data.length === 3 &&
    parsedPath.data[0] === 'fps' &&
    /^[A-Za-z0-9_-]+$/.test(parsedPath.data[1])
  ) {
    const decodedParams = decodeGtmFpsOpaqueQuery(parsedPath.data[2])
    if (decodedParams?.get('id') === GA4_DESTINATION_ID) {
      decodedParams.set('id', CANONICAL_GOOGLE_TAG_ID)
      const extraParams = new URLSearchParams(
        search.startsWith('?') ? search.slice(1) : search
      )
      extraParams.forEach((value, key) => {
        if (!decodedParams.has(key)) decodedParams.set(key, value)
      })
      const rewritten = new URL(
        `/fps/${encodeURIComponent(parsedPath.data[1])}/`,
        SERVER_GTM_ORIGIN
      )
      rewritten.search = `?${decodedParams.toString()}`
      return rewritten
    }
  }

  const encodedPath = parsedPath.data
    .map(segment => encodeURIComponent(segment))
    .join('/')
  const url = new URL(
    encodedPath ? `/${encodedPath}` : '/',
    SERVER_GTM_ORIGIN
  )
  url.search = search
  // Next.js strips the trailing slash, but Stape uses it to route the tag bootstrap.
  if (/^\/fps\/[A-Za-z0-9_-]+$/.test(url.pathname) && url.searchParams.has('id')) {
    url.pathname += '/'
  }
  if (
    (url.pathname === '/gtag/js' || /^\/fps\/[A-Za-z0-9_-]+\/$/.test(url.pathname)) &&
    url.searchParams.get('id') === GA4_DESTINATION_ID
  ) {
    url.searchParams.set('id', CANONICAL_GOOGLE_TAG_ID)
  }

  return url
}
