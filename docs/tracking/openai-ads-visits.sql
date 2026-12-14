-- Restricted internal analysis for the same measurement purpose only.
-- Bind $1 to one paid purchase event UUID. Never export the underlying IDs.
-- The browser may be shared. An observed touch is not exclusive attribution.
with paid as (
  select e.payload ->> 'begin_checkout_event_id' as checkout, e.occurred_at as paid_at
    from marketing.event_ledger e
    join ops.provider_dispatch_attempts a using (event_id, event_name)
   where e.event_name = 'purchase' and e.event_id = $1
     and e.occurred_at >= now() - interval '30 days'
     and e.payload ->> 'environment' = 'production'
     and e.payload ->> 'journey_link_reason' = 'linked'
     and a.provider = 'openai_ads' and a.skip_reason is null
     and a.status <> 'skipped_unqualified'
     and (a.response ->> 'clickReferencePresent')::boolean is true
), browser as (
  select c.anonymous_id, p.paid_at
    from paid p join marketing.event_ledger c on c.event_id::text = p.checkout
    join ops.provider_dispatch_attempts a on a.event_id = c.event_id and a.event_name = c.event_name
   where c.event_name = 'begin_checkout' and c.anonymous_id is not null
     and a.provider = 'openai_ads' and a.skip_reason is null
     and a.status <> 'skipped_unqualified'
), signals as (
  select e.occurred_at as at_time, e.event_name, b.paid_at,
         lag(e.occurred_at) over (order by e.occurred_at, e.event_id) as previous_time
    from browser b join marketing.event_ledger e using (anonymous_id)
    join ops.provider_dispatch_attempts a on a.event_id = e.event_id and a.event_name = e.event_name
   where e.event_name in ('page_view','view_item','add_to_cart','begin_checkout')
     and e.payload ->> 'environment' = 'production'
     and e.consent ->> 'marketing' = 'granted'
     and e.occurred_at between now() - interval '30 days' and b.paid_at
     and a.provider = 'openai_ads' and a.skip_reason is null
     and a.status <> 'skipped_unqualified'
), visits as (
  select *, count(*) filter (where previous_time is null or at_time - previous_time >= interval '30 minutes')
       over (order by at_time) as visit_number
    from signals
)
select visit_number, min(at_time) at time zone 'Europe/Oslo' as first_observed,
       max(at_time) at time zone 'Europe/Oslo' as last_observed,
       count(*) filter (where event_name = 'page_view') as page_views,
       max(paid_at) at time zone 'Europe/Oslo' as paid_at
  from visits group by visit_number order by visit_number;
