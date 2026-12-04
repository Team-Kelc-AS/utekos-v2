import type { ConsentSnapshot } from './canonicalEventEnvelope'

// Campaign-labelled visits (newsletter, partner link, ad) are kept first-party
// as two touches: the first way in and the latest way in. Neither replaces the
// other, and visits without labels (direct, organic, click-ID-only) change
// nothing. Order attributes and the campaign funnel read this server-side.
export const UTM_TOUCH_COOKIE = 'utekos_utm_v2'
// Single latest-touch cookie written 2026-12-03 to 2026-12-04; read and migrated.
export const LEGACY_UTM_TOUCH_COOKIE = 'utekos_utm_v1'
export const UTM_TOUCH_MAX_AGE_SECONDS = 90 * 24 * 60 * 60
const TOUCH_WINDOW_MS = UTM_TOUCH_MAX_AGE_SECONDS * 1000

export const UTM_PARAMETERS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'utm_term'
] as const
const CORE_UTM_PARAMETERS = ['utm_source', 'utm_medium', 'utm_campaign'] as const

export type UtmParameter = (typeof UTM_PARAMETERS)[number]
export type UtmTouch = Partial<Record<UtmParameter, string>>
export type StoredUtmTouch = { labels: UtmTouch; at?: string }
export type UtmTouches = { first: StoredUtmTouch; last: StoredUtmTouch }
export type UtmTouchCookieChange = {
  value?: string
  clear: boolean
  clearLegacy: boolean
}

const MAX_VALUE_LENGTH = 200
const MAX_LEGACY_SERIALIZED_LENGTH = 1500
const MAX_SERIALIZED_LENGTH = 1800
const ISO_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/

export function utmValue(value: string | null | undefined): string | undefined {
  if (typeof value !== 'string') return undefined
  const trimmed = value.trim()
  if (!trimmed || trimmed.length > MAX_VALUE_LENGTH) return undefined
  // An @ indicates an e-mail address. Personal data is never a campaign label.
  if (/[\p{Cc}@]/u.test(trimmed)) return undefined
  return trimmed
}

function touchTime(value: string | null | undefined): string | undefined {
  return value && ISO_TIME.test(value) && Number.isFinite(Date.parse(value)) ?
      value
    : undefined
}

export function readUtmTouch(searchParams: URLSearchParams, prefix = ''): UtmTouch | undefined {
  const touch: UtmTouch = {}
  for (const key of UTM_PARAMETERS) {
    const value = utmValue(searchParams.get(`${prefix}${key}`))
    if (value) touch[key] = value
  }
  return Object.keys(touch).length > 0 ? touch : undefined
}

function writeLabels(
  params: URLSearchParams,
  touch: UtmTouch,
  prefix = '',
  keys: readonly UtmParameter[] = UTM_PARAMETERS
) {
  for (const key of keys) {
    const value = touch[key]
    if (value) params.set(`${prefix}${key}`, value)
  }
}

export function serializeUtmTouch(touch: UtmTouch): string | undefined {
  const params = new URLSearchParams()
  writeLabels(params, touch)
  const serialized = params.toString()
  return serialized && serialized.length <= MAX_LEGACY_SERIALIZED_LENGTH ?
      serialized
    : undefined
}

export function parseUtmTouchCookie(value: string | undefined): UtmTouch | undefined {
  if (!value || value.length > MAX_LEGACY_SERIALIZED_LENGTH) return undefined
  return readUtmTouch(new URLSearchParams(value))
}

// Long labels degrade instead of dropping a touch: content and term go first,
// on the first touch before the last.
export function serializeUtmTouches(touches: UtmTouches): string | undefined {
  const attempts: [readonly UtmParameter[], readonly UtmParameter[]][] = [
    [UTM_PARAMETERS, UTM_PARAMETERS],
    [CORE_UTM_PARAMETERS, UTM_PARAMETERS],
    [CORE_UTM_PARAMETERS, CORE_UTM_PARAMETERS]
  ]
  for (const [firstKeys, lastKeys] of attempts) {
    const params = new URLSearchParams()
    writeLabels(params, touches.first.labels, 'f_', firstKeys)
    if (touches.first.at) params.set('f_at', touches.first.at)
    writeLabels(params, touches.last.labels, 'l_', lastKeys)
    if (touches.last.at) params.set('l_at', touches.last.at)
    const serialized = params.toString()
    if (serialized.length <= MAX_SERIALIZED_LENGTH) return serialized
  }
  return undefined
}

function readStoredTouch(params: URLSearchParams, prefix: 'f_' | 'l_'): StoredUtmTouch | undefined {
  const labels = readUtmTouch(params, prefix)
  if (!labels) return undefined
  const at = touchTime(params.get(`${prefix}at`))
  return { labels, ...(at ? { at } : {}) }
}

export function parseUtmTouchesCookie(value: string | undefined): UtmTouches | undefined {
  if (!value || value.length > MAX_SERIALIZED_LENGTH) return undefined
  const params = new URLSearchParams(value)
  const last = readStoredTouch(params, 'l_')
  const first = readStoredTouch(params, 'f_')
  if (!last && !first) return undefined
  return { first: first ?? last!, last: last ?? first! }
}

function legacyTouches(value: string | undefined): UtmTouches | undefined {
  const labels = parseUtmTouchCookie(value)
  return labels ? { first: { labels }, last: { labels } } : undefined
}

function withinWindow(touch: StoredUtmTouch, now: Date): boolean {
  return !touch.at || now.getTime() - Date.parse(touch.at) <= TOUCH_WINDOW_MS
}

// A first touch older than the window no longer counts; the latest touch is
// then also the earliest one inside it.
export function effectiveUtmTouches(
  touches: UtmTouches | undefined,
  now = new Date()
): UtmTouches | undefined {
  if (!touches) return undefined
  return withinWindow(touches.first, now) ? touches : { first: touches.last, last: touches.last }
}

function readCookie(cookieHeader: string, name: string): string | undefined {
  for (const part of cookieHeader.split(';')) {
    const separator = part.indexOf('=')
    if (separator < 0 || part.slice(0, separator).trim() !== name) continue
    try {
      return decodeURIComponent(part.slice(separator + 1).trim())
    } catch {
      return undefined
    }
  }
  return undefined
}

export function readUtmTouches(cookies: {
  current?: string | undefined
  legacy?: string | undefined
}): UtmTouches | undefined {
  return parseUtmTouchesCookie(cookies.current) ?? legacyTouches(cookies.legacy)
}

export function readUtmTouchesFromCookieHeader(
  cookieHeader: string | null | undefined,
  now = new Date()
): UtmTouches | undefined {
  if (!cookieHeader) return undefined
  return effectiveUtmTouches(
    readUtmTouches({
      current: readCookie(cookieHeader, UTM_TOUCH_COOKIE),
      legacy: readCookie(cookieHeader, LEGACY_UTM_TOUCH_COOKIE)
    }),
    now
  )
}

export function permitsUtmAttribution(
  consent: Pick<ConsentSnapshot, 'analytics' | 'marketing'>
): boolean {
  return consent.analytics === 'granted' || consent.marketing === 'granted'
}

export function resolveUtmTouchCookieChange(
  url: URL,
  cookies: { current?: string | undefined; legacy?: string | undefined },
  consent: Pick<ConsentSnapshot, 'analytics' | 'marketing'>,
  now = new Date()
): UtmTouchCookieChange | null {
  const clearLegacy = cookies.legacy !== undefined
  if (!permitsUtmAttribution(consent)) {
    return cookies.current !== undefined || clearLegacy ? { clear: true, clearLegacy } : null
  }

  const existing = readUtmTouches(cookies)
  const labels = readUtmTouch(url.searchParams)
  let next: UtmTouches
  if (labels) {
    const touch = { labels, at: now.toISOString() }
    next = {
      first: existing && withinWindow(existing.first, now) ? existing.first : touch,
      last: touch
    }
  } else if (cookies.current === undefined && existing) {
    next = existing // Migrate the legacy single-touch cookie on the next visit.
  } else {
    return null
  }
  const value = serializeUtmTouches(next)
  // A touch too long to store never erases the touches already kept.
  return value ? { value, clear: false, clearLegacy } : null
}

export const UTM_ORDER_ATTRIBUTE_KEYS = [
  ...UTM_PARAMETERS,
  'last_utm_at',
  ...UTM_PARAMETERS.map(key => `first_${key}` as const),
  'first_utm_at'
] as const
export type UtmOrderAttributeKey = (typeof UTM_ORDER_ATTRIBUTE_KEYS)[number]

export function utmTouchesToAttributeMap(
  touches: UtmTouches | undefined
): Partial<Record<UtmOrderAttributeKey, string>> {
  if (!touches) return {}
  const map: Partial<Record<UtmOrderAttributeKey, string>> = {}
  for (const key of UTM_PARAMETERS) {
    if (touches.last.labels[key]) map[key] = touches.last.labels[key]
    if (touches.first.labels[key]) map[`first_${key}`] = touches.first.labels[key]
  }
  if (touches.last.at) map.last_utm_at = touches.last.at
  if (touches.first.at) map.first_utm_at = touches.first.at
  return map
}

// Last touch keeps the standard utm_* keys; the first touch is first_utm_*.
// Shopify keeps omitted cart keys, so a key is cleared only when the cart
// actually holds a value for it: orders without campaigns get no empty rows,
// and a stale label is never combined with the current touches.
export function utmTouchesToShopifyAttributes(
  touches: UtmTouches | undefined,
  consent: Pick<ConsentSnapshot, 'analytics' | 'marketing'>,
  existing?: ReadonlyArray<{ key: string; value: string }>
): { key: UtmOrderAttributeKey; value: string }[] {
  const desired = permitsUtmAttribution(consent) ? utmTouchesToAttributeMap(touches) : {}
  const held = existing && new Map(existing.map(attribute => [attribute.key, attribute.value]))
  return UTM_ORDER_ATTRIBUTE_KEYS.flatMap(key => {
    const value = desired[key]
    if (value) return [{ key, value }]
    return !held || held.get(key) ? [{ key, value: '' }] : []
  })
}

export function readUtmAttributesFromCart(
  attributes: ReadonlyArray<{ key: string; value: string }>
): Partial<Record<UtmOrderAttributeKey, string>> {
  const map: Partial<Record<UtmOrderAttributeKey, string>> = {}
  for (const { key, value } of attributes) {
    if (!(UTM_ORDER_ATTRIBUTE_KEYS as readonly string[]).includes(key)) continue
    const typed = key as UtmOrderAttributeKey
    const parsed = typed.endsWith('_at') ? touchTime(value) : utmValue(value)
    if (parsed) map[typed] = parsed
  }
  return map
}

// Web Analytics allows two custom properties per event on Pro, so the funnel
// step and touch role are the event name; the properties are partner and mailing.
export const CAMPAIGN_FUNNEL_EVENTS = {
  add_to_cart: 'campaign_add_to_cart',
  begin_checkout: 'campaign_begin_checkout',
  purchase: 'campaign_purchase'
} as const
export const FIRST_TOUCH_FUNNEL_EVENTS = {
  add_to_cart: 'campaign_first_add_to_cart',
  begin_checkout: 'campaign_first_begin_checkout',
  purchase: 'campaign_first_purchase'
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
