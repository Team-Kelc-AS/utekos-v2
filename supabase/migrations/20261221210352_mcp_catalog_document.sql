-- PostgREST default-schema wrapper so the remote MCP server's fetch tool can
-- read one ai_catalog document without adding ai_catalog to db_schemas.
-- Content is the same public product/support corpus hybrid search already
-- exposes; no embedding, hash or internal metadata leaves this function.

create or replace function public.get_utekos_catalog_document(
  p_slug text,
  p_section text
)
returns table (
  slug text,
  section text,
  kind text,
  url text,
  title text,
  content text,
  updated_at timestamptz
)
language sql
stable
security invoker
set search_path = ai_catalog, pg_catalog
as $$
  select d.slug, d.section, d.kind, d.url, d.title, d.content, d.updated_at
  from ai_catalog.documents d
  where d.slug = p_slug and d.section = p_section
  limit 1;
$$;

revoke all on function public.get_utekos_catalog_document(text, text) from public;
grant execute on function public.get_utekos_catalog_document(text, text)
  to anon, authenticated, service_role;
