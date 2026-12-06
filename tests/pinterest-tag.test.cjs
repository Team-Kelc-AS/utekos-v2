/* eslint-disable @typescript-eslint/no-require-imports */
// Offline contract tests for the Pinterest Tag bridge. The browser, the
// Pinterest core.js loader and Web Crypto are explicit fixtures.
const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { webcrypto, createHash } = require('node:crypto');

const SCRIPT = readFileSync(path.join(__dirname, '..', 'public/analytics/pinterest-tag-canonical-v1.js'), 'utf8');
const CANONICAL_BROWSER_EVENT = 'utekos:meta-canonical-browser-event';
const TAG_ID = '2612848026207';
const sha = value => createHash('sha256').update(value, 'utf8').digest('hex');
// Web Crypto digests resolve on a later turn; let every pending dispatch settle.
const tick = async () => {
  for (let turn = 0; turn < 20; turn += 1) await new Promise(resolve => setTimeout(resolve, 5));
};

function harness({ dataLayer = [], cookie = '', userAgent = 'Mozilla/5.0 Fixture' } = {}) {
  const listeners = {};
  const inserted = [];
  const document = {
    cookie,
    head: { appendChild: node => inserted.push(node) },
    createElement: () => ({}),
    getElementsByTagName: () => [{ parentNode: { insertBefore: node => inserted.push(node) } }],
  };
  const window = {
    navigator: { userAgent },
    crypto: webcrypto,
    TextEncoder,
    dataLayer,
    addEventListener: (name, listener) => { (listeners[name] ||= []).push(listener); },
  };
  vm.runInContext(SCRIPT, vm.createContext({ window, document, Uint8Array }));
  // The bridge runs in its own realm; compare plain JSON values.
  const calls = () => (window.pintrk ? JSON.parse(JSON.stringify(window.pintrk.queue)) : []);
  const broadcast = canonical => (listeners[CANONICAL_BROWSER_EVENT] || []).forEach(listener => listener({ detail: { event: canonical.event_name, event_id: canonical.event_id, canonical_event: canonical } }));
  return { window, document, inserted, calls, broadcast };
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
  item_variant: 'Fjellnatt / M',
  quantity: 2,
  unit_price: 1592,
  compare_at_unit_price: 1992,
};

test('maps exactly the storefront-owned Canonical events to Pinterest Tag names', () => {
  const { window } = harness();
  assert.deepEqual({ ...window.__utekosPinterestCanonical.eventMap }, {
    view_item: 'PageVisit',
    view_category: 'ViewCategory',
    add_to_cart: 'AddToCart',
    add_to_wishlist: 'AddToWishList',
    begin_checkout: 'InitiateCheckout',
    search: 'Search',
    generate_lead: 'Lead',
    video_progress: 'WatchVideo',
  });
  assert.equal(window.__utekosPinterestCanonical.tagId, TAG_ID);
});

test('loads nothing without marketing consent or outside production', async () => {
  const { broadcast, calls, inserted } = harness();
  broadcast(canonical('add_to_cart', { currency: 'NOK', value: 1592, items: [comfyrobe] }, { consent: { marketing: 'denied' } }));
  broadcast(canonical('add_to_cart', { currency: 'NOK', value: 1592, items: [comfyrobe] }, { environment: 'preview', event_id: 'preview-1' }));
  await tick();
  assert.deepEqual(calls(), []);
  assert.equal(inserted.length, 0);
});

test('loads core.js once with Enhanced match and sends AddToCart with the Canonical event_id', async () => {
  const email = sha('kunde@example.no');
  const { broadcast, calls, inserted } = harness();
  const event = canonical('add_to_cart', { currency: 'NOK', value: 3184, items: [comfyrobe] }, { user_data: { email_sha256: [email] } });
  broadcast(event);
  await tick();

  assert.equal(inserted.length, 1);
  assert.equal(inserted[0].src, 'https://s.pinimg.com/ct/core.js');
  assert.equal(inserted[0].async, true);
  assert.deepEqual(calls(), [
    ['load', TAG_ID, { em: email, external_id: sha('anon_0f8fad5b-d9cb-469f-a165-70867728950e') }],
    ['track', 'AddToCart', {
      event_id: event.event_id,
      value: 3184,
      currency: 'NOK',
      order_quantity: 2,
      line_items: [{
        product_id: '46944403882232',
        product_name: 'Comfyrobe™',
        product_brand: 'Utekos',
        product_category: 'Ponchoer',
        product_variant_id: '46944403882232',
        product_variant: 'Fjellnatt / M',
        product_price: 1992,
        product_quantity: 2,
      }],
    }],
  ]);
});

test('sends each event once across the broadcast and the pre-load dataLayer', async () => {
  const event = canonical('view_item', { currency: 'NOK', value: 1592, items: [{ ...comfyrobe, quantity: 1, compare_at_unit_price: undefined }] });
  const { broadcast, calls } = harness({ dataLayer: [{ event: 'view_item', event_id: event.event_id, canonical_event: event }] });
  broadcast(event);
  broadcast(event);
  await tick();
  const tracks = calls().filter(args => args[0] === 'track');
  assert.equal(tracks.length, 1);
  assert.equal(tracks[0][1], 'PageVisit');
  assert.equal(tracks[0][2].event_id, event.event_id);
  assert.equal(tracks[0][2].line_items[0].product_price, 1592);
});

test('Canonical page_view becomes one base-code page load per page view', async () => {
  const { broadcast, calls } = harness();
  broadcast(canonical('page_view', undefined, { event_id: 'page-1' }));
  broadcast(canonical('page_view', undefined, { event_id: 'page-2' }));
  broadcast(canonical('page_view', undefined, { event_id: 'page-3', page_view_id: 'second-page' }));
  await tick();
  assert.deepEqual(calls().filter(args => args[0] !== 'load'), [['page'], ['page']]);
});

test('WatchVideo fires only for the 50 percent milestone with the video title', async () => {
  const { broadcast, calls } = harness();
  for (const milestone of [10, 25, 50, 75, 90, 100]) {
    broadcast(canonical('video_progress', { video_id: '/v.mp4', video_title: 'Film fra Utekos', milestone, video_duration: 20, video_current_time: 10, video_percent: milestone }, { event_id: `video-${milestone}` }));
  }
  await tick();
  assert.deepEqual(calls().filter(args => args[0] === 'track'), [
    ['track', 'WatchVideo', { event_id: 'video-50', video_title: 'Film fra Utekos' }],
  ]);
});

test('Lead carries lead_type and the reserved product; Search carries search_query', async () => {
  const { broadcast, calls } = harness();
  broadcast(canonical('generate_lead', { submission_id: 's-1', form_id: 'dun', lead_type: 'reservation', variant_id: 'gid://shopify/ProductVariant/123' }, { event_id: 'lead-1' }));
  broadcast(canonical('search', { search_id: 'q-1', search_term: 'dunjakke' }, { event_id: 'search-1' }));
  await tick();
  assert.deepEqual(calls().filter(args => args[0] === 'track'), [
    ['track', 'Lead', { event_id: 'lead-1', lead_type: 'reservation', line_items: [{ product_id: '123' }] }],
    ['track', 'Search', { event_id: 'search-1', search_query: 'dunjakke' }],
  ]);
});

test('checkout-surface events stay Conversions API only', async () => {
  const { broadcast, calls, inserted } = harness();
  broadcast(canonical('purchase', { currency: 'NOK', value: 1592, transaction_id: 'shopify_order_1', items: [comfyrobe] }));
  broadcast(canonical('add_payment_info', { currency: 'NOK', value: 1592, items: [comfyrobe] }));
  broadcast(canonical('view_cart', { currency: 'NOK', value: 1592, items: [comfyrobe] }));
  await tick();
  assert.deepEqual(calls(), []);
  assert.equal(inserted.length, 0);
});

test('Pinterest crawler visits do not install the bridge', () => {
  const { window } = harness({ userAgent: 'Mozilla/5.0 (compatible; Pinterestbot/1.0; +http://www.pinterest.com/bot.html)' });
  assert.equal(window.__utekosPinterestCanonical, undefined);
});
