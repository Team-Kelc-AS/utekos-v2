# Meta catalog webhooks

Callback: `https://utekos.no/api/meta-catalog/webhook`
Code: `src/lib/meta-catalog/webhook.ts`, route `src/app/api/meta-catalog/webhook/route.ts`.

Meta's Catalog webhook topic has two fields
([reference](https://developers.facebook.com/docs/graph-api/webhooks/reference/catalog/)):

- `items_batch`: an items batch session has persisted. Value: `catalog_id`, `handle`
  (use it with `check_batch_request_status`) and `status`.
- `product_feed`: data from a product feed has persisted. Value: `catalog_id`,
  `product_feed_id` and `status`.

The GET handler returns the exact `hub.challenge` only for `hub.mode=subscribe` and a
`hub.verify_token` equal to `META_CATALOG_WEBHOOK_VERIFY_TOKEN`. The POST handler verifies
`X-Hub-Signature-256` over the raw bytes with `META_APP_SECRET` (Utekos App Master
`1154247890253046`), bounds bodies to 1 MiB and accepts at most 500 changes.

The events contain no customer data. They are not stored: each one becomes a bounded log line,
`meta_catalog_webhook`, and a `meta_catalog.webhook_event` Vercel custom metric tagged with `field`
and `status`. `finished` (any letter case) is logged with `console.info`; any other status uses
`console.warn`. Meta's reference writes `Finished`, but a delivered test payload used `finished`.
The authoritative state can always be read again from the Graph API. Unknown future fields
are acknowledged with their name only, so Meta does not retry them. Meta's reference does not
document the top-level `object` string, so any non-empty value is accepted. Authenticity
comes from the signature check.

## Configuration

- `META_APP_SECRET`: already in Production. Readback on 2026-12-17 confirmed it is the
  secret of Utekos App Master.
- `META_CATALOG_WEBHOOK_VERIFY_TOKEN`: an independently generated 256-bit random value.
  It lives in the ignored `.env.local` and must be added as a sensitive Production variable
  before deploying. Never put it in Git or in this document.

Without either variable the handlers return 503.

## Registration with Meta

1. Webhooks must go to the published app, Utekos App Master. An unpublished app only receives
   dashboard test events, not production data.
2. In App Dashboard → Webhooks, choose the **Catalog** object. Enter the callback URL and the
   verify token, then subscribe `items_batch` and `product_feed` at the same API version.
3. Subscribe the app on each catalog
   ([guide](https://developers.facebook.com/docs/graph-api/webhooks/getting-started/webhooks-for-catalogs/)).
   This needs edit permission on the catalog and `catalog_management`:
   `POST /{catalog-id}/subscribed_apps` with `app_id=1154247890253046`.
   Read it back with `GET /{catalog-id}/subscribed_apps`.

## Verification

`NODE_OPTIONS='--conditions=react-server' pnpm exec tsx --test tests/meta-catalog-webhook.test.ts`

The tests cover verification, raw-byte signatures, tampering, malformed and oversized bodies,
value bounding and unknown fields.

Local `next dev` readback on 2026-12-17, using the real App Master secret:

| Request | Response |
|---|---|
| GET with the correct token | 200 and the exact challenge |
| GET with a wrong token | 403 |
| Signed POST | 200 `EVENT_RECEIVED`, and the log line was written |
| Unsigned POST | 401 |

### Production readback, 2026-12-17

- Commit `a4bd941` was deployed to Production and reported Ready on `utekos.no`.
  - GET with the correct token returned 200 and the exact challenge.
  - GET with a wrong token returned 403.
  - Unsigned POST returned 401.
- `META_CATALOG_WEBHOOK_VERIFY_TOKEN` was saved in Vercel as a sensitive Production variable.
- Meta accepted the callback on Utekos App Master. The `catalog` topic is subscribed to
  `items_batch` and `product_feed`, with values included.
- The app is subscribed on catalog `690208780604782` ("Utekos Catalog", owned by Utekos
  Marketing Group). This was read back with `GET /{catalog-id}/subscribed_apps`.
- The Shopify catalog `1096983932863151` belongs to the "Shopify: erling7921" business. The
  system user cannot reach it (HTTP 500 and 400), so it is not subscribed.
- A Meta dashboard test for `product_feed` reached Production with HTTP 200 and was logged.

Not yet verified: a natural event from a real feed upload or items batch.
