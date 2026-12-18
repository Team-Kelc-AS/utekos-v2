import { isValidMetaFbclid } from './metaFbclid'

/**
 * Carries a Meta ad click from the Facebook/Instagram in-app browser to the
 * visitor's own browser.
 *
 * The in-app browser has its own cookie jar. When a visitor taps "Open in
 * Safari/Chrome" after browsing a few pages, the original `?fbclid=` is gone
 * from the URL and the new browser never sees the click. While the in-app
 * browser shows a page without `fbclid`, the storefront keeps the click in
 * `utk_fbclid`. When that URL is opened in another browser, the proxy turns it
 * back into the original `fbclid` (one redirect), so the normal landing chain
 * (Proxy + Parameter Builder) records the same click there. `utk_handoff=1`
 * marks that landing so it can be told apart from a fresh ad click.
 *
 * Tracking code must never see `utk_fbclid`: use `withoutMetaClickHandoff`
 * for every URL that is compared or reported.
 */
export const META_CLICK_HANDOFF_PARAM = 'utk_fbclid'
export const META_CLICK_HANDOFF_TS_PARAM = 'utk_fbc_ts'
export const META_CLICK_HANDOFF_MARKER = 'utk_handoff'

const IN_APP_BROWSER = /\b(?:FBAN|FBAV|FB_IAB|FBIOS|Instagram)\b|\[FB/u
const HANDOFF_STRIP_KEYS = new Set([
  META_CLICK_HANDOFF_PARAM,
  META_CLICK_HANDOFF_TS_PARAM
])

function isValidHandoffTimestamp(value: number | undefined): value is number {
  return (
    typeof value === 'number' &&
    Number.isSafeInteger(value) &&
    value >= 1_000_000_000_000 &&
    value <= 9_999_999_999_999
  )
}

function parseHandoffTimestampParam(value: string | null): number | undefined {
  if (!value || !/^\d{13}$/.test(value)) return undefined
  const parsed = Number(value)
  return isValidHandoffTimestamp(parsed) ? parsed : undefined
}

export function isMetaInAppBrowser(userAgent: string | null | undefined) {
  return Boolean(userAgent && IN_APP_BROWSER.test(userAgent))
}

function hasQueryKey(url: URL, key: string) {
  return url.search.length > 1 && url.searchParams.has(key)
}

/** Removes `utk_fbclid` and `utk_fbc_ts` and leaves every other query byte unchanged. */
export function withoutMetaClickHandoff(href: string): string {
  if (
    !href.includes(META_CLICK_HANDOFF_PARAM) &&
    !href.includes(META_CLICK_HANDOFF_TS_PARAM)
  ) {
    return href
  }
  let url: URL
  try {
    url = new URL(href)
  } catch {
    return href
  }
  if (
    !hasQueryKey(url, META_CLICK_HANDOFF_PARAM) &&
    !hasQueryKey(url, META_CLICK_HANDOFF_TS_PARAM)
  ) {
    return href
  }
  const kept = url.search.slice(1).split('&').filter(part => {
    if (!part) return false
    const separator = part.indexOf('=')
    const key = separator < 0 ? part : part.slice(0, separator)
    return !HANDOFF_STRIP_KEYS.has(key)
  })
  return `${url.origin}${url.pathname}${kept.length ? `?${kept.join('&')}` : ''}${url.hash}`
}

/** Strips the handoff keys from a `URLSearchParams.toString()` value. */
export function searchWithoutMetaClickHandoff(search: string): string {
  if (
    !search.includes(META_CLICK_HANDOFF_PARAM) &&
    !search.includes(META_CLICK_HANDOFF_TS_PARAM)
  ) {
    return search
  }
  return search.split('&').filter(part =>
    part && !HANDOFF_STRIP_KEYS.has(part.split('=', 1)[0] ?? '')
  ).join('&')
}

/**
 * The in-app URL that should carry the click, or null when nothing changes:
 * outside an in-app browser, without a usable click, when the URL already
 * shows `fbclid` (it travels by itself) or already carries this click.
 */
export function metaClickHandoffHref(input: {
  fbclid: string | undefined
  fbcCreatedAtMs?: number | undefined
  href: string
  userAgent: string | null | undefined
}): string | null {
  if (!isMetaInAppBrowser(input.userAgent) || !isValidMetaFbclid(input.fbclid)) {
    return null
  }
  let url: URL
  try {
    url = new URL(input.href)
  } catch {
    return null
  }
  if (hasQueryKey(url, 'fbclid')) return null
  const ts = isValidHandoffTimestamp(input.fbcCreatedAtMs) ?
    String(input.fbcCreatedAtMs)
  : undefined
  const existingClick = url.searchParams.get(META_CLICK_HANDOFF_PARAM)
  const existingTs = url.searchParams.get(META_CLICK_HANDOFF_TS_PARAM) ?? undefined
  if (existingClick === input.fbclid && existingTs === ts) return null
  const base = new URL(withoutMetaClickHandoff(url.href))
  const separator = base.search.length > 1 ? '&' : '?'
  const tsSuffix = ts ? `&${META_CLICK_HANDOFF_TS_PARAM}=${ts}` : ''
  return `${base.origin}${base.pathname}${base.search}${separator}${META_CLICK_HANDOFF_PARAM}=${encodeURIComponent(input.fbclid)}${tsSuffix}${base.hash}`
}

/**
 * Proxy side: a document request with `utk_fbclid` from a browser that is not
 * the in-app browser becomes the same page with the original `fbclid` (and its
 * original click timestamp `utk_fbc_ts` when present).
 * Returns null when no redirect is needed. In the in-app browser (a reload)
 * the URL is left alone; the storefront ignores the keys there.
 */
export function metaClickHandoffRedirect(
  url: URL,
  userAgent: string | null | undefined
): URL | null {
  if (!hasQueryKey(url, META_CLICK_HANDOFF_PARAM)) return null
  if (isMetaInAppBrowser(userAgent)) return null
  const fbclid = url.searchParams.get(META_CLICK_HANDOFF_PARAM) ?? undefined
  const handoffTs = parseHandoffTimestampParam(
    url.searchParams.get(META_CLICK_HANDOFF_TS_PARAM)
  )
  const target = new URL(withoutMetaClickHandoff(url.href))
  if (isValidMetaFbclid(fbclid) && !hasQueryKey(target, 'fbclid')) {
    const separator = target.search.length > 1 ? '&' : '?'
    const tsSuffix =
      handoffTs !== undefined ?
        `&${META_CLICK_HANDOFF_TS_PARAM}=${handoffTs}`
      : ''
    return new URL(
      `${target.origin}${target.pathname}${target.search}${separator}fbclid=${encodeURIComponent(fbclid)}&${META_CLICK_HANDOFF_MARKER}=1${tsSuffix}${target.hash}`
    )
  }
  return target
}
