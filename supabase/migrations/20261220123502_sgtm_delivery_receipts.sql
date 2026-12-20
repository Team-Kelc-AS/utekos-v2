-- Correlate asynchronous sGTM callbacks and the proxy's response without waiting on either.
create table governance.sgtm_trace_links (
  bridge_id uuid primary key,
  stape_trace_id uuid,
  status_code integer not null check (status_code between 100 and 599),
  event_id uuid,
  event_name text check (event_name ~ '^[a-zA-Z][a-zA-Z0-9_]{0,39}$'),
  expected boolean not null,
  observed_at timestamptz not null default now()
);
create index sgtm_link_time_idx on governance.sgtm_trace_links(observed_at);
create index sgtm_link_trace_idx on governance.sgtm_trace_links(stape_trace_id);
create index sgtm_link_event_idx on governance.sgtm_trace_links((event_id::text),event_name);

create table governance.sgtm_tag_receipts (
  bridge_id uuid not null,
  event_id uuid,
  event_name text not null check (event_name ~ '^[a-zA-Z][a-zA-Z0-9_]{0,39}$'),
  tag_status text not null check (tag_status in ('success','failure','exception','timeout','missing','unknown')),
  duration_ms integer not null check (duration_ms between 0 and 600000),
  received_at timestamptz not null default now(),
  unique nulls not distinct (bridge_id,event_id,event_name)
);
create index sgtm_receipt_time_idx on governance.sgtm_tag_receipts(received_at);
create index sgtm_receipt_event_idx on governance.sgtm_tag_receipts((event_id::text),event_name);

create table governance.delivery_alerts (
  id bigint generated always as identity primary key,
  platform text not null,
  issue text not null,
  occurrences integer not null,
  opened_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  resolved_at timestamptz
);
create unique index delivery_one_open_alert on governance.delivery_alerts(platform,issue) where resolved_at is null;
alter table governance.delivery_alerts enable row level security;
alter table governance.sgtm_trace_links enable row level security;
alter table governance.sgtm_tag_receipts enable row level security;
revoke all on governance.delivery_alerts, governance.sgtm_trace_links, governance.sgtm_tag_receipts
  from public, anon, authenticated, service_role;
grant insert on governance.sgtm_trace_links, governance.sgtm_tag_receipts to service_role;

create function public.record_utekos_sgtm_link(
  p_bridge uuid, p_trace uuid, p_status integer, p_event uuid, p_name text, p_expected boolean
) returns void language sql security invoker set search_path = '' as $$
  insert into governance.sgtm_trace_links(bridge_id,stape_trace_id,status_code,event_id,event_name,expected)
  values(p_bridge,p_trace,p_status,p_event,p_name,p_expected) on conflict do nothing;
$$;

create function public.record_utekos_sgtm_tag(
  p_bridge uuid, p_event uuid, p_name text, p_status text, p_ms integer
) returns void language sql security invoker set search_path = '' as $$
  insert into governance.sgtm_tag_receipts(bridge_id,event_id,event_name,tag_status,duration_ms)
  values(p_bridge,p_event,p_name,p_status,p_ms) on conflict do nothing;
$$;

-- Opaque and batched events can be identified by the container. Discard conflicting IDs.
create view governance.sgtm_event_traces with (security_invoker=true) as
  select l.event_id::text as event_id,l.event_name,l.stape_trace_id
  from governance.sgtm_trace_links l
  where l.event_id is not null and l.stape_trace_id is not null
  union
  select r.event_id::text,r.event_name,l.stape_trace_id
  from governance.sgtm_tag_receipts r join governance.sgtm_trace_links l using(bridge_id)
  where r.event_id is not null and l.stape_trace_id is not null
    and (l.event_id is null or (l.event_id=r.event_id and l.event_name=r.event_name));

-- One native row per dispatch, even when several incoming requests carried one event.
-- A native event retains its own ledger identity even if it never traversed Stape.
create view governance.platform_delivery_receipts with (security_invoker=true) as
select 'native'::text as source, a.provider as platform, a.id::text as receipt_id,
  a.event_id, a.event_name, e.id as ingress_id, traces.ids as stape_trace_ids,
  a.status, a.response_semantics as evidence, a.http_status, a.latency_ms, a.updated_at as observed_at,
  a.request_id as provider_request_id
from ops.provider_dispatch_attempts a
left join lateral (
  select id from marketing.event_ledger e where e.event_id=a.event_id and e.event_name=a.event_name
  order by e.created_at, e.id limit 1
) e on true
left join lateral (
  select array_agg(t.stape_trace_id order by t.stape_trace_id) as ids
  from governance.sgtm_event_traces t where t.event_id=a.event_id and t.event_name=a.event_name
) traces on true
union all
select 'sgtm_callback','ga4',r.bridge_id::text,coalesce(r.event_id,l.event_id)::text,
  r.event_name, e.id, case when l.stape_trace_id is not null then array[l.stape_trace_id] end,
  r.tag_status, 'tag_execution', null::integer, r.duration_ms, r.received_at, null::text
from governance.sgtm_tag_receipts r
left join governance.sgtm_trace_links l on l.bridge_id=r.bridge_id
  and (l.event_id is null or ((r.event_id is null or l.event_id=r.event_id) and l.event_name=r.event_name))
left join lateral (
  select id from marketing.event_ledger e where e.event_id=coalesce(r.event_id,l.event_id)::text
    and e.event_name=r.event_name order by e.created_at, e.id limit 1
) e on true
union all
select 'stape_import',lower(s.platform_client),s.row_key,null::text,s.event_name,null::uuid,
  case when s.trace_id is not null then array[s.trace_id] end,
  case when s.status_code between 200 and 299 then 'http_success'
       when s.status_code >= 400 then 'http_error' else 'unknown' end,
  'outgoing_http',s.status_code,null::integer,s.observed_at,null::text
from governance.stape_request_logs s where s.direction='outgoing';
revoke all on governance.sgtm_event_traces, governance.platform_delivery_receipts
  from public,anon,authenticated,service_role;

-- Service callers receive aggregate transitions only. The private function can read the
-- existing ledger without giving PostgREST clients access to provider payloads or PII.
create function governance.check_utekos_delivery_health() returns jsonb
language plpgsql security definer set search_path = '' set statement_timeout = '15s' as $$
declare
  cutoff timestamptz := now() - interval '30 minutes';
  grace timestamptz := now() - interval '5 minutes';
  changes jsonb := '[]'::jsonb;
  item jsonb;
begin
  perform pg_advisory_xact_lock(hashtextextended('utekos.delivery.health',0));
  with recent_links as materialized (
    select * from governance.sgtm_trace_links where observed_at >= cutoff
  ), recent_tags as materialized (
    select * from governance.sgtm_tag_receipts where received_at >= cutoff
  ), problems(platform,issue) as (
    select a.provider,'delivery_failed'
    from ops.provider_dispatch_attempts a
    where a.provider in ('google','meta','microsoft_uet','pinterest','snapchat','openai_ads')
      and a.status in ('failed','dead_lettered','succeeded','accepted_unverified')
      and (a.status in ('failed','dead_lettered') or a.http_status >= 400) and a.updated_at >= cutoff
    union all
    select a.provider,'dispatch_overdue'
    from ops.provider_dispatch_attempts a
    where a.provider in ('google','meta','microsoft_uet','pinterest','snapchat','openai_ads')
      and a.status in ('pending','processing','retry_scheduled')
      and coalesce(a.next_attempt_at,a.updated_at) < grace
    union all
    select 'sgtm','upstream_http_error' from governance.sgtm_edge_observations
      where observed_at >= cutoff and status_code >= 500
    union all
    select 'ga4','tag_' || tag_status from recent_tags where tag_status <> 'success'
    union all
    select 'ga4','missing_receipt' from recent_links l
      where l.expected and l.observed_at < grace and l.status_code between 200 and 299
        and not exists (select from governance.sgtm_tag_receipts r where r.bridge_id=l.bridge_id)
    union all
    select 'ga4','missing_trace' from recent_tags r
      left join governance.sgtm_trace_links l using(bridge_id)
      where r.received_at < grace and (l.stape_trace_id is null or not exists (
        select from governance.sgtm_edge_observations e where e.stape_trace_id=l.stape_trace_id))
    union all
    select 'ga4','event_mismatch' from recent_tags r join recent_links l using(bridge_id)
      where l.event_id is not null and (l.event_name<>r.event_name or l.event_id<>r.event_id)
    union all
    -- A fallback for opaque traffic: multiple successful POSTs but no callbacks at all.
    select 'ga4','callback_silent'
      where not exists (select from recent_tags)
        and (select count(*) from governance.sgtm_edge_observations e
             join recent_links l using(stape_trace_id)
             where e.method='POST' and e.status_code between 200 and 299
             and e.route_category in ('collect','other','data','fps') and e.observed_at < grace
             and (l.event_name is null or l.expected)) >= 5
  ), totals as materialized (
    select platform,issue,count(*)::integer as n from problems group by 1,2
  ), updated as (
    update governance.delivery_alerts a set last_seen_at=now(), occurrences=t.n
    from totals t where a.resolved_at is null and a.platform=t.platform and a.issue=t.issue
  ), opened as (
    insert into governance.delivery_alerts(platform,issue,occurrences)
    select t.platform,t.issue,t.n from totals t
    where not exists (select from governance.delivery_alerts a
      where a.platform=t.platform and a.issue=t.issue and a.resolved_at is null)
    returning platform,issue,'open'::text as state,occurrences
  ), closed as (
    update governance.delivery_alerts a set resolved_at=now()
    where a.resolved_at is null and not exists (
      select from totals t where t.platform=a.platform and t.issue=a.issue)
    returning platform,issue,'resolved'::text as state,0 as occurrences
  )
  select coalesce(jsonb_agg(to_jsonb(c)),'[]'::jsonb) into changes
  from (select * from opened union all select * from closed) c;
  for item in select * from jsonb_array_elements(changes) loop
    perform pg_notify('utekos_delivery_alerts',item::text);
  end loop;
  delete from governance.sgtm_tag_receipts where received_at < now()-interval '30 days';
  delete from governance.sgtm_trace_links where observed_at < now()-interval '30 days';
  delete from governance.delivery_alerts where resolved_at < now()-interval '90 days';
  return jsonb_build_object('changes',changes,'openCount',
    (select count(*) from governance.delivery_alerts where resolved_at is null));
end;
$$;

create function public.check_utekos_delivery_health() returns jsonb
language sql security invoker set search_path = '' as $$
  select governance.check_utekos_delivery_health();
$$;
revoke all on function public.record_utekos_sgtm_link(uuid,uuid,integer,uuid,text,boolean),
  public.record_utekos_sgtm_tag(uuid,uuid,text,text,integer),
  governance.check_utekos_delivery_health(),public.check_utekos_delivery_health()
  from public,anon,authenticated;
grant execute on function public.record_utekos_sgtm_link(uuid,uuid,integer,uuid,text,boolean),
  public.record_utekos_sgtm_tag(uuid,uuid,text,text,integer),
  governance.check_utekos_delivery_health(),public.check_utekos_delivery_health() to service_role;
notify pgrst, 'reload schema';
