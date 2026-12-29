export const SNAPCHAT_CANONICAL_EVENT_MAP = {
  page_view: 'PAGE_VIEW',
  view_item: 'VIEW_CONTENT',
  view_item_list: 'LIST_VIEW',
  view_category: 'LIST_VIEW',
  search: 'SEARCH',
  add_to_wishlist: 'ADD_TO_WISHLIST',
  add_to_cart: 'ADD_CART',
  begin_checkout: 'START_CHECKOUT',
  add_payment_info: 'ADD_BILLING',
  purchase: 'PURCHASE',
  login: 'LOGIN',
  generate_lead: 'SIGN_UP',
  // Snap allows five custom events per Pixel (CUSTOM_EVENT_1-5) and shows
  // only the number in Ads Manager. Website audiences can only be built on
  // the event name, so the slot decides who ends up in the audience: never
  // reuse or swap a slot. `event_tag` carries the canonical name on every
  // event and separates events that share a name in Custom Conversions.
  variant_select: 'CUSTOM_EVENT_1',
  size_guide_view: 'CUSTOM_EVENT_2',
  // Slot 3: close to buying, derived by the server.
  visitor_intent: 'CUSTOM_EVENT_3',
  returning_high_intent: 'CUSTOM_EVENT_3',
  // Slot 4: interest shown on the page.
  scroll_depth: 'CUSTOM_EVENT_4',
  hero_interact: 'CUSTOM_EVENT_4',
  interact_with_accordion: 'CUSTOM_EVENT_4',
  video_progress: 'CUSTOM_EVENT_4',
  select_item: 'CUSTOM_EVENT_4',
  open_quick_view: 'CUSTOM_EVENT_4',
  size_guide_to_variant: 'CUSTOM_EVENT_4',
  first_visit_exploration: 'CUSTOM_EVENT_4',
  form_start: 'CUSTOM_EVENT_4',
  form_error: 'CUSTOM_EVENT_4',
  form_submit: 'CUSTOM_EVENT_4',
  // Slot 5: cart and checkout steps without a Snap standard event.
  view_cart: 'CUSTOM_EVENT_5',
  remove_from_cart: 'CUSTOM_EVENT_5',
  add_shipping_info: 'CUSTOM_EVENT_5'
} as const

export type SnapchatCanonicalEventName =
  keyof typeof SNAPCHAT_CANONICAL_EVENT_MAP

export type SnapchatEventName =
  (typeof SNAPCHAT_CANONICAL_EVENT_MAP)[SnapchatCanonicalEventName]

export function isSnapchatCanonicalEventName(
  eventName: string
): eventName is SnapchatCanonicalEventName {
  return Object.hasOwn(SNAPCHAT_CANONICAL_EVENT_MAP, eventName)
}
