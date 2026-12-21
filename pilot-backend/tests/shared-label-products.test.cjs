'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),{randomUUID}=require('node:crypto');
const {readFile}=require('node:fs/promises'),path=require('node:path'),{PGlite}=require('@electric-sql/pglite');
const {createPersonalFoodService}=require('../server/personal-food-service.cjs');
const {createPilotDiary}=require('../../nutrika/application/pilot-diary.cjs');
const {supabaseDiaryStore}=require('../server/supabase-diary-store.cjs');
const {handleDiary}=require('../server/diary-http.cjs');
const {productDraft}=require('../server/barcode-lookup.cjs');

// Reuses the existing disposable identity/Diary migrations and authenticated services.
async function fixture(t){
 const db=new PGlite();t.after(()=>db.close());
 await db.exec(`create role anon nologin; create role authenticated nologin; create role authenticator nologin; create role service_role nologin bypassrls;
 create schema auth; create table auth.users(id uuid primary key);
 create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
 grant usage on schema auth,public to anon,authenticated; grant execute on function auth.uid() to anon,authenticated;`);
 for(const f of ['migrations/202609290001_identity.sql','migrations/202609290002_authorization.sql','migrations/202610170005_manual_macros.sql','activation-drafts/complex-macros.sql','activation-drafts/complex-diary.sql','activation-drafts/complex-personal-foods.sql','activation-drafts/complex-label-products.sql'])await db.exec(await readFile(path.join(__dirname,'..',f),'utf8'));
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
const label={barcode:'096619480562',brand:'Synthetic Brand',displayName:'Synthetic labelled product',profile:'AS_SOLD',referenceQuantity:32,referenceUnit:'g',kcal:190,proteinG:8,carbsG:7,fatG:16,sourceKind:'LABEL',sourceReference:'Open Food Facts https://world.openfoodfacts.org/product/096619480562',shareLabel:true};

test('shared label reuse: scoped creation, durable lookup, private copies, variants and immutable consumption',async t=>{
 const {db,users:[a,b],transaction,personalFoods,service}=await fixture(t);let created,copy,day;
 await t.test('client saves label without coach approval; another gym reuses metadata only',async()=>{
  created=await personalFoods.create(a.actor,a.target,label);
  assert.equal(created.brand,label.brand);assert.equal(created.validatedBy,null);
  const found=await service.lookupLabel(b.actor,b.target,'0096619480562');
  assert.equal(found.status,'FOUND');const d=found.draft;
  assert.equal(d.brand,label.brand);assert.equal(d.sourceReference,label.sourceReference);assert.equal(d.referenceQuantity,32);assert.equal(d.referenceUnit,'g');
  for(const id of [a.actor,a.target.gymId,a.target.clientId,created.foodId])assert.ok(!JSON.stringify(d).includes(id));
  assert.deepEqual(await personalFoods.list(b.actor,b.target),[]);
  assert.equal(await personalFoods.resolve(b.actor,b.target,created.foodId),null);
  copy=await personalFoods.create(b.actor,b.target,{...d,shareLabel:true});
  assert.notEqual(copy.foodId,created.foodId);assert.equal(copy.createdBy,b.actor);
  assert.equal((await db.query('select count(*)::int n from pilot_private.pilot_label_products')).rows[0].n,1);
  // A new service instance reads persisted data, rather than a process cache.
  const reopened=createPersonalFoodService({transaction,verifySession:async token=>token,catalog:{list:()=>[]}});
  assert.deepEqual(await reopened.lookupLabel(b.actor,b.target,label.barcode),found);
  day=await service.save(b.actor,{...b.target,type:'ADD',operationId:randomUUID(),baseRevision:0,nutritionDate:'2026-12-21',foodId:copy.foodId,mealId:'breakfast',mealType:'BREAKFAST',amount:{kind:'MEASURED',quantity:16,unit:'g',preparationState:'AS_SOLD',weighingBasis:'AS_SOLD'}});
  assert.equal(day.totals.kcal,95);assert.equal(day.totals.proteinG,4);
 });
 await t.test('conflicting labels coexist; existing copies and Diary snapshots stay identical',async()=>{
  await personalFoods.create(a.actor,a.target,{...label,displayName:'Synthetic new package',referenceQuantity:30,kcal:180});
  const result=await service.lookupLabel(b.actor,b.target,label.barcode);
  assert.equal(result.status,'LABEL_VARIANTS');assert.equal(result.drafts.length,2);
  assert.deepEqual(await personalFoods.resolve(b.actor,b.target,copy.foodId),copy);
  assert.deepEqual(await service.read(b.actor,b.target,'2026-12-21'),day);
 });
 await t.test('private/unlabelled foods excluded; foreign scopes, direct table access and coach publication rejected',async()=>{
  await personalFoods.create(a.actor,a.target,{...label,displayName:'Private label',barcode:'12345678',shareLabel:false});
  assert.equal(await service.lookupLabel(b.actor,b.target,'12345678'),null);
  await assert.rejects(()=>personalFoods.create(a.actor,a.target,{...label,displayName:'Manual share',sourceKind:'MANUAL'}),/LABEL_PRODUCT_REQUIRED/);
  await assert.rejects(()=>service.lookupLabel(a.actor,b.target,label.barcode),/OWN_CLIENT_REQUIRED/);
  await assert.rejects(()=>personalFoods.create(a.coach,a.target,{...label,displayName:'Coach share'}),/OWN_CLIENT_REQUIRED/);
  await assert.rejects(()=>transaction(tx=>tx.query('select * from pilot_private.pilot_label_products')),/permission denied/);
  await assert.rejects(()=>transaction(tx=>tx.query('select pilot_private.label_product_publish($1,$2,$3,$4)',[b.actor,b.target.gymId,b.target.clientId,created.foodId])),/LABEL_PRODUCT_REQUIRED/);
 });
 await t.test('HTTP lookup prioritizes own copy then shared label, and never calls external provider for shared data',async()=>{
  const request=async code=>{let status,body;await handleDiary({url:'/api/diary/barcode?'+new URLSearchParams({...b.target,code}),method:'GET',headers:{host:'localhost',authorization:'Bearer '+b.actor}}, {writeHead:s=>status=s,end:s=>body=JSON.parse(s)},service,'http://localhost',()=>assert.fail('External lookup'));assert.equal(status,200);return body.data;};
  assert.equal((await request(label.barcode)).status,'SAVED');
  await personalFoods.create(a.actor,a.target,{...label,displayName:'Shared liquid',barcode:'87654321',referenceQuantity:250,referenceUnit:'ml'});
  const found=await request('87654321');assert.equal(found.status,'FOUND');assert.equal(found.draft.referenceQuantity,250);assert.equal(found.draft.referenceUnit,'ml');
  const off=productDraft({brands:'Synthetic Brand',product_name:'Synthetic',nutriments:{}},label.barcode);assert.equal(off.brand,label.brand);
 });
});
