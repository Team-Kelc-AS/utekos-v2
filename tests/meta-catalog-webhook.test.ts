import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import test from 'node:test';
import { catalogEvents, receiveCatalogWebhook, reportCatalogEvents, verifyCatalogWebhook, type CatalogWebhookEvent } from '../src/lib/meta-catalog/webhook';

const secret = 'synthetic-app-secret';
const payload = (field: string, value: Record<string, unknown>) =>
  ({ object: 'catalog', entry: [{ id: '111', time: 1, changes: [{ field, value }] }] });
function signed(body: string, key = secret) {
  return new Request('https://utekos.no/api/meta-catalog/webhook', { method: 'POST', body,
    headers: { 'x-hub-signature-256': `sha256=${createHmac('sha256', key).update(body).digest('hex')}` } });
}

test('verification returns the exact challenge only with matching token and subscribe mode', async () => {
  const url = 'https://utekos.no/api/meta-catalog/webhook?hub.mode=subscribe&hub.challenge=987&hub.verify_token=synthetic-token';
  const result = verifyCatalogWebhook(new Request(url), { verifyToken: 'synthetic-token' });
  assert.equal(result.status, 200);
  assert.equal(await result.text(), '987');
  assert.match(result.headers.get('cache-control')!, /no-store/);
  assert.equal(verifyCatalogWebhook(new Request(url), { verifyToken: 'wrong' }).status, 403);
  assert.equal(verifyCatalogWebhook(new Request(url.replace('subscribe', 'other')), { verifyToken: 'synthetic-token' }).status, 403);
  assert.equal(verifyCatalogWebhook(new Request(url), {}).status, 503);
});

test('signature covers exact raw bytes; unsigned, tampered or wrong-secret requests are never reported', async () => {
  const reported: CatalogWebhookEvent[][] = [];
  const report = (events: CatalogWebhookEvent[]) => { reported.push(events); };
  const body = JSON.stringify(payload('items_batch', { catalog_id: '222', handle: 'AbC-123_x', status: 'Finished' }));
  const ok = await receiveCatalogWebhook(signed(body), { appSecret: secret }, report);
  assert.equal(ok.status, 200);
  assert.equal(await ok.text(), 'EVENT_RECEIVED');
  assert.deepEqual(reported, [[{ field: 'items_batch', catalog_id: '222', status: 'Finished', handle: 'AbC-123_x' }]]);
  assert.equal((await receiveCatalogWebhook(signed(body, 'wrong'), { appSecret: secret }, report)).status, 401);
  assert.equal((await receiveCatalogWebhook(new Request('https://utekos.no', { method: 'POST', body }), { appSecret: secret }, report)).status, 401);
  const tampered = signed(body);
  const altered = new Request(tampered.url, { method: 'POST', headers: tampered.headers, body: body.replace('222', '223') });
  assert.equal((await receiveCatalogWebhook(altered, { appSecret: secret }, report)).status, 401);
  assert.equal(reported.length, 1);
  assert.equal((await receiveCatalogWebhook(signed(body), {}, report)).status, 503);
});

test('product_feed events keep catalog, feed and status; documented fields only', () => {
  assert.deepEqual(catalogEvents(payload('product_feed', { catalog_id: '222', product_feed_id: '333', status: 'Finished', extra: 'x' })),
    [{ field: 'product_feed', catalog_id: '222', status: 'Finished', product_feed_id: '333' }]);
});

test('catalog_id falls back to the entry id, and unsafe values are bounded', () => {
  const [event] = catalogEvents(payload('items_batch', { handle: 'bad handle <script>', status: 'x'.repeat(200) }));
  assert.deepEqual(event, { field: 'items_batch', catalog_id: '111', status: 'other' });
});

test('unknown fields are acknowledged by name without their values', () => {
  assert.deepEqual(catalogEvents(payload('new_field', { catalog_id: '222', secret_ish: 'value' })),
    [{ field: 'other', catalog_id: '222', status: 'missing', unknown_field: 'new_field' }]);
});

test('signed malformed payloads are rejected without reporting', async () => {
  const bodies = ['{', JSON.stringify({ entry: [] }), JSON.stringify({ object: 'catalog', entry: [] }),
    JSON.stringify({ object: 'catalog', entry: [{ changes: [] }] }),
    JSON.stringify({ object: 'catalog', entry: [{ id: 'not-numeric', changes: [{ field: 'items_batch', value: {} }] }] })];
  for (const body of bodies) {
    const response = await receiveCatalogWebhook(signed(body), { appSecret: secret }, () => assert.fail('must not report'));
    assert.equal(response.status, 400, body);
  }
});

test('finished status is logged as info in either case; other statuses as warnings', () => {
  const calls: string[] = [];
  const { info, warn } = console;
  console.info = () => { calls.push('info'); };
  console.warn = () => { calls.push('warn'); };
  try {
    reportCatalogEvents(['finished', 'Finished', 'Failed'].map(status => ({ field: 'product_feed' as const, catalog_id: '1', status })));
  } finally { Object.assign(console, { info, warn }); }
  assert.deepEqual(calls, ['info', 'info', 'warn']);
});

test('oversized bodies are refused before parsing', async () => {
  const body = 'x'.repeat(1024 * 1024 + 1);
  const response = await receiveCatalogWebhook(signed(body), { appSecret: secret }, () => assert.fail('must not report'));
  assert.equal(response.status, 413);
});
