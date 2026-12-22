// Speiler storefrontens kanoniske hendelser til Microsoft Clarity med samme navn som Meta
// får (prefiks utekos_), slik at opptak, filtre og trakter i Clarity bruker de samme
// signalene som Meta-målgruppene. Navnene følger Meta-mappingen i
// Team-Kelc-AS/utekos-tracking-backend src/lib/analytics/eventCatalog.ts.
//
// Clarity client API (https://learn.microsoft.com/clarity/setup-and-installation/clarity-api):
//   clarity("event", name), clarity("set", key, value), clarity("identify", customId).
// Prefikset hindrer sammenblanding med Claritys automatiske smart events (f.eks. AddToCart),
// og Claritys egen «Begin checkout» utløses feilaktig av Klarna Express-widgeten.
//
// Clarity lastes av UET i web-GTM. Vi definerer aldri window.clarity selv, fordi en egen
// stub kan påvirke den lasteren. Kall før Clarity er lastet ventes i en kort, begrenset kø.

import { BROWSER_EXTERNAL_ID_PATTERN } from '@/lib/analytics/canonicalEventEnvelope'

export const CLARITY_EVENT_PREFIX = 'utekos_'
export const CLARITY_CHECKOUT_TAG = 'utekos_bc'

export const CLARITY_META_EVENT_NAMES = {
  view_item_list: 'ViewItemList',
  select_item: 'SelectItem',
  view_item: 'ViewContent',
  add_to_wishlist: 'AddToWishlist',
  add_to_cart: 'AddToCart',
  remove_from_cart: 'RemoveFromCart',
  view_cart: 'ViewCart',
  begin_checkout: 'InitiateCheckout',
  search: 'Search',
  generate_lead: 'Lead',
  form_start: 'FormStart',
  form_submit: 'FormSubmit',
  form_error: 'FormError',
  scroll_depth: 'LandingScrollDepth',
  view_category: 'ViewCategory',
  hero_interact: 'HeroInteract',
  interact_with_accordion: 'InteractWithAccordion',
  open_quick_view: 'OpenQuickView',
  variant_select: 'VariantSelect',
  size_guide_view: 'SizeGuideView',
  video_progress: 'VideoProgress',
} as const

type ClarityCall = (command: string, ...args: string[]) => unknown
export type ClarityTarget = { clarity?: unknown }
export type ClarityEventLike = {
  event_name: string
  event_id: string
  consent: { analytics: string }
  external_id?: string
}

const MAX_QUEUE = 64
const RETRY_MS = 500
const MAX_WAIT_MS = 15_000

function browserTarget(): ClarityTarget | undefined {
  return typeof window === 'undefined' ? undefined : (window as ClarityTarget)
}

export function clarityCallsFor(event: ClarityEventLike): string[][] {
  if (event.consent.analytics !== 'granted') return []
  const calls: string[][] = []
  // Samme pseudonyme førsteparts-ID som Meta får som external_id (finnes bare med
  // markedsføringssamtykke). Clarity hasher custom-id i nettleseren før sending.
  if (event.event_name === 'page_view' && event.external_id && BROWSER_EXTERNAL_ID_PATTERN.test(event.external_id))
    calls.push(['identify', event.external_id])
  const metaName = CLARITY_META_EVENT_NAMES[event.event_name as keyof typeof CLARITY_META_EVENT_NAMES]
  if (!metaName) return calls
  // Ordren bærer samme ID i cart-attributtet utekos_begin_checkout_event_id; taggen kobler
  // opptaket til ordren i knowledge-base (clarity.checkout_session_best).
  if (event.event_name === 'begin_checkout' && event.event_id)
    calls.push(['set', CLARITY_CHECKOUT_TAG, event.event_id])
  calls.push(['event', `${CLARITY_EVENT_PREFIX}${metaName}`])
  return calls
}

export function createClarityBridge(
  target: () => ClarityTarget | undefined = browserTarget,
  schedule: (run: () => void, ms: number) => unknown = (run, ms) => setTimeout(run, ms),
  now: () => number = () => Date.now(),
) {
  const queue: { args: string[]; at: number }[] = []
  let waiting = false

  function clarity(): ClarityCall | undefined {
    const value = target()?.clarity
    return typeof value === 'function' ? (value as ClarityCall) : undefined
  }

  function flush() {
    waiting = false
    const fn = clarity()
    const cutoff = now() - MAX_WAIT_MS
    while (queue.length && queue[0].at < cutoff) queue.shift()
    if (!queue.length) return
    if (!fn) {
      waiting = true
      schedule(flush, RETRY_MS)
      return
    }
    for (const { args } of queue.splice(0)) {
      try {
        fn(...(args as [string, ...string[]]))
      } catch {
        /* Clarity skal aldri kunne bryte sporingen. */
      }
    }
  }

  return function mirror(event: ClarityEventLike) {
    const calls = clarityCallsFor(event)
    if (!calls.length) return 0
    for (const args of calls) {
      queue.push({ args, at: now() })
      if (queue.length > MAX_QUEUE) queue.shift()
    }
    if (clarity()) flush()
    else if (!waiting) {
      waiting = true
      schedule(flush, RETRY_MS)
    }
    return calls.length
  }
}

export const mirrorToClarity = createClarityBridge()
