/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require('node:assert/strict')
const path = require('node:path')
const test = require('node:test')
const { build } = require('esbuild')
const { chromium, webkit } = require('playwright')

const root = path.resolve(__dirname, '..')
const landing = 'https://utekos.no/produkter/synthetic?oppref=Opaque%2BClick'
const sdk = 'https://bzrcdn.openai.com/sdk/oaiq.min.js'
const sdkFixture = `
  const queue = window.oaiq.q;
  window.oaiq = (...args) => window.calls.push(args);
  for (const args of queue) window.oaiq(...args);
`

async function bundle(environment = 'production', choiceEnabled = true, pixelEnabled = true) {
  const result = await build({
    stdin: {
      contents: `
        export { measureOpenAiAdsEvent, syncOpenAiAdsPixelConsent } from './src/lib/tracking/openAiAdsPixel';
        export { withoutOpenAiAdsReference } from './src/lib/analytics/withoutOpenAiAdsReference';
        export { recordVariantIntent, getVariantIntent, recoverSizeIntent } from './src/lib/tracking/variant-selection';
        export { withdrawPixel } from './src/lib/tracking/openAiAdsGrant';
      `,
      resolveDir: root
    },
    bundle: true, write: false, platform: 'browser', format: 'iife', globalName: 'uut',
    define: {
      'process.env.NEXT_PUBLIC_OPENAI_ADS_PIXEL_ENABLED': JSON.stringify(String(pixelEnabled)),
      'process.env.NEXT_PUBLIC_OPENAI_ADS_CHOICE_ENABLED': JSON.stringify(String(choiceEnabled)),
      'process.env.NEXT_PUBLIC_OPENAI_ADS_PIXEL_ID': '"synthetic-pixel"',
      'process.env.NEXT_PUBLIC_OPENAI_ADS_CATALOG_VARIANT_IDS': '"10"',
      'process.env.NEXT_PUBLIC_TRACKING_ENABLED': '"true"',
      'process.env.NEXT_PUBLIC_VERCEL_ENV': JSON.stringify(environment),
      'process.env.VERCEL_ENV': JSON.stringify(environment),
      'process.env': '{}'
    }
  })
  return result.outputFiles[0].text
}

async function fixture(t, browser, built, { sdkResponse, ...context } = {}) {
  const page = await browser.newPage(context)
  t.after(() => page.close())
  let fetches = 0
  await page.route('**/*', route => {
    const url = route.request().url()
    if (url === landing || url === landing + '&storrelse=liten') {
      return route.fulfill({
        contentType: 'text/html',
        headers: { 'content-security-policy': "default-src 'self'; script-src 'self' https://bzrcdn.openai.com; connect-src 'self' https://bzr.openai.com https://bzrcdn.openai.com; img-src 'self' https://bzr.openai.com" },
        body: '<title>Offline fixture</title><script src="/pixel-fixture.js"></script>'
      })
    }
    if (url === 'https://utekos.no/pixel-fixture.js') {
      return route.fulfill({ contentType: 'text/javascript', body: built })
    }
    if (url === sdk) {
      fetches++
      return sdkResponse ? sdkResponse(route) : route.fulfill({ contentType: 'text/javascript', body: sdkFixture })
    }
    return route.abort()
  })
  await page.goto(landing)
  await page.evaluate(() => {
    window.calls = []
    window.makeEvent = (event_name = 'page_view', extra = {}) => ({
      event_id: crypto.randomUUID(), event_name, event_time: new Date().toISOString(),
      source: 'web', environment: 'production', page_url: location.href,
      consent: { source: 'operator_policy', marketing: 'granted', analytics: 'granted', preferences: 'granted' },
      ...extra
    })
    window.cmp = (marketing, method = 'explicit') => {
      document.cookie = '__Host-utekos_oa_choice=' + (marketing ? 'yes' : 'no') + '; Path=/; Secure'
      if (!marketing) return uut.withdrawPixel()
      if (method === 'explicit') document.cookie = '__Host-utekos_oa_pixel=' + Date.now() + '.' + crypto.randomUUID() + '; Path=/; Secure'
      dispatchEvent(new Event('utekos:openai-choice'))
    }
    uut.syncOpenAiAdsPixelConsent()
  })
  return { page, fetches: () => fetches }
}

for (const [name, type] of [['Chromium', chromium], ['WebKit', webkit]]) {
  test(`${name} respects consent, canonical identity, commerce mapping and navigation`, async t => {
    const browser = await type.launch()
    t.after(() => browser.close())
    const { page, fetches } = await fixture(t, browser, await bundle(), {
      viewport: { width: 390, height: 844 }
    })
    const ids = await page.evaluate(async () => {
      const beforeConsent = makeEvent('page_view', { event_time: '2026-01-01T00:00:00.000Z' })
      uut.measureOpenAiAdsEvent(beforeConsent)
      cmp(true, 'implied')
      uut.measureOpenAiAdsEvent(makeEvent())
      cmp(true)
      uut.measureOpenAiAdsEvent(beforeConsent)
      const pageView = makeEvent()
      uut.measureOpenAiAdsEvent(pageView)
      uut.measureOpenAiAdsEvent(pageView)
      return { before: beforeConsent.event_id, page: pageView.event_id }
    })
    await page.waitForFunction(() => calls.some(call => call[0] === 'measure'))
    const [click, view, cart, checkout] = await page.evaluate(() => {
      const click = uut.withoutOpenAiAdsReference(
        'https://utekos.no/?fbclid=a%2Fb%20c&%6Fppref=Oh!&z=%2f#here'
      )
      history.pushState({}, '', '/produkter/next')
      uut.syncOpenAiAdsPixelConsent()
      const commerce = {
        currency: 'NOK', gross_value: 1990,
        items: [{ variant_id: 'gid://shopify/ProductVariant/10', product_id: '20', quantity: 2, gross_unit_price: 995 }]
      }
      const events = ['view_item', 'add_to_cart', 'begin_checkout'].map(name => makeEvent(name, { custom_data: commerce }))
      for (const event of events) uut.measureOpenAiAdsEvent(event)
      uut.measureOpenAiAdsEvent(makeEvent('purchase', { custom_data: commerce }))
      return [click, ...events.map(event => event.event_id)]
    })
    assert.equal(click, 'https://utekos.no/?fbclid=a%2Fb%20c&z=%2f#here')
    assert.equal(fetches(), 1)
    const calls = await page.evaluate(() => window.calls)
    assert.deepEqual(calls.filter(call => call[0] === 'init'), [['init', { pixelId: 'synthetic-pixel' }]])
    const measured = calls.filter(call => call[0] === 'measure')
    assert.deepEqual(measured.map(call => [call[1], call[3].event_id]), [
      ['page_viewed', ids.page], ['contents_viewed', view], ['items_added', cart], ['checkout_started', checkout]
    ])
    assert.ok(!JSON.stringify(calls).includes(ids.before))
    assert.deepEqual(measured[1][2], {
      type: 'contents', amount: 199000, currency: 'NOK',
      contents: [{ id: '10', group_id: '20', quantity: 2, amount: 99500, content_type: 'product' }]
    })
    await page.evaluate(() => {
      history.pushState({}, '', '/klarna/identity/synthetic')
      uut.syncOpenAiAdsPixelConsent()
      uut.measureOpenAiAdsEvent(makeEvent())
      cmp(false)
      uut.measureOpenAiAdsEvent(makeEvent())
    })
    assert.deepEqual(await page.evaluate(() => window.calls.at(-1)), ['consent', false])
  })
}

test('a full navigation can confirm one size choice in the same tab and grant only', async t => {
  const browser = await chromium.launch()
  t.after(() => browser.close())
  const { page } = await fixture(t, browser, await bundle())
  const next = landing + '&storrelse=liten'
  const id = await page.evaluate(next => {
    uut.recordVariantIntent(next, 'large', 'storrelse')
    if (sessionStorage.length) throw Error('stored before consent')
    cmp(true)
    uut.recordVariantIntent(next, 'large', 'storrelse')
    if (JSON.stringify(sessionStorage).includes('oppref')) throw Error('stored click')
    return uut.getVariantIntent().interactionId
  }, next)
  await page.goto(next)
  assert.equal(await page.evaluate(() => uut.recoverSizeIntent('small')), id)
  assert.equal(await page.evaluate(() => uut.recoverSizeIntent('small')), undefined)
  await page.evaluate(next => uut.recordVariantIntent(next, 'large', 'storrelse'), next)
  await page.goto(landing)
  assert.equal(await page.evaluate(() => uut.recoverSizeIntent('small')), undefined)
  await page.evaluate(next => {
    uut.recordVariantIntent(next, 'large', 'storrelse')
    uut.withdrawPixel()
  }, next)
  assert.equal(await page.evaluate(() => sessionStorage.length), 0)
})

test('withdrawal during SDK loading drops queued events and regrant permits only new events', async t => {
  const browser = await chromium.launch()
  t.after(() => browser.close())
  let sdkRoute
  const { page } = await fixture(t, browser, await bundle(), {
    sdkResponse: route => { sdkRoute = route }
  })
  const requested = page.waitForRequest(sdk)
  const old = await page.evaluate(() => {
    cmp(true)
    const event = makeEvent()
    uut.measureOpenAiAdsEvent(event)
    return event.event_id
  })
  await requested
  await page.evaluate(() => cmp(false))
  await sdkRoute.fulfill({ contentType: 'text/javascript', body: sdkFixture })
  await page.waitForFunction(() => calls.length > 0)
  assert.deepEqual(await page.evaluate(() => calls), [['consent', false]])
  const fresh = await page.evaluate(() => {
    cmp(true)
    const event = makeEvent()
    uut.measureOpenAiAdsEvent(event)
    return event.event_id
  })
  await page.waitForFunction(() => calls.some(call => call[0] === 'measure'))
  const calls = await page.evaluate(() => window.calls)
  assert.equal(calls.at(-1)[3].event_id, fresh)
  assert.ok(!JSON.stringify(calls).includes(old))
})

test('preview, disabled config, internal traffic and crawlers never load the SDK', async t => {
  const browser = await chromium.launch()
  t.after(() => browser.close())
  for (const [built, options] of [
    [await bundle('preview'), {}],
    [await bundle('production', false), {}],
    [await bundle('production', true, false), {}],
    [await bundle(), { userAgent: 'OAI-SearchBot/1.0' }],
    [await bundle(), { userAgent: 'internal-browser' }]
  ]) {
    const { page, fetches } = await fixture(t, browser, built, options)
    const count = await page.evaluate(() => {
      if (navigator.userAgent === 'internal-browser') document.cookie = 'utekos_internal=1; Path=/'
      cmp(true)
      uut.measureOpenAiAdsEvent(makeEvent())
      return document.querySelectorAll('script[src*="bzrcdn.openai.com"]').length
    })
    assert.equal(count, 0)
    assert.equal(fetches(), 0)
  }
})

for (const [name, type] of [['Chromium', chromium], ['WebKit', webkit]]) {
  test(name + ' counts three distinct actions across pages once per grant', async t => {
    const browser = await type.launch()
    t.after(() => browser.close())
    const { page, fetches } = await fixture(t, browser, await bundle())
    await page.evaluate(() => cmp(true, 'legacy'))
    assert.equal(fetches(), 0)
    await page.evaluate(() => cmp(true))
    await page.waitForFunction(() => calls.some(call => call[0] === 'init'))
    await page.evaluate(() => {
      const send = (name, data) => uut.measureOpenAiAdsEvent(makeEvent(name, { custom_data: data }))
      send('interact_with_accordion', { interaction_type: 'open', accordion_id: 'storrelser' })
      send('size_guide_view', { guide_id: 'product-size-guide' })
      send('interact_with_accordion', { interaction_type: 'close', accordion_id: 'info' })
      uut.recordVariantIntent(location.href, 'a', 'farge')
      send('variant_select', { interaction_id: uut.getVariantIntent().interactionId })
      history.pushState({}, '', '/handlehjelp/storrelsesguide')
      send('size_guide_view', { guide_id: 'storrelsesguide' })
    })
    const measured = () => page.evaluate(() => calls.filter(x => x[0] === 'measure'))
    assert.deepEqual((await measured()).map(x => x[3].custom_event_name), ['size_guide_view', 'size_guide_view'])
    await page.goto(landing)
    await page.evaluate(() => {
      window.calls = []
      uut.syncOpenAiAdsPixelConsent()
      window.send = (event_name, custom_data) => uut.measureOpenAiAdsEvent({
        event_name, event_id: crypto.randomUUID(), event_time: new Date().toISOString(), page_url: location.href,
        environment: 'production', source: 'web', consent: { marketing: 'granted' }, custom_data
      })
      uut.recordVariantIntent(location.href, 'a', 'storrelse')
      send('variant_select', { interaction_id: uut.getVariantIntent().interactionId })
    })
    await page.waitForFunction(() => calls.some(call => call[0] === 'measure'))
    assert.deepEqual((await measured()).map(x => x[3].custom_event_name), ['size_selected'])
    await page.evaluate(() => {
      for (let i = 0; i < 2; i++) send('interact_with_accordion', { interaction_type: 'open', accordion_id: 'info' })
      send('size_guide_view', { guide_id: 'product-size-guide' })
    })
    const events = await measured()
    assert.deepEqual(events.map(x => x[3].custom_event_name || x[1]), [
      'size_selected', 'interact_with_accordion', 'lead_created', 'interact_with_accordion', 'size_guide_view'
    ])
    assert.equal(events[2][2].type, 'customer_action')
    assert.ok(events.every(x => x[3].opt_out === true))
    assert.equal(new Set(events.map(x => x[3].event_id)).size, 5)
    await page.evaluate(() => {
      uut.withdrawPixel()
      send('size_guide_view', { guide_id: 'product-size-guide' })
    })
    assert.equal((await measured()).length, 5)
    assert.doesNotMatch(await page.evaluate(() => document.cookie), /oa_(?!choice)/)
  })
}
