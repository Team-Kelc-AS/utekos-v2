-- Isolated semantic and hybrid search catalog for Utekos public product facts,
-- support policies, and Uteguiden articles. Completely separated from marketing.*
-- and ops.* ledgers; contains zero customer, order, or tracking event data.
--
-- Embedding contract:
--   Model: gemini-embedding-001 (Matryoshka outputDimensionality = 768)
--   Normalization: gemini-embedding-001 does not auto-normalize outputs < 3072d,
--   so both ingestion and query functions enforce extensions.l2_normalize().

create extension if not exists vector with schema extensions;

create schema if not exists ai_catalog;
revoke all on schema ai_catalog from public;
grant usage on schema ai_catalog to anon, authenticated, service_role;

create table ai_catalog.documents (
  id bigint generated always as identity primary key,
  slug text not null check (slug ~ '^[a-z0-9][a-z0-9/_-]{0,160}$'),
  section text not null check (char_length(section) between 1 and 120),
  kind text not null check (kind in ('product', 'article', 'support', 'faq')),
  url text not null check (url ~ '^https://utekos\.no/'),
  title text not null check (char_length(title) between 1 and 300),
  content text not null check (char_length(content) between 20 and 32000),
  metadata jsonb not null default '{}'::jsonb check (jsonb_typeof(metadata) = 'object'),
  content_hash text not null check (content_hash ~ '^[a-f0-9]{64}$'),
  fts tsvector generated always as (
    to_tsvector(
      'norwegian',
      coalesce(title, '') || ' ' || coalesce(section, '') || ' ' || coalesce(content, '')
    )
  ) stored,
  embedding extensions.vector(768) not null,
  updated_at timestamptz not null default now(),
  unique (slug, section)
);

alter table ai_catalog.documents enable row level security;
alter table ai_catalog.documents force row level security;
revoke all on ai_catalog.documents from public, anon, authenticated, service_role;
grant select on ai_catalog.documents to anon, authenticated;
grant select, insert, update, delete on ai_catalog.documents to service_role;

create policy ai_catalog_documents_public_read
  on ai_catalog.documents
  for select
  to anon, authenticated
  using (true);

create policy ai_catalog_documents_service_all
  on ai_catalog.documents
  for all
  to service_role
  using (true)
  with check (true);

create index ai_catalog_documents_embedding_hnsw_idx
  on ai_catalog.documents
  using hnsw (embedding extensions.vector_cosine_ops)
  with (m = 16, ef_construction = 64);

create index ai_catalog_documents_fts_gin_idx
  on ai_catalog.documents
  using gin (fts);

create index ai_catalog_documents_kind_idx
  on ai_catalog.documents (kind);

comment on table ai_catalog.documents is
  'Public Utekos product, support, and Uteguiden chunks indexed for 768d Gemini embeddings (L2-normalized) and Norwegian full-text RRF hybrid search.';

create table ai_catalog.benchmark_queries (
  query_key text primary key check (query_key ~ '^[a-z0-9][a-z0-9_-]{1,120}$'),
  cluster text not null check (char_length(cluster) between 1 and 80),
  query_text text not null check (char_length(query_text) between 3 and 500),
  expected_handles text[] not null default '{}',
  embedding extensions.vector(768),
  top_slug text,
  top_url text,
  top_similarity double precision,
  is_gap boolean generated always as (coalesce(top_similarity, 0.0) < 0.68) stored,
  evaluated_at timestamptz not null default now()
);

alter table ai_catalog.benchmark_queries enable row level security;
alter table ai_catalog.benchmark_queries force row level security;
revoke all on ai_catalog.benchmark_queries from public, anon, authenticated, service_role;
grant select, insert, update, delete on ai_catalog.benchmark_queries to service_role;

create policy ai_catalog_benchmarks_service_all
  on ai_catalog.benchmark_queries
  for all
  to service_role
  using (true)
  with check (true);

comment on table ai_catalog.benchmark_queries is
  'Internal GEO and semantic gap benchmark prompts evaluated against ai_catalog.documents.';

create or replace function ai_catalog.upsert_document(
  p_slug text,
  p_section text,
  p_kind text,
  p_url text,
  p_title text,
  p_content text,
  p_metadata jsonb,
  p_content_hash text,
  p_embedding extensions.vector(768)
)
returns bigint
language sql
security invoker
set search_path = extensions, pg_catalog
as $$
  insert into ai_catalog.documents (
    slug, section, kind, url, title, content, metadata, content_hash, embedding, updated_at
  )
  values (
    p_slug,
    p_section,
    p_kind,
    p_url,
    p_title,
    p_content,
    coalesce(p_metadata, '{}'::jsonb),
    p_content_hash,
    extensions.l2_normalize(p_embedding),
    now()
  )
  on conflict (slug, section) do update
    set kind = excluded.kind,
        url = excluded.url,
        title = excluded.title,
        content = excluded.content,
        metadata = excluded.metadata,
        content_hash = excluded.content_hash,
        embedding = excluded.embedding,
        updated_at = now()
  returning id;
$$;

revoke all on function ai_catalog.upsert_document(
  text, text, text, text, text, text, jsonb, text, extensions.vector
) from public, anon, authenticated;
grant execute on function ai_catalog.upsert_document(
  text, text, text, text, text, text, jsonb, text, extensions.vector
) to service_role;

create or replace function ai_catalog.match_documents_semantic(
  p_query_embedding extensions.vector(768),
  p_match_count integer default 8,
  p_filter_kind text default null,
  p_min_similarity double precision default 0.35
)
returns table (
  slug text,
  section text,
  kind text,
  url text,
  title text,
  content text,
  metadata jsonb,
  similarity double precision
)
language sql
stable
security invoker
set search_path = extensions, pg_catalog
as $$
  with normalized as (
    select extensions.l2_normalize(p_query_embedding) as q
  )
  select
    d.slug,
    d.section,
    d.kind,
    d.url,
    d.title,
    d.content,
    d.metadata,
    1.0 - (d.embedding <=> n.q) as similarity
  from ai_catalog.documents d
  cross join normalized n
  where (p_filter_kind is null or d.kind = p_filter_kind)
    and (1.0 - (d.embedding <=> n.q)) >= p_min_similarity
  order by d.embedding <=> n.q asc
  limit least(greatest(coalesce(p_match_count, 8), 1), 50);
$$;

revoke all on function ai_catalog.match_documents_semantic(
  extensions.vector, integer, text, double precision
) from public;
grant execute on function ai_catalog.match_documents_semantic(
  extensions.vector, integer, text, double precision
) to anon, authenticated, service_role;

create or replace function ai_catalog.match_documents_hybrid(
  p_query_text text,
  p_query_embedding extensions.vector(768),
  p_match_count integer default 8,
  p_filter_kind text default null,
  p_full_text_weight double precision default 1.0,
  p_semantic_weight double precision default 1.35,
  p_rrf_k integer default 60
)
returns table (
  slug text,
  section text,
  kind text,
  url text,
  title text,
  content text,
  metadata jsonb,
  cosine_similarity double precision,
  rrf_score double precision
)
language sql
stable
security invoker
set search_path = extensions, pg_catalog
as $$
  with params as (
    select
      extensions.l2_normalize(p_query_embedding) as q_vec,
      websearch_to_tsquery('norwegian', coalesce(p_query_text, '')) as q_ts,
      least(greatest(coalesce(p_match_count, 8), 1), 50) as lim,
      greatest(coalesce(p_rrf_k, 60), 1) as k
  ),
  semantic_hits as (
    select
      d.id,
      1.0 - (d.embedding <=> p.q_vec) as sim,
      row_number() over (order by d.embedding <=> p.q_vec asc) as rank_ix
    from ai_catalog.documents d
    cross join params p
    where (p_filter_kind is null or d.kind = p_filter_kind)
    order by d.embedding <=> p.q_vec asc
    limit (select lim * 3 from params)
  ),
  full_text_hits as (
    select
      d.id,
      row_number() over (order by ts_rank_cd(d.fts, p.q_ts) desc) as rank_ix
    from ai_catalog.documents d
    cross join params p
    where (p_filter_kind is null or d.kind = p_filter_kind)
      and numnode(p.q_ts) > 0
      and d.fts @@ p.q_ts
    order by ts_rank_cd(d.fts, p.q_ts) desc
    limit (select lim * 3 from params)
  ),
  fused as (
    select
      coalesce(s.id, f.id) as id,
      coalesce(s.sim, 1.0 - (d.embedding <=> p.q_vec)) as cosine_similarity,
      coalesce(p_semantic_weight / (p.k + s.rank_ix), 0.0)
        + coalesce(p_full_text_weight / (p.k + f.rank_ix), 0.0) as rrf_score
    from semantic_hits s
    full outer join full_text_hits f on s.id = f.id
    join ai_catalog.documents d on d.id = coalesce(s.id, f.id)
    cross join params p
  )
  select
    d.slug,
    d.section,
    d.kind,
    d.url,
    d.title,
    d.content,
    d.metadata,
    fused.cosine_similarity,
    fused.rrf_score
  from fused
  join ai_catalog.documents d on d.id = fused.id
  order by fused.rrf_score desc, fused.cosine_similarity desc
  limit (select lim from params);
$$;

revoke all on function ai_catalog.match_documents_hybrid(
  text, extensions.vector, integer, text, double precision, double precision, integer
) from public;
grant execute on function ai_catalog.match_documents_hybrid(
  text, extensions.vector, integer, text, double precision, double precision, integer
) to anon, authenticated, service_role;

create or replace function ai_catalog.evaluate_query_gap(
  p_query_text text,
  p_query_embedding extensions.vector(768)
)
returns table (
  query_text text,
  best_slug text,
  best_section text,
  best_kind text,
  best_url text,
  best_title text,
  cosine_similarity double precision,
  rrf_score double precision,
  is_gap boolean,
  diagnosis text
)
language sql
stable
security invoker
set search_path = extensions, pg_catalog
as $$
  with top_hit as (
    select *
    from ai_catalog.match_documents_hybrid(p_query_text, p_query_embedding, 1, null)
  )
  select
    p_query_text as query_text,
    h.slug as best_slug,
    h.section as best_section,
    h.kind as best_kind,
    h.url as best_url,
    h.title as best_title,
    coalesce(h.cosine_similarity, 0.0) as cosine_similarity,
    coalesce(h.rrf_score, 0.0) as rrf_score,
    coalesce(h.cosine_similarity, 0.0) < 0.68 as is_gap,
    case
      when h.slug is null then 'critical_empty_corpus'
      when h.cosine_similarity < 0.58 then 'high_priority_content_gap'
      when h.cosine_similarity < 0.68 then 'moderate_semantic_gap_enrich_faq_or_feed'
      else 'strong_semantic_coverage'
    end as diagnosis
  from (select 1) seed
  left join top_hit h on true;
$$;

revoke all on function ai_catalog.evaluate_query_gap(text, extensions.vector) from public;
grant execute on function ai_catalog.evaluate_query_gap(text, extensions.vector)
  to anon, authenticated, service_role;

-- PostgREST default-schema wrappers so supabase.rpc() works without adding ai_catalog to db_schemas.
create or replace function public.match_utekos_catalog_hybrid(
  p_query_text text,
  p_query_embedding extensions.vector(768),
  p_match_count integer default 8,
  p_filter_kind text default null
)
returns table (
  slug text,
  section text,
  kind text,
  url text,
  title text,
  content text,
  metadata jsonb,
  cosine_similarity double precision,
  rrf_score double precision
)
language sql
stable
security invoker
set search_path = extensions, pg_catalog
as $$
  select *
  from ai_catalog.match_documents_hybrid(p_query_text, p_query_embedding, p_match_count, p_filter_kind);
$$;

revoke all on function public.match_utekos_catalog_hybrid(
  text, extensions.vector, integer, text
) from public;
grant execute on function public.match_utekos_catalog_hybrid(
  text, extensions.vector, integer, text
) to anon, authenticated, service_role;

create or replace function public.upsert_utekos_catalog_document(
  p_slug text,
  p_section text,
  p_kind text,
  p_url text,
  p_title text,
  p_content text,
  p_metadata jsonb,
  p_content_hash text,
  p_embedding extensions.vector(768)
)
returns bigint
language sql
security invoker
set search_path = extensions, pg_catalog
as $$
  select ai_catalog.upsert_document(
    p_slug, p_section, p_kind, p_url, p_title, p_content, p_metadata, p_content_hash, p_embedding
  );
$$;

revoke all on function public.upsert_utekos_catalog_document(
  text, text, text, text, text, text, jsonb, text, extensions.vector
) from public, anon, authenticated;
grant execute on function public.upsert_utekos_catalog_document(
  text, text, text, text, text, text, jsonb, text, extensions.vector
) to service_role;
