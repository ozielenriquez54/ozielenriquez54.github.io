-- Local candidate: new scoped read function only. No data migration or existing policy changes.
begin;
do $$ begin
 if not exists(select 1 from pg_class c join pg_roles r on r.oid=c.relowner
  where c.oid='pilot_private.pilot_label_products'::regclass and r.rolname=current_user and (r.rolsuper or r.rolbypassrls)) then
  raise exception 'CONTROLLED_OWNER_REQUIRED';
 end if;
end $$;
create function pilot_private.label_product_search(a uuid,g uuid,c uuid,terms text[]) returns jsonb
language plpgsql security definer set search_path='' as $$
begin
 perform pilot_private.diary_authorize(a,g,c);
 if terms is null or cardinality(terms) not between 1 and 12 or exists(
  select 1 from unnest(terms) term where term is null or length(term) not between 2 and 80 or term !~ '^[a-z0-9]+( [a-z0-9]+)*$') then
  raise exception 'INVALID_LABEL_SEARCH' using errcode='23514';
 end if;
 return coalesce((select jsonb_agg(product order by product->>'displayName',product::text) from (
  select p.product from pilot_private.pilot_label_products p
  where exists(select 1 from unnest(terms) term where not exists(
   select 1 from unnest(string_to_array(term,' ')) word
   where strpos(pilot_private.personal_food_name_key(concat(p.product->>'displayName',' ',p.product->>'brand')),word)=0))
  order by p.product->>'displayName',p.product::text limit 21
 ) matches),'[]'::jsonb);
end $$;
do $$ declare x record;begin
 for x in select distinct acl.grantee from pg_proc p,lateral aclexplode(coalesce(p.proacl,acldefault('f',p.proowner))) acl
  where p.oid='pilot_private.label_product_search(uuid,uuid,uuid,text[])'::regprocedure and acl.grantee<>p.proowner loop
  execute format('revoke all on function pilot_private.label_product_search(uuid,uuid,uuid,text[]) from %s',case when x.grantee=0 then 'PUBLIC' else quote_ident(pg_get_userbyid(x.grantee)) end);
 end loop;
end $$;
grant execute on function pilot_private.label_product_search(uuid,uuid,uuid,text[]) to pilot_diary_server;
commit;
