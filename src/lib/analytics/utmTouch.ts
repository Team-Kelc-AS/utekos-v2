import type { ConsentSnapshot } from './canonicalEventEnvelope'

// The latest campaign-labelled visit (newsletter, partner link, ad) is kept as
// one first-party touch. Order attributes and the campaign funnel read this
// server-side, so the label survives internal navigation and cart reloads.
export const UTM_TOUCH_COOKIE = 'utekos_utm_v1'
export const UTM_TOUCH_MAX_AGE_SECONDS = 90 * 24 * 60 * 60

export const UTM_PARAMETERS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'utm_term'
] as const

export type UtmParameter = (typeof UTM_PARAMETERS)[number]
export type UtmTouch = Partial<Record<UtmParameter, string>>
export type UtmTouchCookieChange =
  | { action: 'set'; value: string }
  | { action: 'clear' }

const MAX_VALUE_LENGTH = 200
const MAX_SERIALIZED_LENGTH = 1500
// A paid click without campaign labels is a new touch. The previous label must
// not be credited for it.
const TOUCH_BOUNDARY_PARAMETERS = [
  'dclid',
  'epik',
  'fbclid',
  'gbraid',
  'gclid',
  'msclkid',
  'sc_click_id',
  'ScCid',
  'ttclid',
  'twclid',
  'wbraid'
] as const

export function utmValue(value: string | null | undefined): string | undefined {
  if (typeof value !== 'string') return undefined
  const trimmed = value.trim()
  if (!trimmed || trimmed.length > MAX_VALUE_LENGTH) return undefined
  // An @ indicates an e-mail address. Personal data is never a campaign label.
  if (/[\p{Cc}@]/u.test(trimmed)) return undefined
  return trimmed
}

export function readUtmTouch(searchParams: URLSearchParams): UtmTouch | undefined {
  const touch: UtmTouch = {}
  for (const key of UTM_PARAMETERS) {
    const value = utmValue(searchParams.get(key))
    if (value) touch[key] = value
  }
  return Object.keys(touch).length > 0 ? touch : undefined
}

export function serializeUtmTouch(touch: UtmTouch): string | undefined {
  const params = new URLSearchParams()
  for (const key of UTM_PARAMETERS) {
    const value = touch[key]
    if (value) params.set(key, value)
  }
  const serialized = params.toString()
  return serialized && serialized.length <= MAX_SERIALIZED_LENGTH ?
      serialized
    : undefined
}

export function parseUtmTouchCookie(value: string | undefined): UtmTouch | undefined {
  if (!value || value.length > MAX_SERIALIZED_LENGTH) return undefined
  return readUtmTouch(new URLSearchParams(value))
}

export function readUtmTouchFromCookieHeader(cookieHeader: string | null | undefined): UtmTouch | undefined {
  if (!cookieHeader) return undefined
  for (const part of cookieHeader.split(';')) {
    const separator = part.indexOf('=')
    if (separator < 0 || part.slice(0, separator).trim() !== UTM_TOUCH_COOKIE) continue
    try {
      return parseUtmTouchCookie(decodeURIComponent(part.slice(separator + 1).trim()))
    } catch {
      return undefined
    }
  }
  return undefined
}

export function readUtmTouchFromAttributes(
  attributes: ReadonlyArray<{ key: string; value: string }>
): UtmTouch | undefined {
  const params = new URLSearchParams()
  for (const { key, value } of attributes) {
    if ((UTM_PARAMETERS as readonly string[]).includes(key) && value) params.set(key, value)
  }
  return readUtmTouch(params)
}

// Web Analytics allows two custom properties per event on Pro, so the funnel
// step is the event name and the properties identify partner and mailing.
export const CAMPAIGN_FUNNEL_EVENTS = {
  add_to_cart: 'campaign_add_to_cart',
  begin_checkout: 'campaign_begin_checkout',
  purchase: 'campaign_purchase'
} as const

export function campaignFunnelProperties(
  touch: Pick<UtmTouch, 'utm_source' | 'utm_campaign'> | undefined
): { utm_source?: string; utm_campaign?: string } | undefined {
  const source = utmValue(touch?.utm_source)
  const campaign = utmValue(touch?.utm_campaign)
  if (!source && !campaign) return undefined
  return {
    ...(source ? { utm_source: source } : {}),
    ...(campaign ? { utm_campaign: campaign } : {})
  }
}

export function permitsUtmAttribution(
  consent: Pick<ConsentSnapshot, 'analytics' | 'marketing'>
): boolean {
  return consent.analytics === 'granted' || consent.marketing === 'granted'
}

export function resolveUtmTouchCookieChange(
  url: URL,
  currentCookie: string | undefined,
  consent: Pick<ConsentSnapshot, 'analytics' | 'marketing'>
): UtmTouchCookieChange | null {
  const hasCookie = currentCookie !== undefined
  if (!permitsUtmAttribution(consent)) return hasCookie ? { action: 'clear' } : null

  const touch = readUtmTouch(url.searchParams)
  const value = touch ? serializeUtmTouch(touch) : undefined
  if (value) return { action: 'set', value }

  const startsNewTouch =
    touch !== undefined ||
    TOUCH_BOUNDARY_PARAMETERS.some(parameter => url.searchParams.has(parameter))
  return hasCookie && startsNewTouch ? { action: 'clear' } : null
}

// Shopify keeps omitted cart keys, so every key is written: a stale label from
// an earlier touch must not be combined with the current one.
export function utmTouchToShopifyAttributes(
  touch: UtmTouch | undefined,
  consent: Pick<ConsentSnapshot, 'analytics' | 'marketing'>
): { key: UtmParameter; value: string }[] {
  const permitted = permitsUtmAttribution(consent)
  return UTM_PARAMETERS.map(key => ({
    key,
    value: permitted ? (touch?.[key] ?? '') : ''
  }))
}

// Web Analytics reads campaign labels from the page URL. Keep only validated
// UTM labels; click IDs, discount codes and other parameters stay removed.
export function withUtmQueryOnly(value: string): string {
  if (!value) return value
  try {
    const url = new URL(value)
    const touch = readUtmTouch(url.searchParams)
    const query = touch ? serializeUtmTouch(touch) : undefined
    return `${url.origin}${url.pathname}${query ? `?${query}` : ''}`
  } catch {
    return ''
  }
}
