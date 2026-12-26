;(function (w, d) {
  'use strict'

  // Telemetry opt-out only; public content remains available to Meta's crawler.
  if (/(?:^|[\s;(])(?:facebookexternalhit|meta-(?:externalads|externalagent|webindexer|externalfetcher))\/\d+(?:\.\d+)*(?=$|[\s;)])/i.test(w.navigator && w.navigator.userAgent || '')) return

  if (/(?:^|[\s;(])(?:Googlebot(?:-Image|-Video)?|Storebot-Google|Google-InspectionTool|GoogleOther(?:-Image|-Video)?|Google-CloudVertexBot|AdsBot-Google(?:-Mobile)?|Google-Safety|Mediapartners-Google|Google-CWS|FeedFetcher-Google|Google-GeminiNotebook|Google-Agent|GoogleMessages|Google-Pinpoint|GoogleProducer|Google-Read-Aloud|Google-Site-Verification)(?:\/\d+(?:\.\d+)*)?(?=$|[\s;)])/i.test(w.navigator && w.navigator.userAgent || '')) return

  w.dataLayer = w.dataLayer || []

  var PIXEL_ID = '1092362672918571'
  var EXTERNAL_ID_COOKIE = 'utekos_external_id'
  var TECHDOWN_PRODUCT_CATALOG_ID = '690208780604782'
  var TECHDOWN_CONTENT_IDS = {
    '46944403882232': true,
    '46944403915000': true,
    '48249962135800': true
  }
  var CANONICAL_BROWSER_EVENT =
    'utekos:meta-canonical-browser-event'
  var EVENT_NAMES = {
    page_view: 'PageView',
    view_item_list: 'ViewItemList',
    view_item: 'ViewContent',
    select_item: 'SelectItem',
    add_to_wishlist: 'AddToWishlist',
    add_to_cart: 'AddToCart',
    remove_from_cart: 'RemoveFromCart',
    view_cart: 'ViewCart',
    begin_checkout: 'InitiateCheckout',
    search: 'Search',
    generate_lead: 'Lead',
    // Existing Meta custom event name; canonical app contract is scroll_depth.
    scroll_depth: 'LandingScrollDepth',
    view_category: 'ViewCategory',
    hero_interact: 'HeroInteract',
    interact_with_accordion: 'InteractWithAccordion',
    open_quick_view: 'OpenQuickView',
    size_guide_view: 'SizeGuideView',
    size_guide_to_variant: 'SizeGuideToVariant',
    variant_select: 'VariantSelect',
    video_progress: 'VideoProgress'
  }
  var CUSTOM_EVENTS = {
    view_item_list: true,
    select_item: true,
    remove_from_cart: true,
    view_cart: true,
    scroll_depth: true,
    view_category: true,
    hero_interact: true,
    interact_with_accordion: true,
    open_quick_view: true,
    size_guide_view: true,
    size_guide_to_variant: true,
    variant_select: true,
    video_progress: true
  }
  var state = w.__utekosMetaPixelState || {
    initialized: false,
    sent: {},
    dispatches: {},
    scriptStatus: 'idle',
    timer: null,
    listening: false,
    canonicalEventListening: false,
    lastDataLayerIndex: 0,
    poller: null
  }

  if (typeof state.lastDataLayerIndex !== 'number') {
    state.lastDataLayerIndex = 0
  }
  if (typeof state.poller === 'undefined') state.poller = null
  if (!state.dispatches) state.dispatches = {}
  if (typeof state.scriptStatus !== 'string') {
    state.scriptStatus = 'idle'
  }
  if (typeof state.canonicalEventListening === 'undefined') {
    state.canonicalEventListening = false
  }
  if (!state.reportedSkipReasons) state.reportedSkipReasons = {}

  w.__utekosMetaPixelState = state

  var pendingFbcEvents = {}
  var pendingIdentityStartedAt = {}
  var pendingSdkEvents = {}
  var pendingSdkStartedAt = {}
  var observedEventIdentity = {}
  var MAX_PENDING_SDK_EVENTS = 128
  var MAX_PENDING_SDK_WAIT_MS = 10000
  var META_IDENTIFIER_LOCAL_KEY = 'utekos_meta_identifiers_v2'
  var META_COOKIE_MAX_AGE_MS = 90 * 24 * 60 * 60 * 1000
  var fbcWaitStartedAt = null
  var fbcPagehideListening = false

  function pixelSdkReadiness() {
    if (typeof w.fbq !== 'function' ||
        typeof w.fbq.callMethod !== 'function') return 'pending'

    // fbevents.js can keep events queued after script.onload while config loads.
    // Fail closed if its internal readiness signal changes in a future SDK.
    var locks = w.fbq.instance && w.fbq.instance.locks
    if (!locks || typeof locks.isLocked !== 'function') return 'unknown'
    try {
      var locked = locks.isLocked()
      if (typeof locked !== 'boolean') return 'unknown'
      return locked ? 'pending' : 'ready'
    } catch {
      return 'unknown'
    }
  }

  function flushPendingSdkEvents() {
    Object.keys(pendingSdkEvents).forEach(function (key) {
      var entry = pendingSdkEvents[key]
      delete pendingSdkEvents[key]
      dispatch(entry)
    })
  }

  function reportPixelSkip(reason) {
    if (state.reportedSkipReasons[reason]) return
    state.reportedSkipReasons[reason] = true
    if (typeof w.fetch !== 'function') return

    // Match the existing first-party client.error contract without exposing IDs.
    var body = JSON.stringify({
      event: 'client_error',
      level: 'error',
      data: {
        source: 'window_error',
        operation: 'caught',
        message: 'meta.pixel.skipped: ' + reason
      },
      context: { pathname: w.location.pathname }
    })
    try {
      w.fetch('/api/log', {
        body: body,
        headers: { 'content-type': 'application/json' },
        keepalive: true,
        method: 'POST'
      }).then(function (response) {
        if (!response.ok) console.warn('[tracking] meta_pixel_skip_log_failed')
      }).catch(function () {
        console.warn('[tracking] meta_pixel_skip_log_failed')
      })
    } catch {
      console.warn('[tracking] meta_pixel_skip_log_failed')
    }
  }

  function skipPendingSdkEvent(key, reason) {
    var entry = pendingSdkEvents[key]
    if (!entry) return
    delete pendingSdkEvents[key]
    delete pendingSdkStartedAt[key]
    delete pendingIdentityStartedAt[key]
    delete observedEventIdentity[key]
    state.dispatches[key] = {
      eventId: entry.event_id,
      eventName: metaEventNameForEntry(entry),
      skipped: reason
    }
    state.sent[key] = true
    reportPixelSkip(reason)
  }

  function cancelPendingMarketingEvents() {
    var keys = Object.keys(pendingFbcEvents).concat(
      Object.keys(pendingSdkEvents)
    )
    var cancelled = false

    keys.forEach(function (key) {
      var entry = pendingFbcEvents[key] || pendingSdkEvents[key]
      if (!entry || state.sent[key]) return

      delete pendingFbcEvents[key]
      delete pendingIdentityStartedAt[key]
      delete pendingSdkEvents[key]
      delete pendingSdkStartedAt[key]
      delete observedEventIdentity[key]
      state.dispatches[key] = {
        eventId: entry.event_id,
        eventName: metaEventNameForEntry(entry),
        skipped: 'marketing_consent_withdrawn'
      }
      state.sent[key] = true
      cancelled = true
    })

    if (cancelled) reportPixelSkip('marketing_consent_withdrawn')
  }

  function shouldWaitForFbc() {
    if (readCookie('_fbc')) return false
    var hasClick = /(?:^|[?&])fbclid=[^&]+/.test(
      w.location.search || ''
    )
    // Match the eligibility of the generated Stape Cookie Keeper loader.
    var safari = /Version\/([0-9._]+)(.*Mobile)?.*Safari.*/.exec(
      (w.navigator && w.navigator.userAgent) || ''
    )
    var canRestore =
      safari &&
      parseFloat(safari[1]) >= 16.4 &&
      readCookie('user_id')
    if (!hasClick && !canRestore) return false
    if (fbcWaitStartedAt === null) fbcWaitStartedAt = Date.now()
    // Organic Safari visits may have no previous Meta click. Never fabricate
    // fbc or prevent delivery indefinitely when restoration is unavailable.
    return Date.now() - fbcWaitStartedAt < 3000
  }

  function readCookie(name) {
    var prefix = name + '='
    var parts = d.cookie ? d.cookie.split(';') : []
    var index

    for (index = 0; index < parts.length; index += 1) {
      var candidate = parts[index].replace(/^\s+|\s+$/g, '')

      if (candidate.indexOf(prefix) !== 0) continue

      try {
        return decodeURIComponent(candidate.slice(prefix.length))
      } catch {
        return null
      }
    }

    return null
  }

  function cookieValues(name) {
    var prefix = name + '='
    var parts = d.cookie ? d.cookie.split(';') : []
    var values = []

    for (var index = 0; index < parts.length; index += 1) {
      var candidate = parts[index].replace(/^\s+|\s+$/g, '')
      if (candidate.indexOf(prefix) !== 0) continue
      try {
        values.push(decodeURIComponent(candidate.slice(prefix.length)))
      } catch {
        values.push(null)
      }
    }

    return values
  }

  function cookieMatchesIdentity(name, expected) {
    var values = cookieValues(name)
    if (expected === null) return values.length === 0
    if (values.length === 0) return false
    return values.every(function (value) { return value === expected })
  }

  function shouldWaitForMissingIdentity(key, ids) {
    var fbcValues = cookieValues('_fbc')
    var fbpValues = cookieValues('_fbp')
    var missing =
      (ids.fbc !== null && fbcValues.length === 0) ||
      (ids.fbp !== null && fbpValues.length === 0)
    var conflicting =
      (ids.fbc === null ? fbcValues.length > 0 :
        fbcValues.some(function (value) { return value !== ids.fbc })) ||
      (ids.fbp === null ? fbpValues.length > 0 :
        fbpValues.some(function (value) { return value !== ids.fbp }))

    if (!missing || conflicting) {
      delete pendingIdentityStartedAt[key]
      return false
    }
    if (!pendingIdentityStartedAt[key]) pendingIdentityStartedAt[key] = Date.now()
    if (Date.now() - pendingIdentityStartedAt[key] < 3000) return true
    delete pendingIdentityStartedAt[key]
    return false
  }

  function queuePendingFbcEvent(key, entry) {
    pendingFbcEvents[key] = entry
    if (fbcPagehideListening) return
    fbcPagehideListening = true
    w.addEventListener('pagehide', function () {
      Object.keys(pendingFbcEvents).forEach(function (pendingKey) {
        dispatch(pendingFbcEvents[pendingKey], true)
      })
    })
  }

  function seedPagehideClickCookie(eventTime) {
    if (readCookie('_fbc')) return null
    var match = /[?&]fbclid=([^&#]+)/.exec(w.location.search || '')
    if (!match || !match[1]) return null
    var fbclid
    try {
      fbclid = decodeURIComponent(match[1].replace(/\+/g, ' ')).trim()
    } catch {
      return null
    }
    if (!fbclid || fbclid.length > 500 || !/^[A-Za-z0-9_.~-]+$/.test(fbclid)) {
      return null
    }
    var parsedEventMs = eventTime ? Date.parse(eventTime) : NaN
    var createdAtMs = isFinite(parsedEventMs) && parsedEventMs > 0 ? parsedEventMs : Date.now()
    var fbc = 'fb.1.' + createdAtMs + '.' + fbclid.replace(/\./g, '__DOT__')
    var domain = w.location.hostname === 'utekos.no' ||
      /\.utekos\.no$/.test(w.location.hostname) ? '; Domain=.utekos.no' : ''
    var secure = w.location.protocol === 'https:' ? '; Secure' : ''
    try {
      if (domain) d.cookie = '_fbc=; Path=/; Max-Age=0; SameSite=Lax' + secure
      d.cookie = '_fbc=' + encodeURIComponent(fbc) +
        '; Path=/; Max-Age=7776000; SameSite=Lax' + secure + domain
      return readCookie('_fbc') === fbc ? fbc : null
    } catch {
      return null
    }
  }

  function hasDifferentLiveMetaIdentity(ids, eventTime) {
    var browserCookieMatches = cookieMatchesIdentity('_fbp', ids.fbp)
    if (!browserCookieMatches && ids.fbp === null && eventTime) {
      var values = cookieValues('_fbp')
      var match = values.length === 1 && /^fb\.\d+\.(\d{13})\.[^;]+$/.exec(values[0] || '')
      var createdAt = match && Number(match[1])
      var capturedAt = Date.parse(eventTime)
      // The SDK may create this browser's first cookie during init. There is
      // no prior browser identity to replace; never relax the click-ID check.
      browserCookieMatches = !!createdAt && isFinite(capturedAt) &&
        createdAt >= capturedAt && createdAt <= Date.now()
    }
    // The Pixel transport reads live cookies, not browser_id on this event.
    // Duplicate cookie names can have different Domain/Path scopes; SDK
    // selection is not guaranteed to match our first-value cookie reader.
    return (
      !cookieMatchesIdentity('_fbc', ids.fbc) ||
      !browserCookieMatches
    )
  }

  function restoreLatestCanonicalMetaIdentity(ids) {
    if (!ids.fbc || !ids.fbp) return false
    var stored
    try {
      stored = JSON.parse(w.localStorage.getItem(META_IDENTIFIER_LOCAL_KEY))
    } catch {
      return false
    }
    // Only the current first-party click may repair a cookie overwritten by
    // another tab's delayed Meta SDK. Older events must stay on CAPI alone.
    if (!stored || stored.fbc !== ids.fbc || stored.fbp !== ids.fbp ||
        !cookieMatchesIdentity('_fbp', ids.fbp)) return false

    var liveFbcs = cookieValues('_fbc')
    // After the missing-cookie wait, restore only an exact session + durable
    // match for the same live browser. A raw click alone cannot date an fbc.
    if (!liveFbcs.length) {
      try {
        var session = JSON.parse(w.sessionStorage.getItem('utekos_meta_identifiers_v1'))
        if (!session || session.fbc !== ids.fbc || session.fbp !== ids.fbp) return false
      } catch {
        return false
      }
    }
    var currentClick = clickFromFbc(ids.fbc)
    if (!currentClick) return false
    var priorClicks = Array.isArray(stored.priorClicks) ? stored.priorClicks : []
    var now = Date.now()
    if (!liveFbcs.every(function (value) {
      var liveClick = clickFromFbc(value)
      return liveClick && (liveClick === currentClick ||
        priorClicks.some(function (prior) {
          return prior && prior.fbclid === liveClick &&
            Number.isSafeInteger(prior.observedAt) &&
            prior.observedAt <= now &&
            now - prior.observedAt <= META_COOKIE_MAX_AGE_MS
        }))
    })) return false

    var domain = w.location.hostname === 'utekos.no' ||
      /\.utekos\.no$/.test(w.location.hostname) ? '; Domain=.utekos.no' : ''
    var secure = w.location.protocol === 'https:' ? '; Secure' : ''
    var match = /^fb\.\d+\.(\d{13})\.[^;]+$/.exec(ids.fbc)
    var createdAt = match && Number(match[1])
    if (!createdAt || createdAt > now + 5 * 60 * 1000 ||
        now - createdAt >= META_COOKIE_MAX_AGE_MS) return false
    var maxAge = Math.floor((createdAt + META_COOKIE_MAX_AGE_MS - now) / 1000)
    var cookie = '_fbc=' + encodeURIComponent(ids.fbc) +
      '; Path=/; Max-Age=' + maxAge + '; SameSite=Lax' + secure
    try {
      if (domain) d.cookie = '_fbc=; Path=/; Max-Age=0; SameSite=Lax' + secure
      d.cookie = cookie + domain
      if (domain && !cookieMatchesIdentity('_fbc', ids.fbc)) d.cookie = cookie
    } catch {
      return false
    }
    return !hasDifferentLiveMetaIdentity(ids)
  }

  function clickFromFbc(value) {
    if (typeof value !== 'string') return null
    var parts = value.split('.')
    if (parts.length < 4 || parts[0] !== 'fb') return null
    var last = parts[parts.length - 1]
    var hasAppendix = parts.length >= 5 && /^[A-Za-z0-9_-]{8}$/.test(last)
    var click = parts.slice(3, hasAppendix ? -1 : undefined).join('.').replace(/__DOT__/g, '.').trim()
    return click || null
  }

  function hasMarketingConsent() {
    return true
  }

  function discardPendingEvents() {
    state.lastDataLayerIndex = (w.dataLayer || []).length
  }

  function ensureExternalId() {
    var existing = readCookie(EXTERNAL_ID_COOKIE)

    if (existing) return existing
    if (!w.crypto || typeof w.crypto.randomUUID !== 'function')
      return null

    var externalId = 'anon_' + w.crypto.randomUUID()
    d.cookie =
      EXTERNAL_ID_COOKIE +
      '=' +
      encodeURIComponent(externalId) +
      '; Path=/; Max-Age=31536000; SameSite=Lax; Secure'

    return externalId
  }

  function pixelMatchingData(externalId, matching) {
    var data = externalId ? { external_id: externalId } : {}
    if (!matching || typeof matching !== 'object') return data
    if (typeof matching.externalId === 'string') data.external_id = matching.externalId
    var fields = {
      email_sha256: 'em', phone_sha256: 'ph', first_name_sha256: 'fn',
      last_name_sha256: 'ln', city_sha256: 'ct', state_sha256: 'st',
      postal_code_sha256: 'zp', country_sha256: 'country',
      gender_sha256: 'ge', date_of_birth_sha256: 'db'
    }
    Object.keys(fields).forEach(function (key) {
      if (key === 'state_sha256' && matching.location && matching.location.country_code === 'NO') return
      var value = matching.userData && matching.userData[key]
      if (Array.isArray(value) && /^[a-f0-9]{64}$/.test(value[0])) data[fields[key]] = value[0]
    })
    return data
  }

  function installPixel(externalId, matching) {
    if (!w.fbq) {
      var queue = function () {
        if (queue.callMethod) {
          queue.callMethod.apply(queue, arguments)
        } else {
          queue.queue.push(arguments)
        }
      }
      var firstScript
      var script

      w.fbq = queue
      if (!w._fbq) w._fbq = queue
      queue.push = queue
      queue.loaded = true
      queue.version = '2.0'
      queue.queue = []

      script = d.createElement('script')
      script.async = true
      script.src =
        'https://connect.facebook.net/en_US/fbevents.js'
      state.scriptStatus = 'loading'
      script.onload = function () {
        state.scriptStatus = 'loaded'
        flushPendingSdkEvents()
      }
      script.onerror = function () {
        state.scriptStatus = 'failed'
        Object.keys(pendingSdkEvents).forEach(function (key) {
          skipPendingSdkEvent(key, 'pixel_sdk_unavailable')
        })
      }
      firstScript = d.getElementsByTagName('script')[0]

      if (firstScript && firstScript.parentNode) {
        firstScript.parentNode.insertBefore(script, firstScript)
      } else if (d.head) {
        d.head.appendChild(script)
      }
    }

    // The canonical PageView observer owns SPA events and their shared IDs.
    w.fbq.disablePushState = true
    w.fbq('set', 'autoConfig', false, PIXEL_ID)
    w.fbq(
      'init',
      PIXEL_ID,
      pixelMatchingData(externalId, matching)
    )
    state.initialized = true
    w.__utekosCustomerMatchingInitialized = matching && matching.externalId || externalId || 'anonymous'
  }

  function syncPixelConsent() {
    if (!state.initialized || typeof w.fbq !== 'function') return

    var nextConsent = hasMarketingConsent() ? 'grant' : 'revoke'
    if (state.pixelConsent === nextConsent) return

    w.fbq('consent', nextConsent)
    state.pixelConsent = nextConsent
  }

  function contentId(variantId) {
    var match = /^gid:\/\/shopify\/ProductVariant\/(\d+)$/.exec(
      variantId || ''
    )

    return match ? match[1] : null
  }

  function finiteNumber(value) {
    return typeof value === 'number' && isFinite(value)
  }

  function isoCurrency(value) {
    if (typeof value !== 'string') return null

    var currency = value.replace(/^\s+|\s+$/g, '').toUpperCase()

    return /^[A-Z]{3}$/.test(currency) ? currency : null
  }

  function commerceData(eventName, customData) {
    var items = customData && customData.items
    var contentIds = []
    var contents = []
    var index
    var currency
    var value
    var numItems = 0

    if (!items || !items.length) return null

    for (index = 0; index < items.length; index += 1) {
      var item = items[index]
      var id = contentId(item.variant_id)
      var content

      if (!id) continue

      content = { id: id, quantity: item.quantity }

      if (finiteNumber(item.gross_unit_price)) {
        content.item_price = item.gross_unit_price
      }

      contentIds.push(id)
      contents.push(content)
      if (finiteNumber(item.quantity)) numItems += item.quantity
    }

    if (!contentIds.length) return null

    var primary = items[0]
    var result = {
      content_ids: contentIds,
      contents: contents,
      content_type: 'product',
      country: 'Norway'
    }

    if (
      contentIds.every(function (id) {
        return TECHDOWN_CONTENT_IDS[id] === true
      })
    ) {
      result.product_catalog_id = TECHDOWN_PRODUCT_CATALOG_ID
    }

    if (eventName === 'begin_checkout') {
      result.num_items = numItems
    }

    currency = isoCurrency(customData.currency)
    value =
      finiteNumber(customData.gross_value) ?
        customData.gross_value
      : null

    // Meta warns on invalid/empty currency; never send value without ISO currency.
    if (currency && value !== null) {
      result.currency = currency
      result.value = value
    }

    if (primary.item_name)
      result.content_name = primary.item_name
    if (primary.item_category || primary.product_type) {
      result.content_category =
        primary.item_category || primary.product_type
    }

    var customFields = [
      'accordion_id',
      'accordion_title',
      'cart_id',
      'gross_value',
      'impression_sequence',
      'interaction_sequence',
      'interaction_type',
      'item_list_id',
      'item_list_name',
      'open_sequence',
      'source_surface',
      'tax_value',
      'total_item_count',
      'view_sequence'
    ]

    for (index = 0; index < customFields.length; index += 1) {
      var field = customFields[index]
      var fieldValue = customData[field]

      if (
        (typeof fieldValue === 'string' && fieldValue) ||
        finiteNumber(fieldValue)
      ) {
        result[field] = fieldValue
      }
    }

    if (finiteNumber(customData.value)) {
      result.net_value = customData.value
    }

    return result
  }

  function eventData(eventName, canonicalEvent) {
    var customData = canonicalEvent.custom_data || {}

    if (eventName === 'page_view') {
      return {}
    }

    if (
      eventName === 'view_item' ||
      eventName === 'view_item_list' ||
      eventName === 'select_item' ||
      eventName === 'add_to_wishlist' ||
      eventName === 'add_to_cart' ||
      eventName === 'remove_from_cart' ||
      eventName === 'view_cart' ||
      eventName === 'begin_checkout' ||
      eventName === 'interact_with_accordion' ||
      eventName === 'open_quick_view'
    ) {
      return commerceData(eventName, customData)
    }

    if (eventName === 'search') {
      return customData.search_term ?
          { search_string: customData.search_term }
        : {}
    }

    if (eventName === 'scroll_depth') {
      var scroll = {}

      if (finiteNumber(customData.threshold)) {
        scroll.threshold = customData.threshold
      }
      if (finiteNumber(customData.percent_scrolled)) {
        scroll.percent_scrolled = customData.percent_scrolled
      }
      if (finiteNumber(customData.document_height)) {
        scroll.document_height = customData.document_height
      }

      return scroll
    }

    if (eventName === 'view_category') {
      var category = {}
      var categoryContentIds = []
      var categoryIndex

      if (customData.category_id) {
        category.content_category = customData.category_id
        category.category_id = customData.category_id
      }
      if (customData.category_name) {
        category.content_name = customData.category_name
        category.category_name = customData.category_name
      }
      if (finiteNumber(customData.view_sequence)) {
        category.view_sequence = customData.view_sequence
      }
      if (Array.isArray(customData.content_ids)) {
        for (
          categoryIndex = 0;
          categoryIndex < customData.content_ids.length &&
          categoryContentIds.length < 10;
          categoryIndex += 1
        ) {
          var categoryContentId =
            customData.content_ids[categoryIndex]
          if (
            typeof categoryContentId === 'string' &&
            /^\d+$/.test(categoryContentId)
          ) {
            categoryContentIds.push(categoryContentId)
          }
        }
        if (categoryContentIds.length > 0) {
          category.content_ids = categoryContentIds
          category.content_type = 'product'
        }
      }

      return category
    }

    if (eventName === 'hero_interact') {
      var hero = {}

      if (customData.cta_id) {
        hero.content_name = customData.cta_id
        hero.cta_id = customData.cta_id
      }
      if (customData.destination_path) {
        hero.content_category = customData.destination_path
        hero.destination_path = customData.destination_path
      }
      if (finiteNumber(customData.click_sequence)) {
        hero.click_sequence = customData.click_sequence
      }

      return hero
    }

    // Same custom data as the CAPI mappers in the tracking backend.
    if (eventName === 'size_guide_view' || eventName === 'size_guide_to_variant') {
      var guide = {}

      if (customData.guide_id) {
        guide.content_name = customData.guide_id
        guide.guide_id = customData.guide_id
      }
      if (finiteNumber(customData.open_sequence)) {
        guide.open_sequence = customData.open_sequence
      }

      return guide
    }

    if (eventName === 'variant_select') {
      var variantContentId = contentId(customData.variant_id)
      var variant = { country: 'Norway' }

      if (variantContentId) {
        variant.content_ids = [variantContentId]
        variant.content_type = 'product'
        if (TECHDOWN_CONTENT_IDS[variantContentId] === true) {
          variant.product_catalog_id = TECHDOWN_PRODUCT_CATALOG_ID
        }
      }
      if (customData.item_variant) {
        variant.content_name = customData.item_variant
        variant.item_variant = customData.item_variant
      }
      if (customData.availability) {
        variant.availability = customData.availability
      }

      return variant
    }

    if (eventName === 'video_progress') {
      var video = {}

      if (customData.video_title) {
        video.content_name = customData.video_title
        video.video_title = customData.video_title
      }
      if (customData.video_id) video.video_id = customData.video_id
      if (finiteNumber(customData.milestone)) {
        video.milestone = customData.milestone
      }
      if (finiteNumber(customData.video_percent)) {
        video.video_percent = customData.video_percent
      }
      if (finiteNumber(customData.video_duration)) {
        video.video_duration = Math.round(customData.video_duration)
      }

      return video
    }

    if (eventName === 'generate_lead') {
      var lead = {}
      if (customData.form_id === 'product_reservation_utekos_dun') {
        ;['form_id', 'lead_type', 'product_handle', 'product_id', 'variant_id', 'color', 'size'].forEach(function (key) {
          if (typeof customData[key] === 'string') lead[key] = customData[key]
        })
      }
      var leadCurrency = isoCurrency(customData.currency)
      var leadValue =
        finiteNumber(customData.value) ? customData.value : null

      if (leadCurrency && leadValue !== null && leadValue > 0) {
        lead.currency = leadCurrency
        lead.value = leadValue
      }

      return lead
    }

    return {}
  }

  function metaEventNameForEntry(entry) {
    return entry ? EVENT_NAMES[entry.event] : null
  }

  function dispatch(entry, finishWaiting) {
    var canonicalEvent = entry.canonical_event
    var metaEventName = metaEventNameForEntry(entry)
    var eventKey
    var data

    if (!canonicalEvent || !canonicalEvent.consent) return
    if (entry.event_id !== canonicalEvent.event_id) return
    if (entry.event !== canonicalEvent.event_name) return
    if (canonicalEvent.consent.marketing === 'denied') {
      cancelPendingMarketingEvents()
      return
    }
    if (!metaEventName ||
        canonicalEvent.consent.marketing !== 'granted' ||
        w.__utekosConsentReloading) return

    eventKey = metaEventName + ':' + entry.event_id
    if (state.sent[eventKey]) return

    if (!observedEventIdentity[eventKey]) {
      var eventIds = canonicalEvent.browser_id
      // A delayed scan cannot infer an older event's identity from live cookies.
      observedEventIdentity[eventKey] = {
        fbc: eventIds ? eventIds.fbc || null : null,
        fbp: eventIds ? eventIds.fbp || null : null
      }
    }

    // A matching first-party cookie can reappear after the canonical event
    // was captured. Wait briefly, but never cross over to a different click.
    if (!finishWaiting &&
        shouldWaitForMissingIdentity(eventKey, observedEventIdentity[eventKey])) {
      queuePendingFbcEvent(eventKey, entry)
      return
    }

    if (finishWaiting && observedEventIdentity[eventKey].fbc === null) {
      var seededFbc = seedPagehideClickCookie(canonicalEvent.event_time)
      if (seededFbc) observedEventIdentity[eventKey].fbc = seededFbc
    }

    if (hasDifferentLiveMetaIdentity(observedEventIdentity[eventKey], canonicalEvent.event_time) &&
        !restoreLatestCanonicalMetaIdentity(observedEventIdentity[eventKey])) {
      delete pendingFbcEvents[eventKey]
      delete pendingIdentityStartedAt[eventKey]
      delete pendingSdkEvents[eventKey]
      delete pendingSdkStartedAt[eventKey]
      delete observedEventIdentity[eventKey]
      state.dispatches[eventKey] = {
        eventId: entry.event_id,
        eventName: metaEventName,
        skipped: 'different_live_meta_identity'
      }
      state.sent[eventKey] = true
      reportPixelSkip('different_live_meta_identity')
      return
    }

    if (!finishWaiting && shouldWaitForFbc()) {
      queuePendingFbcEvent(eventKey, entry)
      return
    }
    delete pendingFbcEvents[eventKey]
    delete pendingIdentityStartedAt[eventKey]

    // Keep events outside the SDK's own queue until its config lock is open.
    // The last cookie check and fbq call then happen in the same JS task.
    var readiness = pixelSdkReadiness()
    if (readiness === 'unknown') {
      pendingSdkEvents[eventKey] = entry
      skipPendingSdkEvent(eventKey, 'pixel_sdk_readiness_unverifiable')
      return
    }
    if (readiness === 'pending') {
      pendingSdkEvents[eventKey] = entry
      if (!pendingSdkStartedAt[eventKey]) {
        pendingSdkStartedAt[eventKey] = Date.now()
      }
      if (state.scriptStatus === 'failed') {
        skipPendingSdkEvent(eventKey, 'pixel_sdk_unavailable')
        return
      }
      if (Date.now() - pendingSdkStartedAt[eventKey] >=
          MAX_PENDING_SDK_WAIT_MS) {
        skipPendingSdkEvent(eventKey, 'pixel_sdk_ready_timeout')
        return
      }
      var pendingKeys = Object.keys(pendingSdkEvents)
      if (pendingKeys.length > MAX_PENDING_SDK_EVENTS) {
        skipPendingSdkEvent(pendingKeys[0], 'pixel_sdk_queue_limit')
      }
      return
    }
    delete pendingSdkEvents[eventKey]
    delete pendingSdkStartedAt[eventKey]
    delete observedEventIdentity[eventKey]

    data = eventData(entry.event, canonicalEvent)
    if (data === null) return

    var command = CUSTOM_EVENTS[entry.event] ? 'trackSingleCustom' : 'trackSingle'

    w.fbq(command, PIXEL_ID, metaEventName, data, {
      eventID: entry.event_id
    })

    state.dispatches[eventKey] = {
      eventId: entry.event_id,
      eventName: metaEventName,
      scriptStatus: state.scriptStatus
    }
    state.sent[eventKey] = true
  }

  function listenForCanonicalEvents() {
    if (state.canonicalEventListening) return
    state.canonicalEventListening = true

    w.addEventListener(
      CANONICAL_BROWSER_EVENT,
      function (event) {
        if (!hasMarketingConsent()) return
        dispatch(event && event.detail)
      }
    )
  }

  function scanDataLayer() {
    var dataLayer = w.dataLayer || []
    var startIndex = state.lastDataLayerIndex
    var index

    if (startIndex > dataLayer.length) startIndex = 0

    for (
      index = startIndex;
      index < dataLayer.length;
      index += 1
    ) {
      var entry = dataLayer[index]

      if (!entry || typeof entry !== 'object') continue
      if (typeof entry.event_id !== 'string' || !entry.event_id)
        continue
      dispatch(entry)
    }

    state.lastDataLayerIndex = dataLayer.length
  }

  function scheduleConsentRetry() {
    if (state.listening) return
    state.listening = true

    var retry = function () {
      syncPixelConsent()
      if (hasMarketingConsent()) {
        run()
      } else {
        discardPendingEvents()
      }
    }

    retry()
  }

  function run() {
    state.timer = null
    syncPixelConsent()
    if (!hasMarketingConsent()) {
      scheduleConsentRetry()
      discardPendingEvents()
      return
    }

    var externalId =
      readCookie(EXTERNAL_ID_COOKIE) || ensureExternalId()
    // Install as soon as marketing is granted. Do not wait for _fbp —
    // fbevents.js creates it. Waiting blocked SPA clicks / returning visits.
    if (!state.initialized) installPixel(externalId, w.__utekosCustomerMatchingSnapshot)
    syncPixelConsent()

    flushPendingSdkEvents()
    scanDataLayer()
    Object.keys(pendingFbcEvents).forEach(function (key) {
      dispatch(pendingFbcEvents[key])
    })
  }

  function startPolling() {
    if (state.poller !== null) return

    state.poller = w.setInterval(function () {
      syncPixelConsent()
      if (hasMarketingConsent()) {
        run()
      } else {
        // Only events observed with marketing consent are eligible.
        discardPendingEvents()
      }
    }, 200)
  }

  w.addEventListener('utekos:customer-matching-changing', function () {
    w.__utekosConsentReloading = true
    if (state.initialized) w.fbq('consent', 'revoke')
    discardPendingEvents()
  })
  scheduleConsentRetry()
  if (state.timer === null) run()
  listenForCanonicalEvents()
  startPolling()
})(window, document)
