/* eslint-disable @typescript-eslint/no-require-imports */
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadTypeScript } = require('./load-typescript.cjs');
const { buildCampingJsonLd } = loadTypeScript('lib/seo/JSON-LD/buildCampingJsonLd.ts');
const { serializeJsonLd } = loadTypeScript('lib/seo/JSON-LD/serializeJsonLd.ts');
const { campingVariantCards } = loadTypeScript('lib/catalog/campingVariantCards.ts');
const { resolveVariant, variantHref } = loadTypeScript('lib/products/variants.ts');

const url = 'https://utekos.no/produkter/camping-og-bobil';
function variant(id, size, availableForSale = true) {
  return {
    id: 'gid://shopify/ProductVariant/' + id,
    selectedOptions: [{ name: 'Farge', value: 'Fjellblå' }, { name: 'Størrelse', value: size }],
    availableForSale, currentlyNotInStock: false,
  };
}
const product = (handle, nodes) => ({ handle, title: handle, variants: { nodes } });
const graph = (cards, page = 1) => JSON.parse(serializeJsonLd(buildCampingJsonLd(cards, page)))['@graph'];

test('camping list preserves the exact ranked, in-stock card variants and links', () => {
  const cards = campingVariantCards([
    product('utekos-dun', [variant('101', 'Medium'), variant('102', 'Small'), variant('103', 'Large', false)]),
    product('utekos-mikrofiber', [variant('104', 'Large')]),
  ]);
  const [collection, list, crumbs] = graph(cards);
  assert.equal(collection['@type'], 'CollectionPage');
  assert.equal(collection.url, url);
  assert.equal(collection.mainEntity['@id'], list['@id']);
  assert.equal(list['@type'], 'ItemList');
  assert.equal(collection.breadcrumb['@id'], crumbs['@id']);
  assert.deepEqual(crumbs.itemListElement.map(c => c.item), ['https://utekos.no/', 'https://utekos.no/produkter', url]);
  assert.equal(list.itemListElement.length, 3);
  assert.equal(list.itemListElement[0].name, 'Utekos Dun™ – Fjellblå – Medium');
  for (const [index, entry] of list.itemListElement.entries()) {
    const { product, variant } = cards[index];
    assert.equal(entry.position, index + 1);
    assert.equal(entry.url, 'https://utekos.no' + variantHref(product.handle, variant, product.variants.nodes));
    assert.equal(resolveVariant(product, Object.fromEntries(new URL(entry.url).searchParams)).id, variant.id);
    assert.equal(entry.item['@id'], 'https://utekos.no/produkter/' + product.handle + '#variant-' + variant.id.split('/').pop());
  }
});

test('camping empty state has no list or dangling reference', () => {
  const nodes = graph([]);
  assert.deepEqual(nodes.map(n => n['@type']), ['CollectionPage', 'BreadcrumbList']);
  assert.equal(nodes[0].mainEntity, undefined);
});

test('page two has distinct identifiers and unsafe option text stays inside JSON', () => {
  const cards = campingVariantCards([product('utekos-dun', [variant('105', '</script>')])]);
  const raw = serializeJsonLd(buildCampingJsonLd(cards, 2));
  assert.equal(raw.includes('<'), false);
  const [collection, list, crumbs] = JSON.parse(raw)['@graph'];
  assert.equal(collection.url, url + '?page=2');
  assert.equal(list['@id'], collection.url + '#products');
  assert.equal(crumbs.itemListElement.at(-1).item, collection.url);
  assert.ok(list.itemListElement[0].name.endsWith('</script>'));
});
