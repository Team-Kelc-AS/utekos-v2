import * as z from '@/lib/validation/zodMini'
import type { CanonicalEventEnvelope } from '@/lib/analytics/canonicalEventEnvelope'
import { isTrackingOrigin, productionTrackingEnabled } from './environment'
import { browserHasInternalTrafficCookie } from './internalTrafficCookie'

const eventNames = {
  page_view: 'page_viewed',
  view_item: 'contents_viewed',
  add_to_cart: 'items_added',
  begin_checkout: 'checkout_started'
} as const

type EventName = typeof eventNames[keyof typeof eventNames]
type Content = { id?: string; group_id?: string; quantity: number; amount?: number; content_type: 'product' }
type Measurement = {
  id: string
  name: EventName
  data: { type: 'contents'; amount?: number; currency?: 'NOK'; contents?: Content[] }
}
type Pixel = {
  (command: 'consent', allowed: boolean): void
  (command: 'init', options: { pixelId: string }): void
  (command: 'measure', name: EventName, data: Measurement['data'], options: { event_id: string }): void
}
type PixelWindow = Window & {
  Cookiebot?: { hasResponse?: boolean; consent?: { marketing?: boolean; method?: string } }
  oaiq?: Pixel
}

const commerceSchema = z.object({
  currency: z.string(),
  gross_value: z.number(),
  items: z.array(z.object({
    variant_id: z.string(),
    product_id: z.string(),
    quantity: z.number().check(z.int(), z.gt(0)),
    gross_unit_price: z.number()
  })).check(z.minLength(1))
})

let verifiedFeedVariantIds: ReadonlySet<string> | undefined

function getVerifiedFeedVariantIds() {
  return verifiedFeedVariantIds ??= new Set(
    (process.env.NEXT_PUBLIC_OPENAI_ADS_CATALOG_VARIANT_IDS ?? '').split(',')
      .map(value => value.trim()).filter(value => /^\d+$/.test(value))
  )
}

function shopifyId(value: string, resource: 'Product' | 'ProductVariant') {
  const prefix = `gid://shopify/${resource}/`
  const id = value.startsWith(prefix) ? value.slice(prefix.length) : value
  return /^\d+$/.test(id) ? id : undefined
}

function nokMinorUnits(value: number) {
  const scaled = value * 100
  const rounded = Math.round(scaled)
  return value >= 0 && Number.isSafeInteger(rounded) &&
    Math.abs(scaled - rounded) <= Math.min(0.000001, scaled * Number.EPSILON * 2) ?
      rounded : undefined
}

type CanonicalPixelInput = CanonicalEventEnvelope & { custom_data?: unknown }

export function projectOpenAiAdsPixelEvent(event: CanonicalPixelInput): Measurement | undefined {
  const name = event.event_name
  if (name === 'page_view') {
    return { id: event.event_id, name: eventNames[name], data: { type: 'contents' } }
  }
  if (name !== 'view_item' && name !== 'add_to_cart' && name !== 'begin_checkout') return
  const parsed = commerceSchema.safeParse(event.custom_data)
  if (!parsed.success) return
  const commerce = parsed.data
  const amount = commerce.currency === 'NOK' ? nokMinorUnits(commerce.gross_value) : undefined
  const feedIds = getVerifiedFeedVariantIds()
  const contents: Content[] = commerce.items.map(item => {
    const variantId = shopifyId(item.variant_id, 'ProductVariant')
    const id = variantId && feedIds.has(variantId) ? variantId : undefined
    const groupId = shopifyId(item.product_id, 'Product')
    const price = amount === undefined ? undefined : nokMinorUnits(item.gross_unit_price)
    return {
      ...(id ? { id } : {}),
      ...(id && groupId ? { group_id: groupId } : {}),
      quantity: item.quantity,
      ...(price === undefined ? {} : { amount: price }),
      content_type: 'product'
    }
  })
  return {
    id: event.event_id,
    name: eventNames[name],
    data: { type: 'contents', contents, ...(amount === undefined ? {} : { amount, currency: 'NOK' }) }
  }
}

const CMP_EVENTS = ['CookiebotOnConsentReady', 'CookiebotOnAccept', 'CookiebotOnDecline']
const PUBLIC_PATH = /^(?:\/$|\/(?:produkter|kampanje|uteguiden|kategori|handlekurv|handlehjelp)(?:\/|$))/
const PRIVATE_PATH = /(?:^|\/)(?:identity|account|konto|kunde|ordre|order|checkout)(?:\/|$)/i
const MAX_PENDING_EVENTS = 32
const MAX_TRACKED_EVENTS = 512
const pending = new Map<string, Measurement>()
const sent = new Set<string>()
let ownedPixel: Pixel | undefined
let initialized = false
let consentEnabled = false
let grantedSince = Infinity
let loading = false
let listening = false

function allowed(window: PixelWindow) {
  return productionTrackingEnabled() && isTrackingOrigin(window.location.href) &&
    !browserHasInternalTrafficCookie(window.document.cookie) &&
    !/\b(?:OAI-SearchBot|GPTBot|ChatGPT-User)\b/i.test(window.navigator.userAgent) &&
    window.Cookiebot?.hasResponse === true && window.Cookiebot.consent?.method === 'explicit' &&
    window.Cookiebot.consent.marketing === true
}

function isPublicPath(window: PixelWindow) {
  return PUBLIC_PATH.test(window.location.pathname) && !PRIVATE_PATH.test(window.location.pathname)
}

function refreshConsent(window: PixelWindow) {
  const current = allowed(window)
  if (current && grantedSince === Infinity) grantedSince = Date.now()
  if (!current) grantedSince = Infinity
  if (!current || !isPublicPath(window)) pending.clear()
  if (ownedPixel && initialized && consentEnabled !== current) {
    ownedPixel('consent', current)
    consentEnabled = current
  }
  return current
}

function flush(window: PixelWindow, pixelId: string) {
  const pixel = ownedPixel
  if (!pixel || !refreshConsent(window) || !isPublicPath(window)) return
  if (!initialized) {
    pixel('init', { pixelId })
    pixel('consent', true)
    initialized = true
    consentEnabled = true
  }
  for (const [key, event] of pending) {
    pending.delete(key)
    pixel('measure', event.name, event.data, { event_id: event.id })
    sent.add(key)
    if (sent.size > MAX_TRACKED_EVENTS) {
      const oldest = sent.values().next().value
      if (oldest) sent.delete(oldest)
    }
  }
}

function enabled() {
  return process.env.NEXT_PUBLIC_OPENAI_ADS_PIXEL_ENABLED === 'true' &&
    process.env.NEXT_PUBLIC_OPENAI_ADS_AUTOMATIC_MATCHING_DISABLED === 'true'
}

export function syncOpenAiAdsPixelConsent() {
  if (!enabled() || typeof window === 'undefined' || !productionTrackingEnabled()) return
  const browser: PixelWindow = window
  if (!listening) {
    for (const eventName of CMP_EVENTS) {
      browser.addEventListener(eventName, () => refreshConsent(browser))
    }
    listening = true
  }
  refreshConsent(browser)
}

export function measureOpenAiAdsEvent(event: CanonicalPixelInput) {
  if (!enabled() || typeof window === 'undefined' ||
      event.environment !== 'production' || event.source !== 'web' ||
      event.consent.marketing !== 'granted') return
  const pixelId = process.env.NEXT_PUBLIC_OPENAI_ADS_PIXEL_ID?.trim()
  const browser: PixelWindow = window
  const occurredAt = Date.parse(event.event_time)
  if (!pixelId || !refreshConsent(browser) || !isPublicPath(browser) ||
      !Number.isFinite(occurredAt) || occurredAt < grantedSince) return
  const measurement = projectOpenAiAdsPixelEvent(event)
  if (!measurement) return
  const key = `${measurement.name}:${measurement.id}`
  if (sent.has(key) || pending.has(key) || pending.size >= MAX_PENDING_EVENTS) return
  // Another integration owns this SDK when it is already present.
  if (browser.oaiq && !ownedPixel && !loading) return
  pending.set(key, measurement)
  if (ownedPixel) {
    flush(browser, pixelId)
    return
  }
  if (loading) return
  loading = true
  // The documented loader queues SDK commands. Keep measurement events in our
  // own buffer so a withdrawal can discard them before the SDK becomes ready.
  type Bootstrap = Pixel & { q: unknown[][] }
  const bootstrap: Bootstrap = Object.assign(
    (...args: unknown[]) => { bootstrap.q.push(args) },
    { q: [] as unknown[][] }
  )
  const sdk = browser.document.createElement('script')
  sdk.async = true
  sdk.src = 'https://bzrcdn.openai.com/sdk/oaiq.min.js'
  bootstrap('consent', false)
  browser.oaiq = bootstrap
  sdk.onload = () => {
    loading = false
    if (!browser.oaiq || browser.oaiq === bootstrap) {
      if (browser.oaiq === bootstrap) delete browser.oaiq
      pending.clear()
      return
    }
    ownedPixel = browser.oaiq
    flush(browser, pixelId)
  }
  sdk.onerror = () => {
    if (browser.oaiq === bootstrap) delete browser.oaiq
    pending.clear()
    loading = false
    sdk.remove()
  }
  browser.document.head.append(sdk)
}
