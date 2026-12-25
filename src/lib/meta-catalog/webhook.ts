import 'server-only';
import { productionMetric } from '@/lib/observability/productionMetric';
import {
  isObject, logStorageFailure, metaWebhookEvents, readSignedJson, storeMetaWebhookEvents, verifyMetaWebhook,
  webhookResponse, type StoreMetaWebhookEvents,
} from '@/lib/meta-webhooks/inbox';

// Meta catalog webhooks (topic "catalog", fields items_batch and product_feed). They report that a
// catalog items batch or product feed upload has persisted, with catalog_id, status and either the
// batch handle or the product_feed_id. Every change is stored in public.meta_webhook_events before
// Meta gets a 200, and is also reported as a bounded log line and a Vercel custom metric.
// https://developers.facebook.com/docs/graph-api/webhooks/reference/catalog/

const MAX_BODY_BYTES = 1024 * 1024;
const MAX_EVENTS = 500;
type Config = { verifyToken?: string; appSecret?: string; appId?: string };
export type CatalogWebhookEvent = {
  field: 'items_batch' | 'product_feed' | 'other';
  catalog_id: string;
  status: string;
  handle?: string;
  product_feed_id?: string;
  unknown_field?: string;
};
type Report = (events: CatalogWebhookEvent[]) => void;

const numericId = (value: unknown): value is string => typeof value === 'string' && /^\d{1,32}$/.test(value);
// Status is a short word such as "finished"; anything else is collapsed so logs and metric tags stay bounded.
const status = (value: unknown) =>
  value === undefined ? 'missing' : typeof value === 'string' && /^[A-Za-z][A-Za-z _-]{0,31}$/.test(value) ? value : 'other';

export function verifyCatalogWebhook(request: Request, config: Config) {
  return verifyMetaWebhook(request, config.verifyToken);
}

// Meta's reference documents the change values but not the top-level `object` string, so any non-empty
// object name is accepted here; authenticity comes from the X-Hub-Signature-256 check.
export function catalogEvents(payload: unknown): CatalogWebhookEvent[] {
  if (!isObject(payload) || typeof payload.object !== 'string' || !payload.object
    || !Array.isArray(payload.entry) || payload.entry.length === 0) throw new Error('invalid_payload');
  const events: CatalogWebhookEvent[] = [];
  for (const entry of payload.entry) {
    if (!isObject(entry) || !Array.isArray(entry.changes) || !entry.changes.length) throw new Error('invalid_entry');
    for (const change of entry.changes) {
      if (!isObject(change) || typeof change.field !== 'string' || !isObject(change.value)) throw new Error('invalid_change');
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
    productionMetric('meta_catalog.webhook_event', 1, { field: event.field, status: event.status });
  }
}

export async function receiveCatalogWebhook(
  request: Request, config: Config,
  store: StoreMetaWebhookEvents = storeMetaWebhookEvents, report: Report = reportCatalogEvents,
) {
  if (!config.appId) return webhookResponse(503, 'webhook_not_configured');
  const signed = await readSignedJson(request, config.appSecret, MAX_BODY_BYTES);
  if ('response' in signed) return signed.response;
  let events: CatalogWebhookEvent[];
  let rows;
  try {
    events = catalogEvents(signed.payload);
    rows = metaWebhookEvents(signed.payload, config.appId);
  } catch { return webhookResponse(400, 'invalid_payload'); }
  try { await store(rows); }
  catch (error) {
    logStorageFailure('catalog', error);
    return webhookResponse(503, 'storage_unavailable');
  }
  report(events);
  return webhookResponse(200, 'EVENT_RECEIVED');
}
