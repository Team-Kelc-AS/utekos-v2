/* eslint-disable @typescript-eslint/no-require-imports */
// Offline contract tests for the Snap Pixel bridge. The browser and the
// scevent.min.js loader are explicit fixtures.
const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createHash } = require('node:crypto');

const SCRIPT = readFileSync(path.join(__dirname, '..', 'public/analytics/snapchat-pixel-canonical-v1.js'), 'utf8');
const CANONICAL_BROWSER_EVENT = 'utekos:meta-canonical-browser-event';
const PIXEL_ID = 'ce784f1e-cc9a-405f-b245-d60bfe1bb714';
const sha = value => createHash('sha256').update(value, 'utf8').digest('hex');

function harness({ dataLayer = [], userAgent = 'Mozilla/5.0 Fixture', reloading = false } = {}) {
  const listeners = {};
  const inserted = [];
  const document = {
    head: { appendChild: node => inserted.push(node) },
    createElement: () => ({}),
    getElementsByTagName: () => [{ parentNode: { insertBefore: node => inserted.push(node) } }],
  };
  const window = {
    navigator: { userAgent },
    dataLayer,
    __utekosConsentReloading: reloading,
    addEventListener: (name, listener) => { (listeners[name] ||= []).push(listener); },
  };
  vm.runInContext(SCRIPT, vm.createContext({ window, document }));
  // The bridge runs in its own realm; compare plain JSON values.
  const calls = () => (window.snaptr ? JSON.parse(JSON.stringify(window.snaptr.queue.map(args => Array.from(args)))) : []);
  const broadcast = canonical => (listeners[CANONICAL_BROWSER_EVENT] || []).forEach(listener => listener({ detail: { event: canonical.event_name, event_id: canonical.event_id, canonical_event: canonical } }));
  return { window, inserted, calls, broadcast };
}

function canonical(event_name, custom_data, overrides = {}) {
  return {
    schema_version: 1,
    event_name,
    event_id: overrides.event_id ?? `${event_name}-0000-4000-8000-000000000001`,
    environment: 'production',
    consent: { analytics: 'granted', marketing: 'granted', preferences: 'granted', source: 'operator_policy', version: '1' },
    external_id: 'anon_0f8fad5b-d9cb-469f-a165-70867728950e',
    page_view_id: '7c9e6679-7425-40de-944b-e07fc1f90ae7',
    ...(custom_data ? { custom_data } : {}),
    ...overrides,
  };
}

const comfyrobe = {
  item_id: 'gid://shopify/ProductVariant/46944403882232',
  product_id: 'gid://shopify/Product/9001',
  variant_id: 'gid://shopify/ProductVariant/46944403882232',
  item_name: 'Comfyrobe™',
  item_brand: 'Utekos',
  item_category: 'Ponchoer',
  quantity: 2,
  unit_price: 1592,
};

test('maps exactly the storefront-owned Canonical events to Snap standard events', () => {
  const { window } = harness();
  assert.equal(window.__utekosSnapchatCanonical.pixelId, PIXEL_ID);
  assert.deepEqual({ ...window.__utekosSnapchatCanonical.eventMap }, {
    page_view: 'PAGE_VIEW',
    view_item: 'VIEW_CONTENT',
    add_to_cart: 'ADD_CART',
    begin_checkout: 'START_CHECKOUT',
  });
});

test('loads nothing before a marketing-consented production Canonical event', () => {
  const { window, inserted, broadcast } = harness();
  broadcast(canonical('page_view', undefined, { consent: { marketing: 'denied' } }));
  broadcast(canonical('page_view', undefined, { environment: 'preview' }));
  assert.equal(window.snaptr, undefined);
  assert.equal(inserted.length, 0);
});

test('respects a consent reload in progress', () => {
  const { window, broadcast } = harness({ reloading: true });
  broadcast(canonical('page_view'));
  assert.equal(window.snaptr, undefined);
});

test('initializes the Kelc AS Pixel once with the hashed email and uses event_id as client_dedup_id', () => {
  const email = sha('kunde@example.no');
  const { inserted, calls, broadcast } = harness();
  broadcast(canonical('page_view', undefined, { user_data: { email_sha256: [email] } }));
  broadcast(canonical('view_item', { currency: 'NOK', value: 1592, items: [{ ...comfyrobe, quantity: 1 }] }));

  assert.equal(inserted.length, 1);
  assert.equal(inserted[0].src, 'https://sc-static.net/scevent.min.js');
  assert.deepEqual(calls(), [
    ['init', PIXEL_ID, { user_hashed_email: email }],
    ['track', 'PAGE_VIEW', { client_dedup_id: 'page_view-0000-4000-8000-000000000001' }],
    ['track', 'VIEW_CONTENT', {
      client_dedup_id: 'view_item-0000-4000-8000-000000000001',
      item_ids: ['46944403882232'],
      number_items: 1,
      item_category: 'Ponchoer',
      price: 1592,
      currency: 'NOK',
    }],
  ]);
});

test('sends commerce data with numeric catalog variant ids and total quantity', () => {
  const { calls, broadcast } = harness();
  broadcast(canonical('add_to_cart', { currency: 'NOK', value: 3184, items: [comfyrobe] }));
  broadcast(canonical('begin_checkout', { currency: 'NOK', value: 3184, items: [comfyrobe, { ...comfyrobe, item_id: '123', variant_id: undefined, quantity: 1, item_category: 'Ponchoer' }] }));

  const [, addToCart, beginCheckout] = calls();
  assert.deepEqual(addToCart, ['track', 'ADD_CART', {
    client_dedup_id: 'add_to_cart-0000-4000-8000-000000000001',
    item_ids: ['46944403882232'],
    number_items: 2,
    item_category: 'Ponchoer',
    price: 3184,
    currency: 'NOK',
  }]);
  assert.deepEqual(beginCheckout[2].item_ids, ['46944403882232', '123']);
  assert.equal(beginCheckout[2].number_items, 3);
});

test('sends each Canonical event once and never Shopify checkout events', () => {
  const { calls, broadcast } = harness();
  const event = canonical('add_to_cart', { currency: 'NOK', value: 1, items: [comfyrobe] });
  broadcast(event);
  broadcast(event);
  broadcast(canonical('purchase', { currency: 'NOK', value: 1, transaction_id: 'shopify_order_1' }));
  broadcast(canonical('add_payment_info', { currency: 'NOK', value: 1 }));
  assert.deepEqual(calls().map(call => call[1]), [PIXEL_ID, 'ADD_CART']);
});

test('replays Canonical events pushed before the bridge loaded', () => {
  const { calls } = harness({ dataLayer: [{ canonical_event: canonical('page_view') }, { event: 'gtm.js' }] });
  assert.deepEqual(calls().map(call => call[0]), ['init', 'track']);
});

test('ignores the Snapchat link preview crawler', () => {
  const { window } = harness({ userAgent: 'Mozilla/5.0 (compatible; Snap URL Preview Service; bot; snapchat; https://developers.snap.com/robots)' });
  assert.equal(window.__utekosSnapchatCanonical, undefined);
});
