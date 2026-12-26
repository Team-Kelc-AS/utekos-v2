/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require('node:assert/strict');
const test = require('node:test');
const { loadTypeScript } = require('./load-typescript.cjs');

test('a late initial cart failure cannot override an add already in progress', async () => {
  const requests = [];
  const changes = [];
  let failRead;
  const api = loadTypeScript('lib/cart/client.ts', {
    mocks: {
      react: { useSyncExternalStore(subscribe, snapshot) {
        subscribe(() => changes.push(snapshot()));
        return snapshot();
      } },
      './tracking': { reportCartMutation() {} },
    },
    fetch(url, options) {
      assert.equal(url, '/api/cart');
      requests.push(options.method ?? 'GET');
      if (!options.method) {
        assert.equal(options.cache, 'no-store');
        return new Promise((_, reject) => { failRead = reject; });
      }
      return Promise.resolve({ ok: true, json: async () => ({ cart: { totalQuantity: 1 }, warnings: [] }) });
    },
  });
  api.useCartState();
  const read = api.initializeCart();
  api.openCart();
  const add = api.changeCart({ action: 'add', handle: 'utekos-techdown', variantId: 'fixture', quantity: 1 });
  assert.deepEqual(requests, ['GET']);
  failRead(new Error('delayed read'));
  await read;
  assert.equal(await add, true);
  await api.initializeCart();
  assert.deepEqual(requests, ['GET', 'POST']);
  assert.ok(changes.every(state => state.error === null));
  assert.equal(changes.at(-1).cart.totalQuantity, 1);
  assert.equal(changes.at(-1).pending, false);
});

test('opening cause is stable until close and only a confirmed change has a mutation', async () => {
  const api = loadTypeScript('lib/cart/client.ts', {
    mocks: {
      react: { useSyncExternalStore: (_, read) => read() },
      './tracking': { reportCartMutation() {} },
    },
    fetch: async () => ({ ok: true, json: async () => ({
      cart: { lines: [] }, mutation: { id: 'mutation', changes: [{}] }, warnings: [],
    }) }),
  });
  await api.changeCart({ action: 'add' });
  assert.equal(api.useCartState().opening.open_reason, 'after_add');
  assert.equal(api.useCartState().opening.opening_mutation_id, 'mutation');
  await api.changeCart({ action: 'update' });
  assert.equal(api.useCartState().opening.open_reason, 'after_add');
  api.closeCart();
  assert.equal(api.useCartState().opening, undefined);
  api.openCart();
  assert.equal(api.useCartState().opening.open_reason, 'manual');
  assert.equal(api.useCartState().opening.opening_mutation_id, undefined);
  api.closeCart();
  await api.changeCart({ action: 'remove' }, { openOnSuccess: false });
  assert.equal(api.useCartState().opening, undefined);
});

test('a dismissal points to its view once and requires analytics at both ends', () => {
  let analytics = 'granted';
  const events = [];
  const api = loadTypeScript('lib/cart/tracking.ts', {
    globals: { crypto: require('node:crypto') },
    mocks: {
      '@/lib/analytics/pageViewClientContext': { getConsentSnapshot: () => ({ analytics }) },
      '@/lib/tracking/environment': {},
      '@/lib/tracking/browser-events': { emitStorefrontAction: (...pair) => events.push(pair) },
    },
  });
  const view = () => api.reportCartView({ commerce: {}, id:'private' }, { open_reason: 'manual' });
  const close = view();
  close(); close();
  assert.equal(events.length, 2);
  assert.equal(events[1][0], 'utekos:cart-dismissed');
  assert.equal(events[1][1].opening_event_id, events[0][1].eventId);
  assert.ok(!JSON.stringify(events[1]).includes('private'));
  const revoked = view();
  analytics = 'denied';
  revoked();
  assert.equal(view(), undefined);
  assert.equal(events.at(-1)[1].opening, undefined);
  assert.equal(events.length, 4);
});
