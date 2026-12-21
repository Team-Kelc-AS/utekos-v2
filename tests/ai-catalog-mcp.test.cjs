/* eslint-disable @typescript-eslint/no-require-imports */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { loadTypeScript } = require('./load-typescript.cjs');

function loadTools() {
  return loadTypeScript('lib/ai-catalog/mcpTools.ts', {
    mocks: {
      '@tanstack/ai': {
        toolDefinition: (config) => ({
          ...config,
          server: (execute) => ({ name: config.name, execute }),
        }),
      },
      './embeddings': {
        embedBatchWithGemini: async () => { throw new Error('network disabled in tests'); },
        embeddingCredentials: () => ({ apiKey: 'private-test-key', gateway: true }),
        formatPgVectorLiteral: JSON.stringify,
      },
      './catalogClient': {
        catalogClient: () => { throw new Error('network disabled in tests'); },
      },
    },
  });
}

function fakeDeps(overrides = {}) {
  const calls = { embed: 0, match: 0, fetch: 0 };
  const deps = {
    embedQuery: async () => { calls.embed += 1; return [0.1, 0.2]; },
    match: async () => {
      calls.match += 1;
      return [
        {
          slug: 'techdown',
          section: 'Materialer',
          kind: 'product',
          url: 'https://utekos.no/produkter/techdown',
          title: 'TechDown',
          content: 'internal content must not leak into search',
          cosine_similarity: 0.91,
        },
        {
          slug: 'svak-treff',
          section: 'Annet',
          kind: 'article',
          url: 'https://utekos.no/annet',
          title: 'Svakt treff',
          content: 'under terskel',
          cosine_similarity: 0.4,
        },
      ];
    },
    fetchDocument: async (slug, section) => {
      calls.fetch += 1;
      if (slug !== 'techdown') return null;
      return {
        slug, section, kind: 'product',
        url: 'https://utekos.no/produkter/techdown',
        title: 'TechDown',
        content: 'Holder deg varm.',
        updated_at: '2026-12-20T07:53:54Z',
      };
    },
    ...overrides,
  };
  return { deps, calls };
}

test('search returns only id/title/url above the similarity threshold', async () => {
  const { searchProductKnowledge, createProductKnowledgeTools } = loadTools();
  const { deps, calls } = fakeDeps();
  const out = await searchProductKnowledge('hva holder meg varm etter isbad', deps);
  assert.deepEqual(JSON.parse(JSON.stringify(out)), {
    results: [{
      id: 'techdown::Materialer',
      title: 'TechDown',
      url: 'https://utekos.no/produkter/techdown',
    }],
  });
  assert.doesNotMatch(JSON.stringify(out), /internal content/);
  assert.equal(calls.embed, 1);
  assert.equal(calls.match, 1);
  assert.deepEqual(Array.from(createProductKnowledgeTools(deps), (t) => t.name), ['search', 'fetch']);
});

test('search never embeds queries that look like personal data', async () => {
  const { searchProductKnowledge } = loadTools();
  const { deps, calls } = fakeDeps();
  assert.deepEqual(JSON.parse(JSON.stringify(await searchProductKnowledge('send til ola@example.com om dunjakke', deps))), { results: [] });
  assert.equal(calls.embed, 0);
  assert.equal(calls.match, 0);
});

test('fetch resolves a search id to full text and rejects unknown documents', async () => {
  const { fetchProductKnowledge, parseDocumentId } = loadTools();
  const { deps } = fakeDeps();
  const out = await fetchProductKnowledge('techdown::Materialer', deps);
  assert.equal(out.text, 'Holder deg varm.');
  assert.equal(out.url, 'https://utekos.no/produkter/techdown');
  assert.deepEqual(JSON.parse(JSON.stringify(out.metadata)), {
    kind: 'product',
    slug: 'techdown',
    section: 'Materialer',
    updated_at: '2026-12-20T07:53:54Z',
    truncated: 'false',
  });
  await assert.rejects(fetchProductKnowledge('ukjent::Materialer', deps), /not found/);
  assert.throws(() => parseDocumentId('ikke-en-id'), /Invalid document id/);
});

function loadRoute(env) {
  return loadTypeScript('app/api/mcp/route.ts', {
    env,
    globals: { Response, Buffer },
    mocks: {
      '@tanstack/ai-mcp/server': {
        createMCPServer: () => ({ fetch: async () => new Response('mcp-ok') }),
      },
      '@/lib/ai-catalog/mcpTools': { createProductKnowledgeTools: () => [] },
    },
  });
}

test('mcp route refuses unauthenticated calls and fails closed without a secret', async () => {
  const { POST } = loadRoute({ UTEKOS_MCP_SECRET: 'test-secret', NODE_ENV: 'production' });
  const call = (key) => POST(new Request('https://utekos.no/api/mcp', {
    method: 'POST',
    headers: key ? { authorization: key } : {},
  }));
  assert.equal((await call('')).status, 401);
  assert.equal((await call('Bearer fake')).status, 401);
  assert.equal((await call('Bearer test-secret')).status, 200);

  const missing = loadRoute({ NODE_ENV: 'production' });
  assert.equal((await missing.POST(new Request('https://utekos.no/api/mcp', { method: 'POST' }))).status, 503);

  const dev = loadRoute({ NODE_ENV: 'development' });
  assert.equal((await dev.POST(new Request('https://utekos.no/api/mcp', { method: 'POST' }))).status, 200);
});
