/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require('node:assert/strict');
const test = require('node:test');
const { chromium, webkit } = require('playwright');
const base = process.env.KLARNA_PRODUCT_BASE_URL;
const money = amount => ({ amount: String(amount), currencyCode: 'NOK' });
const cart = {
  id: 'gid://shopify/Cart/fixture', checkout: { checkout_id: 'fixture', creation_revision: 'fixture' },
  totalQuantity: 1, subtotal: money(1990), total: money(1990), commerce: null,
  discountCodes: [], requiresStandardCheckout: false,
  lines: [{ id: 'fixture-line', variantId: 'gid://shopify/ProductVariant/46944403915000', quantity: 1,
    title: 'Utekos TechDown™', handle: 'utekos-techdown', variantTitle: 'Stor / Havdyp',
    selectedOptions: [], available: true, image: null, total: money(1990), commerce: null }],
};
const offer = { order_amount: 199000, order_lines: [], merchant_urls: { confirmation: 'https://example.invalid', notification: 'https://example.invalid' } };
const sdk = `window.__klarnaFixture={authorizations:[]};window.Klarna={Payments:{Buttons:{init:()=>({load:(options,done)=>{
  const button=document.createElement('button');button.type='button';button.textContent='Betal med Klarna';
  button.onclick=()=>options.on_click((settings,payload,callback)=>{window.__recordAuthorize();window.__klarnaFixture.authorizations.push({settings,payload});window.__klarnaFixture.cancel=callback});
  document.querySelector(options.container).replaceChildren(button);done({show_form:true});
}})}}};window.klarnaAsyncCallback?.();`;

async function fixture(engine, { width = 390, network = false, presentationOnly = false, fallback = false, prepareError = false, checkoutError = false } = {}) {
  const browser = await engine.launch(engine === chromium ? { channel: process.env.BROWSER_CHANNEL } : {});
  try {
  const context = await browser.newContext({ viewport: { width, height: 1000 }, serviceWorkers: 'block', reducedMotion: 'reduce' });
  const state = { preparations: [], checkouts: [], adds: [], orders: 0, authorizations: 0, release: null, onPrepare: null, onAdd: null };
  await context.exposeBinding('__recordAuthorize', () => { state.authorizations++; });
  const currentCart = fallback ? { ...cart, requiresStandardCheckout: true, discountCodes: [{ code: 'FIXTURE', applicable: true }] } : cart;
  await context.route('**/*', async route => {
    const request = route.request(), url = new URL(request.url());
    if (network && url.href === 'https://js.klarna.com/web-sdk/v2/klarna.mjs') {
      return route.fulfill({headers:{'Access-Control-Allow-Origin':'*'},contentType:'application/javascript',body:`
        export async function KlarnaSDK(options) {
          const listeners = {};
          return { Payment: {
            on: (name, fn) => { listeners[name] = fn; },
            off: name => { delete listeners[name]; },
            presentation: async context => (window.__presented = context, { instruction:'SHOW_KLARNA', paymentOption: {
              paymentOptionId:'option', paymentButton: {} } }),
            button: config => ({ mount: target => {
              const context = window.__presented;
              window.__network = { context, options, mode: config.initiationMode, shape: config.shape };
              const host=document.createElement('klarna-payment-button');
              const el=document.createElement('button');
              el.style.cssText='width:100%;height:100%';
              el.textContent='Betal med Klarna';
              el.onclick=async()=>{
                try {
                  window.__network.result = await config.initiate({klarnaNetworkSessionToken:"opaque==",paymentOptionId:"option"});
                  listeners.abort();
                } catch { listeners.error?.(); }
              };
              host.attachShadow({mode:'open'}).append(el);
              document.querySelector(target).replaceChildren(host);
            } })
          }};
        }` });
    }
    if (network && url.pathname === '/api/klarna/quote') {
      return route.fulfill({json:{checkoutMethod:'klarna',orderPayload:{ ...offer, order_amount: state.confirmedAmount ?? offer.order_amount }}});
    }
    if (network && url.pathname === '/api/klarna/network') {
      if (request.postDataJSON().network === 'web-start') state.web = request.postDataJSON();
      const operation=request.postDataJSON().network;
      state.network ??= [];
      state.network.push(operation);
      return route.fulfill({json:operation==='web-start' ? {id:request.postDataJSON().id,paymentRequestUrl:'https://pay.klarna.com/fixture'} : {state:'declined'}});
    }
    if (request.url().startsWith('https://x.klarnacdn.net/kp/lib/v1/api.js')) return route.fulfill({ contentType: 'application/javascript', body: sdk });
    if (url.origin === 'https://checkout.example.test') return route.fulfill({ contentType: 'text/html', body: '<h1>Fixture checkout</h1>' });
    if (url.origin !== new URL(base).origin) return route.fulfill({ status: 204 });
    if (url.pathname === '/api/identity/klarna/status') return route.fulfill({ json: { available: true, connected: false, originSupported: true } });
    if (url.pathname === '/api/klarna/client-config') return route.fulfill({ json: { client_id: 'klarna_live_client_fixture', environment: 'production', network, networkPayments: !presentationOnly } });
    if (url.pathname === '/api/klarna/prepare') {
      state.preparations.push({ body: request.postDataJSON(), capability: request.headers()['x-utekos-checkout-fallback'] });
      const hold = new Promise(resolve => { state.release = resolve; });
      state.onPrepare?.(); await hold;
      if (prepareError) return route.fulfill({ status: 503, json: { cart: currentCart, warnings: [], error: 'Fixture: Klarna kunne ikke åpnes.' } });
      return route.fulfill({ json: { cart: state.confirmedAmount ? { ...currentCart, total: money(state.confirmedAmount / 100) } : currentCart, warnings: [], checkoutMethod: fallback ? 'shopify' : 'klarna',
        ...(fallback ? {} : { orderPayload: network ? { ...offer, order_amount: state.confirmedAmount ?? offer.order_amount } : { order_amount: 199000, order_lines: [] }, shopifyCartId: cart.id }) } });
    }
    if (url.pathname === '/api/cart/checkout') {
      state.checkouts.push(request.postDataJSON());
      if (checkoutError) return route.fulfill({ status: 503, json: { error: 'Fixture: kassen kunne ikke åpnes.' } });
      return route.fulfill({ json: { checkoutUrl: 'https://checkout.example.test/cart?discount=FIXTURE' } });
    }
    if (url.pathname === '/api/klarna/orders') { state.orders++; return route.fulfill({ status: 500, json: { error: 'Orders forbidden in browser fixtures' } }); }
    if (url.pathname === '/api/cart' && request.method() === 'POST') {
      state.adds.push(request.postDataJSON());
      const hold = new Promise(resolve => { state.release = resolve; });
      state.onAdd?.(); await hold;
      return route.fulfill({ json: { cart: currentCart, warnings: [] } });
    }
    if (url.pathname === '/api/cart') return route.fulfill({ json: { cart: currentCart, warnings: [] } });
    if (url.pathname.startsWith('/api/identity/klarna/prospect')) return route.fulfill({ json: { profile: null, matching: null } });
    if (!['GET', 'HEAD'].includes(request.method()) || request.resourceType() === 'ping') return route.fulfill({ status: 204 });
    return route.continue();
  });
  const page = await context.newPage(), errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.setDefaultTimeout(20000);
  await page.goto(new URL('/produkter/utekos-techdown?farge=havdyp&storrelse=stor', base).href, { waitUntil: 'domcontentloaded' });
  const add = page.locator('[class*="purchaseActions"] > button').first();
  const sticky = page.locator('aside[aria-label="Kjøp valgt variant"] button').first();
  const klarna = page.getByRole('button', { name: 'Betal med Klarna', exact: true }).first();
  await add.scrollIntoViewIfNeeded();
  await klarna.waitFor();
  return { page, add, sticky, klarna, state, errors, close: () => browser.close() };
  } catch (error) {
    await browser.close();
    throw error;
  }
}

for (const [name, engine] of [['chromium', chromium], ['webkit', webkit]]) {
  test(`TechDown gift proof keeps standard checkout until it is removed (${name})`, { skip: !base, timeout: 60000 }, async () => {
    const f = await fixture(engine);
    try {
      const originalButton = await f.klarna.elementHandle();
      await f.page.getByRole('button', { name: 'Gratis gavebevis på e-post' }).click();
      const picker = f.page.getByRole('dialog', { name: 'Velg motiv' });
      await picker.getByRole('radio', { name: 'Blåtime' }).click();
      await picker.getByRole('button', { name: 'Legg til gratis gavebevis' }).click();
      await picker.waitFor({ state: 'hidden' });
      // This storefront routes the selected gift proof through Shopify.
      assert.equal(await originalButton.evaluate(el => el.isConnected),false);
      assert.equal(f.state.preparations.length,0);
      assert.equal(f.state.authorizations,0);
      assert.ok(await f.add.isEnabled());
      await f.page.getByRole('button', { name: /Gavebevis .*Blåtime.*Endre/ }).click();
      await picker.getByRole('button', { name: 'Fjern gavebevis' }).click();
      await picker.waitFor({ state: 'hidden' });
      await f.klarna.waitFor();
      assert.equal(f.state.preparations.length,0);
      assert.equal(f.state.orders, 0);
      assert.deepEqual(f.errors, []);
    } finally { await f.close(); }
  });
  test(`Network v2 presentation keeps the existing Express checkout with no payment calls (${name})`, { skip: !base, timeout: 60000 }, async () => {
    const f = await fixture(engine, { network: true, presentationOnly: true, width: engine === webkit ? 390 : 1440 });
    try {
      const view = await f.page.evaluate(() => ({ presentation: window.__presented, legacy: !!window.__klarnaFixture }));
      assert.deepEqual(view, { presentation: { amount: 199000, currency: 'NOK', locale: 'nb-NO', intent: 'PAY' }, legacy: true });
      const script = f.page.locator('script[src="https://x.klarnacdn.net/kp/lib/v1/api.js"]');
      assert.equal(await script.count(),1);
      assert.equal(await script.evaluate(el => el.async && el === document.body.firstElementChild),true);
      assert.equal(await f.page.locator('a[href="/personvern#klarna-lagring"]').first().isVisible(),true);
      const button = await f.klarna.boundingBox();
      const add = await f.add.boundingBox();
      assert.equal(button.width, add.width);
      assert.equal(button.height, add.height);
      assert.equal(f.state.network, undefined);
      assert.equal(f.state.orders, 0);
      assert.equal(f.state.preparations.length, 0);
      assert.deepEqual(f.errors, []);
    } finally { await f.close(); }
  });
  test(`the v1 callback opens in the click and requests shipping with v2 presentation (${name})`, { skip: !base, timeout:60000 }, async()=>{
    const f=await fixture(engine,{network:true,presentationOnly:true,width:name==='webkit'?390:1440});
    try {
      const started=new Promise(resolve=>{f.state.onPrepare=resolve;});
      await f.klarna.click();
      await started;
      const authorizations=await f.page.evaluate(()=>window.__klarnaFixture.authorizations);
      assert.equal(authorizations.length,1);
      assert.equal(authorizations[0].settings.collect_shipping_address,true);
      assert.equal(authorizations[0].payload.order_amount,199000);
      await f.page.evaluate(()=>window.__klarnaFixture.cancel({approved:false}));
      f.state.release();
      await f.page.waitForFunction(()=>!document.querySelector('[class*="purchaseActions"] > button').disabled);
      assert.equal(f.state.network,undefined);
      assert.equal(f.state.orders,0);
      assert.deepEqual(f.errors,[]);
    } finally { await f.close(); }
  });
  test(`Network v2 stops a changed amount before submission (${name})`, { skip: !base, timeout: 60000 }, async () => {
    const f = await fixture(engine, { network: true });
    try {
      f.state.confirmedAmount = 210000;
      const started = new Promise(resolve => { f.state.onPrepare = resolve; });
      await f.klarna.click();
      await started;
      f.state.release();
      await f.page.getByText(/Handlekurven ble endret. Kontroller beløpet/).first().waitFor();
      await f.page.waitForFunction(() => window.__network.context.amount === 210000);
      assert.equal(f.state.network, undefined);
      assert.equal(f.state.orders, 0);
      assert.ok(await f.add.isEnabled());
      assert.deepEqual(f.errors, []);
    } finally { await f.close(); }
  });
  test(`Network v2 mounts the SDK and cancellation releases the cart (${name})`, { skip: !base, timeout: 90000 }, async () => {
    const f=await fixture(engine,{network:true, width: engine === webkit ? 390 : 1440});
    try {
      const add = await f.add.boundingBox();
      const klarna = await f.klarna.boundingBox();
      assert.deepEqual([klarna.width, klarna.height, add.height], [add.width, 48, 48]);
      assert.deepEqual(await f.add.evaluate(button => {
        const style = getComputedStyle(button);
        return [style.fontSize, style.fontWeight, style.textShadow, parseFloat(style.borderRadius) >= button.offsetHeight / 2];
      }), ['16px', '400', 'none', true]);
      const started = new Promise(resolve => { f.state.onPrepare = resolve; });
      await f.klarna.click();
      await started;
      f.state.release();
      await f.page.waitForFunction(() => window.__network.result && !document.querySelector('[class*="purchaseActions"] > button').disabled);
      const info=await f.page.evaluate(()=>window.__network);
      assert.equal(info.mode,'DEVICE_BEST');
      assert.equal(info.shape,'pill');
      assert.deepEqual(info.options.products,['PAYMENT']);
      assert.equal('partnerAccountId' in info.options,false);
      assert.deepEqual(info.context,{amount:199000,currency:'NOK',locale:'nb-NO',intent:'PAY'});
      assert.deepEqual(info.result,{paymentRequestUrl:'https://pay.klarna.com/fixture'});
      assert.deepEqual(Object.keys(f.state.web).sort(),['id','network','orderPayload']);
      assert.match(f.state.web.id,/^[0-9a-f-]{36}$/);
      assert.equal(f.state.web.orderPayload.order_amount,199000);
      assert.equal(await f.page.locator('script[src="https://x.klarnacdn.net/kp/lib/v1/api.js"]').count(),0);
      assert.deepEqual(f.state.network,['web-start','cancel']);
      assert.equal(f.state.orders,0);
      assert.deepEqual(f.errors,[]);
    } finally { await f.close(); }
  });
  test(`Klarna owns its loading state and cancellation releases every control (${name})`, { skip: !base, timeout: 90000 }, async () => {
    for (const width of [390, 1440]) {
      const f = await fixture(engine, { width });
      try {
        const started = new Promise(resolve => { f.state.onPrepare = resolve; });
        const label = await f.add.innerText();
        const addBox = await f.add.boundingBox();
        const klarnaBox = await f.klarna.boundingBox();
        assert.equal(klarnaBox.width, addBox.width);
        assert.equal(klarnaBox.height, addBox.height);
        const appearance = await f.add.evaluate(button => {
          const style = getComputedStyle(button);
          return [style.fontSize, style.fontWeight, style.textShadow, parseFloat(style.borderRadius) >= button.offsetHeight / 2];
        });
        assert.deepEqual(appearance, ['16px', '500', 'none', true]);
        await f.klarna.click(); await started;
        assert.equal(await f.add.isDisabled(), true);
        assert.equal(await f.add.getAttribute('aria-busy'), 'false');
        assert.equal(await f.sticky.getAttribute('aria-busy'), 'false');
        assert.equal(await f.add.innerText(), label);
        if (process.env.KLARNA_SCREENSHOTS) await f.page.screenshot({ path: `${process.env.KLARNA_SCREENSHOTS}/utekos-klarna-checkout-fixed-${name}-${width}.png` });
        f.state.release();
        await f.page.waitForFunction(() => window.__klarnaFixture.authorizations.length === 1);
        assert.equal(f.state.preparations.length, 1);
        assert.equal(f.state.preparations[0].body.handle, 'utekos-techdown');
        assert.equal(f.state.checkouts.length, 1);
        assert.equal(f.state.checkouts[0].method, 'klarna');
        await f.page.evaluate(() => window.__klarnaFixture.cancel({ approved: false }));
        await f.page.waitForFunction(() => !document.querySelector('[class*="purchaseActions"] > button').disabled);
        assert.equal(f.state.orders, 0); assert.deepEqual(f.errors, []);
      } finally { await f.close(); }
    }
  });

  test(`discounted Klarna click preserves the cart and navigates once without authorization (${name})`, { skip: !base, timeout: 60000 }, async () => {
    const f = await fixture(engine, { fallback: true });
    try {
      const started = new Promise(resolve => { f.state.onPrepare = resolve; });
      await f.klarna.click(); await started;
      assert.equal(await f.add.getAttribute('aria-busy'), 'false');
      f.state.release();
      await f.page.waitForURL('https://checkout.example.test/**');
      assert.equal(f.state.preparations.length, 1);
      assert.equal(f.state.preparations[0].capability, 'shopify');
      assert.equal(f.state.checkouts.length, 1);
      assert.equal(f.state.checkouts[0].method, 'shopify');
      assert.equal(f.state.adds.length, 0); assert.equal(f.state.orders, 0);
      assert.equal(f.state.authorizations, 0);
      assert.equal(new URL(f.page.url()).searchParams.get('discount'), 'FIXTURE');
      assert.deepEqual(f.errors, []);
    } finally { await f.close(); }
  });

  test(`failed discount handoff releases the cart without opening payment (${name})`, { skip: !base, timeout: 60000 }, async () => {
    const f = await fixture(engine, { fallback: true, checkoutError: true });
    try {
      const started = new Promise(resolve => { f.state.onPrepare = resolve; });
      await f.klarna.click(); await started; f.state.release();
      await f.page.getByRole('alert').filter({ hasText: 'Fixture: kassen kunne ikke åpnes.' }).waitFor();
      assert.equal(await f.add.isDisabled(), false);
      assert.equal(await f.add.getAttribute('aria-busy'), 'false');
      assert.equal(f.state.checkouts.length, 1); assert.equal(f.state.orders, 0);
      assert.equal(f.state.authorizations, 0); assert.equal(f.state.preparations.length, 1);
      assert.deepEqual(f.errors, []);
    } finally { await f.close(); }
  });

  test(`preparation errors leave both purchase controls idle and available (${name})`, { skip: !base, timeout: 60000 }, async () => {
    const f = await fixture(engine, { prepareError: true });
    try {
      const started = new Promise(resolve => { f.state.onPrepare = resolve; });
      await f.klarna.click(); await started; f.state.release();
      await f.page.getByRole('alert').filter({ hasText: 'Fixture: Klarna kunne ikke åpnes.' }).waitFor();
      assert.equal(await f.add.isDisabled(), false);
      assert.equal(await f.add.getAttribute('aria-busy'), 'false');
      assert.equal(await f.sticky.getAttribute('aria-busy'), 'false');
      assert.equal(f.state.checkouts.length, 0); assert.equal(f.state.orders, 0);
      assert.equal(await f.page.evaluate(() => window.__klarnaFixture.authorizations.length), 0);
      assert.deepEqual(f.errors, []);
    } finally { await f.close(); }
  });

  test(`add to cart shows progress on the clicked button and opens the cart directly (${name})`, { skip: !base, timeout: 60000 }, async () => {
    const f = await fixture(engine);
    try {
      const started = new Promise(resolve => { f.state.onAdd = resolve; });
      await f.add.click(); await started;
      assert.equal(await f.add.getAttribute('aria-busy'), 'true');
      assert.equal(await f.add.innerText(), 'Legger til …');
      assert.equal(await f.sticky.getAttribute('aria-busy'), 'false');
      f.state.release();
      await f.page.getByRole('dialog', { name: 'Handlekurven din' }).waitFor();
      assert.equal(await f.page.locator('[data-klarna-identity-modal]').count(), 0);
      await f.page.waitForFunction(() => document.querySelector('[class*="purchaseActions"] > button').getAttribute('aria-busy') === 'false');
      assert.equal(f.state.adds.length, 1); assert.equal(f.state.preparations.length, 0);
      assert.deepEqual(f.errors, []);
    } finally { await f.close(); }
  });
}
