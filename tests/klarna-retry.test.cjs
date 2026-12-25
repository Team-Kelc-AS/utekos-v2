/* eslint-disable @typescript-eslint/no-require-imports */
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadTypeScript } = require('./load-typescript.cjs');

// A stateful fictional Shopify cart behind the real routes, cart mutations,
// quote and authorization check. No external requests occur.
const origin = 'https://utekos.no';
const variant = id => `gid://shopify/ProductVariant/${id}`;
const [M, L, STAPPER] = [variant(1), variant(2), variant(3)];
const products = { techdown: [M, L], stapper: [STAPPER] };
const handleOf = id => Object.keys(products).find(handle => products[handle].includes(id));
const money = amount => ({ amount: String(amount), currencyCode: 'NOK' });

function shop({ stock = 100 } = {}) {
  const jar = new Map();
  const writes = [];
  const state = { stock, failWrite: null, carts: 0, lines: null, cartId: null, nextLine: 1 };
  class CartError extends Error { constructor(message, status = 422) { super(message); this.status = status; } }
  const line = l => ({
    id: l.id, quantity: l.quantity, variantId: l.variantId, handle: handleOf(l.variantId),
    commerce: { value: 1592 * l.quantity, gross_value: 1990 * l.quantity, tax_value: 398 * l.quantity, items: [{ variant_id: l.variantId, quantity: l.quantity }] },
  });
  const view = () => ({ id: state.cartId?.split('?')[0] ?? null, totalQuantity: (state.lines ?? []).reduce((n, l) => n + l.quantity, 0), lines: (state.lines ?? []).map(line) });
  const snapshot = () => ({ id: state.cartId, totalQuantity: view().totalQuantity, view: view() });
  function add(variantId, quantity) {
    const existing = state.lines.find(l => l.variantId === variantId);
    const accepted = Math.min(quantity, state.stock - (existing?.quantity ?? 0));
    if (existing) existing.quantity += accepted;
    else state.lines.push({ id: `line-${state.nextLine++}`, variantId, quantity: accepted });
    return accepted < quantity ? [{ message: 'Antallet ble justert.' }] : [];
  }
  const graphql = { CART_FIELDS: 'id', cartRequest: async (query, variables) => {
    const name = /\{ (\w+)\(/.exec(query)[1];
    if (state.failWrite === name) throw new Error('Shopify is unavailable');
    writes.push(name);
    let warnings = [];
    if (name === 'cartCreate') { state.cartId = `gid://shopify/Cart/fixture-${++state.carts}?key=secret`; state.lines = []; warnings = add(variables.input.lines[0].merchandiseId, variables.input.lines[0].quantity); }
    if (name === 'cartLinesAdd') warnings = add(variables.lines[0].merchandiseId, variables.lines[0].quantity);
    if (name === 'cartLinesUpdate') state.lines.find(l => l.id === variables.lines[0].id).quantity = variables.lines[0].quantity;
    if (name === 'cartLinesRemove') state.lines = state.lines.filter(l => l.id !== variables.lineIds[0]);
    return { [name]: { cart: snapshot(), userErrors: [], warnings } };
  } };
  const cartServer = {
    CART_COOKIE: 'utekos_cart', CartError,
    readCart: async id => id === state.cartId ? snapshot() : null,
    cartView: async raw => raw ? raw.view : { id: null, totalQuantity: 0, lines: [] },
  };
  const node = id => ({ id, title: 'Havdyp', price: money(1990), availableForSale: true, currentlyNotInStock: false, quantityAvailable: state.stock });
  const getProduct = { getProduct: async handle => products[handle] && ({ title: handle, handle, isGiftCard: false, variants: { nodes: products[handle].map(node) } }) };
  class MockResponse {
    constructor(data, init) {
      this.data = JSON.parse(JSON.stringify(data)); this.status = init?.status ?? 200;
      this.cookies = { set: (name, value) => jar.set(name, value), delete: name => jar.delete(name) };
    }
    static json(data, init) { return new MockResponse(data, init); }
  }
  const mocks = {
    'next/dist/server/web/spec-extension/response': { NextResponse: MockResponse },
    'next/server': { NextResponse: MockResponse, after: () => {} },
    '@/lib/shopify/getProduct': getProduct,
    '@/lib/products/variants': { publicVariants: product => product.variants.nodes },
    '@/lib/cart/server': cartServer, './server': cartServer, './graphql': graphql, './error': { CartError, CartBlockedError: class extends CartError {} },
    '@/lib/cart/error': { CartError, CartBlockedError: class extends CartError {} },
    '@/lib/cart/abuseGuard': { cartAbuseGuard: () => undefined },
    '@/lib/klarna/identity': { KLARNA_IDENTITY_SESSION_COOKIE: 'none', readKlarnaSession: () => null },
    '@/lib/klarna/prospect': {},
    './backend': {},
    '@/lib/shopify/client': { shopifyFetch: async () => ({ cart: {
      id: state.cartId, cost: { totalAmount: money(1990 * view().totalQuantity) },
      lines: { nodes: state.lines.map(l => ({ id: l.id, quantity: l.quantity, cost: { amountPerQuantity: money(1990), totalAmount: money(1990 * l.quantity) },
        merchandise: { __typename: 'ProductVariant', ...node(l.variantId), product: { title: handleOf(l.variantId), handle: handleOf(l.variantId) } } })), pageInfo: { hasNextPage: false } },
    } }) },
  };
  // The Klarna helpers import each other relatively; keep the bridge real.
  delete mocks['./server'];
  const cartMocks = { ...mocks, './server': cartServer };
  const mutations = loadTypeScript('lib/cart/mutations.ts', { mocks: { ...cartMocks, './commerce': loadCommerce() } });
  const routeMocks = { ...mocks, '@/lib/cart/mutations': mutations };
  const load = file => loadTypeScript(file, { mocks: routeMocks }).POST;
  const post = (handler, body) => handler({
    nextUrl: new URL(origin), headers: new Headers({ origin, 'x-forwarded-for': '192.0.2.1' }), json: async () => body,
    cookies: { get: name => jar.has(name) ? { value: jar.get(name) } : undefined },
  });
  const prepare = load('app/api/klarna/prepare/route.ts'), quote = load('app/api/klarna/quote/route.ts'), cart = load('app/api/cart/route.ts');
  const { matchesAuthorization } = loadTypeScript('lib/klarna/quote.ts');
  const select = (variantId, quantity) => ({ handle: handleOf(variantId), variantId, quantity });
  return {
    state, writes, jar,
    // Every click is also quoted first: the two must always describe the same order.
    async klarna(variantId, quantity = 1) {
      const quoted = await post(quote, select(variantId, quantity));
      const response = await post(prepare, select(variantId, quantity));
      if (response.status === 200 && quoted.status === 200)
        assert.equal(matchesAuthorization(quoted.data.orderPayload, response.data.orderPayload), true, 'quote and order differ');
      return response;
    },
    addToCart: (variantId, quantity = 1) => post(cart, { action: 'add', ...select(variantId, quantity) }),
    update: (variantId, quantity) => post(cart, { action: 'update', lineId: state.lines.find(l => l.variantId === variantId).id, quantity }),
    remove: variantId => post(cart, { action: 'remove', lineId: state.lines.find(l => l.variantId === variantId).id }),
    contents: () => Object.fromEntries((state.lines ?? []).map(l => [l.variantId, l.quantity])),
  };
}
function loadCommerce() {
  return loadTypeScript('lib/cart/commerce.ts', { mocks: { '@/lib/analytics/shopifyViewItemCommerce': {}, '@/lib/shopify/commerce': {} } });
}
const events = response => (response.data.mutation?.changes ?? []).map(c => [c.event_name, c.commerce.items[0].variant_id, c.commerce.items[0].quantity]);

test('clicking Klarna again after closing it keeps the quantity, amount and one add_to_cart', async () => {
  const s = shop();
  const first = await s.klarna(M, 2);
  assert.deepEqual(events(first), [['add_to_cart', M, 2]]);
  for (let i = 0; i < 5; i++) {
    const again = await s.klarna(M, 2);
    assert.equal(again.status, 200);
    assert.equal(again.data.checkoutMethod, 'klarna');
    assert.equal(again.data.orderPayload.order_amount, 398000);
    assert.deepEqual(events(again), []);
  }
  assert.deepEqual(s.contents(), { [M]: 2 });
  assert.deepEqual(s.writes, ['cartCreate']);
});

test('the customer\'s own items, also of the same variant, are always kept', async () => {
  const s = shop();
  await s.addToCart(M, 1);
  await s.addToCart(STAPPER, 2);
  for (let i = 0; i < 3; i++) await s.klarna(M, 2);
  assert.deepEqual(s.contents(), { [M]: 3, [STAPPER]: 2 });
  await s.klarna(L, 1); // Only the two from Klarna leave; the customer's own stays.
  assert.deepEqual(s.contents(), { [M]: 1, [STAPPER]: 2, [L]: 1 });
});

test('a changed quantity or size replaces the abandoned one with truthful events', async () => {
  const s = shop();
  await s.klarna(M, 2);
  assert.deepEqual(events(await s.klarna(M, 3)), [['add_to_cart', M, 1]]);
  assert.deepEqual(events(await s.klarna(M, 1)), [['remove_from_cart', M, 2]]);
  const swapped = await s.klarna(L, 1);
  assert.deepEqual(events(swapped), [['add_to_cart', L, 1], ['remove_from_cart', M, 1]]);
  assert.equal(swapped.data.orderPayload.order_amount, 199000);
  assert.deepEqual(s.contents(), { [L]: 1 });
  await s.klarna(M, 1);
  assert.deepEqual(s.contents(), { [M]: 1 });
});

test('another product is added beside an abandoned one, and neither doubles', async () => {
  const s = shop();
  for (const id of [M, STAPPER, M, STAPPER]) await s.klarna(id, 1);
  assert.deepEqual(s.contents(), { [M]: 1, [STAPPER]: 1 });
});

test('changes in the cart drawer make the rest the customer\'s own', async () => {
  const s = shop();
  await s.klarna(M, 2);
  await s.update(M, 3);
  await s.klarna(M, 2);
  assert.deepEqual(s.contents(), { [M]: 3 });
  await s.remove(M);
  assert.equal(s.jar.has('utekos_klarna_hold'), false);
  await s.addToCart(M, 1);
  await s.klarna(M, 1);
  assert.deepEqual(s.contents(), { [M]: 2 });
});

test('a new cart, a forged or a damaged cookie never removes anything', async () => {
  for (const value of ['{', '[]', JSON.stringify({ cart: 'gid://shopify/Cart/other', held: { [M]: 1 } }), JSON.stringify({ cart: 'gid://shopify/Cart/fixture-1', held: { [M]: -4 } })]) {
    const s = shop();
    await s.addToCart(M, 1);
    s.jar.set('utekos_klarna_hold', value);
    await s.klarna(M, 1);
    assert.deepEqual(s.contents(), { [M]: 2 });
  }
  const s = shop();
  await s.klarna(M, 1);
  s.jar.delete('utekos_cart'); // Cleared after a completed purchase.
  const next = await s.klarna(M, 1);
  assert.deepEqual(events(next), [['add_to_cart', M, 1]]);
  assert.deepEqual(s.contents(), { [M]: 1 });
});

test('a sold-out size keeps the earlier selection and stops before payment', async () => {
  const s = shop({ stock: 3 });
  await s.addToCart(M, 2);
  const partly = await s.klarna(M, 2); // One of two accepted by Shopify.
  assert.equal(partly.status, 409);
  assert.deepEqual(events(partly), [['add_to_cart', M, 1]]);
  assert.equal(JSON.parse(s.jar.get('utekos_klarna_hold')).held[M], 1);
  await s.klarna(M, 1);
  assert.deepEqual(s.contents(), { [M]: 3 });
});

test('a failure between two writes keeps the confirmed cart and recovers on the next click', async () => {
  const s = shop();
  await s.klarna(M, 1);
  s.state.failWrite = 'cartLinesRemove';
  const failed = await s.klarna(L, 1);
  assert.equal(failed.status, 502);
  assert.equal(failed.data.orderPayload, undefined);
  assert.deepEqual(events(failed), [['add_to_cart', L, 1]]);
  s.state.failWrite = null;
  await s.klarna(L, 1);
  assert.deepEqual(s.contents(), { [L]: 1 });
});

test('the hold never exposes the secret cart key', async () => {
  const s = shop();
  await s.klarna(M, 1);
  assert.equal(s.jar.get('utekos_klarna_hold').includes('secret'), false);
});
