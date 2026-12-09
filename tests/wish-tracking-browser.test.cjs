/* eslint-disable @typescript-eslint/no-require-imports */
// «Ønsk deg denne» in Chromium: the real dialog, card sharing UI and tracking
// runtime. Every request is intercepted; no provider, Shopify or Vercel is contacted.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const esbuild = require('esbuild');
const { chromium, expect } = require('playwright/test');
const root = path.resolve(__dirname, '..');

const WISH_ID = 'Xy9_k2mQp0A';
const TOKEN = 'AbCdEfGh_ijkl-1234';
const created = {
  wishId: WISH_ID,
  urls: Object.fromEntries(Object.entries({
    share: 'deling', copy: 'kopi', email: 'epost', image: 'kort-bilde', pdf: 'kort-pdf',
  }).map(([channel, medium]) => [channel,
    `https://utekos.no/onske/${TOKEN}?utm_source=onskelenke&utm_medium=${medium}&utm_campaign=jul-2026&utm_content=wish_${WISH_ID}`])),
  card: { image: `https://utekos.no/onske/${TOKEN}/bilde`, pdf: `https://utekos.no/onske/${TOKEN}/pdf` },
};
// 1 × 1 transparent PNG.
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');
let browser, script, css;

test.before(async () => {
  const result = await esbuild.build({
    stdin: { resolveDir: root, loader: 'tsx', contents: `
      import {createRoot} from 'react-dom/client';
      import {WishButton} from './src/assets/components/wish/WishButton';
      import {attachCommerceTracking,reportNavigation} from './src/lib/tracking/runtime';
      import {observeTrackedPage} from './src/lib/tracking/dom-observers';
      import {selectionKey} from './src/lib/tracking/selection-key';
      const commerce = {currency:'NOK',value:1592,gross_value:1990,tax_value:398,items:[{
        item_id:'9',product_id:'9',variant_id:'46944403915000',item_name:'Utekos TechDown™',product_handle:'utekos-techdown',
        quantity:1,unit_price:1592,gross_unit_price:1990,tax_amount:398,tax_rate:.25,taxable:true,
        price_includes_tax:true,available_for_sale:true,currently_not_in_stock:false,quantity_available:10,
        selected_options:[],collection_ids:[],collection_titles:[]
      }]};
      reportNavigation();
      attachCommerceTracking();
      const route = location.pathname;
      const app = route.startsWith('/onske/')
        // Same attributes as the gift page: route, product and an empty
        // variant selection, because utm_* never count as a selection.
        ? <article data-tracking-route={route} data-tracking-product={route}
            data-tracking-selection={selectionKey({})} data-tracking-commerce={JSON.stringify(commerce)}>
            <h1>Ida ønsker seg denne til jul</h1>
          </article>
        : <div data-tracking-route={route} data-tracking-commerce={JSON.stringify(commerce)}>
            <WishButton handle="utekos-techdown" variantId="gid://shopify/ProductVariant/46944403915000"
              title="Utekos TechDown™" variantLabel="Havdyp / Stor / Unisex" />
          </div>;
      createRoot(document.getElementById('root')).render(app);
      window.__stopObservers = observeTrackedPage();
    ` },
    absWorkingDir: root, bundle: true, format: 'iife', platform: 'browser',
    jsx: 'automatic', outdir: '/tmp/utekos-wish-test', write: false,
    define: {
      'process.env.NEXT_PUBLIC_TRACKING_ENABLED': 'window.__trackingEnabled',
      'process.env.NEXT_PUBLIC_VERCEL_ENV': '"production"',
      'process.env.VERCEL_ENV': '"production"',
      'process.env.NODE_ENV': '"production"', 'process.env': '{}',
    },
  });
  script = result.outputFiles.find(f => f.path.endsWith('.js')).text;
  css = result.outputFiles.find(f => f.path.endsWith('.css'))?.text ?? '';
  browser = await chromium.launch();
});
test.after(async () => { await browser?.close(); });

async function fixture(t, url, { trackingEnabled = true, wishStatus = 200 } = {}) {
  const context = await browser.newContext({ serviceWorkers: 'block' });
  t.after(() => context.close());
  const collected = [], wishRequests = [], forbidden = [], errors = [];
  t.after(() => { assert.deepEqual(forbidden, []); assert.deepEqual(errors, []); });
  await context.route('**/*', async route => {
    const request = route.request(), target = new URL(request.url());
    if (target.origin === 'https://utekos.no' && request.isNavigationRequest()) return route.fulfill({
      contentType: 'text/html', body: '<!doctype html><title>Wish fixture</title><div id="root"></div>',
    });
    if (target.origin === 'https://utekos.no' && target.pathname === '/api/onske') {
      wishRequests.push(request.postDataJSON());
      return wishStatus === 200
        ? route.fulfill({ json: created })
        : route.fulfill({ status: wishStatus, json: { error: 'Denne varianten er ikke tilgjengelig nå.' } });
    }
    if (target.origin === 'https://utekos.no' && target.pathname.startsWith(`/onske/${TOKEN}/`))
      return route.fulfill({ body: PNG, contentType: 'image/png' });
    if (target.origin === 'https://utekos.no' && target.pathname.startsWith('/api/')) {
      collected.push({ path: target.pathname, body: request.postDataJSON() });
      if (target.pathname === '/api/meta/client-ip') return route.fulfill({ json: { client_ip_address: '192.0.2.1' } });
      if (target.pathname === '/api/meta/parameter-context') return route.fulfill({ json: { fbp: 'fb.1.1700000000000.123456789' } });
      return route.fulfill({ status: 202, json: { status: 'accepted' } });
    }
    if (target.pathname === '/favicon.ico') return route.fulfill({ status: 204 });
    if (target.origin === 'https://edge.utekos.no') return route.abort('blockedbyclient');
    forbidden.push(target.origin + target.pathname);
    return route.abort();
  });
  const page = await context.newPage();
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(url);
  await page.evaluate(enabled => {
    window.__trackingEnabled = enabled ? 'true' : 'false';
    window.dataLayer = [];
    window.dataLayer.push = function (...entries) {
      for (const e of entries) if (e?.[0] === 'get' && typeof e[3] === 'function') e[3](e[2] === 'client_id' ? '123.456' : '789');
      return Array.prototype.push.apply(this, entries);
    };
  }, trackingEnabled);
  if (css) await page.addStyleTag({ content: css });
  await page.addScriptTag({ content: script });
  return { page, wishRequests, events: name => collected.filter(r => r.body?.event_name === name) };
}

test('creating a wish sends one add_to_wishlist with the wish ID, and the card can be shared', async t => {
  const { page, wishRequests, events } = await fixture(t, 'https://utekos.no/produkter/utekos-techdown');
  await page.getByRole('button', { name: 'Ønsk deg denne' }).click();
  const dialog = page.getByRole('dialog', { name: 'Ønsk deg denne' });
  await expect(dialog).toBeVisible();
  await dialog.getByLabel('Fra (valgfritt)').fill('Ida');
  await dialog.getByRole('button', { name: 'Kort', exact: true }).click();
  assert.equal(await dialog.getByLabel('Hilsen').inputValue(), 'Juleønsket mitt. Størrelsen er valgt.');
  assert.equal(events('add_to_wishlist').length, 0, 'nothing is tracked before the wish exists');
  await page.getByRole('button', { name: 'Lag ønskekort' }).click();

  await expect(dialog.getByText('Ønskekortet er klart.', { exact: false })).toBeVisible();
  assert.deepEqual(wishRequests, [{
    handle: 'utekos-techdown',
    variantId: 'gid://shopify/ProductVariant/46944403915000',
    name: 'Ida',
    message: 'Juleønsket mitt. Størrelsen er valgt.',
  }]);
  await expect.poll(() => events('add_to_wishlist').length).toBe(1);
  const event = events('add_to_wishlist')[0].body;
  assert.equal(event.custom_data.wishlist_mutation_id, `wish_${WISH_ID}`);
  assert.equal(event.custom_data.currency, 'NOK');
  assert.equal(event.custom_data.value, 1592);
  assert.equal(event.custom_data.items[0].variant_id, '46944403915000');
  assert.equal(JSON.stringify(event).includes('Ida'), false, 'the sender name never reaches tracking');
  assert.equal(JSON.stringify(event).includes(TOKEN), false, 'the wish token never reaches tracking');

  // Every way of sharing keeps its own medium and the same wish ID.
  assert.equal(await dialog.getByLabel('Ønskelenke').inputValue(), created.urls.copy);
  assert.equal(await dialog.getByRole('link', { name: 'PDF for utskrift' }).getAttribute('href'), created.card.pdf);
  const mailto = await dialog.getByRole('link', { name: 'E-post' }).getAttribute('href');
  assert.ok(decodeURIComponent(mailto).includes(created.urls.email));
  assert.equal(await dialog.getByRole('img').getAttribute('src'), created.card.image);

  // A second wish is a new event; closing and reopening never repeats one.
  await page.getByRole('button', { name: 'Endre hilsen' }).click();
  await expect(page.getByRole('button', { name: 'Lag ønskekort' })).toBeVisible();
  assert.equal(events('add_to_wishlist').length, 1);
});

test('a rejected wish shows the reason and tracks nothing', async t => {
  const { page, events } = await fixture(t, 'https://utekos.no/produkter/utekos-techdown', { wishStatus: 409 });
  await page.getByRole('button', { name: 'Ønsk deg denne' }).click();
  await page.getByRole('button', { name: 'Lag ønskekort' }).click();
  await expect(page.getByRole('alert')).toHaveText('Denne varianten er ikke tilgjengelig nå.');
  await expect(page.getByRole('button', { name: 'Lag ønskekort' })).toBeEnabled();
  assert.equal(events('add_to_wishlist').length, 0);
});

test('with tracking switched off a wish still works and sends nothing', async t => {
  const { page, events } = await fixture(t, 'https://utekos.no/produkter/utekos-techdown', { trackingEnabled: false });
  await page.getByRole('button', { name: 'Ønsk deg denne' }).click();
  await page.getByRole('button', { name: 'Lag ønskekort' }).click();
  await expect(page.getByText('Ønskekortet er klart.', { exact: false })).toBeVisible();
  await page.waitForTimeout(300);
  assert.equal(events('add_to_wishlist').length, 0);
});

test('the gift page reports view_item once although its URL carries utm_* labels', async t => {
  const { page, events } = await fixture(t, `${created.urls.image}`);
  await expect(page.getByRole('heading', { name: 'Ida ønsker seg denne til jul' })).toBeVisible();
  await expect.poll(() => events('view_item').length).toBe(1);
  const event = events('view_item')[0].body;
  assert.equal(event.custom_data.items[0].variant_id, '46944403915000');
  assert.equal(new URL(event.page_url).searchParams.get('utm_content'), `wish_${WISH_ID}`);
  assert.equal(new URL(event.page_url).searchParams.get('utm_medium'), 'kort-bilde');
  await page.waitForTimeout(300);
  assert.equal(events('view_item').length, 1);
});
