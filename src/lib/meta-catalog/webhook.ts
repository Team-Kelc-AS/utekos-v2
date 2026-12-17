import 'server-only';
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { metric } from '@vercel/functions';

// Meta catalog webhooks (topic "Catalog", fields items_batch and product_feed). They only report that
// a catalog items batch or product feed upload has persisted, with catalog_id, status and either the
// batch handle or the product_feed_id. No customer data is involved, so events are reported as bounded
// structured log lines and Vercel custom metrics rather than stored.
// https://developers.facebook.com/docs/graph-api/webhooks/reference/catalog/

const MAX_BODY_BYTES = 1024 * 1024;
const MAX_EVENTS = 500;
type JsonObject = Record<string, unknown>;
type Config = { verifyToken?: string; appSecret?: string };
export type CatalogWebhookEvent = {
  field: 'items_batch' | 'product_feed' | 'other';
  catalog_id: string;
  status: string;
  handle?: string;
  product_feed_id?: string;
  unknown_field?: string;
};
type Report = (events: CatalogWebhookEvent[]) => void;

const object = (value: unknown): value is JsonObject =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const numericId = (value: unknown): value is string => typeof value === 'string' && /^\d{1,32}$/.test(value);
// Status is a short word such as "Finished"; anything else is collapsed so logs and metric tags stay bounded.
const status = (value: unknown) =>
  value === undefined ? 'missing' : typeof value === 'string' && /^[A-Za-z][A-Za-z _-]{0,31}$/.test(value) ? value : 'other';

function equal(a: string, b: string) {
  return timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest());
}
function response(status: number, body: string) {
  return new Response(body, { status, headers: {
    'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'private, no-store',
  } });
}

export function verifyCatalogWebhook(request: Request, config: Config) {
  if (!config.verifyToken) return response(503, 'webhook_not_configured');
  const params = new URL(request.url).searchParams;
  const token = params.get('hub.verify_token');
  const challenge = params.get('hub.challenge');
  if (params.get('hub.mode') !== 'subscribe' || !token || !challenge || challenge.length > 1024
    || !equal(token, config.verifyToken)) return response(403, 'verification_failed');
  return response(200, challenge);
}

async function readBody(request: Request) {
  if (Number(request.headers.get('content-length')) > MAX_BODY_BYTES) throw new RangeError();
  if (!request.body) return Buffer.alloc(0);
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BODY_BYTES) { await reader.cancel(); throw new RangeError(); }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  return Buffer.concat(chunks);
}

// Meta's reference documents the change values but not the top-level `object` string, so any non-empty
// object name is accepted; authenticity comes from the X-Hub-Signature-256 check, not from this field.
export function catalogEvents(payload: unknown): CatalogWebhookEvent[] {
  if (!object(payload) || typeof payload.object !== 'string' || !payload.object
    || !Array.isArray(payload.entry) || payload.entry.length === 0) throw new Error('invalid_payload');
  const events: CatalogWebhookEvent[] = [];
  for (const entry of payload.entry) {
    if (!object(entry) || !Array.isArray(entry.changes) || !entry.changes.length) throw new Error('invalid_entry');
    for (const change of entry.changes) {
      if (!object(change) || typeof change.field !== 'string' || !object(change.value)) throw new Error('invalid_change');
      const value = change.value;
      const catalogId = numericId(value.catalog_id) ? value.catalog_id : numericId(entry.id) ? entry.id : undefined;
      if (change.field === 'items_batch' || change.field === 'product_feed') {
        if (!catalogId) throw new Error('invalid_catalog_id');
        const event: CatalogWebhookEvent = { field: change.field, catalog_id: catalogId, status: status(value.status) };
        if (change.field === 'items_batch' && typeof value.handle === 'string' && /^[\w.:-]{1,256}$/.test(value.handle)) {
          event.handle = value.handle;
        }
        if (change.field === 'product_feed' && numericId(value.product_feed_id)) event.product_feed_id = value.product_feed_id;
        events.push(event);
      } else {
        // Fields added by Meta later are acknowledged so they are not retried forever, and surfaced by name only.
        events.push({ field: 'other', catalog_id: catalogId ?? 'unknown', status: status(value.status),
          unknown_field: /^[a-z_]{1,64}$/.test(change.field) ? change.field : 'invalid' });
      }
      if (events.length > MAX_EVENTS) throw new Error('too_many_events');
    }
  }
  return events;
}

export function reportCatalogEvents(events: CatalogWebhookEvent[]) {
  for (const event of events) {
    // Meta documents "Finished", but delivered payloads use "finished"; treat both as success.
    const log = event.status.toLowerCase() === 'finished' ? console.info : console.warn;
    log('meta_catalog_webhook', event);
    metric('meta_catalog.webhook_event', 1, { field: event.field, status: event.status });
  }
}

export async function receiveCatalogWebhook(request: Request, config: Config, report: Report = reportCatalogEvents) {
  if (!config.appSecret) return response(503, 'webhook_not_configured');
  const signature = request.headers.get('x-hub-signature-256');
  if (!signature || !/^sha256=[a-fA-F0-9]{64}$/.test(signature)) return response(401, 'invalid_signature');
  let raw: Buffer;
  try { raw = await readBody(request); }
  catch (error) { return response(error instanceof RangeError ? 413 : 400, 'invalid_body'); }
  const expected = createHmac('sha256', config.appSecret).update(raw).digest();
  if (!timingSafeEqual(expected, Buffer.from(signature.slice(7), 'hex'))) return response(401, 'invalid_signature');
  let events: CatalogWebhookEvent[];
  try { events = catalogEvents(JSON.parse(raw.toString('utf8'))); }
  catch { return response(400, 'invalid_payload'); }
  report(events);
  return response(200, 'EVENT_RECEIVED');
}
