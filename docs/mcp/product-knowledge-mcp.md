# Product Knowledge MCP Server

Remote, read-only MCP server that gives an OpenAI chatbot grounded insight
into the Utekos product/support corpus in Supabase (`ai_catalog.documents`,
project `hkoawfbomhnzupcsdggb`). It follows OpenAI's standard `search`/`fetch`
tool pair: the model sends a query or a document id, and the server handles
embedding and database access internally. No SQL, database credentials or API
keys are exposed to the model. Design references:
[Building MCP servers for plugins and API integrations](https://developers.openai.com/api/docs/mcp)
and [Build an MCP server](https://developers.openai.com/plugins/build/mcp-server).

## Endpoint and tools

- URL: `POST https://utekos.no/api/mcp` (Streamable HTTP, stateless)
- `search` — `{ query: string }` → `{ results: [{ id, title, url }] }`.
  The query is embedded (Gemini `RETRIEVAL_QUERY`, 768 dimensions, same path
  as storefront hybrid search) and matched with `match_utekos_catalog_hybrid`
  across all document kinds (product, article, support, faq). Results below
  cosine 0.55 are dropped, and queries that look like personal data return no
  results without being embedded.
- `fetch` — `{ id: string }` → `{ id, title, text, url, metadata }`, where
  `id` is `slug::section` from a search result and `text` is capped at
  12 000 characters. Backed by `public.get_utekos_catalog_document`.

Both tools are annotated `readOnlyHint: true`. Source:
[`mcpTools.ts`](../../src/lib/ai-catalog/mcpTools.ts) and
[`route.ts`](../../src/app/api/mcp/route.ts).

## Required environment

| Variable | Where | Purpose |
| --- | --- | --- |
| `UTEKOS_MCP_SECRET` | Vercel (Production + Preview) | Bearer secret the MCP client must send. The route fails closed with 503 in production when it is missing. Optional in `next dev` only. |
| `SUPABASE_VERCEL_SUPABASE_URL` / `SUPABASE_VERCEL_SUPABASE_SECRET_KEY` | Already in Vercel | Catalog database access (server-side only). |
| `GEMINI_API_KEY`, `GOOGLE_GENERATIVE_AI_API_KEY` or `AI_GATEWAY_API_KEY` | Already in Vercel (gateway) | Query embeddings, same credentials as hybrid product search. |

## Connect from OpenAI

Responses API (own chatbot backend):

```json
{
  "type": "mcp",
  "server_label": "utekos_products",
  "server_url": "https://utekos.no/api/mcp",
  "allowed_tools": ["search", "fetch"],
  "require_approval": "never"
}
```

Send the secret as an Authorization header from the client configuration
(the exact field depends on the client: `headers`/`authorization`), with the
value `Bearer <UTEKOS_MCP_SECRET>`. Keep that call server-side; never ship the
secret to a browser. The same URL can be added as a custom MCP server in
ChatGPT for internal testing.

Chatbot instructions should require: always `search` then `fetch` before
answering product questions, answer only from fetched text, cite the result
`url`, and say that the information is unavailable instead of guessing.

## Scope limits

- `ai_catalog` is a facts corpus, not a source of truth for price, stock or
  variants. Those must come from Shopify/commerce via a separate,
  deterministic tool — never from embeddings.
- Order status and anything customer-specific does not belong here; that
  requires an authenticated backend.
- The official Supabase MCP server is a developer tool with project access.
  Do not point a customer-facing chatbot at it.

## Local verification

```bash
node --test tests/ai-catalog-mcp.test.cjs
pnpm typecheck
# With `next dev` running (no secret needed in development):
curl -s http://localhost:3000/api/mcp \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}'
```

Verified 2026-12-21: `initialize` returns `utekos-product-knowledge 1.0.0`,
`tools/list` exposes `search`/`fetch` with `readOnlyHint: true`, and the
underlying hybrid RPC plus document RPC return live catalog rows.
The document RPC migration is
[`20261221210352_mcp_catalog_document.sql`](../../supabase/migrations/20261221210352_mcp_catalog_document.sql)
(applied to production 2026-12-21; re-running it is idempotent).
