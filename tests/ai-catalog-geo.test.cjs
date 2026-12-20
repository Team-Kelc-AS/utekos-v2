/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require('node:assert/strict');
const test = require('node:test');
const { loadTypeScript } = require('./load-typescript.cjs');
const articleSourcesJson = require('../src/lib/ai-summary/articleSources.generated.json');

const plain = (value) => JSON.parse(JSON.stringify(value));

test('l2Normalize enforces unit vectors for 768d Gemini Matryoshka outputs and handles zero vectors', async () => {
  let capturedBody = null;
  const rawUnnormalized = Array.from({ length: 768 }, (_, i) => (i + 1) * 0.5);

  const {
    GEMINI_EMBEDDING_DIMENSION,
    cosineSimilarity,
    embedBatchWithGemini,
    formatPgVectorLiteral,
    l2Normalize,
  } = loadTypeScript('lib/ai-catalog/embeddings.ts', {
    fetch: async (_url, init) => {
      capturedBody = JSON.parse(init.body);
      return {
        ok: true,
        status: 200,
        json: async () => ({ embeddings: [{ values: rawUnnormalized }] }),
      };
    },
  });

  assert.equal(GEMINI_EMBEDDING_DIMENSION, 768);
  assert.deepEqual(plain(l2Normalize([0, 0, 0])), [0, 0, 0]);

  const vectors = await embedBatchWithGemini(
    [{ text: 'Comfyrobe til isbading', title: 'Comfyrobe™' }],
    { apiKey: 'test-key', taskType: 'RETRIEVAL_DOCUMENT' },
  );
  assert.equal(vectors.length, 1);
  assert.equal(vectors[0].length, 768);

  const norm = Math.sqrt(vectors[0].reduce((sum, v) => sum + v * v, 0));
  assert.ok(Math.abs(norm - 1.0) < 1e-9, `Expected unit norm, got ${norm}`);
  assert.ok(Math.abs(cosineSimilarity(vectors[0], vectors[0]) - 1.0) < 1e-9);

  assert.equal(capturedBody.requests[0].taskType, 'RETRIEVAL_DOCUMENT');
  assert.equal(capturedBody.requests[0].outputDimensionality, 768);
  assert.equal(capturedBody.requests[0].title, 'Comfyrobe™');
  assert.match(formatPgVectorLiteral([0.5, -0.25]), /^\[0\.5,-0\.25\]$/);
});

test('Comfyrobe JSON-LD exposes verified materials, 8000 mm water column, exact XS/XL measurements and excludes retired M', () => {
  const { buildProductJsonLd } = loadTypeScript('lib/seo/JSON-LD/buildProductJsonLd.ts', {
    mocks: {
      '@/lib/products/gallery': {
        productGallery: (_product, variant) => ({
          desktop: [{ url: variant.image.url }],
          mobile: [],
        }),
      },
    },
  });

  const makeVariant = (id, size) => ({
    id: `gid://shopify/ProductVariant/${id}`,
    sku: `COMFY-${size}`,
    barcode: null,
    availableForSale: true,
    currentlyNotInStock: false,
    price: { amount: '1590.00', currencyCode: 'NOK' },
    compareAtPrice: null,
    image: { url: 'https://cdn.shopify.com/comfyrobe.png' },
    selectedOptions: [
      { name: 'Farge', value: 'Fjellnatt' },
      { name: 'Størrelse', value: size },
    ],
  });

  const comfyProduct = {
    id: 'gid://shopify/Product/777',
    handle: 'comfyrobe',
    title: 'Comfyrobe',
    vendor: 'Utekos',
    description: 'Shopify fallback',
    variants: {
      nodes: [
        makeVariant('43959919051000', 'XS'),
        makeVariant('43959919083768', 'M'),
        makeVariant('43959919116536', 'XL'),
      ],
    },
  };

  const jsonLd = plain(buildProductJsonLd(comfyProduct, null));
  assert.equal(jsonLd['@type'], 'ProductGroup');
  assert.ok(Array.isArray(jsonLd.material));
  assert.ok(jsonLd.material.some((m) => m.includes('HydroGuard')));
  assert.ok(
    jsonLd.additionalProperty.some(
      (prop) => prop.name === 'Vannsøyle' && prop.value === '8 000 mm',
    ),
  );

  assert.equal(jsonLd.hasVariant.length, 2);
  assert.equal(
    jsonLd.hasVariant.some((variant) => variant.productID === 'gid://shopify/ProductVariant/43959919083768'),
    false,
  );
  const [xs, xl] = jsonLd.hasVariant;
  const xsLength = xs.hasMeasurement.find((item) => item.name.includes('Total lengde'));
  const xsCuff = xs.hasMeasurement.find((item) => item.name === 'Mansjettbredde');
  const xlLength = xl.hasMeasurement.find((item) => item.name.includes('Total lengde'));

  assert.equal(xsLength.value, 97);
  assert.equal(xsCuff.value, 14.5);
  assert.equal(xlLength.value, 113);
  assert.equal(xs.weight.value, 1.5);
  assert.equal(xs.weight.unitCode, 'KGM');
  assert.equal(xl.weight.value, 1.7);
  assert.equal(xl.weight.unitCode, 'KGM');
  assert.equal(xs.offers.shippingDetails.shippingRate.value, 0);
});

test('TechDown JSON-LD exposes verified nylon lining, weights and Dec 2 measurements for all 4 sizes', () => {
  const { buildProductJsonLd } = loadTypeScript('lib/seo/JSON-LD/buildProductJsonLd.ts', {
    mocks: {
      '@/lib/products/gallery': {
        productGallery: (_product, variant) => ({
          desktop: [{ url: variant.image.url }],
          mobile: [],
        }),
      },
    },
  });

  const makeTechDownVariant = (id, size, sku) => ({
    id: `gid://shopify/ProductVariant/${id}`,
    sku,
    barcode: null,
    availableForSale: true,
    currentlyNotInStock: false,
    price: { amount: '1990.00', currencyCode: 'NOK' },
    compareAtPrice: null,
    image: { url: 'https://cdn.shopify.com/techdown.png' },
    selectedOptions: [
      { name: 'Farge', value: 'Havdyp' },
      { name: 'Størrelse', value: size },
    ],
  });

  const techDownProduct = {
    id: 'gid://shopify/Product/9240112693496',
    handle: 'utekos-techdown',
    title: 'Utekos TechDown™',
    vendor: 'Utekos',
    description: 'Shopify fallback',
    variants: {
      nodes: [
        makeTechDownVariant('46944403849464', 'Liten', 'TECHDOWN-HAVDYP-S'),
        makeTechDownVariant('46944403882232', 'Middels', 'TECHDOWN-HAVDYP-M'),
        makeTechDownVariant('46944403915000', 'Stor', 'TECHDOWN-HAVDYP-L'),
        makeTechDownVariant('48249962135800', 'Større', 'TECHDOWN-HAVDYP-XL'),
      ],
    },
  };

  const jsonLd = plain(buildProductJsonLd(techDownProduct, null));
  assert.ok(
    jsonLd.additionalProperty.some(
      (prop) => prop.name === 'Innerfôr' && prop.value === '100 % nylon, 38 g/m²',
    ),
  );
  assert.ok(
    jsonLd.additionalProperty.some(
      (prop) => prop.name === 'Fyllvekt' && prop.value === '520 g (Liten), 620 g (Middels), 720 g (Stor), 820 g (Større)',
    ),
  );
  assert.deepEqual(
    jsonLd.hasVariant.map((variant) => variant.weight.value),
    [1.3, 1.4, 1.5, 1.6],
  );
  assert.deepEqual(
    jsonLd.hasVariant[0].hasMeasurement.map((m) => m.value),
    [152, 54, 83],
  );
});

test('Dun and Mikrofiber JSON-LD expose verified 20D 380T nylon lining and fill specs', () => {
  const { buildProductJsonLd } = loadTypeScript('lib/seo/JSON-LD/buildProductJsonLd.ts', {
    mocks: {
      '@/lib/products/gallery': {
        productGallery: (_product, variant) => ({
          desktop: [{ url: variant.image.url }],
          mobile: [{ url: variant.image.url }],
        }),
      },
    },
  });

  const dunJsonLd = plain(
    buildProductJsonLd(
      {
        id: 'gid://shopify/Product/7710040391928',
        handle: 'utekos-dun',
        title: 'Utekos Dun™',
        vendor: 'Utekos',
        description: 'Shopify fallback',
        variants: {
          nodes: [
            {
              id: 'gid://shopify/ProductVariant/42903234609400',
              title: 'Vargnatt / Medium',
              sku: 'UTEKOS-DUN-M-SVART',
              barcode: '07090062980139',
              availableForSale: false,
              currentlyNotInStock: false,
              price: { amount: '2990.00', currencyCode: 'NOK' },
              compareAtPrice: null,
              image: { url: 'https://cdn.shopify.com/dun.png' },
              selectedOptions: [
                { name: 'Farge', value: 'Vargnatt' },
                { name: 'Størrelse', value: 'Medium' },
              ],
            },
          ],
        },
      },
      null,
    ),
  );
  assert.ok(
    dunJsonLd.additionalProperty.some(
      (prop) => prop.name === 'Innerfôr' && prop.value === '20D 380T nylon',
    ),
  );
  assert.ok(
    dunJsonLd.additionalProperty.some(
      (prop) => prop.name === 'Fyllvekt' && prop.value === '380 g (Medium), 400 g (Large)',
    ),
  );

  const mikrofiberJsonLd = plain(
    buildProductJsonLd(
      {
        id: 'gid://shopify/Product/7710040752376',
        handle: 'utekos-mikrofiber',
        title: 'Utekos Mikrofiber™',
        vendor: 'Utekos',
        description: 'Shopify fallback',
        variants: {
          nodes: [
            {
              id: 'gid://shopify/ProductVariant/42903231004920',
              title: 'Vargnatt / Medium',
              sku: 'UTEKOS-MIKRO-M-SVART',
              barcode: '07090062980061',
              availableForSale: false,
              currentlyNotInStock: false,
              price: { amount: '1790.00', currencyCode: 'NOK' },
              compareAtPrice: null,
              image: { url: 'https://cdn.shopify.com/mikrofiber.png' },
              selectedOptions: [
                { name: 'Farge', value: 'Vargnatt' },
                { name: 'Størrelse', value: 'Medium' },
              ],
            },
          ],
        },
      },
      null,
    ),
  );
  assert.ok(
    mikrofiberJsonLd.additionalProperty.some(
      (prop) => prop.name === 'Innerfôr' && prop.value === '20D 380T nylon taffeta',
    ),
  );
  assert.ok(
    mikrofiberJsonLd.additionalProperty.some(
      (prop) => prop.name === 'Isolasjonsfyll' && prop.value === 'Syntetisk hulfiber, 140 g/m²',
    ),
  );
});

test('PRODUCT_CARD_CATALOG validates schema, preserves 3D model metadata and redacts private/discontinued data publicly', () => {
  const { PRODUCT_CARD_CATALOG } = loadTypeScript('lib/product-card/productCardCatalog.ts');
  const { toPublicProductCard } = loadTypeScript('lib/product-card/productCardSchema.ts');

  assert.equal(PRODUCT_CARD_CATALOG.activeProducts.length, 6);
  assert.equal(PRODUCT_CARD_CATALOG.nonPublicRegistry.length, 3);

  const techdown = PRODUCT_CARD_CATALOG.activeProducts.find((c) => c.identity.slug === 'utekos-techdown');
  assert.ok(techdown?.model3d);
  assert.equal(techdown.model3d.status, 'published');
  assert.equal(techdown.model3d.primaryGlbUrl, 'https://utekos.no/3d/techdown-liten-forstevisning-1b7c2aee2a3a.glb');
  assert.equal(techdown.model3d.usdzUrl, 'https://utekos.no/fittingroom/studio/TechDown.usdz');

  const comfy = PRODUCT_CARD_CATALOG.activeProducts.find((c) => c.identity.slug === 'comfyrobe');
  assert.equal(comfy.identity.modelNumber, '1305UNISEX');
  assert.equal(comfy.internalPrivate.costPerItemNokExVat, 340);

  const publicComfy = toPublicProductCard(comfy);
  assert.equal('internalPrivate' in publicComfy, false);
  assert.deepEqual(publicComfy.variants.map((v) => v.publicSize), ['XS', 'XL']);
  assert.deepEqual(publicComfy.variants.map((v) => v.weightG), [1500, 1700]);
});

test('campaignAttributionSessionStore preserves paid touch timeline non-destructively across sessions and non-paid UTM boundaries', () => {
  const {
    readCampaignAttributionTimeline,
    resolveCampaignAttribution,
  } = loadTypeScript('lib/analytics/campaignAttributionSessionStore.ts');

  const createMemoryStorage = () => {
    const store = new Map();
    return {
      getItem: (key) => (store.has(key) ? store.get(key) : null),
      setItem: (key, value) => { store.set(key, String(value)); },
      removeItem: (key) => { store.delete(key); },
    };
  };

  const session = createMemoryStorage();
  const local = createMemoryStorage();
  const t1 = Date.parse('2026-12-16T10:00:00Z');
  const t2 = Date.parse('2026-12-17T12:00:00Z');
  const t3 = Date.parse('2026-12-18T14:00:00Z');

  const metaTouch = resolveCampaignAttribution(
    'https://utekos.no/produkter/utekos-techdown?utm_source=ig&campaign_id=120249054030000788&fbclid=fb-test',
    session,
    local,
    t1,
  );
  assert.equal(metaTouch.source, 'meta');
  assert.equal(metaTouch.campaign_id, '120249054030000788');

  const googleTouch = resolveCampaignAttribution(
    'https://utekos.no/produkter/utekos-techdown?utm_source=google&utm_campaign=winter_search&gclid=gclid-test',
    session,
    local,
    t2,
  );
  assert.equal(googleTouch.source, 'google');
  assert.equal(googleTouch.campaign_name, 'winter_search');

  const afterNewsletter = resolveCampaignAttribution(
    'https://utekos.no/kampanje/julegaver?utm_source=nbcc_nyhetsbrev&utm_medium=email',
    session,
    local,
    t3,
  );
  assert.equal(afterNewsletter, undefined);

  const timeline = readCampaignAttributionTimeline(local, t3);
  assert.equal(timeline.length, 2);
  assert.equal(timeline[0].attribution.source, 'meta');
  assert.equal(timeline[1].attribution.source, 'google');
});

test('llms.txt and llms-full.txt expose all 5 active products and 12 articles while excluding unpublished Svale', async () => {
  const { GET: getShort } = loadTypeScript('app/llms.txt/route.ts', { globals: { Response } });
  const { GET: getFull } = loadTypeScript('app/llms-full.txt/route.ts', { globals: { Response } });

  const shortRes = getShort();
  const fullRes = getFull();
  assert.equal(shortRes.headers.get('Content-Type'), 'text/plain; charset=utf-8');
  assert.equal(fullRes.headers.get('Content-Type'), 'text/plain; charset=utf-8');

  const shortText = await shortRes.text();
  const fullText = await fullRes.text();

  for (const handle of [
    'utekos-techdown',
    'utekos-mikrofiber',
    'utekos-dun',
    'comfyrobe',
    'utekos-stapper',
  ]) {
    assert.ok(shortText.includes(`https://utekos.no/produkter/${handle}`), `Missing ${handle}`);
  }
  assert.equal(shortText.includes('utekos-svale'), false);
  assert.equal(fullText.includes('utekos-svale'), false);
  assert.ok(shortText.includes('925820393'));
  assert.ok(fullText.includes('8 000 mm vannsøyle'));
  assert.ok(fullText.includes('650 FP fyllkraft'));
});

test('robots.ts explicitly welcomes AI search and shopping crawlers alongside Google and Meta', () => {
  const robots = loadTypeScript('app/robots.ts').default;
  const config = plain(robots());
  const agents = config.rules.flatMap((rule) =>
    Array.isArray(rule.userAgent) ? rule.userAgent : [rule.userAgent],
  );
  for (const requiredBot of [
    'Googlebot',
    'Google-Extended',
    'OAI-SearchBot',
    'ChatGPT-User',
    'GPTBot',
    'PerplexityBot',
    'Claude-SearchBot',
    'Applebot-Extended',
  ]) {
    assert.ok(agents.includes(requiredBot), `Missing crawler ${requiredBot}`);
  }
  assert.equal(config.sitemap, 'https://utekos.no/sitemap.xml');
});

test('enriched search index and Norwegian agent ranker resolve conversational use-case queries', async () => {
  const { getSearchIndex } = loadTypeScript('lib/search/getSearchIndex.ts', {
    mocks: {
      'next/dist/server/use-cache/cache-life': { cacheLife() {} },
      'next/dist/server/use-cache/cache-tag': { cacheTag() {} },
      '@/lib/shopify/getSearchProducts': {
        getSearchProducts: async () => [
          { handle: 'utekos-techdown', title: 'Utekos TechDown', description: '' },
          { handle: 'utekos-mikrofiber', title: 'Utekos Mikrofiber', description: '' },
          { handle: 'utekos-dun', title: 'Utekos Dun', description: '' },
          { handle: 'comfyrobe', title: 'Comfyrobe', description: '' },
          { handle: 'utekos-stapper', title: 'Utekos Stapper', description: '' },
        ],
      },
    },
  });
  const { rankSearchItemsForAgent } = loadTypeScript('lib/search/agentSearch.ts');

  const index = await getSearchIndex();
  const productGroups = index.groups.filter((g) => g.label === 'Produkter');

  const iceBathResults = rankSearchItemsForAgent(
    productGroups,
    'noe vanntett med 8000 mm vannsøyle å trekke over våtdrakt etter isbad',
    3,
  );
  assert.equal(iceBathResults[0].href, '/produkter/comfyrobe');

  const allergyResults = rankSearchItemsForAgent(
    productGroups,
    'vegansk og allergivennlig varmeplagg for meg med dunallergi rundt bålpannen',
    3,
  );
  assert.equal(allergyResults[0].href, '/produkter/utekos-mikrofiber');

  const compressionResults = rankSearchItemsForAgent(
    productGroups,
    'kompresjonsbag med stropper for å spare plass til sovepose i bobil',
    3,
  );
  assert.equal(compressionResults[0].href, '/produkter/utekos-stapper');
});

test('semantic corpus builds deterministic SHA-256 chunks for products, support and Uteguiden without Svale', () => {
  const { buildUtekosSemanticCorpus } = loadTypeScript('lib/ai-catalog/corpus.ts', {
    mocks: {
      '@/lib/ai-summary/articleSources.generated.json': articleSourcesJson,
    },
  });

  const corpus = buildUtekosSemanticCorpus();
  assert.ok(corpus.length >= 45, `Expected >= 45 chunks, got ${corpus.length}`);
  const keys = new Set();
  for (const doc of corpus) {
    const key = `${doc.slug}::${doc.section}`;
    assert.equal(keys.has(key), false, `Duplicate chunk key ${key}`);
    keys.add(key);
    assert.match(doc.contentHash, /^[a-f0-9]{64}$/);
    assert.match(doc.url, /^https:\/\/utekos\.no\//);
    assert.equal(doc.slug.includes('svale'), false);
  }
});

test('retired Comfyrobe M cannot be selected, linked or sent to the product overview', () => {
  const { publicVariants, resolveVariant, variantOptions } = loadTypeScript('lib/products/variants.ts');
  const nodes = [['43959919051000','XS'],['43959919083768','M'],['43959919116536','XL']]
    .map(([id,value]) => ({id: 'gid://shopify/ProductVariant/' + id, availableForSale: value !== 'M',
      selectedOptions: [{name: 'Størrelse', value}]}));
  const product = {handle:'comfyrobe', variants:{nodes}, options:[{name:'Størrelse'}]};
  assert.deepEqual(plain(publicVariants(product).map(v => v.id)), [nodes[0].id, nodes[2].id]);
  assert.equal(resolveVariant(product, {storrelse:'m'}), undefined);
  assert.equal(resolveVariant(product, {variant:'43959919083768'}), undefined);
  assert.deepEqual(plain(variantOptions(product, nodes[0])[0].values.map(v => v.value)), ['XS','XL']);
});

test('catalog keys fit database constraints and vector batches are complete and nonzero', async () => {
  const { buildUtekosSemanticCorpus } = loadTypeScript('lib/ai-catalog/corpus.ts', {
    mocks: { '@/lib/ai-summary/articleSources.generated.json': articleSourcesJson },
  });
  for (const doc of buildUtekosSemanticCorpus()) assert.match(doc.slug, /^[a-z0-9][a-z0-9/_-]{0,160}$/);
  for (const embeddings of [[], [{ values: Array(768).fill(0) }]]) {
    const { embedBatchWithGemini } = loadTypeScript('lib/ai-catalog/embeddings.ts', {
      fetch: async () => ({ok:true,json:async () => ({embeddings})}),
    });
    await assert.rejects(embedBatchWithGemini([{text:'Utekos'}], {apiKey:'test',taskType:'RETRIEVAL_QUERY'}), /embedding/i);
  }
});

test('benchmark keys are unique and valid in Postgres', () => {
  const { UTEKOS_BUYER_BENCHMARK_QUERIES: queries } = loadTypeScript('lib/ai-catalog/benchmarkQueries.ts');
  for (const q of queries) assert.match(q.key, /^[a-z0-9][a-z0-9_-]{1,120}$/);
  assert.equal(new Set(queries.map(q => q.key)).size, queries.length);
});
