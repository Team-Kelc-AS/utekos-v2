import { isTrackingOrigin, productionTrackingEnabled } from './environment'
import { browserHasInternalTrafficCookie } from './internalTrafficCookie'

const PUBLIC_PATH = /^(?:\/$|\/(?:produkter|kampanje|uteguiden|kategori|handlekurv|handlehjelp)(?:\/|$))/
const PRIVATE_PATH = /(?:^|\/)(?:identity|account|konto|kunde|ordre|order|checkout|preferanser)(?:\/|$)/i
const sentKey = 'utekos:oa:reference'

// The raw query segment keeps OpenAI's opaque value byte-for-byte unchanged.
export function landingOpenAiAdsReference(location: Pick<Location, 'pathname' | 'search'>) {
  if (!PUBLIC_PATH.test(location.pathname) || PRIVATE_PATH.test(location.pathname)) return
  const parts = location.search.slice(1).split('&').filter(part => part.startsWith('oppref='))
  const value = parts.length === 1 ? parts[0]?.slice(7) : undefined
  return value && value.length <= 2048 && /^[^\s&#\u0000-\u001f]+$/u.test(value) ? value : undefined
}

// The Pixel captures oppref itself; the Conversions API needs the server to
// hold it. Every measured visitor forwards it, without an ad-specific choice.
export function captureOpenAiAdsReference() {
  if (typeof window === 'undefined' || process.env.NEXT_PUBLIC_VERCEL_ENV !== 'production' ||
      !productionTrackingEnabled() || !isTrackingOrigin(window.location.href) ||
      browserHasInternalTrafficCookie(window.document.cookie) ||
      /\b(?:OAI-SearchBot|GPTBot|ChatGPT-User)\b/i.test(window.navigator.userAgent)) return
  const oppref = landingOpenAiAdsReference(window.location)
  if (!oppref) return
  try {
    if (sessionStorage.getItem(sentKey) === oppref) return
    sessionStorage.setItem(sentKey, oppref)
  } catch {
    // Without session storage the server simply replaces the same reference.
  }
  void fetch('/api/observability/openai-choice', {
    method: 'POST', credentials: 'same-origin', cache: 'no-store', keepalive: true,
    referrerPolicy: 'origin', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ version: 3, oppref }),
    signal: AbortSignal.timeout(10000)
  }).catch(() => {
    try { sessionStorage.removeItem(sentKey) } catch { /* Retried on the next landing. */ }
  })
}
