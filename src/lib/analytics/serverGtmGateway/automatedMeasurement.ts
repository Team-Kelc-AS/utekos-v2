import { isMetaNetworkIp } from '@/lib/tracking/metaNetwork'

// Same rule as `isAutomatedUserAgent` in utekos-tracking-backend, except that
// CUBOT is a phone brand. Google-Ads-Conversions is left out on purpose: Google
// does not document it, and it may be how Google confirms a conversion tag.
const AUTOMATED_USER_AGENT =
  /(?<!cu)bot|spider|crawler|headless|lighthouse|synthetic|facebookexternalhit|meta-(?:external|webindexer)|google-inspectiontool|googleother|google-agent|feedfetcher|mediapartners-google|google-read-aloud|google-site-verification|playwright|curl\/|wget\//i

/** Robots by name, and Meta's own network, whose robots use ordinary phone names. */
export function isAutomatedVisit(
  userAgent: string | null,
  clientIp: string | null
) {
  return AUTOMATED_USER_AGENT.test(userAgent ?? '') || isMetaNetworkIp(clientIp)
}

/**
 * Google's tag and tag-diagnostics paths (`/fps/`), scripts and the service
 * worker pass, everything else reports a hit. The container also sends GA4 hits
 * as GET, so the method alone cannot tell.
 */
export function isMeasurementRequest(method: string, pathname: string) {
  if (pathname.startsWith('/fps/')) return false
  if (method === 'POST') return true
  if (method !== 'GET') return false
  return !(
    pathname === '/' ||
    pathname.endsWith('.js') ||
    pathname === '/gtag/js' ||
    pathname.startsWith('/_/service_worker/')
  )
}
