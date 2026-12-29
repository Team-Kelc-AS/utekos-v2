-- Keep the read contract independent of the embedding publication and its
-- static list of document IDs. Weight and SKU may be unknown for new sizes.
create or replace function public.utekos_feed_variants() returns jsonb
language sql stable security invoker set search_path = pg_catalog as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'handle', p.handle, 'productId', p.shopify_product_id, 'variantId', v.shopify_variant_id,
    'sku', v.sku, 'channels', p.channel_flags - 'poas_eligible',
    'material', v.feed_overrides->>'channel_material', 'weightG', v.weight_grams,
    'fillWeightG', v.fill_weight_grams, 'country', v.feed_overrides->>'origin',
    'publishedAt', v.shopify_synced_at
  ) order by v.shopify_variant_id), '[]'::jsonb)
  from commerce.live_catalog_variants v join commerce.catalog_products p on p.id = v.product_id
  where p.handle <> 'gavekort'
$$;
revoke all on function public.utekos_feed_variants() from public,anon,authenticated;
grant execute on function public.utekos_feed_variants() to service_role;
