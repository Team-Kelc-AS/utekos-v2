import assert from 'node:assert/strict';
import test from 'node:test';
import { metaWebhookEvents, storeMetaWebhookEvents, type MetaWebhookEvent } from '../src/lib/meta-webhooks/inbox';

const app = '1154247890253046';
const change = (value: Record<string, unknown>, field = 'product_feed') => ({ field, value });
const body = (entries: unknown[]) => ({ object: 'catalog', entry: entries });

test('one row per change, keyed independently of property order and batching', () => {
  const a = metaWebhookEvents(body([{ id: '1', time: 100, changes: [change({ x: 1, y: 2 }), change({ x: 9 })] }]), app);
  assert.equal(a.length, 2);
  const b = metaWebhookEvents(body([{ id: '1', time: 100, changes: [change({ y: 2, x: 1 })] }]), app);
  assert.equal(b[0].event_key, a[0].event_key);
  assert.match(a[0].event_key, /^[a-f0-9]{64}$/);
});

test('an identical change at a later time is a new row, a retried delivery is not', () => {
  const first = metaWebhookEvents(body([{ id: '1', time: 100, changes: [change({ status: 'finished' })] }]), app)[0];
  const retry = metaWebhookEvents(body([{ id: '1', time: 100, changes: [change({ status: 'finished' })] }]), app)[0];
  const nextRun = metaWebhookEvents(body([{ id: '1', time: 86500, changes: [change({ status: 'finished' })] }]), app)[0];
  assert.equal(retry.event_key, first.event_key);
  assert.notEqual(nextRun.event_key, first.event_key);
});

test('duplicates inside one delivery collapse; app and object are part of the key', () => {
  const rows = metaWebhookEvents(body([{ id: '1', time: 1, changes: [change({ a: 1 }), change({ a: 1 })] }]), app);
  assert.equal(rows.length, 1);
  const other = metaWebhookEvents(body([{ id: '1', time: 1, changes: [change({ a: 1 })] }]), '42')[0];
  assert.notEqual(other.event_key, rows[0].event_key);
});

test('entry time becomes occurred_at; missing time leaves it to the database clock', () => {
  const [withTime] = metaWebhookEvents(body([{ id: 5, time: 1797494151, changes: [change({})] }]), app);
  assert.equal(withTime.occurred_at, '2026-12-17T07:55:51.000Z');
  assert.equal(withTime.object_id, '5');
  const [noTime] = metaWebhookEvents(body([{ changes: [change({})] }]), app);
  assert.equal(noTime.occurred_at, null);
  assert.equal(noTime.object_id, null);
});

test('invalid shapes and names are rejected', () => {
  for (const payload of [null, {}, { object: 'Catalog!', entry: [{ changes: [change({})] }] }, body([]),
    body([{ changes: [] }]), body([{ changes: [{ field: 'Bad Field', value: {} }] }]), body([{ changes: [{ field: 'x', value: [] }] }])]) {
    assert.throws(() => metaWebhookEvents(payload, app));
  }
  assert.throws(() => metaWebhookEvents(body([{ changes: [change({})] }]), 'not-an-app'));
});

test('storage calls only the insert RPC with the dedicated header and surfaces bounded failures', async () => {
  const env = { ...process.env };
  Object.assign(process.env, { META_WEBHOOK_SUPABASE_URL: 'https://example.supabase.co',
    META_WEBHOOK_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_x', META_WEBHOOK_INGEST_TOKEN: 't'.repeat(43) });
  try {
    const rows: MetaWebhookEvent[] = metaWebhookEvents(body([{ id: '1', time: 1, changes: [change({})] }]), app);
    let seen: { url: string; init: RequestInit } | undefined;
    await storeMetaWebhookEvents(rows, (async (url: URL, init: RequestInit) => {
      seen = { url: String(url), init }; return new Response('1', { status: 200 });
    }) as typeof fetch);
    assert.equal(seen!.url, 'https://example.supabase.co/rest/v1/rpc/ingest_meta_webhook_events');
    assert.equal((seen!.init.headers as Record<string, string>)['x-utekos-meta-webhook-token'], 't'.repeat(43));
    assert.deepEqual(JSON.parse(seen!.init.body as string), { p_events: rows });
    await assert.rejects(storeMetaWebhookEvents(rows, (async () => Response.json({ code: '42501', message: 'secret' }, { status: 401 })) as typeof fetch),
      { reason: 'storage_rejected', status: 401, providerCode: '42501' });
    delete process.env.META_WEBHOOK_INGEST_TOKEN;
    await assert.rejects(storeMetaWebhookEvents(rows), { reason: 'storage_not_configured' });
  } finally { process.env = env; }
});
