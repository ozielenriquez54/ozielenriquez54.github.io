'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {fixture}=require('./helpers/shared-label-fixture.cjs');
const {handleDiary}=require('../server/diary-http.cjs');
const search=require('../../nutrika/pilot-product-search.js');
const label={barcode:'123456789012',brand:'Northern Forest',displayName:'Organic Maple Syrup',profile:'AS_SOLD',referenceQuantity:30,referenceUnit:'ml',kcal:80,proteinG:0,carbsG:20,fatG:0,sourceKind:'LABEL',sourceReference:'Package label',shareLabel:true};
test('shared name search across clients and languages preserves private scope and product data',async t=>{
 const {db,users:[a,b],personalFoods,service,transaction}=await fixture(t,{search:true});
 const food=await personalFoods.create(a.actor,a.target,label);
 await personalFoods.create(a.actor,a.target,{...label,barcode:'123456789013',displayName:'Private Maple Syrup',shareLabel:false});
 await personalFoods.create(a.actor,a.target,{...label,barcode:'123456789014',displayName:'Miel de maple',brand:'Otra marca',referenceQuantity:25,referenceUnit:'g'});
 const before=await service.read(b.actor,b.target,'2026-12-21');
 await t.test('finds shared labels by English Spanish accents brand and combined words; no private foods or writes',async()=>{
  for(const q of ['maple syrup','miel de maple','JARABE DE ÁRCE','Northern Forest','northern miel de maple']){
   const result=await service.searchLabels(b.actor,b.target,q);assert.ok(result.items.some(d=>d.displayName===label.displayName),q);
   assert.ok(!result.items.some(d=>d.displayName==='Private Maple Syrup'));
   const d=result.items.find(d=>d.displayName===label.displayName);
   for(const k of ['brand','sourceReference','referenceQuantity','referenceUnit','kcal','proteinG','carbsG','fatG'])assert.equal(d[k],label[k]);
   for(const id of [a.actor,a.target.gymId,a.target.clientId,food.foodId])assert.ok(!JSON.stringify(result).includes(id));
  }
  assert.deepEqual(await personalFoods.list(b.actor,b.target),[]);assert.deepEqual(await service.read(b.actor,b.target,'2026-12-21'),before);
  assert.equal((await service.searchLabels(b.actor,b.target,'not present')).items.length,0);
  assert.ok(search.matches({displayName:'Maple syrup',brand:'Northern Forest'},'MÍEL de maple'));
 });
 await t.test('HTTP authorizes target and rejects cross-site, invalid queries and anonymous access',async()=>{
  const request=async(target,headers={},q='maple syrup')=>{let status,data;await handleDiary({url:'/api/diary/label-search?'+new URLSearchParams({...target,q}),method:'GET',headers:{host:'localhost',authorization:'Bearer '+b.actor,...headers}},{writeHead:s=>status=s,end:s=>data=JSON.parse(s)},service,'http://localhost');return {status,data};};
  assert.equal((await request(b.target)).status,200);
  assert.equal((await request(a.target)).status,400);
  assert.equal((await request(b.target,{'sec-fetch-site':'cross-site'})).status,400);
  assert.equal((await request(b.target,{authorization:''})).status,400);
  assert.equal((await request(b.target,{},'a'.repeat(81))).status,400);
  assert.equal((await request(b.target,{},'')).status,400);
  await assert.rejects(()=>transaction(tx=>tx.query('select * from pilot_private.pilot_label_products')),/permission denied/);
  assert.equal((await service.searchLabels(b.actor,b.target,"' OR 1=1 --")).items.length,0);
 });
 await t.test('bounded deterministic results preserve variants and support saving an own copy',async()=>{
  for(let i=0;i<21;i++)await personalFoods.create(a.actor,a.target,{...label,barcode:String(200000000000+i),displayName:'Maple syrup '+String(i).padStart(2,'0')});
  const result=await service.searchLabels(b.actor,b.target,'maple syrup');assert.equal(result.items.length,20);assert.equal(result.hasMore,true);
  assert.deepEqual(await service.searchLabels(b.actor,b.target,'maple syrup'),result);
  const chosen=(await service.searchLabels(b.actor,b.target,'Northern Organic')).items[0];
  const saved=await personalFoods.create(b.actor,b.target,{...chosen,shareLabel:true});assert.equal(saved.createdBy,b.actor);assert.equal(saved.referenceQuantity,30);
  assert.equal((await service.lookupLabel(b.actor,b.target,label.barcode)).status,'FOUND');
  assert.deepEqual(await service.read(b.actor,b.target,'2026-12-21'),before);
  assert.ok((await db.query("select has_function_privilege('anon','pilot_private.label_product_search(uuid,uuid,uuid,text[])','execute') allowed")).rows[0].allowed===false);
 });
});
