-- Product records hold GIDs. Variant foreign identifiers use the Shopify numeric suffix.
create or replace view commerce.live_catalog_variants with (security_invoker=true) as
select v.* from commerce.catalog_variants v
join commerce.catalog_products p on p.id=v.product_id and p.shopify_product_id='gid://shopify/Product/'||v.shopify_product_id
where v.shopify_published and v.shopify_synced_at is not null
  and p.catalog_status='ready' and p.handle <> 'utekos-svale'
  and v.shopify_variant_id <> '43959919083768'
  and v.sku is distinct from 'COMFYROBE-FJELLNATT-M'
  and v.feed_overrides->>'public_feed_eligible'='true';
