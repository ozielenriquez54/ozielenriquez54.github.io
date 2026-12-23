'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),{randomUUID}=require('node:crypto');
const {readFile}=require('node:fs/promises'),path=require('node:path'),{PGlite}=require('@electric-sql/pglite');
const {createPersonalFoodService}=require('../server/personal-food-service.cjs');
const {createPilotDiary}=require('../../nutrika/application/pilot-diary.cjs');
const {supabaseDiaryStore}=require('../server/supabase-diary-store.cjs');
const {handleDiary}=require('../server/diary-http.cjs');
const {productDraft}=require('../server/barcode-lookup.cjs');

const {fixture}=require('./helpers/shared-label-fixture.cjs');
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
