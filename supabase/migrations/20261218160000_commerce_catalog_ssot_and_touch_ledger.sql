-- Utekos Canonical Commerce SSOT, Stape Request Logs & Non-Destructive Visitor Touch Ledger
-- Applied to Supabase project hkoawfbomhnzupcsdggb with service_role-only schema isolation
-- (preserving existing commerce/governance/marketing schema ACL boundaries).
--
-- Scope:
--   1. commerce.catalog_products, commerce.catalog_variants, commerce.catalog_media,
--      commerce.catalog_qna (with 3x 768d gemini-embedding-001 pgvector columns + HNSW)
--   2. governance.stape_request_logs (replaces broken public."Stape Incoming Requests"
--      which had an invalid UNIQUE ("Labels") constraint)
--   3. marketing.visitor_touch_ledger (append-only non-destructive attribution timeline)

set lock_timeout = '5s';

create extension if not exists vector with schema extensions;

-- ============================================================================
-- 1. COMMERCE CATALOG SSOT (4 CANONICAL TABLES)
-- ============================================================================
create schema if not exists commerce;
grant usage on schema commerce to service_role;

create table if not exists commerce.catalog_products (
  id uuid primary key default gen_random_uuid(),
  handle text not null unique check (handle ~ '^[a-z0-9][a-z0-9-]{0,120}$'),
  shopify_product_id text unique,
  catalog_status text not null default 'draft'
    check (catalog_status in ('draft', 'ready', 'archived')),
  title text not null check (char_length(title) between 1 and 200),
  subtitle text,
  short_description text not null,
  long_description text not null,
  brand text not null default 'Utekos',
  google_product_category text,
  product_type text,
  shell_fabric text,
  inner_lining text,
  insulation_fill text,
  product_highlights jsonb not null default '[]'::jsonb
    check (jsonb_typeof(product_highlights) = 'array'),
  product_details jsonb not null default '{}'::jsonb
    check (jsonb_typeof(product_details) = 'object'),
  construction_facts jsonb not null default '{}'::jsonb
    check (jsonb_typeof(construction_facts) = 'object'),
  bruksomrader jsonb not null default '[]'::jsonb
    check (jsonb_typeof(bruksomrader) = 'array'),
  return_deadline_in_days integer not null default 14
    check (return_deadline_in_days between 14 and 365),
  shipping_rules jsonb not null default '{"free_threshold_nok": 999, "standard_shipping_nok": 99, "country": "NO"}'::jsonb,
  channel_flags jsonb not null default '{"enable_search": true, "enable_checkout": false}'::jsonb,
  problem_scenario_embedding extensions.vector(768),
  spec_systemcard_embedding extensions.vector(768),
  channel_feed_embedding extensions.vector(768),
  source_version text not null default '2026-12-18',
  updated_at timestamptz not null default now()
);

alter table commerce.catalog_products enable row level security;
alter table commerce.catalog_products force row level security;
revoke all on commerce.catalog_products from public, anon, authenticated, service_role;
grant select, insert, update, delete on commerce.catalog_products to service_role;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'commerce'
      and tablename = 'catalog_products'
      and policyname = 'catalog_products_service_all'
  ) then
    create policy catalog_products_service_all
      on commerce.catalog_products
      for all
      to service_role
      using (true)
      with check (true);
  end if;
end $$;

create index if not exists catalog_products_problem_hnsw_idx
  on commerce.catalog_products
  using hnsw (problem_scenario_embedding extensions.vector_cosine_ops)
  with (m = 16, ef_construction = 64);

create index if not exists catalog_products_spec_hnsw_idx
  on commerce.catalog_products
  using hnsw (spec_systemcard_embedding extensions.vector_cosine_ops)
  with (m = 16, ef_construction = 64);

create index if not exists catalog_products_channel_hnsw_idx
  on commerce.catalog_products
  using hnsw (channel_feed_embedding extensions.vector_cosine_ops)
  with (m = 16, ef_construction = 64);

create table if not exists commerce.catalog_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references commerce.catalog_products(id) on delete cascade,
  shopify_product_id text not null,
  shopify_variant_id text not null unique
    check (shopify_variant_id <> '43959919083768'),
  sku text not null unique,
  gtin text check (gtin is null or gtin ~ '^(?:\d{8}|\d{12}|\d{13}|\d{14})$'),
  mpn text,
  item_group_id text not null,
  variant_title text not null,
  color text,
  size text,
  age_group text not null default 'adult',
  gender text not null default 'unisex',
  material text,
  pattern text default 'Ensfarget',
  weight_grams integer check (weight_grams is null or weight_grams > 0),
  fill_weight_grams integer check (fill_weight_grams is null or fill_weight_grams > 0),
  weight_tolerance_pct numeric(4, 2) check (weight_tolerance_pct is null or weight_tolerance_pct between 0 and 25),
  length_cm numeric(6, 2) check (length_cm is null or length_cm > 0),
  width_cm numeric(6, 2) check (width_cm is null or width_cm > 0),
  sleeve_cm numeric(6, 2) check (sleeve_cm is null or sleeve_cm > 0),
  height_cm numeric(6, 2) check (height_cm is null or height_cm > 0),
  unit_cost_nok_ex_vat numeric(10, 2) check (unit_cost_nok_ex_vat is null or unit_cost_nok_ex_vat >= 0),
  price_nok numeric(10, 2) not null check (price_nok > 0),
  sale_price_nok numeric(10, 2) check (sale_price_nok is null or sale_price_nok > 0),
  currency text not null default 'NOK' check (currency ~ '^[A-Z]{3}$'),
  availability text not null default 'in_stock'
    check (availability in ('in_stock', 'out_of_stock', 'preorder', 'backorder')),
  feed_overrides jsonb not null default '{}'::jsonb
    check (jsonb_typeof(feed_overrides) = 'object'),
  updated_at timestamptz not null default now()
);

alter table commerce.catalog_variants enable row level security;
alter table commerce.catalog_variants force row level security;
revoke all on commerce.catalog_variants from public, anon, authenticated, service_role;
grant select, insert, update, delete on commerce.catalog_variants to service_role;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'commerce'
      and tablename = 'catalog_variants'
      and policyname = 'catalog_variants_service_all'
  ) then
    create policy catalog_variants_service_all
      on commerce.catalog_variants
      for all
      to service_role
      using (true)
      with check (true);
  end if;
end $$;

create index if not exists catalog_variants_product_idx
  on commerce.catalog_variants (product_id);

create table if not exists commerce.catalog_media (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references commerce.catalog_products(id) on delete cascade,
  variant_id uuid references commerce.catalog_variants(id) on delete cascade,
  media_kind text not null
    check (media_kind in ('image', 'color_sheet', 'social_og', 'video', 'model_3d')),
  url text not null check (url ~ '^https://'),
  width_px integer check (width_px is null or width_px > 0),
  height_px integer check (height_px is null or height_px > 0),
  format text,
  alt_text text not null,
  sort_order integer not null default 0,
  is_primary boolean not null default false,
  updated_at timestamptz not null default now()
);

alter table commerce.catalog_media enable row level security;
alter table commerce.catalog_media force row level security;
revoke all on commerce.catalog_media from public, anon, authenticated, service_role;
grant select, insert, update, delete on commerce.catalog_media to service_role;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'commerce'
      and tablename = 'catalog_media'
      and policyname = 'catalog_media_service_all'
  ) then
    create policy catalog_media_service_all
      on commerce.catalog_media
      for all
      to service_role
      using (true)
      with check (true);
  end if;
end $$;

create index if not exists catalog_media_product_sort_idx
  on commerce.catalog_media (product_id, variant_id, sort_order);

create table if not exists commerce.catalog_qna (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references commerce.catalog_products(id) on delete cascade,
  category text,
  question text not null check (char_length(question) between 5 and 500),
  answer text not null check (char_length(answer) between 10 and 4000),
  persona_tags text[] not null default '{}',
  verified_against_spec boolean not null default false,
  qna_embedding extensions.vector(768),
  updated_at timestamptz not null default now()
);

alter table commerce.catalog_qna enable row level security;
alter table commerce.catalog_qna force row level security;
revoke all on commerce.catalog_qna from public, anon, authenticated, service_role;
grant select, insert, update, delete on commerce.catalog_qna to service_role;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'commerce'
      and tablename = 'catalog_qna'
      and policyname = 'catalog_qna_service_all'
  ) then
    create policy catalog_qna_service_all
      on commerce.catalog_qna
      for all
      to service_role
      using (true)
      with check (true);
  end if;
end $$;

create index if not exists catalog_qna_embedding_hnsw_idx
  on commerce.catalog_qna
  using hnsw (qna_embedding extensions.vector_cosine_ops)
  with (m = 16, ef_construction = 64);

-- ============================================================================
-- 2. GOVERNANCE: DEDUPLICATED STAPE REQUEST LOGS (NO UNIQUE ON LABELS)
-- ============================================================================
create schema if not exists governance;
grant usage on schema governance to service_role;

create table if not exists governance.stape_request_logs (
  row_key text primary key check (row_key ~ '^[a-f0-9]{64}$'),
  direction text not null check (direction in ('incoming', 'outgoing')),
  observed_at timestamptz not null,
  trace_id uuid,
  platform_client text,
  event_type text,
  event_name text,
  labels text,
  status_code integer check (status_code is null or status_code between 100 and 599),
  method text check (method is null or method in ('GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS')),
  request_url_redacted text,
  source_files text[] not null default '{}',
  ingested_at timestamptz not null default now()
);

alter table governance.stape_request_logs enable row level security;
alter table governance.stape_request_logs force row level security;
revoke all on governance.stape_request_logs from public, anon, authenticated, service_role;
grant select, insert, update, delete on governance.stape_request_logs to service_role;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'governance'
      and tablename = 'stape_request_logs'
      and policyname = 'stape_request_logs_service_all'
  ) then
    create policy stape_request_logs_service_all
      on governance.stape_request_logs
      for all
      to service_role
      using (true)
      with check (true);
  end if;
end $$;

create index if not exists stape_request_logs_time_dir_idx
  on governance.stape_request_logs (direction, observed_at desc);

create index if not exists stape_request_logs_trace_idx
  on governance.stape_request_logs (trace_id)
  where trace_id is not null;

create index if not exists stape_request_logs_errors_idx
  on governance.stape_request_logs (direction, status_code, observed_at desc)
  where status_code >= 400;

-- ============================================================================
-- 3. MARKETING: APPEND-ONLY VISITOR TOUCH LEDGER
-- ============================================================================
create schema if not exists marketing;
grant usage on schema marketing to service_role;

create table if not exists marketing.visitor_touch_ledger (
  touch_id uuid primary key default gen_random_uuid(),
  visitor_external_id text not null check (char_length(visitor_external_id) between 1 and 128),
  touch_seq integer not null check (touch_seq >= 1),
  observed_at timestamptz not null,
  source_provider text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_content text,
  utm_term text,
  campaign_id text,
  adset_id text,
  ad_id text,
  click_id_type text,
  consent_marketing boolean not null default false,
  consent_analytics boolean not null default false,
  journey_embedding extensions.vector(768),
  created_at timestamptz not null default now(),
  unique (visitor_external_id, touch_seq)
);

alter table marketing.visitor_touch_ledger enable row level security;
alter table marketing.visitor_touch_ledger force row level security;
revoke all on marketing.visitor_touch_ledger from public, anon, authenticated, service_role;
grant select, insert on marketing.visitor_touch_ledger to service_role;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'marketing'
      and tablename = 'visitor_touch_ledger'
      and policyname = 'visitor_touch_ledger_service_select'
  ) then
    create policy visitor_touch_ledger_service_select
      on marketing.visitor_touch_ledger
      for select
      to service_role
      using (true);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'marketing'
      and tablename = 'visitor_touch_ledger'
      and policyname = 'visitor_touch_ledger_service_insert'
  ) then
    create policy visitor_touch_ledger_service_insert
      on marketing.visitor_touch_ledger
      for insert
      to service_role
      with check (true);
  end if;
end $$;

create index if not exists visitor_touch_ledger_visitor_time_idx
  on marketing.visitor_touch_ledger (visitor_external_id, observed_at desc);

create index if not exists visitor_touch_ledger_journey_hnsw_idx
  on marketing.visitor_touch_ledger
  using hnsw (journey_embedding extensions.vector_cosine_ops)
  with (m = 16, ef_construction = 64);
