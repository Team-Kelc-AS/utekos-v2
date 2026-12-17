/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require('node:assert/strict');
const test = require('node:test');
const { loadTypeScript } = require('./load-typescript.cjs');

// Fixtures mirror the Shopify gift card product (handle "gavekort", option "Valører").
// No Storefront requests occur.
const money = amount => ({ amount, currencyCode: 'NOK' });
const nbsp = ' ';
const square = (id, size = 1080) => ({ id, url: `https://cdn.shopify.com/${id}.webp`, altText: '', width: size, height: size });
const portrait = { id: 'portrait', url: 'https://cdn.shopify.com/portrait.webp', altText: '', width: 1000, height: 1500 };
const giftVariant = (id, value, amount) => ({
  id: `gid://shopify/ProductVariant/${id}`, title: value, sku: null, barcode: null,
  availableForSale: true, currentlyNotInStock: false, quantityAvailable: null, taxable: false,
  price: money(amount), compareAtPrice: null, image: null,
  selectedOptions: [{ name: 'Valører', value }],
});
const giftVariants = [
  giftVariant('50408530936056', '1790', '1790.0'),
  giftVariant('50408530968824', '1990', '1990.0'),
  giftVariant('50408531001592', 'Par-rabatt', '3980.0'),
];
const giftCard = (images = [square('kobber', 1254), square('blue'), portrait]) => ({
  id: 'gid://shopify/Product/10299245494520', handle: 'gavekort', title: 'Gavekort', isGiftCard: true,
  vendor: 'Utekos', productType: '', description: 'Gi bort et gavekort fra Utekos.',
  options: [{ name: 'Valører', values: ['1790', '1990', 'Par-rabatt'] }],
  images: { nodes: images }, variants: { nodes: giftVariants }, collections: { nodes: [] },
});

test('denominations render as prices and non-numeric values keep their Shopify name', () => {
  const { giftCardValueLabel, isGiftCardProduct } = loadTypeScript('lib/products/giftCard.ts');
  assert.equal(giftCardValueLabel(giftVariants[0]), `1${nbsp}790${nbsp}kr`);
  assert.equal(giftCardValueLabel(giftVariants[2]), `Par-rabatt · 3${nbsp}980${nbsp}kr`);
  // A numeric title that differs from the price must not be presented as that price.
  assert.equal(giftCardValueLabel({ title: '1790', price: money('1990.00') }), `1790 · 1${nbsp}990${nbsp}kr`);
  assert.equal(isGiftCardProduct({ isGiftCard: true }), true);
  for (const value of [false, undefined, null]) assert.equal(isGiftCardProduct({ isGiftCard: value }), false);
});

test('the overview gives the three gift card denominations distinct artwork', () => {
  const { productOverviewRows } = loadTypeScript('lib/catalog/overview.ts');
  const [row] = productOverviewRows([giftCard()]);
  assert.deepEqual(Array.from(row.cards, card => card.variant), giftVariants);
  assert.deepEqual(Array.from(row.cards, card => card.image.url), [
    '/images/gaveguide/gavekort-kobber.webp',
    '/images/gaveguide/gavekort-marinebla.webp',
    '/images/gaveguide/gavekort-skogsgronn.webp',
  ]);
});

test('gift card gallery keeps the square Shopify artwork on both viewports', () => {
  const { productGallery } = loadTypeScript('lib/products/gallery.ts', {
    globals: { console: { warn: () => {} } },
    mocks: {
      './gallery/productGalleryImageOverrides': { PRODUCT_GALLERY_IMAGE_OVERRIDES: {} },
      './gallery/comfyrobeProductGalleryImages': { COMFYROBE_MOBILE_GALLERY_IMAGES: [] },
      './gallery/techdown/productGalleryImages': { TECHDOWN_MOBILE_GALLERY_IMAGES: [] },
      './gallery/mikrofiber/mikrofiberProductGalleryImages': { MICROFIBER_MOBILE_GALLERY_IMAGES: [], MICROFIBER_VARGNATT_DESKTOP_GALLERY_IMAGES: [], MICROFIBER_BLACK_STUDIO_IMAGES: [] },
      './gallery/stapper/stapperDesktopImages': { STAPPER_MOBILE_GALLERY_IMAGES: [] },
    },
  });
  const gallery = productGallery(giftCard(), giftVariants[0]);
  assert.deepEqual(Array.from(gallery.desktop, image => image.id), ['kobber', 'blue']);
  assert.deepEqual(Array.from(gallery.mobile, image => image.id), ['kobber', 'blue']);
  // The same square artwork on an ordinary product is still rejected.
  const garment = productGallery({ ...giftCard(), handle: 'another-product', isGiftCard: false }, giftVariants[0]);
  assert.deepEqual(Array.from(garment.desktop), []);
  assert.deepEqual(Array.from(garment.mobile, image => image.id), ['portrait']);
});

const fullId = 'gid://shopify/Cart/fixture?key=fixture-secret';
const connection = nodes => ({ nodes, pageInfo: { hasNextPage: false, endCursor: null } });

test('a cart with a gift card requires Shopify Checkout instead of Klarna Express', async () => {
  const garment = { id: 'gid://shopify/Product/1', handle: 'utekos-test', title: 'Utekos test', isGiftCard: false, vendor: 'Utekos', productType: 'Outerwear', collections: connection([]) };
  const garmentVariant = { ...giftVariant('1', 'Middels', '1000.0'), taxable: true, selectedOptions: [{ name: 'Størrelse', value: 'Middels' }] };
  const rawLine = (id, variant, product) => ({ id, quantity: 1, cost: { totalAmount: variant.price }, merchandise: { ...variant, __typename: 'ProductVariant', product } });
  const rawCart = lines => ({ id: fullId, checkoutUrl: 'https://checkout.example.test', totalQuantity: lines.length, cost: { subtotalAmount: money('2790.0'), totalAmount: money('2790.0') }, lines: connection(lines) });
  const api = loadTypeScript('lib/cart/server.ts', { mocks: { '@/lib/shopify/client': { shopifyFetch: async () => { throw new Error('No extra pages expected'); } } } });
  const giftProduct = { id: giftCard().id, handle: 'gavekort', title: 'Gavekort', isGiftCard: true, vendor: 'Utekos', productType: '', collections: connection([]) };
  const withGiftCard = await api.cartView(rawCart([rawLine('line-1', garmentVariant, garment), rawLine('line-2', giftVariants[0], giftProduct)]));
  assert.equal(withGiftCard.requiresStandardCheckout, true);
  const garmentOnly = await api.cartView({ ...rawCart([rawLine('line-1', garmentVariant, garment)]), cost: { subtotalAmount: money('1000.0'), totalAmount: money('1000.0') } });
  assert.equal(garmentOnly.requiresStandardCheckout, false);
  const { LINE_FIELDS } = loadTypeScript('lib/cart/graphql.ts', { mocks: { '@/lib/shopify/client': { shopifyFetch: async () => ({}) } } });
  assert.match(LINE_FIELDS, /product \{ id handle title isGiftCard /);
});

test('the Klarna Express order bridge never builds a physical draft line for a gift card', async () => {
  const paymentLine = { id: 'line-1', quantity: 1, cost: { amountPerQuantity: money('1790.0'), totalAmount: money('1790.0') }, merchandise: { __typename: 'ProductVariant', id: giftVariants[0].id, title: '1790', price: money('1790.0'), availableForSale: true, currentlyNotInStock: false, product: { title: 'Gavekort', handle: 'gavekort', isGiftCard: true } } };
  const queries = [];
  const api = loadTypeScript('lib/klarna/server.ts', { mocks: {
    './backend': { prepareKlarnaOrderForwarder: async () => async () => { throw new Error('Must not forward'); } },
    '@/lib/shopify/client': { shopifyFetch: async options => {
      queries.push(options.query);
      return { cart: { id: fullId, cost: { totalAmount: money('1790.0') }, lines: connection([paymentLine]) } };
    } },
  } });
  await assert.rejects(api.cartOrderPayload(fullId, 'https://backend.utekos.no'), error => error instanceof api.KlarnaBridgeError && error.status === 409 && /Gavekort betales i vanlig kasse/.test(error.message));
  assert.match(queries[0], /product \{ title handle isGiftCard \}/);
});

test('gift card JSON-LD names each denomination and carries no physical shipping terms', () => {
  const { buildProductJsonLd } = loadTypeScript('lib/seo/JSON-LD/buildProductJsonLd.ts', {
    mocks: { '@/lib/products/gallery': { productGallery: product => ({ desktop: product.images.nodes, mobile: [] }) } },
  });
  const result = JSON.parse(JSON.stringify(buildProductJsonLd(giftCard([square('kobber', 1254)]), null)));
  assert.equal(result['@type'], 'ProductGroup');
  assert.deepEqual(result.hasVariant.map(variant => variant.name), [
    `Gavekort 1${nbsp}790${nbsp}kr`, `Gavekort 1${nbsp}990${nbsp}kr`, `Gavekort Par-rabatt · 3${nbsp}980${nbsp}kr`,
  ]);
  assert.deepEqual(result.hasVariant.map(variant => variant.offers.price), ['1790.0', '1990.0', '3980.0']);
  for (const variant of result.hasVariant) {
    assert.equal(variant.offers.availability, 'https://schema.org/InStock');
    assert.equal(variant.offers.shippingDetails, undefined);
    assert.equal(variant.url.startsWith('https://utekos.no/produkter/gavekort?variant='), true);
  }
});

test('category collections omit the gift card while keeping the other products in order', async () => {
  const requests = [];
  const { getProductListing } = loadTypeScript('lib/shopify/getProductListing.ts', { mocks: {
    react: { cache: fn => fn },
    'next/dist/server/use-cache/cache-life': { cacheLife: () => {} },
    'next/dist/server/use-cache/cache-tag': { cacheTag: () => {} },
    './client': { shopifyFetch: async request => {
      requests.push(request);
      return { collection: { products: { nodes: [
        { handle: 'utekos-techdown', title: 'Utekos TechDown', isGiftCard: false, description: 'Plagg' },
        { handle: 'gavekort', title: 'Gavekort', isGiftCard: true, description: 'Gavekort' },
        { handle: 'comfyrobe', title: 'Comfyrobe', isGiftCard: false, description: 'Plagg' },
      ], pageInfo: { hasNextPage: false, endCursor: null } } } };
    } },
  } });
  const listing = await getProductListing('varmeplagg', 1);
  assert.deepEqual(JSON.parse(JSON.stringify(listing.products)), [
    { handle: 'utekos-techdown', title: 'Utekos TechDown', description: 'Plagg' },
    { handle: 'comfyrobe', title: 'Comfyrobe', description: 'Plagg' },
  ]);
  assert.equal(requests[0].variables.handle, 'produkter');
  assert.match(requests[0].query, /nodes \{ handle title isGiftCard description/);
});
