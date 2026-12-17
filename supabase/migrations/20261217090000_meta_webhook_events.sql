-- Shared private inbox for Meta webhooks received by utekos.no route handlers (one row per change).
-- WhatsApp keeps public.whatsapp_webhook_receipts and ad_account keeps the backend's meta_ads_webhook_*
-- tables; this inbox is for the other topics, starting with catalog. A successful insert is required
-- before acknowledging Meta. occurred_at is Meta's entry.time when present, otherwise the receive time,
-- so custom time-range queries use one indexed column.
create table public.meta_webhook_events (
  event_key text primary key check (event_key ~ '^[a-f0-9]{64}$'),
  app_id text not null check (app_id ~ '^[0-9]{1,32}$'),
  object text not null check (object ~ '^[a-z_]{1,64}$'),
  field text not null check (field ~ '^[a-z0-9_]{1,64}$'),
  object_id text check (object_id is null or object_id ~ '^[0-9A-Za-z_.:-]{1,64}$'),
  occurred_at timestamptz not null,
  received_at timestamptz not null default now(),
  payload jsonb not null check (jsonb_typeof(payload) = 'object')
);
alter table public.meta_webhook_events enable row level security;
revoke all on public.meta_webhook_events from public, anon, authenticated, service_role;
grant select, insert, delete on public.meta_webhook_events to service_role;
create index meta_webhook_events_topic_time_idx on public.meta_webhook_events (object, field, occurred_at);
create index meta_webhook_events_object_time_idx on public.meta_webhook_events (object_id, occurred_at);
create index meta_webhook_events_received_at_idx on public.meta_webhook_events (received_at);
comment on table public.meta_webhook_events is
  'Private signed Meta webhook inbox, one row per change. Some topics can contain customer data; no browser access, service role only. No automated processing or expiry.';

-- Only this secret-authenticated RPC can insert rows with a publishable API key.
create function public.ingest_meta_webhook_events(p_events jsonb)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  token text;
  inserted integer;
begin
  token := coalesce(nullif(current_setting('request.headers', true), '')::jsonb ->> 'x-utekos-meta-webhook-token', '');
  if length(token) <> 43 or encode(extensions.digest(token, 'sha256'), 'hex') <> 'a77154ab27bf1fdefbc3fefbac92de000b8fa8a08b814c9ff97c5a1440443065' then
    raise exception using errcode = '42501', message = 'not_authorized';
  end if;
  if jsonb_typeof(p_events) is distinct from 'array'
    or jsonb_array_length(p_events) not between 1 and 1000
    or octet_length(p_events::text) > 8 * 1024 * 1024 then
    raise exception using errcode = '22023', message = 'invalid_events';
  end if;
  insert into public.meta_webhook_events(event_key, app_id, object, field, object_id, occurred_at, payload)
  select r.event_key, r.app_id, r.object, r.field, r.object_id, coalesce(r.occurred_at, now()), r.payload
  from jsonb_to_recordset(p_events)
    as r(event_key text, app_id text, object text, field text, object_id text, occurred_at timestamptz, payload jsonb)
  on conflict (event_key) do nothing;
  get diagnostics inserted = row_count;
  return inserted;
end;
$$;
revoke all on function public.ingest_meta_webhook_events(jsonb) from public, anon, authenticated, service_role;
grant execute on function public.ingest_meta_webhook_events(jsonb) to anon;
comment on function public.ingest_meta_webhook_events(jsonb) is
  'Insert-only Meta webhook inbox ingress. Requires dedicated high-entropy header secret. No read or update access.';
