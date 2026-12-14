/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require('node:assert/strict');
const test = require('node:test');
const { chromium, webkit } = require('playwright');

const base = process.env.KLARNA_CAMPAIGN_BASE_URL;
const variantId = 'gid://shopify/ProductVariant/46944403882232';
const money = { currencyCode: 'NOK', amount: '1990.00' };
const cart = { id: 'fixture-cart', totalQuantity: 1, subtotal: money, total: money, commerce: null,
  lines: [{ variantId, quantity: 1 }], requiresStandardCheckout: false };
const offer = { purchase_country: 'NO', purchase_currency: 'NOK', locale: 'nb-NO', order_amount: 199000,
  order_lines: [{ reference: variantId, name: 'TechDown Middels', quantity: 1, type: 'physical',
    unit_price: 199000, total_amount: 199000, product_url: 'https://utekos.no/produkter/utekos-techdown' }],
  merchant_urls: { confirmation: 'https://utekos.no/kjop/fullfort', notification: 'https://backend.utekos.no/api/klarna/notifications' } };
const orderPayload = { ...offer, merchant_reference1: cart.id };
const address = { street_address: 'Testveien 1', postal_code: '5000', city: 'Bergen', country: 'NO' };

const sdk = `window.Klarna = { Payments: { Buttons: { init: () => ({ load(options, ready) {
  const button = document.createElement('button');
  button.style.cssText = 'box-sizing:border-box;width:100%;height:100%';
  button.dataset.shape = options.shape;
  button.textContent = 'Betal med Klarna';
  button.onclick = () => {
    let insideClick = true;
    options.on_click((settings, payload, callback) => {
      window.authorization = { insideClick, settings, payload };
      window.answer = callback;
    });
    insideClick = false;
  };
  const host = document.querySelector(options.container);
  const root = host.shadowRoot ?? host.attachShadow({ mode: 'open' });
  root.append(button);
  ready({show_form:true});
} }) } } }; window.klarnaAsyncCallback();`;

test('one Klarna button per home product after repeated back navigation', { skip: !base, timeout: 90000 }, async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1920, height: 900 }, reducedMotion: 'reduce' });
    await page.route('**/*', route => {
      const request = route.request(), url = new URL(request.url());
      if (url.href === 'https://x.klarnacdn.net/kp/lib/v1/api.js') return route.fulfill({ contentType: 'application/javascript', body: sdk });
      if (url.origin !== new URL(base).origin || request.method() !== 'GET') return route.fulfill({ status: 204 });
      if (url.pathname === '/api/klarna/client-config') return route.fulfill({ json: { client_id: 'klarna_live_client_fixture', environment: 'production' } });
      return route.continue();
    });
    await page.goto(base, { waitUntil: 'domcontentloaded' });
    const cards = page.locator('[data-tracking-list="home-products"] [id^="klarna-express-checkout-"]');
    for (let visit = 0; visit < 3; visit++) {
      if (visit) {
        await page.getByRole('link', { name: 'Se julegaver', exact: true }).click();
        await page.waitForURL('**/kampanje/julegaver');
        await page.goBack();
      }
      await cards.first().scrollIntoViewIfNeeded();
      for (let i = 0; i < 4; i++) {
        const buttons = cards.nth(i).getByRole('button', { name: 'Betal med Klarna' });
        await buttons.first().waitFor();
        assert.equal(await buttons.count(), 1);
      }
    }
  } finally {
    await browser.close();
  }
});

for (const [name, engine, scenario] of [
  ['Chromium', chromium, 'cancel and retry'],
  ['WebKit', webkit, 'cancel and retry'],
  ['Chromium', chromium, 'lost add response'],
  ['WebKit', webkit, 'discounted cart'],
]) {
  test(`julegaver checkout, ${scenario} (${name})`, { skip: !base, timeout: 90000 }, async () => {
    const browser = await engine.launch();
    try {
      const page = await browser.newPage({ viewport: { width: name === 'WebKit' ? 390 : 1440, height: 900 } });
      const quotes = [], preparations = [], methods = [], orders = [];
      const standard = scenario === 'discounted cart';
      const lostResponse = scenario === 'lost add response';
      const confirmationUrl = new URL('/fixture-complete', base).href;
      await page.route('**/*', async route => {
        const req = route.request(), url = new URL(req.url());
        if (url.href === 'https://x.klarnacdn.net/kp/lib/v1/api.js') return route.fulfill({ contentType: 'application/javascript', body: sdk });
        if (url.origin !== new URL(base).origin) return route.fulfill({ status: 204 });
        switch (url.pathname) {
          case '/api/klarna/client-config': return route.fulfill({ json: { client_id: 'klarna_live_client_fixture', environment: 'production' } });
          case '/api/klarna/quote': {
            const selection = req.postDataJSON();
            quotes.push(selection);
            return route.fulfill({ json: standard ? { checkoutMethod: 'shopify' }
              : { checkoutMethod: 'klarna', orderPayload: selection.scope ? orderPayload : offer } });
          }
          case '/api/klarna/prepare':
            preparations.push(req.postDataJSON());
            if (lostResponse && preparations.length === 1) return route.abort('failed');
            return route.fulfill({ json: { checkoutMethod: standard ? 'shopify' : 'klarna', cart, warnings: [], orderPayload, shopifyCartId: cart.id } });
          case '/api/cart/checkout':
            methods.push(req.postDataJSON().method);
            return route.fulfill({ json: { checkoutUrl: confirmationUrl } });
          case '/api/klarna/orders':
            orders.push(req.postDataJSON());
            return route.fulfill({ json: { redirect_url: confirmationUrl } });
          case '/fixture-complete': return route.fulfill({ contentType: 'text/html', body: 'OK' });
          case '/api/cart': return route.fulfill({ json: { cart: preparations.length ? cart : { ...cart, id: null, lines: [], totalQuantity: 0 }, warnings: [] } });
        }
        if (!['GET','HEAD'].includes(req.method())) return route.fulfill({ status: 204 });
        return route.continue();
      });
      await page.goto(new URL('/kampanje/julegaver', base).href, { waitUntil: 'domcontentloaded' });
      const size = page.getByRole('radio', { name: /Middels/ });
      await page.waitForFunction(() => {
        const input = document.querySelector('input[name=variant]');
        return input && Object.keys(input).some(key => key.startsWith('__reactFiber$'));
      });
      await page.locator('#bestselgere [id^="klarna-express-checkout-"]').scrollIntoViewIfNeeded();
      await page.getByRole('button', { name: 'Betal med Klarna' }).click();
      assert.equal(await page.locator('input[name=variant]:focus').count(), 1);
      assert.equal(await page.locator('input[name=variant]:checked').count(), 0);
      assert.equal(await page.evaluate(() => window.authorization), undefined);
      assert.deepEqual([quotes, preparations, orders], [[], [], []]);
      await size.check();
      if (standard) {
        await page.getByRole('button', { name: 'Fortsett til kassen' }).click();
        await page.waitForURL('**/fixture-complete');
        assert.deepEqual(preparations, [{ handle: 'utekos-techdown', variantId }]);
        assert.deepEqual(methods, ['shopify']);
        assert.deepEqual(orders, []);
        return;
      }
      const button = page.getByRole('button', { name: 'Betal med Klarna' });
      await button.waitFor();
      assert.equal(await button.getAttribute('data-shape'), 'default');
      const add = page.getByRole('button', { name: 'Legg i handlekurv', exact: true });
      const dimensions = element => {
        const { x, width, height } = element.getBoundingClientRect();
        return { x, width, height };
      };
      assert.deepEqual(await add.evaluate(dimensions), await button.evaluate(dimensions));
      assert.deepEqual(await add.evaluate(element => {
        const style = getComputedStyle(element);
        return [style.borderRadius, style.borderWidth, style.backgroundImage.includes('linear-gradient')];
      }), ['8px', '0px', true]);
      assert.deepEqual(preparations, []);
      assert.equal(quotes.at(-1).variantId, variantId);
      await button.click();
      const authorization = await page.evaluate(() => window.authorization);
      assert.equal(authorization.insideClick, true);
      assert.deepEqual(authorization.settings, { auto_finalize: true, collect_shipping_address: true });
      assert.deepEqual(authorization.payload, offer);
      await page.evaluate(() => window.answer({ approved: false }));
      await page.waitForFunction(() => !document.querySelector('input[name=variant]').matches(':disabled'));
      assert.equal(orders.length, 0);
      await button.click();
      await page.evaluate(address => {
        const result = { approved: true, authorization_token: 'fixture', collected_shipping_address: address };
        window.answer(result);
        window.answer(result);
      }, address);
      await page.waitForURL('**/fixture-complete');
      assert.deepEqual(preparations, [{ handle: 'utekos-techdown', variantId }, { scope: 'cart' }]);
      assert.deepEqual(methods, lostResponse ? ['klarna'] : ['klarna', 'klarna']);
      assert.deepEqual(orders, [{ authorizationToken: 'fixture', orderPayload, shopifyCartId: cart.id, collectedShippingAddress: address }]);
    } finally {
      await browser.close();
    }
  });
}
