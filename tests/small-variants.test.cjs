/* eslint-disable @typescript-eslint/no-require-imports */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { loadTypeScript } = require('./load-typescript.cjs');
const { resolveVariant } = loadTypeScript('lib/products/variants.ts');

for (const [handle, ids] of [['utekos-dun', ['67610887160056', '67610887192824']], ['utekos-mikrofiber', ['68960134103288', '68960134136056']]]) {
  test(handle + ' selects each Small ID even when sold out and without SKU', () => {
    const nodes = ids.map((id, i) => ({
      id: 'gid://shopify/ProductVariant/' + id, availableForSale: i === 0, sku: null,
      selectedOptions: [{name: 'Farge', value: i ? 'Fjellblå' : 'Vargnatt'}, {name: 'Størrelse', value: 'Small'}]
    }));
    for (const [i, node] of nodes.entries()) {
      assert.equal(resolveVariant({handle, variants: {nodes}}, {farge: i ? 'fjellbla' : 'vargnatt', storrelse:'small'}).id, node.id);
    }
  });
}

test('Supabase alone defines published variants, price and stock including Small', async () => {
  const connection = nodes => ({ nodes, pageInfo: { hasNextPage: false } });
  const selectedOptions = [{name:'Farge',value:'Fjellblå'}, {name:'Størrelse',value:'Small'}];
  const variant = id => ({id: 'gid://shopify/ProductVariant/' + id, selectedOptions});
  const product = {id:'gid://shopify/Product/7710040391928',handle:'utekos-dun', options:[],
    collections:connection([]), images:connection([]),
    variants:connection([variant('67610887192824'),variant('99999999999999')])};
  const row = {productId:product.id,id:variant('67610887192824').id,sku:null,barcode:'07090062980184',
    price:'499.90',compareAtPrice:'599.00',currency:'NOK',quantity:30,available:true,syncedAt:new Date().toISOString()};
  const {getProduct} = loadTypeScript('lib/shopify/getProduct.ts',{mocks:{
    'next/dist/server/use-cache/cache-life':{cacheLife(){}},
    'next/dist/server/use-cache/cache-tag':{cacheTag(){}},
    '@/lib/ai-catalog/catalogClient':{catalogClient:()=>({rpc:async name=>{assert.equal(name,'utekos_storefront_stock');return {data:[row]};}})},
    './client':{shopifyFetch: async()=>({product})},
  }});
  const p = await getProduct(product.handle);
  assert.equal(p.variants.nodes.length,1);
  assert.equal(p.variants.nodes[0].id,variant('67610887192824').id);
  const node = p.variants.nodes[0];
  assert.equal(node.price.amount,'499.90');
  assert.equal(node.compareAtPrice.amount,'599.00');
  assert.equal(node.quantityAvailable,30);
  row.available=false; row.quantity=0;
  assert.equal((await getProduct(product.handle)).variants.nodes[0].availableForSale,false);
  product.variants=connection([]);
  assert.equal(await getProduct(product.handle),null);
  row.syncedAt='2000-01-01T00:00:00Z';
  await assert.rejects(getProduct(product.handle),/Stale/);
});
