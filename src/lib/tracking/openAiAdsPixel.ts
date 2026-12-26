import * as z from '@/lib/validation/zodMini'
import type { CanonicalEventEnvelope } from '@/lib/analytics/canonicalEventEnvelope'
import { isTrackingOrigin, productionTrackingEnabled } from './environment'
import { browserHasInternalTrafficCookie } from './internalTrafficCookie'
import { choiceChange, completeAction, ensurePixelGrant, pixelConfigured, type ProductAction } from './openAiAdsGrant'
import { hasSizeIntent } from './variant-selection'

type MeasurementAction = ProductAction | 'size_guide_to_variant'
const eventNames = {
  page_view: 'page_viewed',
  view_item: 'contents_viewed',
  add_to_cart: 'items_added',
  begin_checkout: 'checkout_started'
} as const

type EventName = typeof eventNames[keyof typeof eventNames] | 'custom' | 'lead_created'
// OpenAI supports group_id only in the Conversions API. The Pixel rejects the whole event.
type Content = { id?: string; quantity: number; amount?: number; content_type: 'product' }
type Match = NonNullable<NonNullable<Window['__utekosCustomerMatchingSnapshot']>['openAiAds']>
type Measurement = {
  id: string
  name: EventName
  data: { type: 'contents'; amount?: number; currency?: 'NOK'; contents?: Content[] } | { type: 'custom' | 'customer_action' }
  action?: MeasurementAction
}
type Pixel = {
  (command: 'consent', allowed: boolean): void
  (command: 'init', options: { pixelId: string } | {
    user: Pick<Match, 'email_sha256' | 'external_id_sha256'> | Record<string, never>
  }): void
  (command: 'measure', name: EventName, data: Measurement['data'], options: { event_id: string; opt_out: true; custom_event_name?: MeasurementAction }): void
}
type PixelWindow = Window & {
  oaiq?: Pixel
}

const commerceSchema = z.object({
  currency: z.string(),
  gross_value: z.number(),
  items: z.array(z.object({
    variant_id: z.string(),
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

function shopifyVariantId(value: string) {
  const prefix = 'gid://shopify/ProductVariant/'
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

function productAction(event: CanonicalPixelInput): ProductAction | undefined {
  const data = event.custom_data
  if (!data || typeof data !== 'object' || !event.page_url || !isTrackingOrigin(event.page_url)) return
  const path = new URL(event.page_url).pathname
  const product = path.startsWith('/produkter/')
  if (event.event_name === 'size_guide_view' && 'guide_id' in data &&
      ((product && data.guide_id === 'product-size-guide') ||
       (path === '/handlehjelp/storrelsesguide' && data.guide_id === 'storrelsesguide'))) return 'size_guide_view'
  if (!product) return
  if (event.event_name === 'interact_with_accordion' && 'interaction_type' in data &&
      data.interaction_type === 'open' && 'accordion_id' in data && data.accordion_id !== 'storrelser') return 'interact_with_accordion'
  if (event.event_name === 'variant_select' && 'interaction_id' in data &&
      typeof data.interaction_id === 'string' && hasSizeIntent(data.interaction_id)) return 'size_selected'
}

export function projectOpenAiAdsPixelEvent(event: CanonicalPixelInput): Measurement | undefined {
  const name = event.event_name
  if (name === 'page_view') {
    return { id: event.event_id, name: eventNames[name], data: { type: 'contents' } }
  }
  if (name !== 'view_item' && name !== 'add_to_cart' && name !== 'begin_checkout') {
    const action = name === 'size_guide_to_variant' && event.page_url &&
      isTrackingOrigin(event.page_url) && new URL(event.page_url).pathname.startsWith('/produkter/') ?
      'size_guide_to_variant' : productAction(event)
    if (action) return { id: event.event_id, name: 'custom', data: { type: 'custom' }, action }
    return
  }
  const parsed = commerceSchema.safeParse(event.custom_data)
  if (!parsed.success) return
  const commerce = parsed.data
  const amount = commerce.currency === 'NOK' ? nokMinorUnits(commerce.gross_value) : undefined
  const feedIds = getVerifiedFeedVariantIds()
  const contents: Content[] = commerce.items.map(item => {
    const variantId = shopifyVariantId(item.variant_id)
    const id = variantId && feedIds.has(variantId) ? variantId : undefined
    const price = amount === undefined ? undefined : nokMinorUnits(item.gross_unit_price)
    return {
      ...(id ? { id } : {}),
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

const CMP_EVENTS = [choiceChange, 'pageshow', 'focus', 'visibilitychange']
const PUBLIC_PATH = /^(?:\/$|\/(?:produkter|kampanje|uteguiden|kategori|handlekurv|handlehjelp)(?:\/|$))/
const PRIVATE_PATH = /(?:^|\/)(?:identity|account|konto|kunde|ordre|order|checkout|preferanser)(?:\/|$)/i
const MAX_PENDING_EVENTS = 32
const MAX_TRACKED_EVENTS = 512
const pending = new Map<string, Measurement & { match: Match | undefined }>()
const sent = new Set<string>()
let ownedPixel: Pixel | undefined
let initialized = false
let consentEnabled = false
let loading = false
let listening = false
let activeGrant: string | undefined
let expiryTimer: number | undefined
let activeMatch: Match | undefined

function currentMatch(browser: PixelWindow, at: number) {
  const profile = browser.__utekosCustomerMatchingSnapshot
  const match = profile?.openAiAds
  if (profile && match && at >= match.grantedAt && at < match.expiresAt &&
      Date.now() < match.expiresAt && profile.userData.email_sha256?.includes(match.email_sha256) &&
      /^[a-f0-9]{64}$/.test(match.email_sha256) && /^[a-f0-9]{64}$/.test(match.external_id_sha256)) {
    return match
  }
}

function updateMatch(pixel: Pixel, match: Match | undefined) {
  if (match === activeMatch) return
  pixel('init', { user: match ? {
    email_sha256: match.email_sha256, external_id_sha256: match.external_id_sha256
  } : {} })
  activeMatch = match
}

function clearMatch() {
  pending.clear()
  if (ownedPixel && initialized) updateMatch(ownedPixel, undefined)
}

function allowed(window: PixelWindow) {
  return productionTrackingEnabled() && isTrackingOrigin(window.location.href) &&
    !browserHasInternalTrafficCookie(window.document.cookie) &&
    !/\b(?:OAI-SearchBot|GPTBot|ChatGPT-User)\b/i.test(window.navigator.userAgent) &&
    isPublicPath(window)
}

function isPublicPath(window: PixelWindow) {
  return PUBLIC_PATH.test(window.location.pathname) && !PRIVATE_PATH.test(window.location.pathname)
}

function refreshConsent(window: PixelWindow) {
  const grant = allowed(window) ? ensurePixelGrant() : undefined
  const current = !!grant
  if (activeGrant !== grant?.leadId) {
    pending.clear()
    activeGrant = grant?.leadId
    window.clearTimeout(expiryTimer)
  }
  if (grant) {
    window.clearTimeout(expiryTimer)
    expiryTimer = window.setTimeout(() => refreshConsent(window), Math.min(2147483647, grant.expires - Date.now()))
  }
  if (ownedPixel && initialized && consentEnabled !== current) {
    if (!current) clearMatch()
    ownedPixel('consent', current)
    consentEnabled = current
  }
  return current
}

function flush(window: PixelWindow, pixelId: string) {
  const pixel = ownedPixel
  if (!pixel || !refreshConsent(window) || !isPublicPath(window)) return
  if (!initialized) {
    pixel('consent', true)
    pixel('init', { pixelId })
    initialized = true
    consentEnabled = true
  }
  for (const [key, event] of pending) {
    pending.delete(key)
    // Never apply an earlier account's identity to delayed or anonymous events.
    updateMatch(pixel, event.match === currentMatch(window, Date.now()) ? event.match : undefined)
    pixel('measure', event.name, event.data, {
      event_id: event.id, opt_out: true, ...(event.action ? { custom_event_name: event.action } : {})
    })
    sent.add(key)
    const lead = event.action && event.action !== 'size_guide_to_variant' && completeAction(event.action)
    if (lead) pixel('measure', 'lead_created', { type: 'customer_action' }, { event_id: lead, opt_out: true })
    if (sent.size > MAX_TRACKED_EVENTS) {
      const oldest = sent.values().next().value
      if (oldest) sent.delete(oldest)
    }
  }
}

export function syncOpenAiAdsPixelConsent() {
  if (!pixelConfigured || typeof window === 'undefined' || !productionTrackingEnabled()) return
  const browser: PixelWindow = window
  if (!listening) {
    for (const eventName of CMP_EVENTS) {
      browser.addEventListener(eventName, syncOpenAiAdsPixelConsent)
    }
    browser.addEventListener('utekos:customer-matching-changing', clearMatch)
    browser.addEventListener('utekos:matching-preferences-changing', clearMatch)
    listening = true
  }
  const pixelId = process.env.NEXT_PUBLIC_OPENAI_ADS_PIXEL_ID?.trim()
  if (pixelId && refreshConsent(browser)) loadPixel(browser, pixelId)
}

export function measureOpenAiAdsEvent(event: CanonicalPixelInput) {
  if (!pixelConfigured || typeof window === 'undefined' ||
      event.environment !== 'production' || event.source !== 'web' ||
      event.consent.marketing !== 'granted') return
  const pixelId = process.env.NEXT_PUBLIC_OPENAI_ADS_PIXEL_ID?.trim()
  const browser: PixelWindow = window
  const occurredAt = Date.parse(event.event_time)
  if (!pixelId || !refreshConsent(browser) || !isPublicPath(browser) ||
      !Number.isFinite(occurredAt)) return
  const measurement = projectOpenAiAdsPixelEvent(event)
  if (!measurement) return
  const key = `${measurement.name}:${measurement.id}`
  if (sent.has(key) || pending.has(key) || pending.size >= MAX_PENDING_EVENTS) return
  // Another integration owns this SDK when it is already present.
  if (browser.oaiq && !ownedPixel && !loading) return
  pending.set(key, { ...measurement, match: currentMatch(browser, occurredAt) })
  loadPixel(browser, pixelId)
}

function loadPixel(browser: PixelWindow, pixelId: string) {
  if (browser.oaiq && !ownedPixel && !loading) return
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
  browser.oaiq = bootstrap
  sdk.onload = () => {
    loading = false
    if (!browser.oaiq || browser.oaiq === bootstrap) {
      if (browser.oaiq === bootstrap) delete browser.oaiq
      pending.clear()
      return
    }
    ownedPixel = browser.oaiq
    if (!refreshConsent(browser)) {
      ownedPixel('consent', false)
      return
    }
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
