/* eslint-disable @typescript-eslint/no-require-imports */
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadTypeScript } = require('./load-typescript.cjs');

const money = amount => ({ amount, currencyCode: 'NOK' });
const product = { id: 'gid://shopify/Product/1', handle: 'test-product', title: 'Test product', vendor: 'Utekos', productType: 'Outerwear', collections: { nodes: [{ id: 'gid://shopify/Collection/1', title: 'Camping' }] } };
const variant = { id: 'gid://shopify/ProductVariant/1', title: 'Middels', price: money('1000'), compareAtPrice: money('1200'), taxable: true, availableForSale: true, currentlyNotInStock: false, quantityAvailable: 17, sku: 'fixture-sku', barcode: '7090000000001', image: null, selectedOptions: [{ name: 'Størrelse', value: 'Middels' }] };
const commerce = loadTypeScript('lib/cart/commerce.ts');
const publicId = 'gid://shopify/Cart/fixture';
const fullId = `${publicId}?key=secret-fixture`;
const makeLine = (quantity, total) => ({ id: 'line-1', variantId: variant.id, quantity, title: product.title, handle: product.handle, variantTitle: variant.title, available: true, image: null, total: money(total), commerce: commerce.cartLineCommerce(product, variant, quantity, money(total)) });
const makeCart = lines => ({ id: publicId, checkout: { checkout_id: 'fixture-checkout', creation_revision: 'checkout_rev_fixture' }, lines, totalQuantity: lines.reduce((sum, line) => sum + line.quantity, 0), subtotal: money('0'), total: money('0'), commerce: commerce.combineCommerce(lines.map(line => line.commerce)) });

test('accepted line discounts, real tax and metadata survive the canonical mapper', () => {
  const line = commerce.cartLineCommerce(product, variant, 2, money('1600'));
  assert.equal(line.gross_value, 1600);
  assert.equal(line.value, 1280);
  assert.equal(line.tax_value, 320);
  assert.equal(line.items[0].gross_unit_price, 800);
  assert.equal(line.items[0].gross_discount, 400);
  assert.equal(line.items[0].sku, 'fixture-sku');
  assert.equal(line.items[0].gtin, '7090000000001');
  assert.equal(line.items[0].item_category, 'Outerwear');
  assert.equal(line.items[0].collection_ids[0], 'gid://shopify/Collection/1');
  assert.equal(line.items[0].quantity_available, 17);
  const taxFree = commerce.cartLineCommerce(product, { ...variant, taxable: false }, 1, money('123.45'));
  assert.equal(taxFree.value, 123.45);
  assert.equal(taxFree.tax_value, 0);
  const rounding = commerce.cartLineCommerce(product, variant, 3, money('0.80'));
  assert.equal(rounding.gross_value, 0.8);
  assert.equal(rounding.value, 0.64);
  assert.equal(rounding.tax_value, 0.16);
});

test('confirmed deltas report only accepted quantities and keep mutation correlation', () => {
  const before = makeCart([makeLine(1, '800')]);
  const after = makeCart([makeLine(3, '2400')]);
  const event = commerce.confirmedCartMutation(before, after, 'mutation-fixture', '2026-10-07T12:00:00.000Z');
  assert.equal(event.changes.length, 1);
  assert.equal(event.changes[0].event_name, 'add_to_cart');
  assert.equal(event.changes[0].commerce.items[0].quantity, 2);
  assert.equal(event.changes[0].commerce.gross_value, 1600);
  assert.equal(event.id, 'mutation-fixture');
  assert.equal(event.cart_id, publicId);
  assert.equal(event.event_time, '2026-10-07T12:00:00.000Z');
  const removed = commerce.confirmedCartMutation(after, makeCart([]), 'remove-fixture', event.event_time);
  assert.equal(removed.changes[0].event_name, 'remove_from_cart');
  assert.equal(removed.changes[0].commerce.items[0].quantity, 3);
  assert.equal(commerce.confirmedCartMutation(before, before, 'noop', event.event_time).changes.length, 0);
});

test('cart-wide discounts and shipping retain authoritative Shopify cart totals', () => {
  const line = commerce.cartLineCommerce(product, { ...variant, compareAtPrice: null }, 1, money('800'));
  const discounted = commerce.authoritativeCartCommerce([line], money('720'));
  assert.equal(discounted.gross_value, 720);
  assert.equal(discounted.value, 576);
  assert.equal(discounted.tax_value, 144);
  assert.equal(discounted.items[0].gross_unit_price, 720);
  assert.equal(discounted.items[0].gross_discount, 280);
  const shipping = commerce.authoritativeCartCommerce([line], money('849'));
  assert.equal(shipping.gross_value, 849);
  assert.equal(shipping.items[0].gross_unit_price, 800);
});

test('checkout identity binds the owned cart key while tolerating rotating checkout URL keys and analytics', () => {
  const { createHash } = require('node:crypto');
  const { cartCheckoutIdentity } = loadTypeScript('lib/cart/checkout-identity.ts');
  const url = 'https://checkout.example.test/checkouts/cn/checkout-token?key=secret-fixture';
  const result = cartCheckoutIdentity(fullId, url);
  assert.equal(result.checkout_id, 'checkout-token');
  assert.equal(result.creation_revision, `checkout_rev_${createHash('sha256').update(`checkout-token|${fullId}|https://checkout.example.test/checkouts/cn/checkout-token`).digest('hex').slice(0, 32)}`);
  assert.deepEqual(cartCheckoutIdentity(fullId, `${url}&_s=first&_y=first`), result);
  assert.deepEqual(cartCheckoutIdentity(fullId, `${url}&_y=second&_s=second`), result);
  assert.deepEqual(cartCheckoutIdentity(fullId, url.replace('secret-fixture', 'rotated-checkout-key')), result);
  assert.notEqual(cartCheckoutIdentity(fullId.replace('secret-fixture', 'another-owned-key'), url).creation_revision, result.creation_revision);
  assert.throws(() => cartCheckoutIdentity(publicId, url));
  for (const changed of [
    url.replace('checkout-token', 'another-checkout'),
    url.replace('checkout.example.test', 'another.example.test'),
    `${url}&discount=changed`,
  ]) assert.notEqual(cartCheckoutIdentity(fullId, changed).creation_revision, result.creation_revision);
  assert.equal(JSON.stringify(result).includes('secret-fixture'), false);
  const pathless = cartCheckoutIdentity(fullId, 'https://checkout.example.test');
  assert.equal(pathless.checkout_id, publicId);
  assert.equal(JSON.stringify(pathless).includes('secret-fixture'), false);
  assert.throws(() => cartCheckoutIdentity(fullId, 'http://untrusted.example.test'));
});

test('checkout variability diagnostics identify changed fields without exposing private URLs or values', () => {
  const { compareCheckoutUrls } = loadTypeScript('lib/cart/checkout-identity.ts');
  const before = 'https://checkout.example.test/cart/token?key=private-first&_s=analytics-first';
  const analytics = compareCheckoutUrls(fullId, before, before.replace('analytics-first', 'analytics-second'));
  assert.deepEqual([...analytics.changed_query_keys], ['_s']);
  assert.equal(analytics.identity_unchanged, true);
  const changed = compareCheckoutUrls(fullId, before, before.replace('private-first', 'private-second'));
  assert.deepEqual([...changed.changed_query_keys], ['key']);
  assert.equal(changed.identity_unchanged, true);
  for (const secret of ['private-first', 'private-second', 'analytics-first', 'checkout.example.test', '/cart/token']) {
    assert.equal(JSON.stringify(changed).includes(secret), false);
  }
});

const connection = nodes => ({ nodes, pageInfo: { hasNextPage: false, endCursor: null } });
const rawCart = quantity => ({ id: fullId, checkoutUrl: 'https://checkout.example.test', totalQuantity: quantity, cost: { subtotalAmount: money(String(quantity * 800)), totalAmount: money(String(quantity * 800)) }, lines: connection(quantity ? [{ id: 'line-1', quantity, cost: { totalAmount: money(String(quantity * 800)) }, merchandise: { ...variant, __typename: 'ProductVariant', product: { ...product, collections: connection(product.collections.nodes) } } }] : []) });

test('cart reads preserve paginated lines, collections, buyer IP and private identity boundaries', async () => {
  const first = rawCart(1);
  first.totalQuantity = 2;
  first.cost = { subtotalAmount: money('1600'), totalAmount: money('1500') };
  first.lines.pageInfo = { hasNextPage: true, endCursor: 'line-cursor' };
  first.lines.nodes[0].merchandise.product.collections.pageInfo = { hasNextPage: true, endCursor: 'collection-cursor' };
  const second = { ...rawCart(1).lines.nodes[0], id: 'line-2' };
  const requests = [];
  const api = loadTypeScript('lib/cart/server.ts', { mocks: {
    '@/lib/shopify/client': { shopifyFetch: async request => {
      requests.push(request);
      assert.equal(request.cache, 'no-store');
      assert.equal(request.buyerIp, '192.0.2.1');
      assert.match(request.query, /\bquery (?:Cart|CartLines|ProductCollections)\(/);
      if (request.query.includes('query Cart(')) {
        assert.equal(request.variables.id, fullId);
        return { cart: first };
      }
      if (request.query.includes('query CartLines(')) {
        assert.equal(request.variables.after, 'line-cursor');
        assert.equal(request.variables.id, fullId);
        return { cart: { lines: connection([second]) } };
      }
      assert.match(request.query, /query ProductCollections/);
      assert.equal(request.variables.after, 'collection-cursor');
      return { product: { collections: connection([{ id: 'gid://shopify/Collection/2', title: 'Hytte' }]) } };
    } },
  } });
  const result = await api.cartView(await api.readCart(fullId, '192.0.2.1'), '192.0.2.1');
  assert.equal(requests.length, 3);
  assert.equal(api.CART_COOKIE, 'utekos_cart');
  assert.equal(result.id, publicId);
  assert.equal(result.lines.length, 2);
  assert.equal(result.lines[1].id, 'line-2');
  assert.equal(result.lines[0].commerce.items[0].collection_ids.length, 2);
  assert.equal(result.commerce.gross_value, 1500);
  assert.equal(result.commerce.value, 1200);
  assert.equal(JSON.stringify(result).includes('secret-fixture'), false);
});

test('cart reads fail on expiry or a repeated cursor instead of returning a partial cart', async () => {
  for (const expired of [true, false]) {
    const first = rawCart(1);
    first.lines.pageInfo = { hasNextPage: true, endCursor: 'stuck' };
    let requests = 0;
    const api = loadTypeScript('lib/cart/server.ts', { mocks: {
      '@/lib/shopify/client': { shopifyFetch: async () => {
        requests++;
        return { cart: expired ? null : { lines: first.lines } };
      } },
    } });
    await assert.rejects(api.cartView(first), expired ? api.CartError : /pagination did not advance/);
    assert.equal(requests, 1);
  }
});

function mutationHarness(replies) {
  const requests = [];
  const api = loadTypeScript('lib/cart/mutations.ts', { mocks: {
    '@/lib/shopify/getProduct': { getProduct: async () => ({ ...product, variants: { nodes: [variant] } }) },
    '@/lib/shopify/client': { shopifyFetch: async request => {
      requests.push(request);
      const result = replies.shift();
      if (result instanceof Error) throw result;
      if (!result) throw new Error('Unexpected extra request');
      return result;
    } },
  } });
  return { ...api, requests };
}

test('cart API mutation result is derived from Shopify acknowledgement, including quantity adjustment', async () => {
  const api = mutationHarness([{ cart: rawCart(1) }, { cartLinesAdd: { cart: rawCart(2), userErrors: [], warnings: [{ message: 'Only one item remained' }] } }]);
  const result = await api.mutateCart({ action: 'add', handle: product.handle, variantId: variant.id, quantity: 5 }, fullId);
  assert.equal(api.requests.length, 2);
  assert.equal(result.cart.totalQuantity, 2);
  assert.equal(result.mutation.changes[0].commerce.items[0].quantity, 1);
  assert.equal(result.warnings.length, 1);
  assert.equal(result.cart.id, publicId);
  assert.equal(JSON.stringify({ cart: result.cart, mutation: result.mutation }).includes('secret-fixture'), false);
});

test('failed or lost mutation responses never fabricate accepted deltas and are never transport-retried', async () => {
  for (const reply of [new Error('Lost response'), { cartLinesAdd: { cart: rawCart(1), userErrors: [{ message: 'Rejected' }], warnings: [] } }]) {
    const api = mutationHarness([{ cart: rawCart(1) }, reply]);
    await assert.rejects(api.mutateCart({ action: 'add', handle: product.handle, variantId: variant.id, quantity: 5 }, fullId));
    assert.equal(api.requests.length, 2);
  }
});

class CartError extends Error { constructor(message, status = 422) { super(message); this.status = status; } }
// Order-attribution cart metafields are echoed as Shopify stores them unless
// a test passes its own metafield handler.
async function echoMetafields(request) {
  if (request.query.includes('cartMetafieldsSet')) {
    return { cartMetafieldsSet: { userErrors: [], metafields: request.variables.metafields.map(({ key, value }) => ({
      namespace: key.split('.')[0], key: key.split('.')[1], value,
    })) } };
  }
  return { cartMetafieldDelete: { deletedId: 'gid://shopify/Metafield/1', userErrors: [] } };
}
function checkoutHarness(handler = async () => { throw new Error('Unexpected Shopify request'); }, consent, metafieldHandler = echoMetafields) {
  return loadTypeScript('lib/cart/checkout.ts', { env: { VERCEL_ENV: 'production' }, mocks: {
    '@/lib/validation/zodMini': require('zod/mini'),
    './error': { CartError },
    '@/lib/shopify/client': { shopifyFetch: request => /cartMetafield(sSet|Delete)/.test(request.query) ? metafieldHandler(request) : handler(request) },
    ...(consent ? {
      '@/lib/consent/resolveTrackingAuthorization': {
        resolveTrackingAuthorization: () => consent,
      },
    } : {}),
  } });
}
function beginEvent(cart = makeCart([makeLine(1, '800')])) {
  return { schema_version: 1, event_name: 'begin_checkout', event_id: 'f16a04b1-d0be-4d2c-9b73-cf69c67f2251', event_time: '2026-10-07T12:00:00.000Z', source: 'web', environment: 'production', page_url: 'https://utekos.no/produkter/test-product?fbclid=redact', page_title: 'Test product', checkout_method: 'shopify_checkout', consent: { analytics: 'granted', marketing: 'granted', preferences: 'granted', source: 'operator_policy', version: '1' }, browser_id: { fbp: 'fb.1.1.fixture', ga_client_id: '123.456' }, custom_data: { ...cart.commerce, cart_id: cart.id, ...cart.checkout } };
}

test('checkout validates owned cart, origin, environment, method and accepted value', () => {
  const api = checkoutHarness();
  const cart = makeCart([makeLine(1, '800')]);
  const event = beginEvent(cart);
  assert.equal(api.parseCheckoutEvent(event, cart, 'https://utekos.no', 'shopify').event_id, event.event_id);
  assert.equal(api.parseCheckoutEvent(null, cart, 'https://utekos.no', 'shopify'), null);
  for (const changed of [
    { ...event, environment: 'preview' }, { ...event, page_url: 'https://evil.example.test/' },
    { ...event, checkout_method: 'klarna_express' },
    { ...event, custom_data: { ...event.custom_data, cart_id: 'other' } },
    { ...event, custom_data: { ...event.custom_data, checkout_id: 'other' } },
    { ...event, custom_data: { ...event.custom_data, creation_revision: 'stale' } },
    { ...event, custom_data: { ...event.custom_data, gross_value: 100 } },
  ]) assert.throws(() => api.parseCheckoutEvent(changed, cart, 'https://utekos.no', 'shopify'), CartError);
});

test('Shopify snapshot uses exact ID, operator policy and only verified Facebook session identity', () => {
  const api = checkoutHarness();
  const cart = makeCart([makeLine(1, '800')]);
  const event = { ...beginEvent(cart), user_data: { facebook_login_id: '123', email_sha256: ['a'.repeat(64)] } };
  const attrs = new Map(api.checkoutAttributes(cart, event, '456', { campaign_id: 'fixture-campaign', ad_id: 'fixture-ad', source: 'meta' }).map(attribute => [attribute.key, attribute.value]));
  assert.equal(attrs.get('utekos_begin_checkout_event_id'), event.event_id);
  assert.equal(attrs.get('utekos_attribution_captured_at'), event.event_time);
  assert.equal(attrs.get('utekos_facebook_login_id'), '456');
  assert.equal(attrs.get('utekos_campaign_id'), 'fixture-campaign');
  assert.equal(attrs.get('utekos_ad_id'), 'fixture-ad');
  assert.equal(attrs.get('utekos_campaign_source'), 'meta');
  assert.equal(attrs.get('utekos_page_url'), 'https://utekos.no/produkter/test-product?fbclid=redact');
  assert.equal(new Map(api.checkoutAttributes(cart, event, undefined, undefined, 'comfyrobe_buy_now').map(attribute => [attribute.key, attribute.value])).get('utekos_checkout_flow'), 'comfyrobe_buy_now');
  assert.equal(JSON.parse(attrs.get('utekos_consent')).source, 'operator_policy');
  assert.equal(JSON.parse(attrs.get('utekos_product_context_v1'))[0].item_id, '1');
  assert.equal(new Map(api.checkoutAttributes(cart, event).map(attribute => [attribute.key, attribute.value])).get('utekos_facebook_login_id'), '');
  assert.equal(new Map(api.checkoutAttributes(cart, null).map(attribute => [attribute.key, attribute.value])).get('utekos_begin_checkout_event_id'), '');
});

test('checkout copies the first-party UTM touch to Shopify order attributes and clears it without a purpose', () => {
  const cart = makeCart([makeLine(1, '800')]);
  const event = beginEvent(cart);
  const touch = new URLSearchParams({
    utm_source: 'NBCC Haugaland og Sunnhordland – MedlemsNytt',
    utm_medium: 'email',
    utm_campaign: '🚐 MedlemsNytt –  Desember 2026',
  }).toString();
  const cookieHeader = `_fbp=fb.1.1.fixture; utekos_utm_v1=${encodeURIComponent(touch)}`;
  const attributes = new Map(checkoutHarness().checkoutAttributes(
    cart, event, undefined, undefined, undefined, cookieHeader,
  ).map(attribute => [attribute.key, attribute.value]));
  assert.equal(attributes.get('utm_source'), 'NBCC Haugaland og Sunnhordland – MedlemsNytt');
  assert.equal(attributes.get('utm_medium'), 'email');
  assert.equal(attributes.get('utm_campaign'), '🚐 MedlemsNytt –  Desember 2026');
  assert.equal(attributes.get('utm_content'), '');
  assert.equal(attributes.get('utm_term'), '');
  assert.equal(attributes.get('first_utm_source'), 'NBCC Haugaland og Sunnhordland – MedlemsNytt');

  // With the cart's current attributes known, an order without campaigns gets
  // no empty UTM rows, and only keys the cart already holds are cleared.
  const quiet = checkoutHarness().checkoutAttributes(cart, event, undefined, undefined, undefined, '', [{ key: '_fbp', value: 'x' }]);
  assert.equal(quiet.some(attribute => /utm/.test(attribute.key)), false);
  const stale = new Map(checkoutHarness().checkoutAttributes(cart, event, undefined, undefined, undefined, '', [{ key: 'first_utm_source', value: 'old' }])
    .map(attribute => [attribute.key, attribute.value]));
  assert.equal(stale.get('first_utm_source'), '');
  assert.equal(stale.has('utm_source'), false);

  const withoutTouch = new Map(checkoutHarness().checkoutAttributes(cart, event)
    .map(attribute => [attribute.key, attribute.value]));
  assert.equal(withoutTouch.get('utm_campaign'), '');

  const noPurpose = checkoutHarness(undefined, {
    analytics: 'denied', marketing: 'denied', preferences: 'denied', source: 'cookiebot', version: '1',
  });
  const cleared = new Map(noPurpose.checkoutAttributes(cart, null, undefined, undefined, undefined, cookieHeader)
    .map(attribute => [attribute.key, attribute.value]));
  for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term']) {
    assert.equal(cleared.get(key), '');
  }
});

test('checkout without a browser event refreshes one observed Meta cookie pair', () => {
  const api = checkoutHarness();
  const cart = makeCart([makeLine(1, '800')]);
  const firstFbc = 'fb.1.1793380000000.SyntheticClickA';
  const nextFbc = 'fb.1.1793380100000.SyntheticClickB';
  const nextFbp = 'fb.1.1793380100000.SyntheticBrowserB';
  const cookieHeader = `_fbc=${nextFbc}; _fbp=${nextFbp}`;
  const attributes = new Map(api.checkoutAttributes(
    cart, null, undefined, undefined, undefined, cookieHeader,
  ).map(attribute => [attribute.key, attribute.value]));
  assert.equal(attributes.get('_fbc'), nextFbc);
  assert.equal(attributes.get('_fbp'), nextFbp);
  assert.equal(attributes.get('fbclid'), 'SyntheticClickB');
  assert.equal(attributes.get('utekos_begin_checkout_event_id'), '');

  const orderedDistinct = new Map(api.checkoutAttributes(
    cart, null, undefined, undefined, undefined,
    `_fbc=${firstFbc}; ${cookieHeader}`,
  ).map(attribute => [attribute.key, attribute.value]));
  assert.equal(orderedDistinct.get('_fbc'), nextFbc);
  assert.equal(orderedDistinct.get('fbclid'), 'SyntheticClickB');

  const sameMillisecondClickA = 'fb.1.1793380100000.SyntheticClickA';
  const ambiguous = new Map(api.checkoutAttributes(
    cart, null, undefined, undefined, undefined,
    `_fbc=${sameMillisecondClickA}; ${cookieHeader}`,
  ).map(attribute => [attribute.key, attribute.value]));
  assert.equal(ambiguous.has('_fbc'), false);
  assert.equal(ambiguous.get('fbclid'), '');

  const denied = checkoutHarness(undefined, {
    analytics: 'granted', marketing: 'denied', preferences: 'granted',
    source: 'cookiebot', version: '1',
  });
  const deniedAttributes = new Map(denied.checkoutAttributes(
    cart, null, undefined, undefined, undefined, cookieHeader,
  ).map(attribute => [attribute.key, attribute.value]));
  assert.equal(deniedAttributes.get('_fbc'), '');
  assert.equal(deniedAttributes.get('_fbp'), '');
  assert.equal(deniedAttributes.get('fbclid'), '');

  const event = {
    ...beginEvent(cart),
    browser_id: { fbc: firstFbc, fbp: 'fb.1.1793380000000.SyntheticBrowserA' },
    click_id: { fbclid: 'SyntheticClickA' },
  };
  const eventAttributes = new Map(api.checkoutAttributes(
    cart, event, undefined, undefined, undefined, cookieHeader,
  ).map(attribute => [attribute.key, attribute.value]));
  assert.equal(eventAttributes.get('_fbc'), firstFbc);
  assert.equal(eventAttributes.get('fbclid'), 'SyntheticClickA');
});

test('eventless checkout clears stale raw click while preserving the last stored fbc', async () => {
  const cart = makeCart([makeLine(1, '800')]);
  const storedFbc = 'fb.1.1793380100000.SyntheticClickB';
  const staleFbclid = 'SyntheticClickA';
  const api = checkoutHarness(async request => {
    const attributes = new Map([
      { key: '_fbc', value: storedFbc },
      { key: 'fbclid', value: staleFbclid },
      ...request.variables.attributes,
    ].map(attribute => [attribute.key, attribute.value]));
    assert.equal(attributes.get('_fbc'), storedFbc);
    assert.equal(attributes.get('fbclid'), '');
    return {
      cartAttributesUpdate: {
        cart: { id: fullId, attributes: [...attributes].map(([key, value]) => ({ key, value })) },
        userErrors: [], warnings: [],
      },
    };
  });
  await api.persistCheckoutAttributes(fullId, cart, null);

  const notCleared = checkoutHarness(async request => ({
    cartAttributesUpdate: {
      cart: { id: fullId, attributes: [
        ...request.variables.attributes.filter(attribute => attribute.key !== 'fbclid'),
        { key: '_fbc', value: storedFbc },
        { key: 'fbclid', value: staleFbclid },
      ] },
      userErrors: [], warnings: [],
    },
  }));
  await assert.rejects(notCleared.persistCheckoutAttributes(fullId, cart, null), CartError);
});

test('a new raw click without fbc clears an older cart fbc', () => {
  const api = checkoutHarness();
  const cart = makeCart([makeLine(1, '800')]);
  const event = {
    ...beginEvent(cart),
    browser_id: { fbp: 'fb.1.1793380100000.SyntheticBrowserB' },
    click_id: { fbclid: 'SyntheticClickB' },
  };
  const attributes = new Map(api.checkoutAttributes(
    cart, event,
  ).map(attribute => [attribute.key, attribute.value]));
  assert.equal(attributes.get('_fbc'), '');
  assert.equal(attributes.get('fbclid'), 'SyntheticClickB');
});

test('checkout with a browser event missing fbc recovers a prior unambiguous _fbc from Cookie header or HttpOnly utekos_meta_ids backup', () => {
  const api = checkoutHarness();
  const cart = makeCart([makeLine(1, '800')]);
  const eventAt = '2026-12-18T12:00:00.000Z';
  const priorClickMs = Date.parse('2026-12-15T12:00:00.000Z');
  const futureClickMs = Date.parse('2026-12-18T12:05:00.000Z');
  const priorFbc = `fb.1.${priorClickMs}.SyntheticPriorClick.AQQCAQMC`;
  const futureFbc = `fb.1.${futureClickMs}.SyntheticFutureClick`;
  const backupFbp = `fb.1.${priorClickMs}.987654321`;

  const eventMissingFbc = {
    ...beginEvent(cart),
    event_time: eventAt,
    page_url: 'https://utekos.no/produkter/test-product',
    browser_id: { fbp: backupFbp, ga_client_id: '123.456' },
  };

  // 1. Recover from _fbc request Cookie header
  const fromCookie = new Map(api.checkoutAttributes(
    cart, eventMissingFbc, undefined, undefined, undefined,
    `_fbc=${encodeURIComponent(priorFbc)}; _fbp=${backupFbp}`,
  ).map(attribute => [attribute.key, attribute.value]));
  assert.equal(fromCookie.get('_fbc'), priorFbc);
  assert.equal(fromCookie.get('fbclid'), 'SyntheticPriorClick');

  // 2. Recover from HttpOnly utekos_meta_ids when Safari ITP deleted _fbc and _fbp
  const eventMissingBoth = {
    ...eventMissingFbc,
    browser_id: { ga_client_id: '123.456' },
  };
  const backupCookie = `utekos_meta_ids=${encodeURIComponent(`v1|${backupFbp}|${priorFbc}`)}`;
  const fromBackup = new Map(api.checkoutAttributes(
    cart, eventMissingBoth, undefined, undefined, undefined, backupCookie,
  ).map(attribute => [attribute.key, attribute.value]));
  assert.equal(fromBackup.get('_fbc'), priorFbc);
  assert.equal(fromBackup.get('_fbp'), backupFbp);
  assert.equal(fromBackup.get('fbclid'), 'SyntheticPriorClick');

  // 3. Refuse future click created after event_time
  const fromFuture = new Map(api.checkoutAttributes(
    cart, eventMissingFbc, undefined, undefined, undefined,
    `_fbc=${encodeURIComponent(futureFbc)}`,
  ).map(attribute => [attribute.key, attribute.value]));
  assert.equal(fromFuture.has('_fbc'), false);

  // 4. Refuse recovery when event carries a different raw fbclid
  const conflictingRawClick = {
    ...eventMissingFbc,
    click_id: { fbclid: 'DifferentRawClick' },
  };
  const fromConflict = new Map(api.checkoutAttributes(
    cart, conflictingRawClick, undefined, undefined, undefined,
    `_fbc=${encodeURIComponent(priorFbc)}`,
  ).map(attribute => [attribute.key, attribute.value]));
  assert.equal(fromConflict.get('_fbc'), '');
  assert.equal(fromConflict.get('fbclid'), 'DifferentRawClick');

  // 5. Refuse recovery when two distinct clicks share the exact same millisecond
  const tiedFbc = `fb.1.${priorClickMs}.SyntheticTiedClick`;
  const fromTied = new Map(api.checkoutAttributes(
    cart, eventMissingFbc, undefined, undefined, undefined,
    `_fbc=${encodeURIComponent(priorFbc)}; _fbc=${encodeURIComponent(tiedFbc)}`,
  ).map(attribute => [attribute.key, attribute.value]));
  assert.equal(fromTied.has('_fbc'), false);
});

test('checkout readback replaces an older Shopify click with the current cookie pair', async () => {
  const cart = makeCart([makeLine(1, '800')]);
  const nextFbc = 'fb.1.1793380100000.SyntheticClickB';
  const cookieHeader = `_fbc=${nextFbc}; _fbp=fb.1.1793380100000.SyntheticBrowserB`;
  const api = checkoutHarness(async request => {
    const merged = new Map([
      { key: '_fbc', value: 'fb.1.1793380000000.SyntheticClickA' },
      { key: 'fbclid', value: 'SyntheticClickA' },
      ...request.variables.attributes,
    ].map(attribute => [attribute.key, attribute.value]));
    assert.equal(merged.get('_fbc'), nextFbc);
    assert.equal(merged.get('fbclid'), 'SyntheticClickB');
    return {
      cartAttributesUpdate: {
        cart: { id: fullId, attributes: [...merged].map(([key, value]) => ({ key, value })) },
        userErrors: [], warnings: [],
      },
    };
  });
  await api.persistCheckoutAttributes(
    fullId, cart, null, undefined, undefined, undefined, undefined, cookieHeader,
  );
});

test('checkout requires successful mutation and returned attribute equality', async () => {
  const cart = makeCart([makeLine(1, '800')]);
  const event = beginEvent(cart);
  let requests = 0;
  const api = checkoutHarness(async request => {
    requests++;
    assert.equal(request.variables.cartId, fullId);
    assert.equal(request.cache, 'no-store');
    return { cartAttributesUpdate: { cart: { id: fullId, attributes: request.variables.attributes }, userErrors: [], warnings: [] } };
  });
  await api.persistCheckoutAttributes(fullId, cart, event);
  assert.equal(requests, 1);
  for (const payload of [
    { cart: null, userErrors: [{ message: 'rejected' }], warnings: [] },
    { cart: { id: fullId, attributes: [] }, userErrors: [], warnings: [] },
  ]) await assert.rejects(checkoutHarness(async () => ({ cartAttributesUpdate: payload })).persistCheckoutAttributes(fullId, cart, event), CartError);
});

test('checkout accepts cleared attributes omitted by Shopify but rejects retained stale identity', async () => {
  const cart = makeCart([makeLine(1, '800')]);
  const event = beginEvent(cart);
  for (const stale of [false, true]) {
    const api = checkoutHarness(async request => ({ cartAttributesUpdate: {
      cart: { id: fullId, attributes: [
        ...request.variables.attributes.filter(attribute => attribute.value !== ''),
        ...(stale ? [{ key: 'utekos_facebook_login_id', value: 'stale-identity' }] : []),
      ] }, userErrors: [], warnings: [],
    } }));
    if (stale) await assert.rejects(api.persistCheckoutAttributes(fullId, cart, event), CartError);
    else await api.persistCheckoutAttributes(fullId, cart, event);
  }
});

test('Klarna reads attribution and correlation from the owned server-side cart', async () => {
  const api = checkoutHarness();
  const cart = makeCart([makeLine(1, '800')]);
  const event = beginEvent(cart);
  const attributes = api.checkoutAttributes(cart, event, '456');
  const klarna = loadTypeScript('lib/klarna/attribution.ts', { mocks: {
    '@/lib/validation/zodMini': require('zod/mini'),
    './server': { KlarnaBridgeError: CartError },
    '@/lib/shopify/client': { shopifyFetch: async () => ({ cart: { id: fullId, attributes } }) },
  } });
  const result = await klarna.readKlarnaOrderAttribution(fullId);
  assert.equal(result.beginCheckoutEventId, event.event_id);
  assert.equal(result.attribution.user_data.facebook_login_id, '456');
  assert.equal(JSON.stringify(result).includes('secret-fixture'), false);
});

test('Klarna forwards the UTM touch persisted on the owned cart', async () => {
  const cart = makeCart([makeLine(1, '800')]);
  const touch = new URLSearchParams({ utm_source: 'NBCC', utm_medium: 'email', utm_campaign: '🚐 MedlemsNytt –  Desember 2026' }).toString();
  const read = async () => {
    const attributes = checkoutHarness().checkoutAttributes(
      cart, beginEvent(cart), undefined, undefined, undefined, `utekos_utm_v1=${encodeURIComponent(touch)}`,
    );
    const klarna = loadTypeScript('lib/klarna/attribution.ts', { mocks: {
      '@/lib/validation/zodMini': require('zod/mini'),
      './server': { KlarnaBridgeError: CartError },
      '@/lib/shopify/client': { shopifyFetch: async () => ({ cart: { id: fullId, attributes } }) },
    } });
    return klarna.readKlarnaOrderAttribution(fullId);
  };
  const granted = await read();
  assert.deepEqual(JSON.parse(JSON.stringify(granted.utm)), {
    utm_source: 'NBCC', utm_medium: 'email', utm_campaign: '🚐 MedlemsNytt –  Desember 2026',
    first_utm_source: 'NBCC', first_utm_medium: 'email', first_utm_campaign: '🚐 MedlemsNytt –  Desember 2026',
  });
});

for (const analytics of ['granted', 'denied']) {
  for (const marketing of ['granted', 'denied']) {
    for (const preferences of ['granted', 'denied']) {
      test(`checkout attribute readback preserves ${analytics}/${marketing}/${preferences} and filters identifiers by purpose`, () => {
        const api = checkoutHarness();
        const cart = makeCart([makeLine(1, '800')]);
        const event = beginEvent(cart);
        const consent = { analytics, marketing, preferences, source: 'cookiebot', version: '1' };
        const notes = api.checkoutAttributes(cart, event, '456').map(attribute => ({
          name: attribute.key,
          value: attribute.key === 'utekos_consent' ? JSON.stringify(consent) : attribute.value,
        }));
        const parser = loadTypeScript('lib/analytics/checkoutAttributionSnapshot.ts', {
          mocks: { '@/lib/validation/zodMini': require('zod/mini') },
        });
        const result = parser.parseOrderAttributionFromNoteAttributes(notes);
        assert.deepEqual(JSON.parse(JSON.stringify(result.consent)), consent);
        assert.equal(result.browser_id?.ga_client_id, analytics === 'granted' ? '123.456' : undefined);
        assert.equal(result.browser_id?.fbp, marketing === 'granted' ? 'fb.1.1.fixture' : undefined);
        assert.equal(result.user_data?.facebook_login_id, marketing === 'granted' ? '456' : undefined);
      });
    }
  }
}

test('checkout consent readback keeps invalid states unresolved and retains operator policy', () => {
  const parser = loadTypeScript('lib/analytics/checkoutConsentSnapshot.ts', {
    mocks: { '@/lib/validation/zodMini': require('zod/mini') },
  });
  const consent = beginEvent().consent;
  const notes = value => [{ name: 'utekos_consent', value: JSON.stringify(value) }];
  assert.deepEqual(JSON.parse(JSON.stringify(parser.parseOrderConsentFromNoteAttributes(notes(consent)))), consent);
  for (const analytics of ['unknown', true, null, undefined]) {
    const result = parser.parseOrderConsentFromNoteAttributes(notes({ ...consent, analytics }));
    assert.equal(result.analytics, 'unknown');
    assert.equal(result.resolution, 'invalid_payload');
  }
  assert.equal(parser.parseOrderConsentFromNoteAttributes([]).resolution, 'missing');
});


test('a targeted mutation never reports another tab line or excess same-variant quantity', () => {
  const before = makeCart([makeLine(1, '800')]);
  const unrelated = { ...makeLine(1, '800'), id: 'other-line', variantId: 'gid://shopify/ProductVariant/2' };
  const after = makeCart([makeLine(4, '3200'), unrelated]);
  const result = commerce.confirmedCartMutation(before, after, 'targeted', '2026-10-07T12:00:00.000Z', { action: 'add', variantId: variant.id, handle: product.handle, quantity: 1 });
  assert.equal(result.changes.length, 1);
  assert.equal(result.changes[0].commerce.items[0].quantity, 1);
  assert.equal(result.changes[0].commerce.gross_value, 800);
});

test('checkout attributes carry and clear the utekos_internal marker', () => {
  const api = checkoutHarness();
  const cart = makeCart([makeLine(1, '800')]);
  const event = beginEvent(cart);
  const marked = new Map(api.checkoutAttributes(cart, event, undefined, undefined, undefined, '_fbp=x; utekos_internal=1').map(attribute => [attribute.key, attribute.value]));
  assert.equal(marked.get('utekos_internal'), '1');
  const plain = new Map(api.checkoutAttributes(cart, event, undefined, undefined, undefined, '_fbp=x').map(attribute => [attribute.key, attribute.value]));
  assert.equal(plain.get('utekos_internal'), '');
});

function echoAttributes(request) {
  return { cartAttributesUpdate: { cart: { id: fullId, attributes: request.variables.attributes.filter(attribute => attribute.value !== '') }, userErrors: [], warnings: [] } };
}

test('checkout writes the order-attribution metafields from the same preparation as the attributes', async () => {
  const cart = makeCart([makeLine(1, '800')]);
  const fbclid = 'IwZXh0bgNhZW0BMABhZGlkAasP_-Q9xYzAbC';
  const event = {
    ...beginEvent(cart),
    browser_id: { fbp: 'fb.1.1.fixture', fbc: `fb.1.1793380100000.${fbclid}`, ga_client_id: '123.456' },
    click_id: { fbclid },
  };
  const touch = new URLSearchParams({ utm_source: 'facebook', utm_campaign: 'Vinter' }).toString();
  const cookieHeader = `utekos_utm_v1=${encodeURIComponent(touch)}; utekos_internal=1`;
  const written = [];
  let attributes;
  const api = checkoutHarness(async request => {
    attributes = request.variables.attributes;
    return echoAttributes(request);
  }, undefined, async request => {
    written.push(...request.variables.metafields);
    return echoMetafields(request);
  });
  await api.persistCheckoutAttributes(fullId, cart, event, undefined, undefined,
    { campaign_id: '120200000000000001', ad_id: '120200000000000003', source: 'meta' }, undefined, cookieHeader);

  assert.deepEqual(written.map(metafield => `${metafield.key}:${metafield.type}`), [
    'utekos.attribution:json', 'utekos.product_context:json', 'utekos.order_source:single_line_text_field',
    'utekos.channel:single_line_text_field', 'utekos.first_channel:single_line_text_field', 'utekos.campaign:single_line_text_field',
  ]);
  assert.ok(written.every(metafield => metafield.ownerId === fullId));
  const held = new Map(attributes.filter(attribute => attribute.value).map(attribute => [attribute.key, attribute.value]));
  const attribution = JSON.parse(written[0].value);
  assert.equal(attribution.schema, 'utekos.order_attribution.v2');
  // fbclid and _fbc are byte-identical to the attributes written beside them.
  assert.equal(attribution.snapshot.click_id.fbclid, fbclid);
  assert.equal(attribution.snapshot.click_id.fbclid, held.get('fbclid'));
  assert.equal(attribution.snapshot.browser_id.fbc, held.get('_fbc'));
  assert.equal(attribution.snapshot.consent.marketing, 'granted');
  assert.equal(attribution.utm.utm_source, 'facebook');
  assert.equal(attribution.utm.utm_campaign, 'Vinter');
  assert.equal(attribution.internal, true);
  assert.equal(written[1].value, held.get('utekos_product_context_v1'));
  assert.equal(written[2].value, 'Intern · Meta · kampanje 120200000000000001 · annonse 120200000000000003');
  assert.deepEqual(written.slice(3).map(metafield => metafield.value), ['Meta', 'Meta', '120200000000000001']);
});

test('checkout metafields carry only consent when no purpose is permitted', async () => {
  const cart = makeCart([makeLine(1, '800')]);
  const written = [];
  const api = checkoutHarness(async request => echoAttributes(request), {
    analytics: 'denied', marketing: 'denied', preferences: 'denied', source: 'cookiebot', version: '1',
  }, async request => {
    written.push(...request.variables.metafields);
    return echoMetafields(request);
  });
  const touch = new URLSearchParams({ utm_source: 'facebook' }).toString();
  await api.persistCheckoutAttributes(fullId, cart, null, undefined, undefined, undefined, undefined,
    `utekos_utm_v1=${encodeURIComponent(touch)}; _fbc=fb.1.1793380100000.Click; _fbp=fb.1.1.fixture`);

  const attribution = JSON.parse(written[0].value);
  assert.deepEqual(Object.keys(attribution.snapshot).sort(), ['captured_at', 'consent', 'schema_version']);
  assert.equal(attribution.utm, undefined);
  assert.equal(attribution.internal, false);
  assert.ok(written.slice(2).every(metafield => metafield.value === 'Ukjent (uten samtykke)'));
});

test('a failed metafield write removes the cart attribution metafield, and refuses only if that fails too', async () => {
  const cart = makeCart([makeLine(1, '800')]);
  const event = beginEvent(cart);
  for (const [setReply, deleteReply, accepted] of [
    [{ cartMetafieldsSet: { metafields: null, userErrors: [{ code: 'INVALID_VALUE', message: 'x' }] } }, { cartMetafieldDelete: { deletedId: 'gid://shopify/Metafield/1', userErrors: [] } }, true],
    [{ cartMetafieldsSet: { metafields: [], userErrors: [] } }, { cartMetafieldDelete: { deletedId: null, userErrors: [{ code: 'METAFIELD_DOES_NOT_EXIST' }] } }, true],
    [new Error('Lost response'), { cartMetafieldDelete: { deletedId: null, userErrors: [{ code: 'INVALID_OWNER' }] } }, false],
    [new Error('Lost response'), new Error('Lost response'), false],
  ]) {
    const deletes = [];
    const api = checkoutHarness(async request => echoAttributes(request), undefined, async request => {
      if (request.query.includes('cartMetafieldsSet')) {
        if (setReply instanceof Error) throw setReply;
        return setReply;
      }
      deletes.push(request.variables.input);
      if (deleteReply instanceof Error) throw deleteReply;
      return deleteReply;
    });
    const run = api.persistCheckoutAttributes(fullId, cart, event);
    if (accepted) await run;
    else await assert.rejects(run, CartError);
    assert.equal(JSON.stringify(deletes), JSON.stringify([{ ownerId: fullId, key: 'utekos.attribution' }]));
  }
});

test('a metafield readback that differs from what was written counts as a failed write', async () => {
  const cart = makeCart([makeLine(1, '800')]);
  const deletes = [];
  const api = checkoutHarness(async request => echoAttributes(request), undefined, async request => {
    if (request.query.includes('cartMetafieldDelete')) {
      deletes.push(request.variables.input.key);
      return { cartMetafieldDelete: { deletedId: 'gid://shopify/Metafield/1', userErrors: [] } };
    }
    const reply = await echoMetafields(request);
    reply.cartMetafieldsSet.metafields[0].value = '{"schema":"utekos.order_attribution.v2","snapshot":{}}';
    return reply;
  });
  await api.persistCheckoutAttributes(fullId, cart, beginEvent(cart));
  assert.equal(JSON.stringify(deletes), JSON.stringify(['utekos.attribution']));
});

test('the staff source summary names the first touch only when it was another visit', () => {
  const { orderSourceSummary } = loadTypeScript('lib/cart/checkoutMetafields.ts');
  const snapshot = { schema_version: 1, captured_at: '2026-12-10T10:00:00.000Z', consent: { analytics: 'granted', marketing: 'granted', preferences: 'granted', source: 'cookiebot', version: '1' } };
  assert.equal(orderSourceSummary(snapshot, {}, false), 'Ukjent');
  // Our own pages are never the source, whichever host or path they have.
  for (const referrer_url of ['https://utekos.no/produkter/utekos-techdown', 'https://www.utekos.no/', 'https://kasse.utekos.no/checkouts/cn/x', 'https://backend.utekos.no/']) {
    assert.equal(orderSourceSummary({ ...snapshot, referrer_url }, {}, false), 'Ukjent');
  }
  assert.equal(orderSourceSummary({ ...snapshot, referrer_url: 'https://ikkeutekos.no/' }, {}, false), 'ikkeutekos.no');
  assert.equal(orderSourceSummary({ ...snapshot, referrer_url: 'https://www.google.com/' }, {}, false), 'google.com');
  assert.equal(orderSourceSummary({ ...snapshot, click_id: { gclid: 'x' } }, { utm_campaign: 'Jul' }, false), 'Google · kampanje Jul');
  assert.equal(orderSourceSummary(snapshot, {
    utm_source: 'nbcc', last_utm_at: '2026-12-09T08:00:00.000Z',
    first_utm_source: 'facebook', first_utm_at: '2026-12-01T23:30:00.000Z',
  }, false), 'nbcc · første facebook 02.12.2026');
  assert.equal(orderSourceSummary(snapshot, { utm_source: 'nbcc', first_utm_source: 'nbcc' }, false), 'nbcc');
  assert.ok(orderSourceSummary(snapshot, { utm_campaign: 'x'.repeat(400) }, false).length <= 250);
});

test('the report values are short, group spellings of a channel and never guess the first one', () => {
  const { orderReportValues } = loadTypeScript('lib/cart/checkoutMetafields.ts');
  const snapshot = { schema_version: 1, captured_at: '2026-12-10T10:00:00.000Z', consent: { analytics: 'granted', marketing: 'granted', preferences: 'granted', source: 'cookiebot', version: '1' } };
  const values = (extra, utm) => ({ ...orderReportValues({ ...snapshot, ...extra }, utm) });
  assert.deepEqual(values({ referrer_url: 'https://utekos.no/handlekurv' }, {}), { channel: 'Ukjent', firstChannel: 'Ukjent', campaign: 'Ingen kjent kampanje' });
  assert.deepEqual(values({}, { utm_source: 'Instagram', first_utm_source: 'fb', utm_campaign: 'Jul' }), { channel: 'Meta', firstChannel: 'Meta', campaign: 'Jul' });
  assert.deepEqual(values({}, { utm_source: 'NBCC', first_utm_source: 'resend' }), { channel: 'nbcc', firstChannel: 'E-post', campaign: 'Ingen kjent kampanje' });
  // A click ID names the latest channel, and is never itself a value.
  const clicked = values({ click_id: { gclid: 'secret-click-id' } }, {});
  assert.deepEqual(clicked, { channel: 'Google', firstChannel: 'Ukjent', campaign: 'Ingen kjent kampanje' });
  assert.equal(values({}, { utm_source: 'constructor' }).channel, 'constructor');
  assert.equal(values({ campaign: { campaign_name: 'kunde@example.no' } }, {}).campaign, 'Ingen kjent kampanje');
  assert.equal(values({}, { utm_campaign: 'x'.repeat(400) }).campaign.length, 100);
});
