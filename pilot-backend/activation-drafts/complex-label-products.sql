-- Pilot-only candidate. Apply separately with explicit authorization; no backfill.
-- Existing personal-food and Diary permissions/policies are not changed.
begin;
do $$ begin
  if not exists(select 1 from pg_proc p join pg_roles r on r.oid=p.proowner
    where p.oid='pilot_private.personal_food_create(uuid,uuid,uuid,uuid,text,jsonb)'::regprocedure
    and r.rolname=current_user and (r.rolsuper or r.rolbypassrls)) then
    raise exception 'CONTROLLED_OWNER_REQUIRED';
  end if;
end $$;

-- Product data only: no owner, gym, client, inventory or consumption identifiers.
create table pilot_private.pilot_label_products (
  code text not null check(code ~ '^[0-9]{14}$'),
  product jsonb not null check(jsonb_typeof(product)='object' and octet_length(product::text)<=4000),
  primary key(code,product)
);
alter table pilot_private.pilot_label_products enable row level security;
alter table pilot_private.pilot_label_products force row level security;

create function pilot_private.label_product_publish(a uuid,g uuid,c uuid,fid uuid) returns void
language plpgsql security definer set search_path='' as $$
declare f jsonb; code text; product jsonb;
begin
  -- Resolving the caller's own saved food is mandatory. No foreign food may be published.
  f:=pilot_private.personal_food_resolve(a,g,c,fid);
  if f is null or f->'source'->'provenance'->>'kind' is distinct from 'LABEL'
    or f->>'preparationState' is distinct from 'AS_SOLD'
    or f->>'weighingBasis' is distinct from 'AS_SOLD'
    or f->'accountingPolicy'->>'id' is distinct from 'STANDARD'
    or length(btrim(coalesce(f->>'brand',''))) not between 1 and 100
    or jsonb_array_length(f->'barcodes')<>1 then
    raise exception 'LABEL_PRODUCT_REQUIRED' using errcode='23514';
  end if;
  code:=f->'barcodes'->>0;
  if code is null or code !~ '^([0-9]{8}|[0-9]{12,14})$' then
    raise exception 'INVALID_BARCODE' using errcode='23514';
  end if;
  code:=lpad(code,14,'0');
  product:=jsonb_build_object('barcode',code,'displayName',f->'displayName','brand',f->'brand',
    'profile','AS_SOLD','sourceKind','LABEL','sourceReference',coalesce(f->'source'->'provenance'->>'reference','Package label'),
    'referenceQuantity',f->'referenceQuantity','referenceUnit',f->'referenceUnit',
    'kcal',f->'kcal','proteinG',f->'proteinG','carbsG',f->'carbsG','fatG',f->'fatG');
  -- Equal definitions deduplicate; differing labels coexist, never update old copies.
  insert into pilot_private.pilot_label_products values(code,product) on conflict do nothing;
end $$;

create function pilot_private.label_product_lookup(a uuid,g uuid,c uuid,barcode text) returns jsonb
language plpgsql security definer set search_path='' as $$
begin
  perform pilot_private.diary_authorize(a,g,c);
  if barcode is null or barcode !~ '^([0-9]{8}|[0-9]{12,14})$' then
    raise exception 'INVALID_BARCODE' using errcode='23514';
  end if;
  return coalesce((select jsonb_agg(product order by product::text)
    from pilot_private.pilot_label_products where code=lpad(barcode,14,'0')),'[]'::jsonb);
end $$;

-- Strip inherited/default ACLs, including service_role. Server accesses functions only.
do $$ declare x record;t text;begin
 for x in select distinct a.grantee from pg_class c,lateral aclexplode(coalesce(c.relacl,acldefault('r',c.relowner))) a
   where c.oid='pilot_private.pilot_label_products'::regclass and a.grantee<>c.relowner loop
  execute format('revoke all on table pilot_private.pilot_label_products from %s',case when x.grantee=0 then 'PUBLIC' else quote_ident(pg_get_userbyid(x.grantee)) end);
 end loop;
 foreach t in array array['pilot_private.label_product_publish(uuid,uuid,uuid,uuid)','pilot_private.label_product_lookup(uuid,uuid,uuid,text)'] loop
  for x in select distinct a.grantee from pg_proc p,lateral aclexplode(coalesce(p.proacl,acldefault('f',p.proowner))) a where p.oid=t::regprocedure and a.grantee<>p.proowner loop
   execute format('revoke all on function %s from %s',t,case when x.grantee=0 then 'PUBLIC' else quote_ident(pg_get_userbyid(x.grantee)) end);
  end loop;
 end loop;
end $$;
grant execute on function pilot_private.label_product_publish(uuid,uuid,uuid,uuid),
  pilot_private.label_product_lookup(uuid,uuid,uuid,text) to pilot_diary_server;
commit;
