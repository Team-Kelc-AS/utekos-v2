/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require('node:assert/strict');
const test = require('node:test');
const { randomUUID } = require('node:crypto');
const { loadTypeScript } = require('./load-typescript.cjs');

const origin = 'https://utekos.no';
const publicId = 'gid://shopify/Cart/cart-fixture';
const fullId = publicId + '?key=fixture-secret';
const payload = {
  purchase_country: 'NO',
  purchase_currency: 'NOK',
  locale: 'nb-NO',
  order_amount: 199000,
  order_lines: [
    {
      name: 'Test',
      quantity: 1,
      unit_price: 199000,
      total_amount: 199000,
      reference: 'gid://shopify/ProductVariant/1',
      product_url: origin + '/produkter/test',
      type: 'physical',
    },
  ],
  merchant_reference1: publicId,
  merchant_urls: {
    confirmation: origin + '/kjop/fullfort',
    notification: 'https://backend.utekos.no/api/klarna/notifications',
  },
};
const id = randomUUID();
const command = { network: 'web-start', id, orderPayload: payload };
const payUrl = 'https://pay.klarna.com/fixture';
const purchased = payload.order_lines.map(({ reference, quantity, total_amount }) => ({
  reference,
  quantity,
  total_amount,
}));
const env = {
  VERCEL_ENV: 'production',
  KLARNA_NETWORK_ENABLED: 'true',
  KLARNA_WEB_EXPRESS_V2_ENABLED: 'true',
};
function endpoint({
  overrides = {},
  cart = fullId,
  from = origin,
  read = async () => payload,
  result = () => Response.json({ id, paymentRequestUrl: payUrl }),
} = {}) {
  const calls = [];
  const cookies = [];
  const mocks = {
    'next/server': {
      NextResponse: {
        json: (data, options) => ({
          ...options,
          data: JSON.parse(JSON.stringify(data)),
          cookies: { delete: key => cookies.push(key) },
        }),
      },
    },
    '@/lib/klarna/attribution': { readKlarnaOrderAttribution: async () => ({}) },
    '@/lib/klarna/server': { headlessOrigin: () => 'https://backend.utekos.no', cartOrderPayload: read },
    '@/lib/klarna/backend': {
      prepareKlarnaOrderForwarder: async (_request, identity) => async serialized => {
        calls.push({ identity, body: JSON.parse(serialized) });
        return result();
      },
    },
  };
  const { POST } = loadTypeScript('app/api/klarna/network/route.ts', {
    env: { ...env, ...overrides },
    mocks,
  });
  function send(body = command) {
    return POST({
      nextUrl: new URL(origin + '/api/klarna/network'),
      headers: new Headers({ origin: from }),
      cookies: { get: () => ({ value: cart }) },
      json: async () => body,
    });
  }
  return { send, cookies, calls };
}
test('only a same-origin browser with a private cart and exact server price can start', async () => {
  for (const options of [
    { from: 'https://example.invalid' },
    { cart: publicId },
    { cart: null },
    { overrides: { KLARNA_NETWORK_ENABLED: 'false' } },
    { overrides: { KLARNA_WEB_EXPRESS_V2_ENABLED: 'false' } },
    { read: async () => ({ ...payload, order_amount: 200000 }) },
    {
      read: async () => {
        throw Error('no cart');
      },
    },
  ]) {
    const api = endpoint(options);
    const result = await api.send();
    assert.ok([403, 409].includes(result.status));
    assert.equal(result.data.paymentStatus, 'not_submitted');
    assert.equal(api.calls.length, 0);
  }
  for (const body of [
    { ...command, web: { sessionToken: 'browser' } },
    { ...command, id: 'bad' },
    { ...command, orderPayload: { ...payload, order_amount: 1 } },
    { network: 'status', id, shopifyCartId: publicId },
  ]) {
    const api = endpoint();
    assert.equal((await api.send(body)).status, 400);
    assert.equal(api.calls.length, 0);
  }
});
test('one server-priced request, no browser token, secret or extra provider fields in the response', async () => {
  const api = endpoint({
    result: () => Response.json({ id, paymentRequestUrl: payUrl, token: 'sensitive' }),
  });
  const response = await api.send();
  assert.equal(response.status, 200);
  assert.match(response.headers['Cache-Control'], /no-store/);
  assert.deepEqual(response.data, { id, paymentRequestUrl: payUrl });
  assert.deepEqual(api.calls, [{ identity: fullId, body: { ...command, shopifyCartId: publicId } }]);
  assert.deepEqual(api.cookies, []);
});
test('unknown outcome, foreign URL or wrong attempt never trigger replay', async () => {
  for (const result of [
    () => {
      throw Error('timeout');
    },
    () => Response.json({ id: randomUUID(), paymentRequestUrl: payUrl }),
    () => Response.json({ id, paymentRequestUrl: 'https://pay.klarna.com.invalid/path' }),
    () => Response.json({ id, paymentRequestUrl: 'https://other@pay.klarna.com/request' }),
    () => Response.json({ id, paymentRequestUrl: 'bad' }),
    () => Response.json({}, { status: 503 }),
  ]) {
    const api = endpoint({ result });
    const response = await api.send();
    assert.equal(response.status, 502);
    assert.equal(response.data.paymentStatus, 'unknown');
    assert.equal(api.calls.length, 1);
  }
  const rejected = endpoint({
    result: () => Response.json({ paymentStatus: 'not_submitted' }, { status: 409 }),
  });
  assert.equal((await rejected.send()).data.paymentStatus, 'not_submitted');
});
test('in-flight attempts survive a switch back to v1 and only an unchanged purchased cart is cleared', async () => {
  for (const state of ['declined', 'review', 'pending', 'confirm', 'ordered']) {
    const reply = state === 'confirm' ? { state, paymentRequestUrl: payUrl } : { state };
    const api = endpoint({
      overrides: { KLARNA_WEB_EXPRESS_V2_ENABLED: 'false' },
      result: () => Response.json({ ...reply, purchased, token: 'hidden' }),
    });
    const response = await api.send({ network: state === 'declined' ? 'cancel' : 'status', id });
    assert.equal(response.status, 200);
    assert.deepEqual(response.data, reply);
    assert.deepEqual(api.cookies, state === 'ordered' ? ['utekos_cart', 'utekos_klarna_hold'] : []);
  }
  for (const read of [
    async () => {
      throw Error('timeout');
    },
    ...[{ quantity: 2 }, { total_amount: 1 }, { reference: 'gid://shopify/ProductVariant/2' }].map(
      change => async () => ({ ...payload, order_lines: [{ ...payload.order_lines[0], ...change }] }),
    ),
  ]) {
    const api = endpoint({ read, result: () => Response.json({ state: 'ordered', purchased }) });
    assert.deepEqual((await api.send({ network: 'status', id })).data, {
      state: 'ordered',
      cartPreserved: true,
    });
    assert.deepEqual(api.cookies, []);
  }
});
test('the v1 library registers the callback first and inserts only one async script per document', async () => {
  for (const existing of [true, false]) {
    let ready = 0,
      insertions = 0;
    const listeners = {};
    const script = {
      addEventListener: (name, fn) => {
        listeners[name] = fn;
      },
      removeEventListener: name => {
        delete listeners[name];
      },
    };
    const win = {
      setTimeout,
      klarnaAsyncCallback: () => {
        ready++;
      },
    };
    const doc = {
      querySelector: () => (existing ? script : null),
      createElement: () => script,
      body: {
        prepend: el => {
          insertions++;
          assert.equal(el.async, true);
          assert.equal(el.src, 'https://x.klarnacdn.net/kp/lib/v1/api.js');
          assert.equal(typeof win.klarnaAsyncCallback, 'function');
        },
      },
    };
    const { loadKlarnaExpressCheckoutSdk: load } = loadTypeScript('assets/components/klarna/loadKlarna.ts', {
      globals: { window: win, document: doc, clearTimeout },
    });
    const all = Promise.all([load(), load(), load()]);
    listeners.load();
    assert.equal(ready, 0);
    win.Klarna = { Payments: { Buttons: {} } };
    win.klarnaAsyncCallback();
    await all;
    await load();
    assert.equal(insertions, existing ? 0 : 1);
    assert.equal(ready, 1);
    assert.deepEqual(listeners, {});
  }
});
