-- PostgREST connects as authenticator, which preloads safeupdate. safeupdate
-- rejects DELETE without WHERE (SQLSTATE 21000, "DELETE requires a WHERE
-- clause"), so every publish failed before the insert and the index stayed empty.
create or replace function public.publish_utekos_cohere5(p_previous text,p_revision text,p_rows jsonb)
returns void language plpgsql security invoker set search_path='' as $$
begin
 perform pg_advisory_xact_lock(hashtextextended('utekos-cohere5',0));
 if p_previous is distinct from public.utekos_cohere5_revision() or p_revision !~ '^[0-9a-f]{64}$'
 or coalesce(jsonb_array_length(p_rows),0)=0 then raise exception 'Invalid or stale release'; end if;
 delete from ai_catalog.cohere5_products where true;
 insert into ai_catalog.cohere5_products(slug,section,content_hash,revision,embedding)
 select slug,section,content_hash,p_revision,embedding::extensions.vector(1536)
 from jsonb_to_recordset(p_rows) as t(slug text,section text,content_hash text,embedding real[]);
end $$;
