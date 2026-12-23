'use strict';
const {randomUUID}=require('node:crypto'),{readFile}=require('node:fs/promises'),path=require('node:path'),{PGlite}=require('@electric-sql/pglite');
const {createPersonalFoodService}=require('../../server/personal-food-service.cjs');
const {createPilotDiary}=require('../../../nutrika/application/pilot-diary.cjs');
const {supabaseDiaryStore}=require('../../server/supabase-diary-store.cjs');
// Reuses the existing disposable identity/Diary migrations and authenticated services.
async function fixture(t,{search=false}={}){
 const db=new PGlite();t.after(()=>db.close());
 await db.exec(`create role anon nologin; create role authenticated nologin; create role authenticator nologin; create role service_role nologin bypassrls;
 create schema auth; create table auth.users(id uuid primary key);
 create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
 grant usage on schema auth,public to anon,authenticated; grant execute on function auth.uid() to anon,authenticated;`);
 for(const f of ['migrations/202609290001_identity.sql','migrations/202609290002_authorization.sql','migrations/202610170005_manual_macros.sql','activation-drafts/complex-macros.sql','activation-drafts/complex-diary.sql','activation-drafts/complex-personal-foods.sql','activation-drafts/complex-label-products.sql'])await db.exec(await readFile(path.join(__dirname,'../..',f),'utf8'));
 if(search)await db.exec(await readFile(path.join(__dirname,'../../activation-drafts/complex-label-product-search.sql'),'utf8'));
 const rpc=(actor,sql,args=[])=>db.transaction(async tx=>{await tx.exec('set local role authenticated');await tx.query("select set_config('request.jwt.claim.sub',$1,true)",[actor]);return (await tx.query(sql,args)).rows[0];});
 const users=[];
 for(let i=0;i<2;i++){
  const coach=randomUUID(),actor=randomUUID();
  for(const id of [coach,actor]){await db.query('insert into auth.users values($1)',[id]);await rpc(id,'select * from public.pilot_ensure_profile()');}
  const gym=await rpc(coach,'select * from public.pilot_create_gym($1)',['Synthetic gym']);
  const cm=await rpc(coach,"select * from public.pilot_set_membership($1,$2,array['OWNER','COACH']::public.pilot_role[],true,1)",[gym.id,coach]);
  const member=await rpc(coach,"select * from public.pilot_set_membership($1,$2,array['CLIENT']::public.pilot_role[],true,0)",[gym.id,actor]);
  const relation=await rpc(coach,'select * from public.pilot_set_coach_client($1,$2,$3,true,0)',[gym.id,cm.id,member.id]);
  const target={gymId:gym.id,clientId:relation.client_id};
  await db.query('insert into pilot_private.complex_macro_scope values($1,$2,$3)',[gym.id,coach,target.clientId]);
  users.push({actor,coach,target});
 }
 const transaction=fn=>db.transaction(async tx=>{await tx.exec('set local role pilot_diary_server');return fn(tx);});
 const verifySession=async token=>users.flatMap(u=>[u.actor,u.coach]).includes(token)?token:null;
 const catalog={list:()=>[]},personalFoods=createPersonalFoodService({transaction,verifySession,catalog});
 const service=createPilotDiary({store:supabaseDiaryStore({transaction,verifySession}),personalFoods,resolveFood:()=>null,newId:randomUUID,now:()=>new Date().toISOString()});
 return {db,users,transaction,personalFoods,service};
}
module.exports={fixture};
