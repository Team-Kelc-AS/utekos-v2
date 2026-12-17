# Meta catalog webhooks

Callback: `https://utekos.no/api/meta-catalog/webhook`
Code: `src/lib/meta-catalog/webhook.ts`, route `src/app/api/meta-catalog/webhook/route.ts`.
Storage: the shared Meta webhook inbox, described in `docs/meta-webhooks.md`.

Meta's Catalog webhook topic has two fields
([reference](https://developers.facebook.com/docs/graph-api/webhooks/reference/catalog/)):

- `items_batch`: an items batch session has persisted. Value: `catalog_id`, `handle`
  (use it with `check_batch_request_status`) and `status`.
- `product_feed`: data from a product feed has persisted. Value: `catalog_id`,
  `product_feed_id` and `status`.

The GET handler returns the exact `hub.challenge` only for `hub.mode=subscribe` and a
`hub.verify_token` equal to `META_CATALOG_WEBHOOK_VERIFY_TOKEN`. The POST handler then:
- verifies `X-Hub-Signature-256` over the raw bytes with `META_APP_SECRET` (Utekos App Master
  `1154247890253046`);
- bounds bodies to 1 MiB;
- validates the catalog changes;
- stores one row per change in `public.meta_webhook_events`, with `object = 'catalog'` and
  `object_id` set to the entry id;
- answers 200 only after the store succeeds, and 503 if it fails, so Meta retries.

Each event is also reported as a bounded log line, `meta_catalog_webhook`, and a
`meta_catalog.webhook_event` Vercel custom metric tagged with `field` and `status`. The status
`finished` is logged with `console.info` in any letter case; anything else uses `console.warn`.
Meta's reference writes `Finished`, but delivered payloads use `finished`.

Unknown future fields are stored and acknowledged, so Meta does not retry them. Meta's reference
does not document the top-level `object` string. Catalog validation accepts any non-empty value,
and the inbox requires `^[a-z_]+$`. Authenticity comes from the signature check.

## Registration with Meta

Only the published Utekos App Master receives production events; an unpublished app only gets
dashboard test events.
- The `catalog` topic is subscribed to `items_batch` and `product_feed`, with values included.
- The app is subscribed per catalog with `POST /{catalog-id}/subscribed_apps`. This needs edit
  permission on the catalog and `catalog_management`; the system user token works.
- Read it back with `GET /{catalog-id}/subscribed_apps`.

## Verification

`NODE_OPTIONS='--conditions=react-server' pnpm exec tsx --test tests/meta-catalog-webhook.test.ts tests/meta-webhooks-inbox.test.ts`

The tests cover:
- verification and signatures over raw bytes, including tampering;
- storing before acknowledgement, with 503 when storage fails;
- malformed and oversized bodies, value bounding and unknown fields;
- key stability across retries and property order, and new rows for later identical changes;
- the RPC request shape.

### Production readback, 2026-12-17

- Commit `a4bd941` added the endpoint with log-only reporting.
  - GET with the correct token returned 200 and the exact challenge.
  - GET with a wrong token returned 403. Unsigned POST returned 401.
- Meta accepted the callback on Utekos App Master.
- Catalog `690208780604782` ("Utekos Catalog", Utekos Marketing Group) lists the app as subscribed.
- The Shopify catalog `1096983932863151` belongs to the "Shopify: erling7921" business. The system
  user cannot reach it (HTTP 500 and 400), so it is not subscribed.
- Meta dashboard tests for `product_feed` and `items_batch` reached Production with HTTP 200 and
  were logged.
- Commit `fcd96d4` made the `finished` comparison ignore letter case.
- Migration `meta_webhook_events` was applied to `hkoawfbomhnzupcsdggb`, then checked against the
  live RPC:
  - a wrong token returned 401 / 42501;
  - the correct token inserted 1 row;
  - a duplicate inserted 0 rows;
  - a publishable-key SELECT was denied;
  - the setup row was deleted afterwards.

Not yet verified: a natural event from a real feed upload or items batch.
