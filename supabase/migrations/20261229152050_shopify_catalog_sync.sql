-- Shopify supplies price and inventory. Product copy, channel flags, net weights,
-- materials and manual exclusions remain owned by the commerce catalog.
set local lock_timeout = '5s';
alter table commerce.catalog_products add column shopify_catalog_data jsonb;
alter table commerce.catalog_variants
  add column inventory_quantity integer,
  add column online_quantity integer,
  add column inventory_tracked boolean,
  add column shopify_published boolean not null default false,
  add column shopify_catalog_data jsonb,
  add column shopify_synced_at timestamptz,
  alter column sku drop not null,
  add constraint catalog_variant_identity check (sku is not null or gtin is not null);

create table ops.shopify_catalog_events (
  delivery_id text primary key,
  topic text not null,
  received_at timestamptz not null default clock_timestamp(),
  processed_at timestamptz
);
create index shopify_catalog_pending on ops.shopify_catalog_events(received_at) where processed_at is null;
create table ops.shopify_catalog_state (
  singleton boolean primary key default true check (singleton),
  refreshed_at timestamptz,
  product_count int,
  variant_count int,
  -- Keep products awaiting editorial/channel approval private.
  unregistered_products jsonb not null default '[]'
);
insert into ops.shopify_catalog_state(singleton) values (true);
alter table ops.shopify_catalog_events enable row level security;
alter table ops.shopify_catalog_state enable row level security;
revoke all on ops.shopify_catalog_events, ops.shopify_catalog_state from public, anon, authenticated;

-- A single predicate for storefront, feeds and the AI catalog. Never surface
-- an unpublished Shopify variant or revive a manually retired catalog entry.
create view commerce.live_catalog_variants with (security_invoker=true) as
select v.* from commerce.catalog_variants v
join commerce.catalog_products p on p.id=v.product_id and p.shopify_product_id=v.shopify_product_id
where v.shopify_published and v.shopify_synced_at is not null
  and p.catalog_status='ready' and p.handle <> 'utekos-svale'
  and v.shopify_variant_id <> '43959919083768'
  and v.sku is distinct from 'COMFYROBE-FJELLNATT-M'
  and v.feed_overrides->>'public_feed_eligible'='true';
revoke all on commerce.live_catalog_variants from public,anon,authenticated;
grant select on commerce.live_catalog_variants to service_role;

create function public.utekos_storefront_stock() returns jsonb
language sql stable security invoker set search_path=pg_catalog as $$
select coalesce(jsonb_agg(jsonb_build_object(
  'productId',p.shopify_product_id,'id','gid://shopify/ProductVariant/'||v.shopify_variant_id,
  'price',coalesce(v.sale_price_nok,v.price_nok)::text,
  'compareAtPrice',case when v.sale_price_nok is not null then v.price_nok::text end,
  'currency',v.currency,'sku',v.sku,'barcode',v.gtin,
  'quantity',case when v.inventory_tracked then v.online_quantity end,
  'available',v.availability in ('in_stock','backorder','preorder'),
  'syncedAt',v.shopify_synced_at
) order by v.shopify_variant_id),'[]'::jsonb)
from commerce.live_catalog_variants v join commerce.catalog_products p on p.id=v.product_id
where p.channel_flags->>'storefront'='true'
$$;
revoke all on function public.utekos_storefront_stock() from public,anon,authenticated;
grant execute on function public.utekos_storefront_stock() to service_role;
