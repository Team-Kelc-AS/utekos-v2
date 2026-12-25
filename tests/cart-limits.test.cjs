/* eslint-disable @typescript-eslint/no-require-imports */
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadTypeScript } = require('./load-typescript.cjs');

const variantId = 'gid://shopify/ProductVariant/1';
const cart = quantity => ({ id: 'cart', lines: quantity ? [{ id: 'line-1', variantId, quantity }] : [] });

function mutations(quantity) {
  const writes = [];
  const api = loadTypeScript('lib/cart/mutations.ts', { mocks: {
    '@/lib/shopify/getProduct': { getProduct: async () => ({}) },
    '@/lib/products/variants': { publicVariants: () => [{ id: variantId }] },
    './commerce': { confirmedCartMutation: () => ({ changes: [] }) },
    './server': { readCart: async () => ({}), cartView: async raw => raw?.view ?? cart(quantity) },
    './graphql': { CART_FIELDS: 'id', cartRequest: async (query, variables) => {
      writes.push(variables);
      const name = /\{ (\w+)\(/.exec(query)[1];
      return { [name]: { cart: { id: 'cart', view: cart(1) }, userErrors: [], warnings: [] } };
    } },
  } });
  return { ...api, writes };
}
const add = quantity => ({ action: 'add', handle: 'utekos-techdown', variantId, quantity });
const update = quantity => ({ action: 'update', lineId: 'line-1', quantity });

test('ten of a variant is accepted and the eleventh never reaches Shopify', async () => {
  const nine = mutations(9);
  await nine.mutateCart(add(1), 'cart');
  assert.equal(nine.writes.length, 1);
  for (const operation of [add(1), update(11)]) {
    const ten = mutations(10);
    await assert.rejects(ten.mutateCart(operation, 'cart'), /maks 10 av samme vare/);
    assert.equal(ten.writes.length, 0);
  }
  const empty = mutations(0);
  await assert.rejects(empty.mutateCart(add(11), undefined), /maks 10/);
  assert.equal(empty.writes.length, 0);
});

test('an older cart above the limit can still be reduced or emptied, also while paused', async () => {
  const guard = { assertAllowed: async () => { throw new Error('paused'); }, recordIncrease: async () => {}, recordRejected: async () => {} };
  for (const operation of [update(31), { action: 'remove', lineId: 'line-1' }]) {
    const api = mutations(32);
    await api.mutateCart(operation, 'cart', undefined, guard);
    assert.equal(api.writes.length, 1);
  }
  const paused = mutations(1);
  await assert.rejects(paused.mutateCart(add(1), 'cart', undefined, guard), /paused/);
  assert.equal(paused.writes.length, 0);
});

test('checkout limit adds up separate lines of one variant but not different sizes', () => {
  const { exceedsQuantityLimit } = loadTypeScript('lib/cart/limits.ts');
  assert.equal(exceedsQuantityLimit({ lines: [{ variantId: 'a', quantity: 10 }, { variantId: 'b', quantity: 10 }] }), false);
  assert.equal(exceedsQuantityLimit({ lines: [{ variantId: 'a', quantity: 6 }, { variantId: 'a', quantity: 5 }] }), true);
});

function guardFixture() {
  const { cartAbuseGuard } = loadTypeScript('lib/cart/abuseGuard.ts');
  const values = new Map();
  const clock = { now: Date.parse('2026-12-25T00:00:00Z') };
  const store = { get: async key => structuredClone(values.get(key) ?? null), set: async (key, value) => { values.set(key, structuredClone(value)); } };
  return { values, clock, store, cartAbuseGuard, guard: (ip = '192.0.2.1', ua = 'Chrome') => cartAbuseGuard(ip, ua, store, () => clock.now) };
}

test('repeated refilling of one variant pauses additions for 30 minutes, then reopens', async () => {
  const f = guardFixture();
  for (let i = 0; i < 20; i++) await f.guard().recordIncrease(variantId);
  await f.guard().assertAllowed();
  await f.guard().recordIncrease(variantId);
  await assert.rejects(f.guard().assertAllowed(), error => error.status === 429 && error.blockedUntil === '2026-12-25T00:30:00.000Z');
  await f.guard('192.0.2.1', 'Safari').assertAllowed();
  await f.guard('192.0.2.2').assertAllowed();
  assert.equal(JSON.stringify([...f.values]).includes('192.0.2.1'), false);
  f.clock.now += 30 * 60 * 1000;
  await f.guard().assertAllowed();
});

test('the fifth attempt above the limit pauses at once', async () => {
  const f = guardFixture();
  for (let i = 0; i < 4; i++) await f.guard().recordRejected();
  await assert.rejects(f.guard().recordRejected(), error => error.status === 429);
});

test('ten of each size and attempts spread over time are never paused', async () => {
  const f = guardFixture();
  for (const id of ['a', 'b', 'c', 'd', 'e']) for (let i = 0; i < 10; i++) await f.guard().recordIncrease(id);
  await f.guard().assertAllowed();
  for (let i = 0; i < 20; i++) { await f.guard().recordRejected(); f.clock.now += 5 * 60 * 1000; }
  await f.guard().assertAllowed();
});

test('an unavailable counter never stops a customer', async () => {
  const f = guardFixture();
  const broken = { get: async () => { throw new Error('down'); }, set: async () => { throw new Error('down'); } };
  const guard = f.cartAbuseGuard('192.0.2.1', 'Chrome', broken);
  for (let i = 0; i < 30; i++) await guard.recordRejected();
  await guard.assertAllowed();
  assert.equal(f.cartAbuseGuard(undefined, 'Chrome'), undefined);
});

function gate(storage) {
  return loadTypeScript('lib/tracking/cartEventGate.ts', { globals: { localStorage: storage } }).claimCartEvent;
}
test('32 clicks on one variant give one add_to_cart, also after a reload', () => {
  const values = new Map();
  const storage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
  const claim = gate(storage);
  let sent = 0;
  for (let i = 0; i < 32; i++) sent += claim('add_to_cart', 'cart', variantId, 1000 + i) ? 1 : 0;
  assert.equal(sent, 1);
  const reloaded = gate(storage);
  assert.equal(reloaded('add_to_cart', 'cart', variantId, 2000), false);
  assert.equal(reloaded('add_to_cart', 'cart', 'another-size', 2000), true);
  assert.equal(reloaded('remove_from_cart', 'cart', variantId, 2000), true);
  assert.equal(reloaded('add_to_cart', 'new-cart', variantId, 2000), true);
  assert.equal(reloaded('add_to_cart', 'cart', variantId, 1000 + 30 * 60 * 1000), true);
});
test('denied storage still deduplicates within the page', () => {
  const claim = gate({ getItem() { throw new Error('denied'); }, setItem() { throw new Error('denied'); } });
  assert.equal(claim('add_to_cart', 'cart', variantId, 1000), true);
  assert.equal(claim('add_to_cart', 'cart', variantId, 1001), false);
});

test('Klarna and buy now accept a chosen quantity within the limit and default to one', () => {
  const { prepareSchema } = loadTypeScript('lib/klarna/contracts.ts');
  const selection = { handle: 'utekos-techdown', variantId };
  assert.equal(prepareSchema.parse(selection).quantity, 1);
  assert.equal(prepareSchema.parse({ ...selection, quantity: 10 }).quantity, 10);
  for (const quantity of [0, 1.5, 11]) assert.equal(prepareSchema.safeParse({ ...selection, quantity }).success, false);
});
