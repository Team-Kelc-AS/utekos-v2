-- Keep the chunk-level search for diagnostics and rank one section per destination.
alter function ai_catalog.match_documents_hybrid(text, extensions.vector, integer, text, double precision, double precision, integer)
  rename to rank_document_sections;

create function ai_catalog.match_documents_hybrid(
  p_query_text text, p_query_embedding extensions.vector(768), p_match_count integer default 8,
  p_filter_kind text default null, p_full_text_weight double precision default 1.0,
  p_semantic_weight double precision default 1.35, p_rrf_k integer default 60
)
returns table (
  slug text, section text, kind text, url text, title text, content text, metadata jsonb,
  cosine_similarity double precision, rrf_score double precision
)
language sql stable security invoker set search_path = pg_catalog, extensions as $$
  with best as (
    select distinct on (m.slug) m.*
    from ai_catalog.rank_document_sections(
      p_query_text, p_query_embedding, greatest(24, p_match_count), p_filter_kind,
      p_full_text_weight, p_semantic_weight, p_rrf_k
    ) m
    order by m.slug, m.rrf_score desc, m.cosine_similarity desc, m.section
  )
  select * from best
  order by best.cosine_similarity + 2 * best.rrf_score +
    case when best.kind = 'product' and p_filter_kind is null then 0.08 else 0 end desc,
    best.slug
  limit least(greatest(coalesce(p_match_count, 8), 1), 50)
$$;
revoke all on function ai_catalog.match_documents_hybrid(text, extensions.vector, integer, text, double precision, double precision, integer) from public;
grant execute on function ai_catalog.match_documents_hybrid(text, extensions.vector, integer, text, double precision, double precision, integer) to anon, authenticated, service_role;

update ai_catalog.benchmark_queries q set (top_slug,top_url,top_similarity,evaluated_at) = (
  select h.slug,h.url,h.cosine_similarity,now()
  from ai_catalog.match_documents_hybrid(q.query_text,q.embedding,1) h
) where q.embedding is not null;
