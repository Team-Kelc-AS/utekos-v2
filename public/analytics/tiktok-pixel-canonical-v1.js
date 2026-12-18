;(function (w, d) {
  'use strict'

  // TikTok Pixel bridge for Canonical browser events.
  //
  // Feature-gated: exits as a safe no-op until a TikTok Pixel ID is supplied
  // via `window.__utekosTikTokPixelId` or `<script data-tiktok-pixel-id="...">`.
  //
  // Every TikTok Pixel event carries the Canonical `event_id` in the 3rd
  // argument `{ event_id }` to `ttq.track(...)`, matching the server-side
  // TikTok Events API v1.3 payload (`tikTokEventsApi.ts`) for 1:1
  // browser/server deduplication.

  if (/Bytespider|TikTok|BytedanceWebviewCrawler/i.test(
    (w.navigator && w.navigator.userAgent) || ''
  )) return

  if (w.__utekosTikTokCanonical) return

  function resolvePixelId() {
    if (typeof w.__utekosTikTokPixelId === 'string' && w.__utekosTikTokPixelId.trim()) {
      return w.__utekosTikTokPixelId.trim()
    }
    var current = d.currentScript
    if (current && typeof current.getAttribute === 'function') {
      var fromAttr = current.getAttribute('data-tiktok-pixel-id')
      if (fromAttr && fromAttr.trim()) return fromAttr.trim()
    }
    return ''
  }

  var PIXEL_ID = resolvePixelId()
  if (!PIXEL_ID) return

  var PIXEL_URL = 'https://analytics.tiktok.com/i18n/pixel/events.js'
  var CANONICAL_BROWSER_EVENT = 'utekos:meta-canonical-browser-event'

  var EVENT_MAP = Object.freeze({
    page_view: 'Pageview',
    view_item: 'ViewContent',
    add_to_cart: 'AddToCart',
    begin_checkout: 'InitiateCheckout',
    search: 'Search',
    generate_lead: 'SubmitForm'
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

  function variantNumericId(item) {
    var id = text(item.variant_id) || text(item.item_id)
    if (!id) return undefined
    var match = /^gid:\/\/shopify\/ProductVariant\/([0-9]+)$/.exec(id)
    if (match) return match[1]
    return /^[0-9]+$/.test(id) ? id : id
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

  function identifyData(canonical) {
    var user = asRecord(canonical.user_data) || {}
    var emails = user.email_sha256
    var phones = user.e164_phone_sha256 || user.phone_sha256
    var payload = {}
    if (Array.isArray(emails) && /^[a-f0-9]{64}$/.test(emails[0] || '')) {
      payload.email = emails[0]
    }
    if (Array.isArray(phones) && /^[a-f0-9]{64}$/.test(phones[0] || '')) {
      payload.phone_number = phones[0]
    }
    if (typeof canonical.external_id === 'string' && canonical.external_id.trim()) {
      payload.external_id = canonical.external_id.trim()
    }
    return payload
  }

  function ensurePixel(canonical) {
    if (state.initialized) return

    if (!w.ttq) {
      w.TiktokAnalyticsObject = 'ttq'
      var ttq = (w.ttq = w.ttq || [])
      ttq.methods = [
        'page',
        'track',
        'identify',
        'instances',
        'debug',
        'on',
        'off',
        'once',
        'ready',
        'alias',
        'group',
        'enableCookie',
        'disableCookie',
        'holdConsent',
        'revokeConsent',
        'grantConsent'
      ]
      ttq.setAndDefer = function (target, method) {
        target[method] = function () {
          target.push([method].concat(Array.prototype.slice.call(arguments, 0)))
        }
      }
      for (var i = 0; i < ttq.methods.length; i += 1) {
        ttq.setAndDefer(ttq, ttq.methods[i])
      }
      ttq.load = function (sdkId) {
        ttq._i = ttq._i || {}
        ttq._i[sdkId] = []
        ttq._i[sdkId]._u = PIXEL_URL
        ttq._t = ttq._t || {}
        ttq._t[sdkId] = +new Date()
        var script = d.createElement('script')
        script.type = 'text/javascript'
        script.async = true
        script.src = PIXEL_URL + '?sdkid=' + encodeURIComponent(sdkId) + '&lib=ttq'
        var first = d.getElementsByTagName('script')[0]
        if (first && first.parentNode) first.parentNode.insertBefore(script, first)
        else if (d.head) d.head.appendChild(script)
      }
    }

    w.ttq.load(PIXEL_ID)
    w.ttq.grantConsent()
    var idPayload = identifyData(canonical)
    if (Object.keys(idPayload).length > 0) {
      w.ttq.identify(idPayload)
    }
    state.initialized = true
  }

  function eventProperties(canonical) {
    var custom = asRecord(canonical.custom_data) || {}
    var items = Array.isArray(custom.items) ? custom.items.filter(asRecord) : []
    var contents = []

    for (var i = 0; i < items.length; i += 1) {
      var item = items[i]
      var contentId = variantNumericId(item)
      if (!contentId) continue
      var entry = {
        content_id: contentId,
        content_type: 'product',
        quantity: positiveInteger(item.quantity) || 1
      }
      var name = text(item.item_name)
      if (name) entry.content_name = name
      var price = finiteNumber(item.final_unit_price)
      if (price === undefined) price = finiteNumber(item.unit_price)
      if (price === undefined) price = finiteNumber(item.price)
      if (price !== undefined && price >= 0) entry.price = price
      contents.push(entry)
    }

    var properties = {}
    if (contents.length > 0) {
      properties.contents = contents
      properties.content_type = 'product'
    }

    var value = finiteNumber(custom.value)
    var currency =
      typeof custom.currency === 'string' && /^[A-Z]{3}$/.test(custom.currency) ?
        custom.currency
      : undefined
    if (value !== undefined && value >= 0 && currency) {
      properties.value = value
      properties.currency = currency
    }

    var searchTerm = text(custom.search_term)
    if (searchTerm) properties.query = searchTerm

    return properties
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
      var options = { event_id: canonical.event_id }
      if (pixelEvent === 'Pageview') {
        w.ttq.page(options)
      } else {
        w.ttq.track(pixelEvent, eventProperties(canonical), options)
      }
      state.sent[key] = true
    } catch {
      // Never block storefront execution on third-party pixel failure.
    } finally {
      delete state.pending[key]
    }
  }

  w.__utekosTikTokCanonical = {
    version: 1,
    pixelId: PIXEL_ID,
    process: processCanonical
  }

  w.addEventListener(CANONICAL_BROWSER_EVENT, function (event) {
    if (event && event.detail) processCanonical(event.detail)
  })
})(window, document)
