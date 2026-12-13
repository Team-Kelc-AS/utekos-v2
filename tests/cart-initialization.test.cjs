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
