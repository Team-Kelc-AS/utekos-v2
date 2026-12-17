import 'server-only';
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

// Shared building blocks for Meta webhook route handlers that write to public.meta_webhook_events.
// Each route keeps its own topic validation; this module owns verification, signature checks,
// row construction and the insert-only Supabase RPC. See docs/meta-webhooks.md.

type JsonObject = Record<string, unknown>;
export type MetaWebhookEvent = {
  event_key: string;
  app_id: string;
  object: string;
  field: string;
  object_id: string | null;
  occurred_at: string | null;
  payload: JsonObject;
};
export type StoreMetaWebhookEvents = (events: MetaWebhookEvent[]) => Promise<void>;

export class MetaWebhookStorageError extends Error {
  constructor(public reason: string, public status?: number, public providerCode?: string) { super(reason); }
}

const MAX_EVENTS = 1000;
export const isObject = (value: unknown): value is JsonObject =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

function canonical(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
  if (isObject(value)) return `{${Object.keys(value).sort().map(key => `${JSON.stringify(key)}:${canonical(value[key])}`).join(',')}}`;
  return JSON.stringify(value) ?? 'null';
}
const sha256 = (value: string) => createHash('sha256').update(value).digest('hex');
function equal(a: string, b: string) {
  return timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest());
}

export function webhookResponse(status: number, body: string) {
  return new Response(body, { status, headers: {
    'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'private, no-store',
  } });
}

export function verifyMetaWebhook(request: Request, verifyToken: string | undefined) {
  if (!verifyToken) return webhookResponse(503, 'webhook_not_configured');
  const params = new URL(request.url).searchParams;
  const token = params.get('hub.verify_token');
  const challenge = params.get('hub.challenge');
  if (params.get('hub.mode') !== 'subscribe' || !token || !challenge || challenge.length > 1024
    || !equal(token, verifyToken)) return webhookResponse(403, 'verification_failed');
  return webhookResponse(200, challenge);
}

async function readBody(request: Request, maxBytes: number) {
  if (Number(request.headers.get('content-length')) > maxBytes) throw new RangeError();
  if (!request.body) return Buffer.alloc(0);
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) { await reader.cancel(); throw new RangeError(); }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  return Buffer.concat(chunks);
}

// Returns the parsed JSON of a correctly signed body, or the response to send instead.
export async function readSignedJson(request: Request, appSecret: string | undefined, maxBytes: number)
  : Promise<{ payload: unknown } | { response: Response }> {
  if (!appSecret) return { response: webhookResponse(503, 'webhook_not_configured') };
  const signature = request.headers.get('x-hub-signature-256');
  if (!signature || !/^sha256=[a-fA-F0-9]{64}$/.test(signature)) return { response: webhookResponse(401, 'invalid_signature') };
  let raw: Buffer;
  try { raw = await readBody(request, maxBytes); }
  catch (error) { return { response: webhookResponse(error instanceof RangeError ? 413 : 400, 'invalid_body') }; }
  const expected = createHmac('sha256', appSecret).update(raw).digest();
  if (!timingSafeEqual(expected, Buffer.from(signature.slice(7), 'hex'))) return { response: webhookResponse(401, 'invalid_signature') };
  try { return { payload: JSON.parse(raw.toString('utf8')) }; }
  catch { return { response: webhookResponse(400, 'invalid_payload') }; }
}

// One row per entry change of the standard {object, entry: [{id, time, changes: [{field, value}]}]} shape.
// The key covers app, object, entry id, entry time, field and the canonical value, so a retried delivery
// deduplicates while a later identical change (for example the next day's feed run) is kept.
export function metaWebhookEvents(payload: unknown, appId: string): MetaWebhookEvent[] {
  if (!/^\d{1,32}$/.test(appId)) throw new Error('invalid_app_id');
  if (!isObject(payload) || typeof payload.object !== 'string' || !/^[a-z_]{1,64}$/.test(payload.object)
    || !Array.isArray(payload.entry) || payload.entry.length === 0) throw new Error('invalid_payload');
  const object = payload.object;
  const events = new Map<string, MetaWebhookEvent>();
  for (const entry of payload.entry) {
    if (!isObject(entry) || !Array.isArray(entry.changes) || !entry.changes.length) throw new Error('invalid_entry');
    const entryId = typeof entry.id === 'string' && /^[0-9A-Za-z_.:-]{1,64}$/.test(entry.id) ? entry.id
      : typeof entry.id === 'number' && Number.isSafeInteger(entry.id) ? String(entry.id) : null;
    const time = typeof entry.time === 'number' && Number.isFinite(entry.time) && entry.time > 0 ? entry.time : null;
    // Meta sends entry.time in Unix seconds; values that already look like milliseconds are accepted as such.
    const occurredAt = time === null ? null : new Date(time > 1e12 ? time : time * 1000).toISOString();
    for (const change of entry.changes) {
      if (!isObject(change) || typeof change.field !== 'string' || !/^[a-z0-9_]{1,64}$/.test(change.field)
        || !isObject(change.value)) throw new Error('invalid_change');
      const event_key = sha256(canonical([appId, object, entryId ?? '', time ?? '', change.field, change.value]));
      events.set(event_key, { event_key, app_id: appId, object, field: change.field, object_id: entryId,
        occurred_at: occurredAt, payload: { object, entry: { id: entry.id ?? null, time: entry.time ?? null },
          field: change.field, value: change.value } });
      if (events.size > MAX_EVENTS) throw new Error('too_many_events');
    }
  }
  return [...events.values()];
}

export async function storeMetaWebhookEvents(events: MetaWebhookEvent[], fetcher = fetch) {
  const url = process.env.META_WEBHOOK_SUPABASE_URL?.trim();
  const key = process.env.META_WEBHOOK_SUPABASE_PUBLISHABLE_KEY?.trim();
  const token = process.env.META_WEBHOOK_INGEST_TOKEN?.trim();
  if (!url || !key || !token) throw new MetaWebhookStorageError('storage_not_configured');
  let endpoint: URL;
  try { endpoint = new URL('/rest/v1/rpc/ingest_meta_webhook_events', url); }
  catch { throw new MetaWebhookStorageError('invalid_storage_url'); }
  const result = await fetcher(endpoint, {
    method: 'POST', cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(8000),
    headers: { 'Content-Type': 'application/json', apikey: key, 'x-utekos-meta-webhook-token': token },
    body: JSON.stringify({ p_events: events }),
  });
  if (!result.ok) {
    const failure = await result.json().catch(() => null);
    const code = typeof failure?.code === 'string' && /^[A-Z0-9_]{1,32}$/.test(failure.code) ? failure.code : undefined;
    throw new MetaWebhookStorageError('storage_rejected', result.status, code);
  }
}

// Logs only bounded machine codes; never credentials, request URLs or payloads.
export function logStorageFailure(topic: string, error: unknown) {
  console.error('meta_webhook_storage_failed', error instanceof MetaWebhookStorageError
    ? { topic, reason: error.reason, status: error.status, providerCode: error.providerCode }
    : { topic, reason: 'storage_request_failed', errorType: error instanceof Error ? error.name : 'unknown' });
}
