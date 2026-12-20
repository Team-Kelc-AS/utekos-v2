/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require('node:assert/strict');
const test = require('node:test');
const { loadTypeScript } = require('./load-typescript.cjs');
const plain = (value) => JSON.parse(JSON.stringify(value));

test('emitEmbeddingBatchMetrics and emitCatalogSearchMetrics emit low-cardinality tags and swallow runtime errors', () => {
  const {
    emitCatalogSearchMetrics,
    emitEmbeddingBatchMetrics,
  } = loadTypeScript('lib/observability/aiCatalogMetrics.ts');

  const recorded = [];
  const capture = (name, value, tags) => {
    recorded.push({ name, value, tags });
  };

  emitEmbeddingBatchMetrics(
    {
      model: 'gemini-embedding-001',
      taskType: 'RETRIEVAL_DOCUMENT',
      outcome: 'success',
      batchSize: 12,
      durationMs: 214.4,
    },
    capture,
  );
  emitCatalogSearchMetrics(
    {
      surface: 'pgvector_hybrid',
      outcome: 'success',
      hitCount: 3,
      topScore: 0.87324,
      durationMs: 31.8,
    },
    capture,
  );
  emitCatalogSearchMetrics(
    {
      surface: 'agent_tool',
      outcome: 'success',
      hitCount: 0,
      durationMs: 4.2,
    },
    capture,
  );

  assert.deepEqual(plain(recorded), [
    {
      name: 'ai_catalog.embedding.batch.count',
      value: 1,
      tags: {
        model: 'gemini-embedding-001',
        task_type: 'RETRIEVAL_DOCUMENT',
        outcome: 'success',
      },
    },
    {
      name: 'ai_catalog.embedding.batch.duration_ms',
      value: 214,
      tags: {
        model: 'gemini-embedding-001',
        task_type: 'RETRIEVAL_DOCUMENT',
        outcome: 'success',
      },
    },
    {
      name: 'ai_catalog.embedding.batch.size',
      value: 12,
      tags: {
        model: 'gemini-embedding-001',
        task_type: 'RETRIEVAL_DOCUMENT',
      },
    },
    {
      name: 'ai_catalog.search.count',
      value: 1,
      tags: { surface: 'pgvector_hybrid', outcome: 'success', empty: 'no' },
    },
    {
      name: 'ai_catalog.search.duration_ms',
      value: 32,
      tags: { surface: 'pgvector_hybrid', outcome: 'success' },
    },
    {
      name: 'ai_catalog.search.hits',
      value: 3,
      tags: { surface: 'pgvector_hybrid' },
    },
    {
      name: 'ai_catalog.search.top_score',
      value: 0.8732,
      tags: { surface: 'pgvector_hybrid' },
    },
    {
      name: 'ai_catalog.search.count',
      value: 1,
      tags: { surface: 'agent_tool', outcome: 'success', empty: 'yes' },
    },
    {
      name: 'ai_catalog.search.duration_ms',
      value: 4,
      tags: { surface: 'agent_tool', outcome: 'success' },
    },
    {
      name: 'ai_catalog.search.hits',
      value: 0,
      tags: { surface: 'agent_tool' },
    },
  ]);

  assert.doesNotThrow(() => {
    emitEmbeddingBatchMetrics(
      {
        model: 'gemini-embedding-001',
        taskType: 'RETRIEVAL_QUERY',
        outcome: 'error',
        batchSize: 1,
        durationMs: -10,
      },
      () => {
        throw new Error('Outside Vercel runtime');
      },
    );
  });
});

test('embedBatchWithGemini emits one summary metric batch on success and on failure without leaking API keys', async () => {
  const recorded = [];
  const rawVector = Array.from({ length: 768 }, () => 1);
  let shouldFail = false;

  const { embedBatchWithGemini } = loadTypeScript('lib/ai-catalog/embeddings.ts', {
    mocks: {
      '@vercel/functions': {
        metric: (name, value, tags) => {
          recorded.push({ name, value, tags });
        },
      },
    },
    fetch: async () => {
      if (shouldFail) {
        return {
          ok: false,
          status: 429,
          json: async () => ({ error: { message: 'rate limited' } }),
        };
      }
      return {
        ok: true,
        status: 200,
        json: async () => ({
          embeddings: [{ values: rawVector }, { values: rawVector }],
        }),
      };
    },
  });

  const vectors = await embedBatchWithGemini(
    [
      { text: 'TechDown til vinterhytte', title: 'TechDown' },
      { text: 'Comfyrobe til isbad', title: 'Comfyrobe' },
    ],
    { apiKey: 'secret-api-key', taskType: 'RETRIEVAL_DOCUMENT' },
  );
  assert.equal(vectors.length, 2);

  shouldFail = true;
  await assert.rejects(
    () =>
      embedBatchWithGemini([{ text: 'varm kåpe til båttur' }], {
        apiKey: 'secret-api-key',
        taskType: 'RETRIEVAL_QUERY',
      }),
    /rate limited/,
  );

  const countMetrics = recorded.filter(
    (entry) => entry.name === 'ai_catalog.embedding.batch.count',
  );
  assert.deepEqual(plain(countMetrics), [
    {
      name: 'ai_catalog.embedding.batch.count',
      value: 1,
      tags: {
        model: 'gemini-embedding-001',
        task_type: 'RETRIEVAL_DOCUMENT',
        outcome: 'success',
      },
    },
    {
      name: 'ai_catalog.embedding.batch.count',
      value: 1,
      tags: {
        model: 'gemini-embedding-001',
        task_type: 'RETRIEVAL_QUERY',
        outcome: 'error',
      },
    },
  ]);

  assert.equal(JSON.stringify(recorded).includes('secret-api-key'), false);
});
