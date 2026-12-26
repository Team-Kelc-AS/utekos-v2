/* eslint-disable @typescript-eslint/no-require-imports */
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadTypeScript } = require('./load-typescript.cjs');

const EVENT_ID = 'f347309b-4727-4826-866b-e5584105527a';
const PRODUCT = 'https://utekos.no/produkter/utekos-techdown?fbclid=IwAR0_private&utm_source=fb';
const BROWSER = 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_2 like Mac OS X)';
const plain = value => JSON.parse(JSON.stringify(value));

function harness() {
  const callbacks = [], tracked = [];
  const subject = loadTypeScript('lib/tracking/vercelCommerceEvents.ts', {
    mocks: {
      '@vercel/analytics/server': { track: async (...args) => tracked.push(args) },
      'next/server': { after: callback => callbacks.push(callback) },
      'node:net': require('node:net'),
    },
    globals: { Buffer, TextEncoder },
  });
  return { ...subject, callbacks, tracked };
}

const item = {
  item_id: 'gid://shopify/ProductVariant/1', item_name: 'Utekos TechDown', item_variant: 'Middels',
  product_handle: 'utekos-techdown', price: 1990, quantity: 2, available_for_sale: true,
};
const product = { item_name: 'Utekos TechDown', item_variant: 'Middels', product_handle: 'utekos-techdown' };
const amount = { currency: 'NOK', value: 1592 };

function event(name, custom_data, overrides = {}) {
  return {
    schema_version: 1, event_name: name, event_id: EVENT_ID, page_url: PRODUCT,
    consent: { analytics: 'granted', marketing: 'granted' },
    // None of these may ever reach Vercel as event data.
    browser_id: { fbc: 'fb.1.1.private' }, external_id: 'private', user_data: { email_sha256: ['private'] },
    journey_id: 'private', client_ip_address: '192.0.2.99',
    custom_data: { cart_id: 'private', checkout_id: 'private', submission_id: 'private', ...custom_data },
    ...overrides,
  };
}

async function send(name, custom_data, { overrides, status = 202, userAgent = BROWSER, ip = '192.0.2.10' } = {}) {
  const subject = harness();
  const path = `/api/events/${name.replaceAll('_', '-')}`;
  subject.scheduleVercelCommerceEvent(path, status, Buffer.from(JSON.stringify(event(name, custom_data, overrides))),
    new Request(`https://utekos.no${path}`, { headers: { ...(userAgent ? { 'user-agent': userAgent } : {}), cookie: 'private=session' } }), ip);
  for (const callback of subject.callbacks) await callback();
  return subject.tracked;
}

const cases = [
  ['view_item', { ...amount, items: [item] }, { ...amount, ...product, available_for_sale: true }],
  ['hero_interact', { cta_id: 'techdown_3d_open', click_sequence: 3 }, { cta_id: 'techdown_3d_open', click_sequence: 3 }],
  ['interact_with_accordion', { accordion_id: 'materialer', interaction_sequence: 1, items: [item] }, { accordion_id: 'materialer', interaction_sequence: 1, ...product }],
  ['view_category', { category_id: 'camping-og-bobil' }, { category_id: 'camping-og-bobil' }],
  ['select_item', { item_list_id: 'forside', items: [item] }, { item_list_id: 'forside', ...product }],
  ['variant_select', { item_variant: 'Stor', availability: 'in_stock' }, { item_variant: 'Stor', availability: 'in_stock', product_handle: 'utekos-techdown' }],
  ['size_guide_view', { guide_id: 'techdown', open_sequence: 1 }, { guide_id: 'techdown', open_sequence: 1, product_handle: 'utekos-techdown' }],
  ['view_cart', { ...amount, items: [item, { ...item, quantity: 1 }] }, { ...amount, item_count: 3 }],
  ['select_promotion', { promotion_id: 'jul', creative_name: 'Jul', creative_slot: 'topp' }, { promotion_id: 'jul', creative_name: 'Jul', creative_slot: 'topp' }],
  ['remove_from_cart', { ...amount, items: [item] }, { ...amount, ...product }],
  ['form_error', { form_id: 'contact', error_category: 'validation' }, { form_id: 'contact', error_category: 'validation' }],
  ['form_submit', { form_id: 'contact', result: 'accepted' }, { form_id: 'contact', result: 'accepted' }],
  ['add_to_wishlist', { ...amount, items: [item] }, { ...amount, ...product }],
];

for (const [name, custom, expected] of cases) {
  test(`${name} reaches Vercel once with the listed fields only`, async () => {
    const tracked = await send(name, custom);
    assert.equal(tracked.length, 1);
    assert.equal(tracked[0][0], name);
    assert.deepEqual(plain(tracked[0][1]), { event_id: EVENT_ID, page_type: 'product', ...expected });
    assert.deepEqual(plain(tracked[0][2]), { headers: { 'user-agent': BROWSER, 'x-forwarded-for': '192.0.2.10' } });
    assert.equal(/private|fbclid|192\.0\.2\.99/.test(JSON.stringify(tracked)), false);
  });
}

test('duplicates, rejected events, missing consent, bots and Meta crawlers are never sent', async () => {
  const custom = { ...amount, items: [item] };
  assert.equal((await send('view_item', custom)).length, 1);
  for (const status of [200, 204, 400, 503]) assert.equal((await send('view_item', custom, { status })).length, 0);
  for (const consent of [{ analytics: 'denied', marketing: 'granted' }, {}, null]) {
    assert.equal((await send('view_item', custom, { overrides: { consent } })).length, 0);
  }
  assert.equal((await send('view_item', custom, { overrides: { event_name: 'purchase' } })).length, 0);
  assert.equal((await send('view_item', custom, { userAgent: 'Mozilla/5.0 (compatible; Googlebot/2.1)' })).length, 0);
  assert.equal((await send('view_item', custom, { ip: '31.13.64.10' })).length, 0);
});

test('events outside the approved list are not sent', async () => {
  for (const name of ['page_view', 'scroll_depth', 'web_vital', 'video_progress', 'view_item_list', 'form_start', 'search']) {
    assert.equal((await send(name, {})).length, 0);
  }
});

test('turning the 3D model counts once per page view, while every button press counts', async () => {
  assert.equal((await send('hero_interact', { cta_id: 'techdown_rotate_drag', click_sequence: 1 })).length, 1);
  assert.equal((await send('hero_interact', { cta_id: 'techdown_rotate_drag', click_sequence: 2 })).length, 0);
  assert.equal((await send('hero_interact', { cta_id: 'techdown_open', click_sequence: 2 })).length, 1);
});

test('long values are cut and malformed values are left out', async () => {
  const [[, data]] = await send('form_error', { form_id: 'x'.repeat(400), error_category: { nested: true } }, { overrides: { event_id: 'not-an-id' } });
  assert.deepEqual(plain(data), { page_type: 'product', form_id: 'x'.repeat(255) });
});

test('page type never reveals the address', async () => {
  const { pageTypeFromUrl, productHandleFromUrl } = loadTypeScript('lib/tracking/pageType.ts');
  for (const [path, expected] of [
    ['/', 'home'], ['/?fbclid=1', 'home'], ['/produkter', 'product_list'], ['/produkter/camping-og-bobil', 'category'],
    ['/produkter/utekos-techdown', 'product'], ['/products/utekos-techdown', 'product'], ['/kampanje/julegaver', 'campaign'],
    ['/uteguiden/cloudweave', 'guide'], ['/handlehjelp/storrelsesguide', 'help'], ['/forhandlere', 'dealer'], ['/personvern', 'other'],
  ]) assert.equal(pageTypeFromUrl(`https://utekos.no${path}`), expected, path);
  assert.equal(pageTypeFromUrl('not a url'), undefined);
  assert.equal(productHandleFromUrl('https://utekos.no/produkter/utekos-techdown?variant=1'), 'utekos-techdown');
  assert.equal(productHandleFromUrl('https://utekos.no/produkter/camping-og-bobil'), undefined);
});

test('cart opening reason is bounded and never projects a mutation identity', () => {
  const { acceptedVercelInteractionEvent } = harness();
  const read = open_reason => acceptedVercelInteractionEvent('/api/events/view-cart', 202,
    Buffer.from(JSON.stringify(event('view_cart', { ...amount, items:[item], open_reason, opening_mutation_id:'private' }))));
  assert.equal(read('manual').data.open_reason,'manual');
  assert.equal(read('private').data.open_reason,undefined);
  assert.ok(!JSON.stringify(read('after_add')).includes('private'));
});
