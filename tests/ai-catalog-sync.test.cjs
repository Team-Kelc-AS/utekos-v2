/* eslint-disable @typescript-eslint/no-require-imports */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { loadTypeScript } = require('./load-typescript.cjs');

test('catalog RPC credentials cannot fall through to a different Supabase project', () => {
  const { catalogClient } = loadTypeScript('lib/ai-catalog/catalogClient.ts', {
    env: { SUPABASE_VERCEL_SUPABASE_URL: 'https://other.supabase.co', SUPABASE_VERCEL_SUPABASE_SECRET_KEY: 'test' },
    mocks: { '@supabase/supabase-js': { createClient: () => assert.fail('wrong project') } },
  });
  assert.throws(catalogClient, /mismatched/);
});

test('catalog synchronization publishes all three product vectors and Q&A once, with no private fields', async () => {
  let publication;
  let embeddingCalls = 0;
  const qna = { id: 'ac03709b-fb21-493a-8057-e5c5505fd625', title: 'Fakta', question: 'Vekt?', answer: 'Se produktkortet.' };
  const db = { rpc: async (name, args) => {
    if (name === 'utekos_catalog_state') return {data:{
      fingerprint: publication?.fingerprint ?? null, documents: 1, benchmarks: 1, products: 6,
      qna: [{...qna, embedded: !!publication}],
    }};
    assert.equal(name, 'publish_utekos_catalog');
    publication = args.payload;
    return {data: {saved:true}};
  }};
  const { syncCatalog } = loadTypeScript('lib/ai-catalog/syncCatalog.ts', { mocks: {
    './benchmarkQueries': {UTEKOS_BUYER_BENCHMARK_QUERIES: [{key:'test',query:'Utekos'}]},
    './catalogClient': {catalogClient: () => db},
    './corpus': {buildUtekosSemanticCorpus: () => [{title:'Utekos',content:'Hytte'}]},
    './embeddings': {
      GEMINI_EMBEDDING_DIMENSION: 2, GEMINI_EMBEDDING_MODEL:'fixture',
      embeddingCredentials: () => ({apiKey:'private-test-key',gateway:true}),
      embedBatchWithGemini: async (inputs) => { embeddingCalls++; return inputs.map(() => [1,0]); },
      formatPgVectorLiteral: JSON.stringify,
    },
  }});
  await syncCatalog();
  assert.equal(publication.products.length, 6);
  assert.equal(publication.products.flatMap(p => p.variants).length, 18);
  for (const p of publication.products) {
    for (const key of ['scenario','spec','feed']) assert.equal(p[key], '[1,0]');
  }
  assert.equal(publication.qna[0].vector, '[1,0]');
  assert.doesNotMatch(JSON.stringify(publication), /internalPrivate|private-test-key|43959919083768|utekos-svale/);
  assert.equal((await syncCatalog()).unchanged, true);
  assert.equal(embeddingCalls, 3);
});

test('cron refuses unauthenticated calls before loading catalog data', async () => {
  const { GET } = loadTypeScript('app/api/cron/catalog/route.ts', {
    env: {CRON_SECRET:'test'}, globals: { Response, Buffer },
    mocks: {'@/lib/ai-catalog/syncCatalog': {syncCatalog:async () => ({unchanged:true})}},
  });
  for (const key of ['', 'Bearer fake','Bearer test']) {
    const response = await GET(new Request('https://utekos.no/api/cron/catalog', {headers:{authorization:key}}));
    assert.equal(response.status, key === 'Bearer test' ? 200 : 401);
  }
});

test('explicit exclusions survive the local fallback when semantic search is unavailable', async () => {
  const { hybridProductSearch } = loadTypeScript('lib/ai-catalog/hybridProductSearch.ts');
  const items = [{href:'/produkter/utekos-dun'}, {href:'/produkter/utekos-mikrofiber'}];
  assert.deepEqual(Array.from(await hybridProductSearch('uten dun', items, items, 2), item => item.href),
    ['/produkter/utekos-mikrofiber']);
  assert.equal((await hybridProductSearch('dun', items, items, 2)).length, 2);
});
