-- Run in the SQL editor. Changes and notifications are rolled back.
begin;
do $test$
begin
  if has_function_privilege('anon','public.check_utekos_delivery_health()', 'EXECUTE')
     or has_function_privilege('authenticated','public.record_utekos_sgtm_tag(uuid,uuid,text,text,integer)','EXECUTE')
     or has_table_privilege('anon','governance.platform_delivery_receipts','SELECT')
  then raise exception 'Unexpected access'; end if;
end;
$test$;
set local role service_role;
select public.record_utekos_sgtm_tag('12345678-1111-4222-8333-123456789010',null,'page_view','timeout',50);
select public.record_utekos_sgtm_tag('12345678-1111-4222-8333-123456789010',null,'page_view','success',100);
select public.record_utekos_sgtm_link('12345678-1111-4222-8333-123456789010',
  '12345678-1111-4222-8333-123456789011',200,'12345678-1111-4222-8333-123456789012','page_view',true);
reset role;
do $test$
declare
  opened jsonb;
  repeated jsonb;
  recovered jsonb;
begin
  if (select count(*) from governance.platform_delivery_receipts
      where source='sgtm_callback' and receipt_id='12345678-1111-4222-8333-123456789010'
      and status='timeout' and http_status is null
      and stape_trace_ids=array['12345678-1111-4222-8333-123456789011'::uuid]) <> 1
  then raise exception 'Race, idempotency or trace mismatch'; end if;
  opened := public.check_utekos_delivery_health();
  repeated := public.check_utekos_delivery_health();
  delete from governance.sgtm_tag_receipts where bridge_id='12345678-1111-4222-8333-123456789010';
  recovered := public.check_utekos_delivery_health();
  if not (opened->'changes' @> '[{"platform":"ga4","issue":"tag_timeout","state":"open"}]')
     or repeated->'changes' <> '[]'::jsonb
     or not (recovered->'changes' @> '[{"platform":"ga4","issue":"tag_timeout","state":"resolved"}]')
  then raise exception 'Alert lifecycle failed'; end if;
end;
$test$;
select 'trace, permissions, deduplication, opening and recovery passed' as checks;
rollback;
