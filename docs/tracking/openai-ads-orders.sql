-- One row per Oslo date and currency. Counts paid orders delivered to OpenAI
-- with a ChatGPT ad click reference (oppref), not exclusive credit. Since
-- 2026-12-14 every eligible order is delivered, so delivery alone is no touch.
-- Revenue is Shopify gross at purchase, before refunds.
select (e.occurred_at at time zone 'Europe/Oslo')::date as paid_date,
       e.payload #>> '{custom_data,currency}' as currency,
       count(*) as paid_orders_with_openai_touch,
       sum((e.payload #>> '{custom_data,value}')::numeric) as gross_revenue,
       count(*) filter (where a.status in ('accepted_unverified','succeeded')
                         and a.http_status between 200 and 299) as api_accepted
from marketing.event_ledger e
join ops.provider_dispatch_attempts a
  on a.event_id = e.event_id and a.event_name = e.event_name
where e.event_name = 'purchase' and a.provider = 'openai_ads'
  and e.occurred_at >= now() - interval '30 days'
  and e.payload ->> 'environment' = 'production'
  and e.payload ->> 'journey_link_reason' = 'linked'
  and e.consent ->> 'marketing' = 'granted'
  and a.skip_reason is null and a.status <> 'skipped_unqualified'
  and (a.response ->> 'clickReferencePresent')::boolean is true
group by 1, 2 order by 1 desc, 2;
