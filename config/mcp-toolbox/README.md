# MCP Toolbox for Utekos (`ai_catalog` + Gemini Embeddings)

Denne konfigurasjonen kobler [MCP Toolbox for Databases](https://mcp-toolbox.dev/documentation/configuration/embedding-models/gemini/) til det isolerte `ai_catalog`-skjemaet i Supabase ved hjelp av `gemini-embedding-001` (`768` dimensjoner med L2-normalisering i Postgres).

## Sikkerhetsmodell: Kun skrivebeskyttet rolle

`mcp-toolbox` skal **aldri** kjøres med `postgres`-superbruker eller en rolle som har tilgang til `marketing.*` eller `ops.*`. Opprett en dedikert skrivebeskyttet rolle i Supabase SQL Editor etter at migrasjonen `20261218050000_ai_catalog_pgvector_hybrid.sql` er kjørt:

```sql
create role ai_catalog_reader with login password 'SETT_STERKT_PASSORD_HER';
grant connect on database postgres to ai_catalog_reader;
grant usage on schema extensions, ai_catalog to ai_catalog_reader;
grant select on ai_catalog.documents, ai_catalog.benchmark_queries to ai_catalog_reader;
grant execute on function
  ai_catalog.match_documents_semantic(extensions.vector, integer, text, double precision),
  ai_catalog.match_documents_hybrid(text, extensions.vector, integer, text, double precision, double precision, integer),
  ai_catalog.evaluate_query_gap(text, extensions.vector)
to ai_catalog_reader;
```

## Miljøvariabler

| Variabel | Påkrevd | Beskrivelse |
| -------- | ------- | ----------- |
| `GEMINI_API_KEY` | Ja | Google AI / Gemini API-nøkkel med tilgang til `gemini-embedding-001` |
| `SUPABASE_DB_HOST` | Ja | Supabase Postgres pooler/direkte vert (f.eks. `aws-0-eu-central-1.pooler.supabase.com`) |
| `SUPABASE_DB_PORT` | Nei | Port (`5432` eller `6543`, standard `5432`) |
| `SUPABASE_DB_NAME` | Nei | Databasenavn (standard `postgres`) |
| `SUPABASE_DB_USER` | Nei | Skrivebeskyttet rolle (standard `ai_catalog_reader`) |
| `SUPABASE_DB_PASSWORD` | Ja | Passord for `ai_catalog_reader` |

## Arbeidsflyt lokalt

1. Synkroniser det lokale, verifiserte Utekos-korpuset opp til `ai_catalog.documents`:
   `pnpm tsx scripts/seo/semantic-gap-audit.ts --gemini --sync-supabase`
2. Start MCP Toolbox lokalt mot konfigurasjonsfilen:
   `toolbox --tools-file config/mcp-toolbox/tools.yaml`
3. Kjør eventuelt den automatiserte fler-persona GEO-revisoren med Google Antigravity Python SDK:
   `python3 scripts/seo/antigravity-geo-audit.py`
