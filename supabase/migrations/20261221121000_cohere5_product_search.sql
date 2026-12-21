begin;
create table ai_catalog.cohere5_products (
 slug text not null, section text not null, content_hash text not null, revision text not null,
 embedding extensions.vector(1536) not null check (extensions.vector_norm(embedding)>0),
 primary key (slug,section)
);
alter table ai_catalog.cohere5_products enable row level security;
revoke all on ai_catalog.cohere5_products from public,anon,authenticated;
grant select,insert,delete on ai_catalog.cohere5_products to service_role;
create function public.utekos_cohere5_revision() returns text language sql stable security invoker set search_path='' as $$
 select min(revision) from ai_catalog.cohere5_products
$$;
create function public.publish_utekos_cohere5(p_previous text,p_revision text,p_rows jsonb)
returns void language plpgsql security invoker set search_path='' as $$
begin
 perform pg_advisory_xact_lock(hashtextextended('utekos-cohere5',0));
 if p_previous is distinct from public.utekos_cohere5_revision() or p_revision !~ '^[0-9a-f]{64}$'
 or coalesce(jsonb_array_length(p_rows),0)=0 then raise exception 'Invalid or stale release'; end if;
 delete from ai_catalog.cohere5_products;
 insert into ai_catalog.cohere5_products(slug,section,content_hash,revision,embedding)
 select slug,section,content_hash,p_revision,embedding::extensions.vector(1536)
 from jsonb_to_recordset(p_rows) as t(slug text,section text,content_hash text,embedding real[]);
end $$;
create function public.match_utekos_cohere5(p_query extensions.vector(1536), p_text text)
returns table(slug text,cosine_similarity double precision) language sql stable security invoker set search_path='' as $$
 with scored as (
   select p.slug, 1-(p.embedding operator(extensions.<=>) p_query) as similarity,
          ts_rank_cd(d.fts,plainto_tsquery('norwegian',p_text)) as lexical
   from ai_catalog.cohere5_products p join ai_catalog.documents d
    on d.slug=p.slug and d.section=p.section and d.kind='product' and d.content_hash=p.content_hash
 ), products as (
   select s.slug,max(similarity) as sim,max(lexical) as lex from scored s group by s.slug
 ), ranked as (
   select *, 1.35/(60+rank() over(order by sim desc)) +
      case when lex>0 then 1.0/(60+rank() over(order by lex desc)) else 0 end as rrf from products
 )
 select r.slug,r.sim from ranked r order by r.rrf desc,r.sim desc,r.slug limit 8
$$;
revoke all on function public.utekos_cohere5_revision(),public.publish_utekos_cohere5(text,text,jsonb),public.match_utekos_cohere5(extensions.vector,text) from public,anon,authenticated;
grant execute on function public.utekos_cohere5_revision(),public.publish_utekos_cohere5(text,text,jsonb),public.match_utekos_cohere5(extensions.vector,text) to service_role;
commit;
