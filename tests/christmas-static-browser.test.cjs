/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require('node:assert/strict');
const { readFileSync, existsSync } = require('node:fs');
const test = require('node:test');
const { load } = require('cheerio/slim');
const { chromium, webkit } = require('playwright');

// Run against next start after building the same checkout. Serve the actual
// prerender instead of letting next start's htmlLimitedBots bypass it.
const base = process.env.CHRISTMAS_STATIC_BASE_URL;
const route = '/kampanje/julegaver';
const output = `.next/output/functions${route}`;

test('Christmas HTML is complete before hydration', { skip: !base }, () => {
  const manifest = JSON.parse(readFileSync('.next/prerender-manifest.json', 'utf8'));
  const entry = manifest.routes[route];
  assert.equal(entry.response, 'complete');
  assert.equal(entry.compute, 'static');
  if (existsSync(output + '.prerender-config.json')) {
    for (const suffix of ['', '.rsc']) {
      const config = JSON.parse(readFileSync(output + suffix + '.prerender-config.json', 'utf8'));
      assert.ok(!config.experimentalBypassFor.some(rule => rule.key === 'user-agent' && rule.value === '.*(?:.*).*'));
      assert.ok(config.experimentalBypassFor.some(rule => rule.key === 'next-action' || rule.value === 'POST'));
    }
  }
  const $ = load(readFileSync(htmlPath(), 'utf8'));
  assert.equal($('head link[rel=canonical]').attr('href'), 'https://utekos.no' + route);
  const image = $('head meta[property="og:image"]');
  assert.equal(image.length, 1);
  const imageUrl = new URL(image.attr('content'));
  assert.equal(imageUrl.origin, 'https://utekos.no');
  assert.ok(imageUrl.pathname.startsWith(route + '/opengraph-image'));
  const alt = readFileSync('src/app/(marketing)/kampanje/julegaver/(oversikt)/opengraph-image.alt.txt', 'utf8').trim();
  assert.ok(alt);
  assert.equal($('head meta[property="og:image:alt"]').attr('content')?.trim(), alt);
  assert.equal($('head meta[name="twitter:image"]').attr('content'), imageUrl.href);
  assert.equal($('head meta[name="twitter:image:alt"]').attr('content')?.trim(), alt);
  assert.equal($('header button[aria-label="Åpne handlekurv"]').length, 1);
  for (const id of ['christmas-hero-heading', 'bestselgere', 'kundeomtaler', 'techdown-3d-heading', 'gavekort']) {
    assert.equal($('main #' + id).length, 1, id);
  }
  assert.ok($('#bestselgere input[name=variant]').length > 0);
  // Product events come from these attributes; the page has no product page element of its own.
  const techDown = JSON.parse($('#bestselgere[data-tracking-list="julegaver-techdown"] [data-tracking-commerce]').attr('data-tracking-commerce'));
  assert.equal(techDown.items[0].product_handle, 'utekos-techdown');
  assert.equal($('#bestselgere [data-tracking-commerce] [data-tracking-size-guide] button[aria-haspopup=dialog]').length, 1);
  const giftCard = JSON.parse($('#gavekort[data-tracking-list="julegaver-gavekort"] [data-tracking-commerce]').attr('data-tracking-commerce'));
  assert.equal(giftCard.items[0].product_handle, 'gavekort');
  assert.equal($('#gavekort [data-tracking-commerce] a[href="/produkter/gavekort"]').length, 1);
  assert.equal($('main [data-tracking-product]').length, 0);
});

function htmlPath() {
  const html = '.next/server/app' + route + '.html';
  return existsSync(html) ? html : output + '.prerender-fallback.html';
}

for (const engine of [chromium, webkit]) {
  test(`static Christmas page shares one pending cart read (${engine.name()})`, { skip: !base, timeout: 30000 }, async () => {
    const browser = await engine.launch();
    const pending = Promise.withResolvers();
    try {
      const page = await browser.newPage({ viewport: { width: engine === webkit ? 390 : 1440, height: 900 } });
      page.setDefaultTimeout(10000);
      const errors = [];
      let reads = 0;
      page.on('pageerror', error => errors.push(error.message));
      page.on('console', msg => {
        if (/hydration|Minified React error/i.test(msg.text())) errors.push(msg.text());
      });
      await page.route('**/*', async request => {
        const url = new URL(request.request().url());
        if (url.origin !== new URL(base).origin || request.request().method() !== 'GET') {
          return request.fulfill({ status: 204 });
        }
        if (url.pathname === route && request.request().isNavigationRequest()) {
          return request.fulfill({ path: htmlPath(), contentType: 'text/html; charset=utf-8' });
        }
        if (url.pathname === '/api/cart') {
          reads++;
          await pending.promise;
          return request.fulfill({ json: { cart: { id: null, lines: [], totalQuantity: 0 }, warnings: [] } });
        }
        if (url.pathname === '/api/cart/suggestions') return request.fulfill({ json: { products: [] } });
        return request.continue();
      });
      const cartRequested = page.waitForRequest(req => new URL(req.url()).pathname === '/api/cart');
      await page.goto(new URL(route + '?utm_source=fixture', base).href, { waitUntil: 'domcontentloaded' });
      await cartRequested;
      await page.getByRole('button', { name: 'Åpne handlekurv' }).click();
      const loading = page.getByText('Laster handlekurven …');
      await loading.waitFor();
      pending.resolve();
      await loading.waitFor({ state: 'hidden' });
      assert.equal(reads, 1);
      assert.deepEqual(errors, []);
    } finally {
      pending.resolve();
      await browser.close();
    }
  });
}
