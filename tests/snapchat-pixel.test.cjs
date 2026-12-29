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

function harness({ dataLayer = [], userAgent = 'Mozilla/5.0 Fixture', reloading = false, pending } = {}) {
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
    __utekosSnapchatPending: pending,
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
    view_item_list: 'LIST_VIEW',
    view_category: 'LIST_VIEW',
    add_to_wishlist: 'ADD_TO_WISHLIST',
    add_to_cart: 'ADD_CART',
    begin_checkout: 'START_CHECKOUT',
    generate_lead: 'SIGN_UP',
    variant_select: 'CUSTOM_EVENT_1',
    size_guide_view: 'CUSTOM_EVENT_2',
    scroll_depth: 'CUSTOM_EVENT_4',
    hero_interact: 'CUSTOM_EVENT_4',
    interact_with_accordion: 'CUSTOM_EVENT_4',
    video_progress: 'CUSTOM_EVENT_4',
    select_item: 'CUSTOM_EVENT_4',
    size_guide_to_variant: 'CUSTOM_EVENT_4',
    view_cart: 'CUSTOM_EVENT_5',
    remove_from_cart: 'CUSTOM_EVENT_5',
  });
  // The shared mapping file is a copy of the backend's; every name must match.
  const shared = readFileSync(path.join(__dirname, '..', 'src/lib/analytics/snapchatEventMapping.ts'), 'utf8');
  for (const [name, snapName] of Object.entries(window.__utekosSnapchatCanonical.eventMap)) {
    assert.match(shared, new RegExp(`^  ${name}: '${snapName}'`, 'm'));
  }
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
  const phone = sha('4790000000');
  const { inserted, calls, broadcast } = harness();
  broadcast(canonical('page_view', undefined, { page_title: 'Forside', user_data: { email_sha256: [email], phone_sha256: [phone] } }));
  broadcast(canonical('view_item', { currency: 'NOK', value: 1592, items: [{ ...comfyrobe, quantity: 1 }] }));

  assert.equal(inserted.length, 1);
  assert.equal(inserted[0].src, 'https://sc-static.net/scevent.min.js');
  assert.deepEqual(calls(), [
    ['init', PIXEL_ID, { user_hashed_email: email, user_hashed_phone_number: phone }],
    ['track', 'PAGE_VIEW', { client_dedup_id: 'page_view-0000-4000-8000-000000000001', event_tag: 'page_view', description: 'Forside' }],
    ['track', 'VIEW_CONTENT', {
      client_dedup_id: 'view_item-0000-4000-8000-000000000001',
      event_tag: 'view_item',
      description: 'Comfyrobe™',
      brands: ['Utekos'],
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
    event_tag: 'add_to_cart',
    description: 'Comfyrobe™',
    brands: ['Utekos'],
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

test('sends the amount with VAT, as the server copy does', () => {
  const { calls, broadcast } = harness();
  broadcast(canonical('view_cart', { currency: 'NOK', value: 1592, gross_value: 1990, tax_value: 398, items: [comfyrobe] }));
  const [, [, name, data]] = calls();
  assert.equal(name, 'CUSTOM_EVENT_5');
  assert.equal(data.price, 1990);
});

test('sends the chosen variant as the content of a variant selection', () => {
  const { calls, broadcast } = harness();
  broadcast(canonical('variant_select', { variant_id: comfyrobe.variant_id, item_id: comfyrobe.item_id, item_variant: 'Large' }));
  assert.deepEqual(calls()[1], ['track', 'CUSTOM_EVENT_1', {
    client_dedup_id: 'variant_select-0000-4000-8000-000000000001',
    event_tag: 'variant_select',
    description: 'Large',
    item_ids: ['46944403882232'],
    number_items: 1,
  }]);
});

test('drains early signals once and drops the later copy of the same event', () => {
  const event = canonical('page_view');
  const { window, calls, broadcast } = harness({ pending: [event] });
  broadcast(event);
  window.__utekosSnapchatCanonical.processCanonicalEvent(event);
  assert.deepEqual(calls().map(call => call[0]), ['init', 'track']);
});

test('stops self-declared robots and keeps phones, including CUBOT', () => {
  const loaded = userAgent => harness({ userAgent }).window.__utekosSnapchatCanonical !== undefined;
  for (const userAgent of [
    'Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)',
    'Mozilla/5.0 (compatible; Usercentricsbot/1.0)',
    'Mozilla/5.0 (X11; Linux x86_64) HeadlessChrome/140.0.0.0 Safari/537.36',
  ]) assert.equal(loaded(userAgent), false, userAgent);
  for (const userAgent of [
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1',
    'Mozilla/5.0 (Linux; Android 14; CUBOT KINGKONG 9) AppleWebKit/537.36 Chrome/140.0 Mobile Safari/537.36',
  ]) assert.equal(loaded(userAgent), true, userAgent);
});

test('contains no lookbehind, which older iPhones cannot parse', () => {
  assert.doesNotMatch(SCRIPT, /\(\?<[!=]/);
});
