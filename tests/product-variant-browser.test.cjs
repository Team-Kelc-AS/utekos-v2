/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require('node:assert/strict');
const test = require('node:test');
const { chromium, webkit } = require('playwright');

const base = process.env.PRODUCT_VARIANT_BASE_URL;
const preview = 'https://preview.utekos.no';
const options = { skip: !base, timeout: 90000 };

async function fixture(t, engine, handle, query = '') {
  const origin = new URL(base).origin;
  assert.ok(origin === preview || ['localhost', '127.0.0.1'].includes(new URL(base).hostname));
  const browser = await engine.launch();
  t.after(() => browser.close());
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 }, serviceWorkers: 'block', reducedMotion: 'reduce',
  });
  page.setDefaultTimeout(15000);
  const requests = [], errors = [];
  const path = '/produkter/' + handle;
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/*', route => {
    const req = route.request(), url = new URL(req.url());
    // Never send a checkout, cart mutation, analytics event or third-party request.
    if (url.origin !== origin || !['GET', 'HEAD'].includes(req.method()) ||
        req.resourceType() === 'ping' || url.pathname.startsWith('/telemetry/')) {
      return route.fulfill({ status: 409, json: { error: 'Blocked in browser test' } });
    }
    if (url.pathname === path && (req.isNavigationRequest() || url.searchParams.has('_rsc'))) {
      requests.push(url.pathname);
    }
    if (origin === preview && process.env.VERCEL_AUTOMATION_BYPASS_SECRET) {
      return route.continue({ headers: {
        ...req.headers(), 'x-vercel-protection-bypass': process.env.VERCEL_AUTOMATION_BYPASS_SECRET,
      } });
    }
    return route.continue();
  });
  const response = await page.goto(origin + path + query, { waitUntil: 'domcontentloaded', timeout: 40000 });
  assert.equal(response.status(), 200);
  const product = page.locator('[data-product-variant]');
  await product.waitFor();
  const initial = await product.getAttribute('data-product-variant');
  assert.equal(await page.locator('main').count(), 1);
  assert.equal(await page.locator('main#main-content > script#site-jsonld').count(), 1);
  assert.equal(await page.locator('main#main-content > script#product-jsonld').count(), 1);
  requests.length = 0;
  t.after(() => {
    assert.deepEqual(errors, []);
    assert.deepEqual(requests, [], 'Unexpected product request after variant switch');
  });
  return { page, product, initial };
}

for (const engine of [chromium, webkit]) {
  test(`gift card amount, history and sticky cart agree (${engine.name()})`, options, async t => {
    const query = base === preview ? '' : '?fbclid=AaBc123_-XyZ&utm_source=test';
    const { page, product, initial } = await fixture(t, engine, 'gavekort', query);
    const other = product.locator('a[data-variant]:not([aria-current])[data-available=true]').first();
    const target = new URL(await other.getAttribute('href'), base);
    const id = 'gid://shopify/ProductVariant/' + target.searchParams.get('variant');
    const label = await other.textContent();
    await other.click();
    assert.equal(await product.getAttribute('data-product-variant'), id);
    assert.equal(page.url(), target.href);
    if (query) assert.equal(target.searchParams.get('fbclid'), 'AaBc123_-XyZ');
    const sticky = page.locator('aside[aria-label="Kjøp valgt variant"]');
    assert.ok((await sticky.textContent()).includes(label));
    assert.ok(label.includes(await product.locator('strong').first().textContent()));
    await page.goBack();
    await page.waitForFunction(v => document.querySelector('[data-product-variant]')?.dataset.productVariant === v, initial);
    await page.goForward();
    await page.waitForFunction(v => document.querySelector('[data-product-variant]')?.dataset.productVariant === v, id);
    const add = page.waitForRequest(r => r.method() === 'POST' && new URL(r.url()).pathname === '/api/cart');
    await sticky.locator('button').click();
    assert.equal((await add).postDataJSON().variantId, id);
  });

  test(`two rapid sizes followed immediately by add use the last size (${engine.name()})`, options, async t => {
    const { page, product, initial } = await fixture(t, engine, 'utekos-techdown');
    const sizes = product.locator('a[data-variant-option=storrelse][data-available=true]:not([aria-current])');
    const labels = await sizes.allTextContents();
    assert.ok(labels.length >= 2);
    const add = page.waitForRequest(r => r.method() === 'POST' && new URL(r.url()).pathname === '/api/cart');
    await product.getByRole('link', { name: labels[0], exact: true }).click();
    await product.getByRole('link', { name: labels[1], exact: true }).click();
    await product.getByRole('button', { name: 'Legg i handlekurven', exact: true }).click();
    const sent = (await add).postDataJSON();
    const item = JSON.parse(await product.getAttribute('data-tracking-commerce')).items[0];
    assert.notEqual(sent.variantId, initial);
    assert.equal(sent.variantId, item.variant_id);
    assert.equal(sent.variantId, await product.getAttribute('data-product-variant'));
    assert.ok(item.selected_options.some(option => option.value === labels[1]));
    assert.equal(await product.locator('a[data-variant-option=storrelse][aria-current]').textContent(), labels[1]);
  });

  test(`Comfyrobe buy now uses the new size (${engine.name()})`, options, async t => {
    const { page, product } = await fixture(t, engine, 'comfyrobe');
    const size = product.locator('a[data-variant-option=storrelse][data-available=true]:not([aria-current])').first();
    const expected = (await size.textContent()).toLowerCase();
    const checkout = page.waitForRequest(r => r.method() === 'POST' && new URL(r.url()).pathname === '/api/cart/comfy-buy-now');
    await size.click();
    await product.getByRole('button', { name: 'Kjøp nå', exact: true }).click();
    assert.equal((await checkout).postDataJSON().size, expected);
  });
}

test('soft navigation drops the previous product graph, including hidden routes', options, async t => {
  const { page } = await fixture(t, chromium, 'gavekort');
  const scripts = 'script[type="application/ld+json"]';
  await page.evaluate(() => { window.sameDocument = true; });
  await page.locator('a[href="/uteguiden"]').first().evaluate(link => link.click());
  await page.waitForURL('**/uteguiden');
  await page.waitForFunction(() => document.getElementById('knowledge-overview') && !document.getElementById('product-jsonld'));
  assert.equal(await page.evaluate(() => window.sameDocument), true);
  assert.equal(await page.locator(scripts).count(), 2);
  assert.equal(await page.locator('main#main-content ' + scripts).count(), 2);
});
