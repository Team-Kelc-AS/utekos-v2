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

  if (w.__utekosSnapchatCanonical) return

  // "Kelc AS Pixel", the pixel of the Utekos Snap ad account. Must equal the
  // backend SNAPCHAT_PIXEL_ID so both copies reach one dedup pipeline.
  var PIXEL_ID = 'ce784f1e-cc9a-405f-b245-d60bfe1bb714'
  var PIXEL_URL = 'https://sc-static.net/scevent.min.js'
  var CANONICAL_BROWSER_EVENT = 'utekos:meta-canonical-browser-event'

  // Keep aligned with SNAPCHAT_CANONICAL_EVENT_MAP in the backend. Purchase
  // (PURCHASE) and add_payment_info (ADD_BILLING) happen on Shopify checkout
  // surfaces and are sent by the Shopify Custom Pixel and the Conversions API.
  var EVENT_MAP = Object.freeze({
    page_view: 'PAGE_VIEW',
    view_item: 'VIEW_CONTENT',
    add_to_cart: 'ADD_CART',
    begin_checkout: 'START_CHECKOUT'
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

  // Init-level match data: the SHA-256 email already in Canonical user_data
  // (normalized and hashed as Snap requires). Phone stays server-side only.
  function initData(canonical) {
    var emails = canonical.user_data && canonical.user_data.email_sha256
    var email =
      Array.isArray(emails) && /^[a-f0-9]{64}$/.test(emails[0] || '') ?
        emails[0]
      : undefined
    return email ? { user_hashed_email: email } : {}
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
    var itemIds = []
    var categories = []
    var quantity = 0

    for (var index = 0; index < items.length; index += 1) {
      var id = variantNumericId(items[index])
      if (!id) continue
      itemIds.push(id)
      quantity += positiveInteger(items[index].quantity) || 1
      var category = text(items[index].item_category) || text(items[index].product_type)
      if (category && categories.indexOf(category) === -1) categories.push(category)
    }

    var value = finiteNumber(custom.value)
    var currency =
      typeof custom.currency === 'string' && /^[A-Z]{3}$/.test(custom.currency) ?
        custom.currency
      : undefined
    var data = { client_dedup_id: canonical.event_id }

    if (itemIds.length > 0) {
      data.item_ids = itemIds
      data.number_items = quantity
    }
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
