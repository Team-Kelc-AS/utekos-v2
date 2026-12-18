set lock_timeout = '5s';

create schema if not exists governance;

create table if not exists governance.sgtm_edge_observations (
  id uuid primary key default gen_random_uuid(),
  observed_at timestamptz not null default statement_timestamp(),
  ingested_at timestamptz not null default statement_timestamp(),
  host text not null
    check (length(host) between 1 and 253 and host = lower(host) and position(':' in host) = 0),
  method text not null
    check (method in ('GET', 'HEAD', 'POST', 'OPTIONS')),
  route_category text not null
    check (
      route_category in (
        'fps',
        'collect',
        'data',
        'gtag',
        'gtm',
        'cookie_keeper',
        'service_worker',
        'other',
        'invalid'
      )
    ),
  request_pathname text not null
    check (
      length(request_pathname) between 1 and 512
      and left(request_pathname, 1) = '/'
      and position('?' in request_pathname) = 0
      and position('#' in request_pathname) = 0
    ),
  status_code integer not null
    check (status_code between 100 and 599),
  error_category text not null
    check (
      error_category in (
        'none',
        'invalid_path',
        'upstream_4xx',
        'upstream_5xx',
        'upstream_transport_error'
      )
    ),
  client_ip_family text not null
    check (client_ip_family in ('ipv4', 'ipv6', 'missing')),
  geo_city text
    check (geo_city is null or length(geo_city) between 1 and 128),
  geo_region text
    check (geo_region is null or length(geo_region) between 1 and 32),
  geo_country text
    check (geo_country is null or geo_country ~ '^[A-Z]{2}$'),
  geo_postal_code text
    check (geo_postal_code is null or length(geo_postal_code) between 1 and 16),
  vercel_edge_region text
    check (vercel_edge_region is null or length(vercel_edge_region) between 1 and 32),
  stape_trace_id uuid,
  stape_cache_status text
    check (stape_cache_status is null or length(stape_cache_status) between 1 and 128),
  duration_ms integer
    check (duration_ms is null or duration_ms between 0 and 600000),
  deployment_sha text
    check (deployment_sha is null or deployment_sha ~ '^[0-9a-f]{40}$')
);

comment on table governance.sgtm_edge_observations is
  'Privacy-bounded first-party /__sgtm gateway observations captured natively in Vercel (coarse city/region/country geo, HTTP status, error category and Stape trace-id). Raw IP addresses, query strings, click IDs, cookies and request bodies are forbidden.';

create index if not exists sgtm_edge_observations_time_idx
  on governance.sgtm_edge_observations (observed_at desc);

create index if not exists sgtm_edge_observations_errors_idx
  on governance.sgtm_edge_observations (status_code, route_category, observed_at desc)
  where status_code >= 400;

create index if not exists sgtm_edge_observations_geo_idx
  on governance.sgtm_edge_observations (geo_country, geo_city, observed_at desc)
  where geo_country is not null;

create index if not exists sgtm_edge_observations_trace_idx
  on governance.sgtm_edge_observations (stape_trace_id)
  where stape_trace_id is not null;

alter table governance.sgtm_edge_observations enable row level security;
alter table governance.sgtm_edge_observations force row level security;
revoke all on governance.sgtm_edge_observations from public, anon, authenticated;
grant select, insert, delete on governance.sgtm_edge_observations to service_role;

create or replace view governance.sgtm_edge_summary_7d
with (security_invoker = true) as
select
  date_trunc('hour', observed_at) as hour_bucket,
  route_category,
  request_pathname,
  status_code,
  error_category,
  geo_country,
  geo_region,
  geo_city,
  count(*) as request_count,
  round(avg(duration_ms))::integer as avg_duration_ms,
  min(observed_at) as first_seen,
  max(observed_at) as last_seen
from governance.sgtm_edge_observations
where observed_at >= statement_timestamp() - interval '7 days'
group by 1, 2, 3, 4, 5, 6, 7, 8;

revoke all on governance.sgtm_edge_summary_7d from public, anon, authenticated;
grant select on governance.sgtm_edge_summary_7d to service_role;

-- Insert-only RPC supporting either service_role JWT or publishable API key + high-entropy ingest token.
create or replace function public.ingest_sgtm_edge_observations(p_observations jsonb)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  token text;
  jwt_role text;
  inserted integer;
begin
  jwt_role := coalesce(nullif(current_setting('request.jwt.claim.role', true), ''), '');
  token := coalesce(nullif(current_setting('request.headers', true), '')::jsonb ->> 'x-utekos-edge-observation-token', '');

  if jwt_role <> 'service_role' and (
    length(token) <> 43
    or encode(extensions.digest(token, 'sha256'), 'hex') <> 'a77154ab27bf1fdefbc3fefbac92de000b8fa8a08b814c9ff97c5a1440443065'
  ) then
    raise exception using errcode = '42501', message = 'not_authorized';
  end if;

  if jsonb_typeof(p_observations) is distinct from 'array'
    or jsonb_array_length(p_observations) not between 1 and 500
    or octet_length(p_observations::text) > 1024 * 1024 then
    raise exception using errcode = '22023', message = 'invalid_observations';
  end if;

  insert into governance.sgtm_edge_observations (
    observed_at,
    host,
    method,
    route_category,
    request_pathname,
    status_code,
    error_category,
    client_ip_family,
    geo_city,
    geo_region,
    geo_country,
    geo_postal_code,
    vercel_edge_region,
    stape_trace_id,
    stape_cache_status,
    duration_ms,
    deployment_sha
  )
  select
    coalesce(r.observed_at, statement_timestamp()),
    lower(r.host),
    upper(r.method),
    r.route_category,
    r.request_pathname,
    r.status_code,
    r.error_category,
    r.client_ip_family,
    nullif(left(btrim(r.geo_city), 128), ''),
    nullif(left(btrim(r.geo_region), 32), ''),
    case
      when r.geo_country ~ '^[A-Za-z]{2}$' then upper(r.geo_country)
      else null
    end,
    nullif(left(btrim(r.geo_postal_code), 16), ''),
    nullif(left(btrim(r.vercel_edge_region), 32), ''),
    r.stape_trace_id,
    nullif(left(btrim(r.stape_cache_status), 128), ''),
    r.duration_ms,
    case
      when r.deployment_sha ~ '^[0-9a-f]{40}$' then r.deployment_sha
      else null
    end
  from jsonb_to_recordset(p_observations) as r(
    observed_at timestamptz,
    host text,
    method text,
    route_category text,
    request_pathname text,
    status_code integer,
    error_category text,
    client_ip_family text,
    geo_city text,
    geo_region text,
    geo_country text,
    geo_postal_code text,
    vercel_edge_region text,
    stape_trace_id uuid,
    stape_cache_status text,
    duration_ms integer,
    deployment_sha text
  );

  get diagnostics inserted = row_count;
  return inserted;
end;
$$;

revoke all on function public.ingest_sgtm_edge_observations(jsonb) from public, anon, authenticated, service_role;
grant execute on function public.ingest_sgtm_edge_observations(jsonb) to anon, service_role, postgres;

create or replace function governance.purge_sgtm_edge_observations(p_retention_days integer default 90)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  deleted integer;
begin
  if p_retention_days < 1 or p_retention_days > 3650 then
    raise exception using errcode = '22023', message = 'invalid_retention_days';
  end if;

  delete from governance.sgtm_edge_observations
  where observed_at < statement_timestamp() - make_interval(days => p_retention_days);

  get diagnostics deleted = row_count;
  return deleted;
end;
$$;

revoke all on function governance.purge_sgtm_edge_observations(integer) from public, anon, authenticated;
grant execute on function governance.purge_sgtm_edge_observations(integer) to service_role, postgres;
