/* eslint-disable @typescript-eslint/no-require-imports */
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadTypeScript } = require('./load-typescript.cjs');

test('only product variant documents use the variant lookup, including sold-out selections', async () => {
  const soldOut = { id: 'gid://shopify/ProductVariant/123', availableForSale: false, selectedOptions: [{ name: 'Farge', value: 'Havdyp' }] };
  let lookups = 0;
  const { invalidProductVariant } = loadTypeScript('lib/shopify/invalidProductVariant.ts', { mocks: {
    '@vercel/functions': { getCache: () => ({ get: async () => { lookups++; return [soldOut]; } }) },
    './client': { shopifyFetch: () => { throw new Error('Unexpected Shopify request'); } },
  } });
  const invalid = path => invalidProductVariant(new URL(path, 'https://utekos.no'));
  assert.equal(await invalid('/produkter/utekos-techdown?fbclid=Example'), false);
  assert.equal(await invalid('/produkter/hytte?farge=havdyp'), false);
  assert.equal(await invalid('/produkter/utekos-techdown/3d?variant=123'), false);
  assert.equal(await invalid('/produkter/utekos-techdown?farge=a&farge=a'), true);
  assert.equal(lookups, 0);
  assert.equal(await invalid('/produkter/utekos-techdown?variant=123&utm_source=test'), false);
  assert.equal(await invalid('/produkter/utekos-techdown?variant=123&farge=ugyldig'), true);
  assert.equal(await invalid('/produkter/utekos-techdown?variant=1'), true);
});
