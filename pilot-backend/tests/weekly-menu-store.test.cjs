'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),{Readable}=require('node:stream');
const {createWeeklyMenuStore}=require('../server/weekly-menu-store.cjs');
const {weeklyMenuHandler}=require('../server/weekly-menu-http.cjs');
const {canonical}=require('../../nutrika/persistence/contracts.cjs');
const actor='00000000-0000-4000-8000-000000000001',target={gymId:'00000000-0000-4000-8000-000000000002',clientId:'00000000-0000-4000-8000-000000000003'},targetId='00000000-0000-4000-8000-000000000004';
test('new SQL adapter uses verified actor, exact parameterized contract, and rejects invalid scope before SQL',async()=>{
 const calls=[],transaction=fn=>fn({query:async(sql,args)=>{calls.push({sql,args});return {rows:[{value:{revision:1}}]};}}),store=createWeeklyMenuStore({transaction,verifySession:async t=>t==='valid'?actor:null});
 assert.deepEqual(await store.load('valid',target,'2026-11-30'),{revision:1});assert.deepEqual(calls[0].args,[actor,target.gymId,target.clientId,'2026-11-30']);assert.match(calls[0].sql,/weekly_menu_load\(\$1,\$2,\$3,\$4\)/);
 const snapshot={weekly:true,week:{start:'2026-11-30'},status:'READY',current:{origin:'COACH',targetId}};
 await store.save('valid',target,'2026-11-30',{baseRevision:0,operationId:'retry-same-id',snapshot});assert.deepEqual(calls[1].args,[actor,target.gymId,target.clientId,'2026-11-30',0,'retry-same-id',targetId,canonical(snapshot)]);
 await assert.rejects(store.load('invalid',target,'2026-11-30'),/AUTH_REQUIRED/);await assert.rejects(store.load('valid',{...target,actorId:actor},'2026-11-30'),/INVALID_MENU_SCOPE/);assert.equal(calls.length,2);
});
test('SQL-backed handler survives JSONB key order, preserves revision on load and rejects stale UI selections',async()=>{
 const c=require('../server/real-food-catalog.cjs'),p=c.loadCatalogApprovalPackage(),foods=c.realFoodCatalog(p.registry,undefined,p.profileManifest).list();
 const inventory={foods,items:foods.map(food=>({food,selected:true,favorite:food.foodId==='usda:fdc:171477'}))},current={targetId,origin:'COACH',revision:1,macros:{kcal:2185,proteinG:150,carbsG:250,fatG:65}};
 const reorder=x=>Array.isArray(x)?x.map(reorder):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).reverse().map(k=>[k,reorder(x[k])])):x;
 let saved=null,writes=0,handler;const store={async load(){return saved&&reorder(saved);},async save(t,g,w,c){assert.equal(c.baseRevision,saved?.revision??0);writes++;saved={revision:writes,snapshot:reorder(c.snapshot)};return saved;}};
 const options={store,inventoryService:{read:async()=>inventory},profileService:{read:async()=>({current})},verifySession:async()=>actor,now:()=>new Date('2026-12-01T12:00:00')};handler=weeklyMenuHandler(options);
 const call=async(choices={},baseRevision)=>{const input={...target,choices,...(baseRevision===undefined?{}:{baseRevision})},req=Readable.from([Buffer.from(JSON.stringify(input))]);Object.assign(req,{url:'/api/menu',method:'POST',headers:{origin:'http://local',authorization:'Bearer valid','content-type':'application/json'}});let status,body;await handler(req,{writeHead(s){status=s;},end(s){body=JSON.parse(s);}},'http://local');return {status,...body};};
 const first=await call();assert.equal(first.status,200);assert.equal(writes,1);assert.equal(first.data.storageRevision,1);handler=weeklyMenuHandler(options);assert.deepEqual((await call()).data,first.data);assert.equal(writes,1);
 const alternative=first.data.meals[0].options.find(o=>o.id!==first.data.meals[0].selected.id),choices={BREAKFAST:alternative.id};assert.equal((await call(choices)).status,400);assert.equal((await call(choices,0)).status,400);assert.equal(writes,1);
 const changed=await call(choices,1);assert.equal(changed.status,200);assert.equal(changed.data.storageRevision,2);assert.equal(changed.data.meals[0].selected.id,alternative.id);assert.equal(writes,2);assert.equal((await call(choices,1)).status,400);assert.deepEqual((await call()).data,changed.data);assert.equal(writes,2);
});
test('menu transport includes revision only when supplied by SQL-backed selection',async()=>{
 const {createModel}=require('../../nutrika/pilot-menu.js'),bodies=[];
 const session={user:{id:actor},access_token:'valid'},model=createModel({auth:{getSession:async()=>({data:{session}})}},async(url,init)=>{bodies.push(JSON.parse(init.body));return {ok:true,json:async()=>({data:{}})};},null);
 await model.generate(target);await model.generate(target,{BREAKFAST:'id'},7);assert.equal(Object.hasOwn(bodies[0],'baseRevision'),false);assert.equal(bodies[1].baseRevision,7);
});
