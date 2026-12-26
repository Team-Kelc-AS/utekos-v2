import { pageTypeFromUrl, productHandleFromUrl } from './pageType'

export type VercelEventData = Record<string, string | number | boolean>
export type VercelEvent = { name: string; data: VercelEventData }

type Fields = Record<string, unknown>
type Projection = (custom: Fields, event: Fields) => Record<string, unknown> | null

// Vercel rejects values above 255 characters.
const MAX_VALUE_LENGTH = 255
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

const isFields = (value: unknown): value is Fields =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const firstItem = (custom: Fields): Fields =>
  Array.isArray(custom.items) && isFields(custom.items[0]) ? custom.items[0] : {}

const itemCount = (custom: Fields) =>
  Array.isArray(custom.items) ?
    custom.items.reduce<number>(
      (sum, item) => sum + (isFields(item) && typeof item.quantity === 'number' ? item.quantity : 0),
      0
    )
  : undefined

const product = (custom: Fields) => {
  const { item_name, item_variant, product_handle } = firstItem(custom)
  return { item_name, item_variant, product_handle }
}

const amount = ({ currency, value }: Fields) => ({ currency, value })

/**
 * Every field that may leave the canonical payload, one line per event. Names
 * are the ones our own event log uses. Customer, order, cart, checkout and
 * browser IDs are never listed here.
 */
const projections = {
  view_item: custom => ({
    ...amount(custom),
    ...product(custom),
    available_for_sale: firstItem(custom).available_for_sale
  }),
  // Each turn of the 3D model is one event in our own log. Only a turn that
  // opens the page view is sent; every button press is.
  hero_interact: custom =>
    String(custom.cta_id).endsWith('_rotate_drag') && custom.click_sequence !== 1 ?
      null
    : { cta_id: custom.cta_id, click_sequence: custom.click_sequence },
  interact_with_accordion: custom => ({
    accordion_id: custom.accordion_id,
    interaction_sequence: custom.interaction_sequence,
    ...product(custom)
  }),
  view_category: custom => ({ category_id: custom.category_id }),
  select_item: custom => ({ item_list_id: custom.item_list_id, ...product(custom) }),
  variant_select: (custom, event) => ({
    item_variant: custom.item_variant,
    availability: custom.availability,
    product_handle: productHandleFromUrl(event.page_url)
  }),
  size_guide_to_variant: (custom, event) => ({
    guide_id: custom.guide_id,
    product_handle: productHandleFromUrl(event.page_url)
  }),
  size_guide_view: (custom, event) => ({
    guide_id: custom.guide_id,
    open_sequence: custom.open_sequence,
    product_handle: productHandleFromUrl(event.page_url)
  }),
  view_cart: custom => ({
    ...amount(custom), item_count: itemCount(custom),
    open_reason: ['manual', 'after_add', 'after_change', 'unknown'].includes(String(custom.open_reason))
      ? custom.open_reason : undefined
  }),
  select_promotion: custom => ({
    promotion_id: custom.promotion_id,
    creative_name: custom.creative_name,
    creative_slot: custom.creative_slot
  }),
  remove_from_cart: custom => ({ ...amount(custom), ...product(custom) }),
  form_error: custom => ({ form_id: custom.form_id, error_category: custom.error_category }),
  form_submit: custom => ({ form_id: custom.form_id, result: custom.result }),
  add_to_wishlist: custom => ({ ...amount(custom), ...product(custom) })
} satisfies Record<string, Projection>

export type VercelInteractionEventName = keyof typeof projections

const operations: ReadonlyMap<string, VercelInteractionEventName> = new Map(
  (Object.keys(projections) as VercelInteractionEventName[]).map(name => [
    `/api/events/${name.replaceAll('_', '-')}`,
    name
  ])
)

export function interactionEventName(operation: string) {
  return operations.get(operation)
}

function plainValues(values: Record<string, unknown>): VercelEventData {
  const data: VercelEventData = {}
  for (const [key, value] of Object.entries(values)) {
    if (typeof value === 'string' && value) data[key] = value.slice(0, MAX_VALUE_LENGTH)
    else if (typeof value === 'boolean') data[key] = value
    else if (typeof value === 'number' && Number.isFinite(value)) data[key] = value
  }
  return data
}

/** The event ID links the Vercel copy to the same event in our own log. */
export function vercelEventId(event: { event_id?: unknown }): { event_id?: string } {
  return typeof event.event_id === 'string' && UUID.test(event.event_id) ?
      { event_id: event.event_id }
    : {}
}

export function vercelInteractionEvent(
  name: VercelInteractionEventName,
  event: unknown
): VercelEvent | null {
  if (!isFields(event) || event.event_name !== name || !isFields(event.custom_data)) return null
  if (!isFields(event.consent) || event.consent.analytics !== 'granted') return null
  const values = (projections[name] as Projection)(event.custom_data, event)
  if (!values) return null
  return {
    name,
    data: plainValues({
      ...vercelEventId(event),
      page_type: pageTypeFromUrl(event.page_url),
      ...values
    })
  }
}
