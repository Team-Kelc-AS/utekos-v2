-- Only the server can publish a catalog. No private schema needs to be exposed in PostgREST.
create table ai_catalog.publication (
  singleton boolean primary key default true check (singleton),
  fingerprint text not null check (fingerprint ~ '^[a-f0-9]{64}$'),
  active_variants text[] not null,
  published_at timestamptz not null default now()
);
alter table ai_catalog.publication enable row level security;
alter table ai_catalog.publication force row level security;
revoke all on ai_catalog.publication from public, anon, authenticated;
grant select, insert, update on ai_catalog.publication to service_role;
create policy publication_service on ai_catalog.publication for all to service_role using (true) with check (true);
grant usage on sequence ai_catalog.documents_id_seq to service_role;

create function public.utekos_catalog_state() returns jsonb
language sql stable security invoker set search_path = pg_catalog as $$
  select jsonb_build_object(
    'fingerprint', (select fingerprint from ai_catalog.publication),
    'documents', (select count(*) from ai_catalog.documents),
    'benchmarks', (select count(embedding) from ai_catalog.benchmark_queries),
    'products', (select count(*) from commerce.catalog_products where problem_scenario_embedding is not null
      and spec_systemcard_embedding is not null and channel_feed_embedding is not null),
    'qna', (select coalesce(jsonb_agg(jsonb_build_object(
      'id', q.id, 'title', p.title, 'question', q.question, 'answer', q.answer,
      'embedded', q.qna_embedding is not null) order by q.id), '[]'::jsonb)
      from commerce.catalog_qna q left join commerce.catalog_products p on p.id = q.product_id)
  )
$$;

-- Use a positive membership list. Never return costs, private metadata or snapshots of inventory.
create function public.utekos_feed_variants() returns jsonb
language sql stable security invoker set search_path = pg_catalog as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'handle', p.handle, 'productId', p.shopify_product_id, 'variantId', v.shopify_variant_id,
    'sku', v.sku, 'channels', p.channel_flags - 'poas_eligible',
    'material', v.feed_overrides->>'channel_material', 'weightG', v.weight_grams,
    'fillWeightG', v.fill_weight_grams, 'country', v.feed_overrides->>'origin',
    'publishedAt', s.published_at
  ) order by v.shopify_variant_id), '[]'::jsonb)
  from commerce.catalog_variants v join commerce.catalog_products p on p.id = v.product_id
  join ai_catalog.publication s on v.shopify_variant_id = any(s.active_variants)
  where p.catalog_status = 'ready' and p.handle not in ('utekos-svale','gavekort')
    and v.shopify_variant_id <> '43959919083768' and v.sku <> 'COMFYROBE-FJELLNATT-M'
$$;

-- A failed batch leaves the previous publication usable. Serialize writers and reject stale input.
create function public.publish_utekos_catalog(payload jsonb) returns jsonb
language plpgsql security invoker set search_path = pg_catalog, extensions as $$
declare
  item jsonb;
  variant jsonb;
  pid uuid;
  ids text[] := '{}';
  previous text;
  hit record;
begin
  perform pg_advisory_xact_lock(hashtext('utekos:catalog:publish'));
  select fingerprint into previous from ai_catalog.publication;
  if previous is distinct from payload->>'previous' then
    raise exception 'Catalog changed during embedding. Retry with current data.';
  end if;
  if coalesce(jsonb_array_length(payload->'products'),0) = 0
    or coalesce(jsonb_array_length(payload->'documents'),0) = 0
    or coalesce(jsonb_array_length(payload->'benchmarks'),0) = 0
    or jsonb_array_length(payload->'qna') is distinct from (select count(*) from commerce.catalog_qna)
  then raise exception 'Incomplete catalog'; end if;

  for item in select value from jsonb_array_elements(payload->'products') loop
    update commerce.catalog_products set
      title = item->>'title', subtitle = item->>'subtitle',
      channel_flags = channel_flags || (item->'channels'),
      problem_scenario_embedding = extensions.l2_normalize((item->>'scenario')::extensions.vector(768)),
      spec_systemcard_embedding = extensions.l2_normalize((item->>'spec')::extensions.vector(768)),
      channel_feed_embedding = extensions.l2_normalize((item->>'feed')::extensions.vector(768)),
      updated_at = now()
    where handle = item->>'handle' and shopify_product_id = item->>'productId' and catalog_status = 'ready'
    returning id into strict pid;

    for variant in select value from jsonb_array_elements(item->'variants') loop
      update commerce.catalog_variants set
        weight_grams = (variant->>'weightG')::int, fill_weight_grams = (variant->>'fillWeightG')::int,
        feed_overrides = feed_overrides || jsonb_build_object(
          'origin', item->>'country', 'channel_material', item->>'material',
          'public_feed_eligible', (variant->>'eligible')::boolean), updated_at = now()
      where product_id = pid and shopify_variant_id = variant->>'id' and sku = variant->>'sku';
      if not found then raise exception 'Unknown commerce variant %', variant->>'id'; end if;
      if (variant->>'eligible')::boolean then ids := array_append(ids, variant->>'id'); end if;
    end loop;
  end loop;
  if cardinality(ids) = 0 then raise exception 'Empty variant list'; end if;

  for item in select value from jsonb_array_elements(payload->'qna') loop
    update commerce.catalog_qna set qna_embedding = extensions.l2_normalize((item->>'vector')::extensions.vector(768))
    where id = (item->>'id')::uuid and question = item->>'question' and answer = item->>'answer';
    if not found then raise exception 'Q&A changed during indexing'; end if;
  end loop;

  for item in select value from jsonb_array_elements(payload->'documents') loop
    perform ai_catalog.upsert_document(item->>'slug',item->>'section',item->>'kind',item->>'url',
      item->>'title',item->>'content',(item->'metadata') || '{"source":"utekos-v2"}'::jsonb,
      item->>'contentHash',(item->>'vector')::extensions.vector(768));
  end loop;
  -- Only retire documents owned by this importer.
  delete from ai_catalog.documents d where d.metadata->>'source' = 'utekos-v2' and not exists (
    select 1 from jsonb_array_elements(payload->'documents') doc
    where d.slug = doc->>'slug' and d.section = doc->>'section'
  );

  for item in select value from jsonb_array_elements(payload->'benchmarks') loop
    select * into hit from ai_catalog.match_documents_hybrid(item->>'query',(item->>'vector')::extensions.vector(768),8)
      limit 1;
    insert into ai_catalog.benchmark_queries(query_key,cluster,query_text,expected_handles,embedding,
      top_slug,top_url,top_similarity,evaluated_at)
    values(item->>'key',item->>'cluster',item->>'query',array(select jsonb_array_elements_text(item->'expectedSlugs')),
      extensions.l2_normalize((item->>'vector')::extensions.vector(768)),hit.slug,hit.url,hit.cosine_similarity,now())
    on conflict(query_key) do update set cluster=excluded.cluster, query_text=excluded.query_text,
      expected_handles=excluded.expected_handles,embedding=excluded.embedding,top_slug=excluded.top_slug,
      top_url=excluded.top_url,top_similarity=excluded.top_similarity,evaluated_at=now();
  end loop;
  insert into ai_catalog.publication(singleton,fingerprint,active_variants)
    values (true,payload->>'fingerprint',ids)
    on conflict(singleton) do update set fingerprint=excluded.fingerprint,
      active_variants=excluded.active_variants,published_at=now();
  return jsonb_build_object('documents',jsonb_array_length(payload->'documents'),
    'benchmarks',jsonb_array_length(payload->'benchmarks'),'variants',cardinality(ids),
    'products',jsonb_array_length(payload->'products'),'qna',jsonb_array_length(payload->'qna'));
end;
$$;

revoke all on function public.utekos_catalog_state(), public.utekos_feed_variants(),
  public.publish_utekos_catalog(jsonb) from public, anon, authenticated;
grant execute on function public.utekos_catalog_state(), public.utekos_feed_variants(),
  public.publish_utekos_catalog(jsonb) to service_role;
