;(function (w, d) {
  'use strict'

  // Snap Pixel bridge for Canonical browser events.
  //
  // Sources: Snap "Conversions API: Deduplication" and "Using the API"
  // (developers.snap.com/api/marketing-api/Conversions-API) and the official
  // Snap Pixel Google Tag Manager template (github.com/Snapchat/
  // snapchat-google-tag-manager) for the Pixel parameter names.
  //
  // Every Snap Pixel event carries the Canonical `event_id` as
  // `client_dedup_id`. The backend Conversions API v3 outbox sends the same
  // event with the same `event_id` and event name to the same Pixel ID
  // (utekos-tracking-backend src/lib/analytics/server/
  // mapCanonicalEventToSnapchat.ts), so Snap deduplicates the browser and
  // server copies within 48 hours. Without an explicit client_dedup_id the
  // Pixel mints a browser-only `@-` id that can never match the server copy.
  //
  // Loading the Pixel also sets the first-party `_scid` cookie, which the
  // Canonical collector forwards as `sc_cookie1` so Snap can tie later events
  // to the ad click (ScCid) after the landing page.

  // Snap's own crawler executes no conversion journey.
  if (/Snap URL Preview Service|Snapchat\/\d/i.test(
    (w.navigator && w.navigator.userAgent) || ''
  )) return

  // Self-declared robots. The backend skips the same traffic, so a Pixel copy
  // would never get a server copy to match. CUBOT is a phone brand, and older
  // iPhones cannot parse a lookbehind.
  if (/bot|spider|crawler|headless|lighthouse|synthetic|facebookexternalhit|meta-(?:external|webindexer)|google-inspectiontool|googleother|google-agent|feedfetcher|mediapartners-google|google-read-aloud|google-site-verification|playwright|curl\/|wget\//i.test(
    ((w.navigator && w.navigator.userAgent) || '').replace(/cubot/gi, '')
  )) return

  if (w.__utekosSnapchatCanonical) return

  // "Kelc AS Pixel", the pixel of the Utekos Snap ad account. Must equal the
  // backend SNAPCHAT_PIXEL_ID so both copies reach one dedup pipeline.
  var PIXEL_ID = 'ce784f1e-cc9a-405f-b245-d60bfe1bb714'
  var PIXEL_URL = 'https://sc-static.net/scevent.min.js'
  var CANONICAL_BROWSER_EVENT = 'utekos:meta-canonical-browser-event'

  // Must equal SNAPCHAT_CANONICAL_EVENT_MAP in the backend for every event the
  // storefront browser sends: Snap only deduplicates copies with the same
  // name. Purchase (PURCHASE) and add_payment_info (ADD_BILLING) happen on
  // Shopify checkout surfaces and are sent by the Shopify Custom Pixel and the
  // Conversions API. Forms, search, login, shipping and derived intents are
  // sent by the Conversions API only.
  var EVENT_MAP = Object.freeze({
    page_view: 'PAGE_VIEW',
    view_item: 'VIEW_CONTENT',
    view_item_list: 'LIST_VIEW',
    view_category: 'LIST_VIEW',
    add_to_wishlist: 'ADD_TO_WISHLIST',
    add_to_cart: 'ADD_CART',
    begin_checkout: 'START_CHECKOUT',
    generate_lead: 'SIGN_UP',
    variant_select: 'CUSTOM_EVENT_1',
    size_guide_view: 'CUSTOM_EVENT_2',
    scroll_depth: 'CUSTOM_EVENT_4',
    hero_interact: 'CUSTOM_EVENT_4',
    interact_with_accordion: 'CUSTOM_EVENT_4',
    video_progress: 'CUSTOM_EVENT_4',
    select_item: 'CUSTOM_EVENT_4',
    size_guide_to_variant: 'CUSTOM_EVENT_4',
    view_cart: 'CUSTOM_EVENT_5',
    remove_from_cart: 'CUSTOM_EVENT_5'
  })

  var state = {
    initialized: false,
    sent: {},
    pending: {}
  }

  function asRecord(value) {
    return value && typeof value === 'object' && !Array.isArray(value) ?
        value
      : null
  }

  function text(value) {
    return typeof value === 'string' && value.trim() ? value.trim() : undefined
  }

  function finiteNumber(value) {
    return typeof value === 'number' && isFinite(value) ? value : undefined
  }

  function positiveInteger(value) {
    var number = finiteNumber(value)
    return number !== undefined && Math.floor(number) === number && number > 0 ?
        number
      : undefined
  }

  // Canonical item_id/variant_id is a Shopify ProductVariant GID; the
  // Snapchat catalog `id` and Conversions API `content_ids` use its numeric id.
  function variantNumericId(item) {
    var id = text(item.variant_id) || text(item.item_id)
    if (!id) return undefined
    var match = /^gid:\/\/shopify\/ProductVariant\/([0-9]+)$/.exec(id)
    if (match) return match[1]
    return /^[0-9]+$/.test(id) ? id : undefined
  }

  function isEligible(canonical) {
    return Boolean(
      canonical &&
        canonical.schema_version === 1 &&
        typeof canonical.event_id === 'string' &&
        typeof canonical.event_name === 'string' &&
        canonical.environment === 'production' &&
        canonical.consent &&
        canonical.consent.marketing === 'granted' &&
        !w.__utekosConsentReloading
    )
  }

  function firstHash(values) {
    return Array.isArray(values) && /^[a-f0-9]{64}$/.test(values[0] || '') ?
        values[0]
      : undefined
  }

  // Init-level match data: the SHA-256 email and phone already in Canonical
  // user_data, normalized and hashed as Snap requires.
  function initData(canonical) {
    var user = asRecord(canonical.user_data) || {}
    var email = firstHash(user.email_sha256)
    var phone = firstHash(user.phone_sha256)
    var match = {}
    if (email) match.user_hashed_email = email
    if (phone) match.user_hashed_phone_number = phone
    return match
  }

  // The same text the backend sends as content_name.
  function description(canonical, custom, items) {
    switch (canonical.event_name) {
      case 'page_view':
        return text(canonical.page_title)
      case 'view_item_list':
        return text(custom.item_list_name)
      case 'view_category':
        return text(custom.category_name)
      case 'video_progress':
        return text(custom.video_title)
      case 'variant_select':
        return text(custom.item_variant)
      case 'size_guide_view':
      case 'size_guide_to_variant':
        return text(custom.guide_id)
      default:
        return items[0] ? text(items[0].item_name) : undefined
    }
  }

  function ensurePixel(canonical) {
    if (state.initialized) return

    if (typeof w.snaptr !== 'function') {
      var snaptr = function () {
        if (snaptr.handleRequest) snaptr.handleRequest.apply(snaptr, arguments)
        else snaptr.queue.push(arguments)
      }
      snaptr.queue = []
      w.snaptr = snaptr

      var script = d.createElement('script')
      script.async = true
      script.src = PIXEL_URL
      var first = d.getElementsByTagName('script')[0]
      if (first && first.parentNode) first.parentNode.insertBefore(script, first)
      else if (d.head) d.head.appendChild(script)
    }

    w.snaptr('init', PIXEL_ID, initData(canonical))
    state.initialized = true
  }

  function eventData(canonical) {
    var custom = asRecord(canonical.custom_data) || {}
    var items = Array.isArray(custom.items) ? custom.items.filter(asRecord) : []
    // variant_select has no items; the chosen variant is the content.
    var contents = canonical.event_name === 'variant_select' ? [custom] : items
    var itemIds = []
    var categories = []
    var brands = []
    var quantity = 0

    for (var index = 0; index < contents.length; index += 1) {
      var id = variantNumericId(contents[index])
      if (id) {
        itemIds.push(id)
        quantity += positiveInteger(contents[index].quantity) || 1
      }
      var category = text(contents[index].item_category) || text(contents[index].product_type)
      if (category && categories.indexOf(category) === -1) categories.push(category)
      var brand = text(contents[index].item_brand)
      if (brand && brands.indexOf(brand) === -1) brands.push(brand)
    }
    if (canonical.event_name === 'view_category') {
      if (Array.isArray(custom.content_ids)) itemIds = custom.content_ids.filter(text)
      if (text(custom.category_name)) categories.push(text(custom.category_name))
    }

    // `value` is without VAT and `gross_value` with VAT. Snap gets the amount
    // the customer sees, as in the catalog, on the order and in the backend.
    var gross = finiteNumber(custom.gross_value)
    var value = gross !== undefined ? gross : finiteNumber(custom.value)
    var currency =
      typeof custom.currency === 'string' && /^[A-Z]{3}$/.test(custom.currency) ?
        custom.currency
      : undefined
    var data = {
      client_dedup_id: canonical.event_id,
      event_tag: canonical.event_name
    }
    var name = description(canonical, custom, items)
    if (name) data.description = name
    if (canonical.event_name === 'generate_lead' && text(custom.form_id)) {
      data.sign_up_method = text(custom.form_id)
    }

    if (itemIds.length > 0) {
      data.item_ids = itemIds
      if (quantity > 0) data.number_items = quantity
    }
    if (brands.length > 0) data.brands = brands
    if (categories.length > 0) data.item_category = categories.join(',')
    if (value !== undefined && value >= 0 && currency) {
      data.price = value
      data.currency = currency
    }
    return data
  }

  function processCanonical(canonical) {
    canonical = asRecord(canonical)
    if (!isEligible(canonical)) return

    var pixelEvent = EVENT_MAP[canonical.event_name]
    if (!pixelEvent) return

    var key = canonical.event_name + ':' + canonical.event_id
    if (state.sent[key] || state.pending[key]) return
    state.pending[key] = true

    try {
      ensurePixel(canonical)
      w.snaptr('track', pixelEvent, eventData(canonical))
      state.sent[key] = true
    } catch {
      // Tracking must never interrupt navigation or commerce.
    }
    delete state.pending[key]
  }

  function processEntry(entry) {
    var record = asRecord(entry)
    if (!record || !record.canonical_event) return
    processCanonical(record.canonical_event)
  }

  w.addEventListener(CANONICAL_BROWSER_EVENT, function (event) {
    processEntry(event && event.detail)
  })

  // Events signalled before this script loaded. The storefront signals each
  // event before the collector has answered; the later copy is dropped above.
  var waiting = Array.isArray(w.__utekosSnapchatPending) ? w.__utekosSnapchatPending : []
  w.__utekosSnapchatPending = []
  for (var early = 0; early < waiting.length; early += 1) {
    processCanonical(waiting[early])
  }

  // Events pushed before this script loaded.
  var existing = Array.isArray(w.dataLayer) ? w.dataLayer.slice() : []
  for (var index = 0; index < existing.length; index += 1) {
    processEntry(existing[index])
  }

  w.__utekosSnapchatCanonical = Object.freeze({
    pixelId: PIXEL_ID,
    eventMap: EVENT_MAP,
    processCanonicalEvent: processCanonical
  })
})(window, document)
