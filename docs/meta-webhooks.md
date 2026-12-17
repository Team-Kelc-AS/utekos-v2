# Meta webhook inbox

This is the shared inbox for Meta webhooks that utekos.no receives directly. Each webhook topic has
its own route handler, and all of them write to the private Supabase table
`public.meta_webhook_events` (project `hkoawfbomhnzupcsdggb`). Insights over any time range can then
be queried in one place.

Shared code lives in `src/lib/meta-webhooks/inbox.ts`. It provides:
- GET verification;
- the `X-Hub-Signature-256` check over raw bytes;
- one row per entry change;
- the insert-only RPC.

Migration: `supabase/migrations/20261217090000_meta_webhook_events.sql`.

**Not part of this inbox:**
- WhatsApp keeps `public.whatsapp_webhook_receipts` (see `docs/whatsapp-webhooks.md`).
- The `ad_account` topic is handled by backend.utekos.no in `public.meta_ads_webhook_*`.

| Topic | Route | Fields | Doc |
|---|---|---|---|
| `catalog` | `/api/meta-catalog/webhook` | `items_batch`, `product_feed` | `docs/meta-catalog-webhooks.md` |

## Table

The table has one row per change:

| Column | Content |
|---|---|
| `event_key` | sha256 of app, object, entry id, entry time, field and the canonical value |
| `app_id` | The Meta app the event came from |
| `object` | The webhook topic, for example `catalog` |
| `field` | The changed field |
| `object_id` | `entry.id`, for example the catalog id |
| `occurred_at` | Meta's `entry.time`, or the receive time if missing |
| `received_at` | When utekos.no stored the row |
| `payload` | `{ object, entry: { id, time }, field, value }` |

Deduplication works like this:
- A retried delivery has the same key, so it is ignored.
- An identical change at a later `entry.time` is a new row, for example the next day's feed run.

Access rules:
- RLS is enabled and has no policies. Only `service_role` can select, insert or delete.
- The publishable key can only call `ingest_meta_webhook_events`. That call needs the
  `x-utekos-meta-webhook-token` header, and the function stores only the token's SHA-256 hash.
- No processing, read API or automated expiry exists. Topics that carry customer data (page or
  Instagram messaging, for example) need a retention decision before they are added.

Configuration lives in sensitive Production Vercel variables, with local copies in the ignored
`.env.local`. Never put the values in Git or here.

| Variable | Purpose |
|---|---|
| `META_WEBHOOK_SUPABASE_URL` | Supabase project URL |
| `META_WEBHOOK_SUPABASE_PUBLISHABLE_KEY` | Publishable API key |
| `META_WEBHOOK_INGEST_TOKEN` | Header secret for inserts |
| `META_APP_SECRET` | Utekos App Master secret, for signature checks |
| `META_APP_ID` | Utekos App Master id |

To rotate the ingest token, replace the hash in the function with a new migration and update the
Vercel variable together.

## Adding a topic

1. Create `src/lib/meta-<topic>/webhook.ts` with topic validation, and the route
   `src/app/api/meta-<topic>/webhook/route.ts`. Do not put it under `/api/meta/`, whose catch-all
   forwards POSTs to the tracking backend.
2. Use the shared functions in this order: `verifyMetaWebhook`, then `readSignedJson`, then your own
   validation, then `metaWebhookEvents`, then `storeMetaWebhookEvents`. Answer 200 only after the
   store succeeds, and 503 if it fails, so Meta retries.
3. `metaWebhookEvents` handles the standard `entry[].changes[]` shape. Messaging topics
   (`entry[].messaging[]`) need an extension first.
4. Register the callback on Utekos App Master with `devtools_webhook_manage`, using its own random
   verify token as a sensitive Production variable. Add any per-object subscription the topic needs.
5. Send a Meta test with `devtools_webhook_test` and read the row back.

## Querying a time range

Use the service role, for example in the Supabase SQL editor:

```sql
select field, value_status, count(*)
from (
  select field, payload->'value'->>'status' as value_status
  from public.meta_webhook_events
  where object = 'catalog' and occurred_at >= '2026-12-01' and occurred_at < '2027-01-01'
) e
group by 1, 2
order by 1, 2;
```
