'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),{PGlite}=require('@electric-sql/pglite');
const {apply,SQL_HASH}=require('../scripts/busqueda-etiquetas/aplicar.cjs');
async function fixture(t){
 const db=new PGlite();t.after(()=>db.close());
 await db.exec(`create role anon nologin;create role authenticated nologin;create role service_role nologin bypassrls;create role pilot_diary_server nologin;
 create schema pilot_private;grant usage on schema pilot_private to pilot_diary_server;
 create table pilot_private.complex_macro_scope(id int);alter table pilot_private.complex_macro_scope enable row level security;alter table pilot_private.complex_macro_scope force row level security;
 create function public.pilot_resume_pending_activation() returns void language sql as $$select$$;
 create function pilot_private.personal_food_create(uuid,uuid,uuid,uuid,text,jsonb) returns jsonb language sql as $$select $6$$;
 create function pilot_private.personal_food_resolve(uuid,uuid,uuid,uuid) returns jsonb language sql as $$select null::jsonb$$;
 create function pilot_private.diary_authorize(uuid,uuid,uuid) returns void language plpgsql as $$begin raise exception 'OWN_CLIENT_REQUIRED' using errcode='42501'; end$$;`);
 await require('../scripts/etiquetas-compartidas/aplicar.cjs').apply(db,{});
 await db.exec("create function pilot_private.personal_food_name_key(text) returns text language sql immutable as $$select lower($1)$$");
 return db;
}
test('search installer creates exact objects and safely resumes without changing existing products',async t=>{
 const db=await fixture(t),first={};await apply(db,first);
 assert.equal(first.estado,'BASE_PILOTO_CONFIRMADA');assert.equal(first.instalacion,'INSTALADA');assert.equal(first.sqlSha256,SQL_HASH);
 await db.query('insert into pilot_private.pilot_label_products values($1,$2)', ['00000012345678',{fixture:'unchanged'}]);
 const before=await db.query('select * from pilot_private.pilot_label_products');
 const second={};await apply(db,second);assert.equal(second.instalacion,'EXISTENTE');assert.deepEqual(await db.query('select * from pilot_private.pilot_label_products'),before);
});
test('search installer rejects a different project before creating objects',async t=>{
 const db=await fixture(t);await db.query("select set_config('supabase.project_ref','wrong_project',false)");
 await assert.rejects(()=>apply(db,{}),e=>e.safe==='TARGET_MISMATCH');
 assert.equal((await db.query("select to_regprocedure('pilot_private.label_product_search(uuid,uuid,uuid,text[])') value")).rows[0].value,null);
});
test('search installer refuses an altered existing function and does not replace it',async t=>{
 const db=await fixture(t);await apply(db,{});
 await db.exec("create or replace function pilot_private.label_product_search(a uuid,g uuid,c uuid,terms text[]) returns jsonb language plpgsql security definer set search_path='' as $$begin return '[]'::jsonb;end$$");
 await assert.rejects(()=>apply(db,{}),e=>e.safe==='FUNCTION_OR_PERMISSIONS_MISMATCH');
 assert.equal((await db.query("select prosrc from pg_proc where oid='pilot_private.label_product_search(uuid,uuid,uuid,text[])'::regprocedure")).rows[0].prosrc,"begin return '[]'::jsonb;end");
});
