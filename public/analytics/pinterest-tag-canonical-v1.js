;(function (w, d) {
  'use strict'

  // Pinterest Tag bridge for Canonical browser events.
  //
  // Sources: Pinterest "Track conversions with Pinterest Tag" (base code,
  // event codes, event data, Enhanced match) and the "Name in API" /
  // "Name in Tag" table in "Track conversions in the API".
  //
  // Every Pinterest event carries the Canonical `event_id`. The backend
  // Conversions API outbox sends the same event with the same `event_id`
  // (utekos-tracking-backend src/lib/analytics/pinterestEventMapping.ts), so
  // Pinterest deduplicates the browser and server copies.

  // Pinterest's own crawler executes no conversion journey.
  if (/(?:^|[\s;(])(?:Pinterestbot|Pinterest)\/\d+(?:\.\d+)*/i.test(
    (w.navigator && w.navigator.userAgent) || ''
  )) return

  if (w.__utekosPinterestCanonical) return

  var TAG_ID = '2612848026207'
  var CORE_URL = 'https://s.pinimg.com/ct/core.js'
  var EXTERNAL_ID_COOKIE = 'utekos_external_id'
  var CANONICAL_BROWSER_EVENT = 'utekos:meta-canonical-browser-event'
  var WATCH_VIDEO_MILESTONE = 50

  // Keep aligned with the backend PINTEREST_CANONICAL_EVENT_MAP entries that
  // have `browser: true`. Purchase (Checkout) and add_payment_info happen on
  // Shopify checkout surfaces and are delivered by the Conversions API only.
  // Generic page_view is a page load (`pintrk('page')`), not a PageVisit:
  // product view_item owns PageVisit with catalog product IDs.
  var EVENT_MAP = Object.freeze({
    view_item: 'PageVisit',
    view_category: 'ViewCategory',
    add_to_cart: 'AddToCart',
    add_to_wishlist: 'AddToWishList',
    begin_checkout: 'InitiateCheckout',
    search: 'Search',
    generate_lead: 'Lead',
    video_progress: 'WatchVideo'
  })

  var state = {
    loaded: false,
    sent: {},
    pending: {},
    pages: {}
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

  function readCookie(name) {
    var prefix = name + '='
    var parts = d.cookie ? d.cookie.split(';') : []

    for (var index = 0; index < parts.length; index += 1) {
      var part = parts[index].trim()
      if (part.indexOf(prefix) !== 0) continue
      try {
        return decodeURIComponent(part.slice(prefix.length))
      } catch {
        return undefined
      }
    }

    return undefined
  }

  function sha256(value) {
    var input = text(value)
    if (!input || !w.crypto || !w.crypto.subtle || typeof w.TextEncoder !== 'function') {
      return Promise.resolve(undefined)
    }

    return w.crypto.subtle
      .digest('SHA-256', new w.TextEncoder().encode(input))
      .then(function (digest) {
        return Array.prototype.map
          .call(new Uint8Array(digest), function (byte) {
            return ('0' + byte.toString(16)).slice(-2)
          })
          .join('')
      })
      .catch(function () {
        return undefined
      })
  }

  // Canonical item_id is a Shopify ProductVariant GID; the Pinterest catalog
  // feed and Conversions API use its numeric id (pinterestCatalogIdentity).
  function shopifyNumericId(value) {
    var id = text(value)
    if (!id) return undefined
    var cleaned = id.split('/').pop().split('?')[0]
    return cleaned || undefined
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

  // Enhanced match: SHA-256 email (already hashed in Canonical user_data) and
  // the same hashed external_id the Conversions API sends.
  function enhancedMatch(canonical) {
    var emails = canonical.user_data && canonical.user_data.email_sha256
    var email =
      Array.isArray(emails) && /^[a-f0-9]{64}$/.test(emails[0] || '') ?
        emails[0]
      : undefined

    return sha256(canonical.external_id || readCookie(EXTERNAL_ID_COOKIE)).then(
      function (externalId) {
        var data = {}
        if (email) data.em = email
        if (externalId) data.external_id = externalId
        return data
      }
    )
  }

  function ensureTag(match) {
    if (state.loaded) return

    if (typeof w.pintrk !== 'function') {
      var queue = function () {
        queue.queue.push(Array.prototype.slice.call(arguments))
      }
      queue.queue = []
      queue.version = '3.0'
      w.pintrk = queue

      var script = d.createElement('script')
      script.async = true
      script.src = CORE_URL
      var first = d.getElementsByTagName('script')[0]
      if (first && first.parentNode) first.parentNode.insertBefore(script, first)
      else if (d.head) d.head.appendChild(script)
    }

    if (Object.keys(match).length > 0) w.pintrk('load', TAG_ID, match)
    else w.pintrk('load', TAG_ID)
    state.loaded = true
  }

  function lineItem(item) {
    var productId = shopifyNumericId(item.item_id)
    if (!productId) return null

    // Same rule as Conversions API `contents[].item_price`: the original
    // value before any discount, i.e. the compare-at price for a sale item.
    var price = finiteNumber(item.unit_price)
    if (price === undefined) price = finiteNumber(item.final_unit_price)
    var compareAt = finiteNumber(item.compare_at_unit_price)
    if (compareAt !== undefined && (price === undefined || compareAt > price)) price = compareAt
    var quantity = positiveInteger(item.quantity)
    var name = text(item.item_name)
    var brand = text(item.item_brand)
    var category = text(item.item_category) || text(item.product_type)
    var variantId = shopifyNumericId(item.variant_id)
    var variant = text(item.item_variant)
    var data = { product_id: productId }

    if (name) data.product_name = name
    if (brand) data.product_brand = brand
    if (category) data.product_category = category
    if (variantId) data.product_variant_id = variantId
    if (variant) data.product_variant = variant
    if (price !== undefined && price > 0) data.product_price = price
    if (quantity) data.product_quantity = quantity
    return data
  }

  function eventData(canonical) {
    var custom = asRecord(canonical.custom_data) || {}
    var items = Array.isArray(custom.items) ? custom.items.filter(asRecord) : []
    var lineItems = items.map(lineItem).filter(Boolean)
    var value = finiteNumber(custom.value)
    var currency =
      typeof custom.currency === 'string' && /^[A-Z]{3}$/.test(custom.currency) ?
        custom.currency
      : undefined
    var data = { event_id: canonical.event_id }

    if (canonical.event_name === 'generate_lead') {
      var leadType = text(custom.lead_type)
      var leadProduct =
        /^gid:\/\/shopify\/ProductVariant\//.test(custom.variant_id || '') ?
          shopifyNumericId(custom.variant_id)
        : undefined
      if (leadType) data.lead_type = leadType
      if (leadProduct) lineItems = [{ product_id: leadProduct }]
    }
    if (canonical.event_name === 'search') {
      var query =
        text(custom.search_string) ||
        text(custom.search_term) ||
        text(custom.search_query) ||
        text(custom.query)
      if (query) data.search_query = query
    }
    if (canonical.event_name === 'video_progress') {
      var title = text(custom.video_title)
      if (title) data.video_title = title
    }

    var quantity = lineItems.reduce(function (sum, item) {
      return sum + (item.product_quantity || 1)
    }, 0)

    if (value !== undefined && value > 0 && currency) {
      data.value = value
      data.currency = currency
    }
    if (quantity > 0 && items.length > 0) data.order_quantity = quantity
    if (lineItems.length > 0) data.line_items = lineItems
    return data
  }

  function qualifies(canonical) {
    if (canonical.event_name !== 'video_progress') return true
    var custom = asRecord(canonical.custom_data)
    return Boolean(custom && custom.milestone === WATCH_VIDEO_MILESTONE)
  }

  function processCanonical(canonical) {
    canonical = asRecord(canonical)
    if (!isEligible(canonical)) return

    var isPageLoad = canonical.event_name === 'page_view'
    var tagEvent = EVENT_MAP[canonical.event_name]
    if (!isPageLoad && (!tagEvent || !qualifies(canonical))) return

    var key = canonical.event_name + ':' + canonical.event_id
    if (state.sent[key] || state.pending[key]) return
    state.pending[key] = true

    enhancedMatch(canonical)
      .then(function (match) {
        if (!isEligible(canonical)) return
        ensureTag(match)
        if (isPageLoad) {
          // Base-code page load (`init`), once per Canonical page view.
          var pageViewId = canonical.page_view_id || canonical.event_id
          if (state.pages[pageViewId]) return
          state.pages[pageViewId] = true
          w.pintrk('page')
        } else {
          w.pintrk('track', tagEvent, eventData(canonical))
        }
        state.sent[key] = true
      })
      .catch(function () {
        // Tracking must never interrupt navigation or commerce.
      })
      .then(function () {
        delete state.pending[key]
      })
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

  w.__utekosPinterestCanonical = Object.freeze({
    tagId: TAG_ID,
    eventMap: EVENT_MAP,
    processCanonicalEvent: processCanonical
  })
})(window, document)
