'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),{Readable}=require('node:stream');
const origin='https://pilot.invalid',target={gymId:'gym',clientId:'client'};
const macros={kcal:2135,proteinG:176,carbsG:225,fatG:59};
const current={origin:'COACH',revision:2,macros},food={foodId:'a',revision:1,displayName:'A'};
const week={start:'2026-12-14',end:'2026-12-20'};
function snapshot(){
 const meals=['BREAKFAST','LUNCH','DINNER','SNACK'].map(meal=>{
  const options=['one','two'].map(id=>({recipeId:id,id,name:[meal+id],steps:[],totals:macros,
   ingredients:[{food,amount:{quantity:100,unit:'g'}}]}));
  return {meal,options,selected:{...options[1],ingredients:[{food,amount:{quantity:125,unit:'g'}}]},missing:[]};
 });
 return {weekly:true,week,current,meals,status:'READY',totals:macros,difference:macros};
}
function service(saved){
 const calls=[],domain=require('../../nutrika/domain/weekly-menu.cjs');
 const mod={exports:{}};
 const source=fs.readFileSync(require.resolve('../server/weekly-menu-http.cjs'),'utf8');
 const localRequire=require('node:module').createRequire(require.resolve('../server/weekly-menu-http.cjs'));
 new Function('module','require',source)(mod,id=>id.endsWith('/weekly-menu.cjs')?{...domain,
  buildWeeklyMenu(){calls.push('build');throw Error();},chooseWeekly(){calls.push('choose');throw Error();}}:localRequire(id));
 const handle=mod.exports.weeklyMenuHandler({now:()=>new Date(2026,11,15),verifySession:async()=>'actor',
  inventoryService:{read:async()=>({items:[{selected:true,food}],foods:[food]})},profileService:{read:async()=>({current})},
  store:{load:async(token,t,start)=>{calls.push([t,start]);return saved&&{snapshot:saved,revision:9};},save(){calls.push('save');throw Error();}}});
 async function fetch(url,opts){
  const req=Object.assign(Readable.from([Buffer.from(opts.body)]),{method:opts.method,url,headers:{origin,authorization:opts.headers.Authorization,'content-type':opts.headers['Content-Type']}});
  let status,body;
  await handle(req,{writeHead(s){status=s;},end(v){body=JSON.parse(v);}},origin);
  return {ok:status===200,json:async()=>body};
 }
 return {calls,fetch};
}
function element(tag){
 return {tag,children:[],style:{},dataset:{},parentElement:{},append(...nodes){this.children.push(...nodes);},
  replaceChildren(...nodes){this.children=nodes;},setAttribute(k,v){this[k]=v;},addEventListener(k,v){this[k]=v;}};
}
const all=e=>[e,...e.children.flatMap(all)];
const settle=()=>new Promise(resolve=>setImmediate(resolve));
async function page(fetch,tab='menu',lang='es'){
 const nodes={},doc={createElement:element,documentElement:{},querySelectorAll:()=>[],getElementById:id=>nodes[id]??=element(id)};
 const client={auth:{getSession:async()=>({data:{session:{user:{id:'actor'},access_token:'token'}}})}};
 const stub={foodLabel:f=>f.displayName,mount:()=>({clear(){},refresh(){},show(){},revalidate(){}}),createModel:()=>({invalidate(){},list:async()=>[{...target}]})};
 const ctx=vm.createContext({document:doc,fetch,AbortSignal,sessionStorage:{getItem:()=>tab,setItem(){}},scrollY:350,scrollTo({top}){ctx.scrollY=top;},
  PilotClientI18n:{getLang:()=>lang,t:()=>''}});
 for(const name of ['MacrosService','ProfileService','ProfileUI','Reviews','Inventory','TrackingUI','TrackingService','ClientHomeUI','DiaryUI','DiaryService'])ctx['Pilot'+name]=stub;
 for(const file of ['shell','menu','journey'])vm.runInContext(fs.readFileSync(require.resolve('../../nutrika/pilot-'+(file==='menu'?'':'client-')+file+'.js'),'utf8'),ctx);
 const journey=ctx.PilotClientJourney.mount({client,role:'CLIENT'});
 await journey.refresh();
 const root=nodes['menu-root'];
 return {ctx,journey,root,find:text=>all(root).find(e=>e.textContent?.includes(text))};
}
test('tab entry and reload restore saved selection, quantities and limited variety without writes',async()=>{
 const saved=snapshot(),s=service(saved),p=await page(s.fetch,'plan');
 assert.equal(s.calls.length,0);
 p.ctx.PilotClientShell.showTab('menu');
 assert.ok(p.find('Consultando'));
 await settle();
 const card=p.find('BREAKFASTtwo');
 assert.ok(card);
 p.ctx.scrollY=465;p.ctx.PilotClientShell.showTab('menu');await settle();
 assert.equal(p.find('BREAKFASTtwo'),card);assert.equal(p.ctx.scrollY,465);
 const restored=await page(s.fetch);await settle();
 for(const view of [p,restored]){
  assert.ok(view.find('Variedad limitada'));
  const selected=all(view.root).filter(e=>e.className?.includes('is-selected'));
  assert.equal(selected.length,4);
  for(const c of selected){assert.equal(c['data-recipe'],'two');assert.ok(all(c).some(e=>e.textContent?.includes('125 g')));}
 }
 assert.deepEqual(s.calls,Array(3).fill([target,week.start]));
});
test('empty week only offers explicit generation, including after revalidation',async()=>{
 const s=service(null),p=await page(s.fetch);await settle();await p.journey.refresh();await settle();
 assert.ok(p.find('Generar menú'));assert.deepEqual(s.calls,[[target,week.start]]);
});
test('incompatible or failed reads cannot generate or expose the saved week',async()=>{
 const s=service({...snapshot(),current:{...current,revision:1}});
 const p=await page(s.fetch);await settle();
 assert.ok(p.find('Cambió la prescripción'));assert.ok(!p.find('Generar menú'));
 assert.deepEqual(s.calls,[[target,week.start]]);
 const failed=await page(async()=>{throw Error();});await settle();
 assert.ok(failed.find('Volver a consultar'));assert.ok(!failed.find('Generar menú'));
});
test('late read after changing user or gym is discarded',async()=>{
 const ui=require('../../nutrika/pilot-menu.js'),root=element('div');
 let finish;
 const menu=ui.mount(root,{document:{createElement:element},model:{invalidate(){},read:()=>new Promise(r=>{finish=r;})}});
 menu.show(target);const pending=menu.open();menu.clear();menu.show({...target,gymId:'other'});
 finish(snapshot());await pending;
 assert.ok(!all(root).some(e=>e.className?.includes('is-selected')));
});

test('opening during session revalidation waits for scope and reads once',async()=>{
 const s=service(snapshot()),p=await page(s.fetch);await settle();
 p.ctx.PilotClientShell.showTab('plan');
 const refreshing=p.journey.refresh();
 p.ctx.PilotClientShell.showTab('menu');
 await refreshing;await settle();
 assert.ok(p.find('BREAKFASTtwo'));
 assert.deepEqual(s.calls,[[target,week.start],[target,week.start]]);
});

test('expand saved 1592 weekly menu explicitly from 9 to 13 foods without replacing selections',async()=>{
 const c=require('../server/real-food-catalog.cjs'),pack=c.loadCatalogApprovalPackage();
 const foods=c.realFoodCatalog(pack.registry,undefined,pack.profileManifest).list();
 const ids=new Set([170894,167762,170567,171477,168877,170379,171413,173944,173806]);
 const goal={kcal:1592,proteinG:130,carbsG:160,fatG:48};
 const {valid}=require('../../nutrika/domain/weekly-menu.cjs');
 let saved=null,writes=0;
 const handler=require('../server/weekly-menu-http.cjs').weeklyMenuHandler({
  now:()=>new Date(2026,11,16),verifySession:async()=>'actor',
  profileService:{read:async()=>({current:{...current,macros:goal}})},
  inventoryService:{read:async()=>({foods,items:foods.filter(f=>ids.has(+f.foodId.split(':').at(-1))).map(food=>({food,selected:true,favorite:false}))})},
  store:{load:async()=>saved,save:async(token,t,start,{baseRevision,snapshot})=>{
   assert.equal(baseRevision,writes);saved={revision:++writes,snapshot:JSON.parse(JSON.stringify(snapshot))};return saved;
  }}});
 async function call(payload,expected=200){
  const req=Object.assign(Readable.from([Buffer.from(JSON.stringify({...target,...payload}))]),{method:'POST',url:'/api/menu',headers:{origin,authorization:'Bearer synthetic','content-type':'application/json'}});
  let result,status;await handler(req,{writeHead(n){status=n;},end(b){result=JSON.parse(b);}},origin);
  assert.equal(status,expected);return result.data;
 }
 const expand={expandOptions:true,baseRevision:1,weekStart:week.start};
 const first=await call({choices:{}});
 const counts=m=>m.meals.map(x=>x.options.length);
 assert.deepEqual(counts(first),[1,1,1,2]);
 for(const id of [171986,173241,171705,170457])ids.add(id);
 assert.deepEqual(await call({readOnly:true}),first);
 await call({...expand,weekStart:'2026-12-07'},400);
 await call({...expand,choices:{}},400);
 assert.equal(writes,1);
 const updated=await call(expand);
 assert.deepEqual(counts(updated),[1,2,2,2]);
 assert.deepEqual(updated.meals.map(m=>m.selected),first.meals.map(m=>m.selected));
 assert.deepEqual(updated.totals,first.totals);
 assert.deepEqual(await call({readOnly:true}),updated);
 await call(expand,400);
 assert.deepEqual(await call({...expand,baseRevision:2}),updated);
 assert.equal(writes,2);
 const tuna=updated.meals.find(m=>m.meal==='DINNER').options.find(o=>o.recipeId==='tuna-tortillas');
 const chosen=await call({choices:{DINNER:tuna.id},baseRevision:2});
 assert.equal(chosen.status,'READY');assert.ok(valid(chosen.totals,goal));
 assert.equal(chosen.meals[1].selected.recipeId,'chicken-rice-broccoli');
 assert.equal(chosen.meals[2].selected.recipeId,'tuna-tortillas');
 assert.deepEqual(await call({readOnly:true}),chosen);
 ids.delete(171986);
 assert.equal((await call({...expand,baseRevision:3})).status,'WEEK_INPUT_CHANGED');
 assert.equal(writes,3);
});
test('Update options sends only the week and revision on explicit click',async()=>{
 const calls=[];
 const view=await page(async(url,opts)=>{
  calls.push(JSON.parse(opts.body));
  return {ok:true,json:async()=>({data:{...snapshot(),storageRevision:4}})};
 });
 await settle();
 assert.deepEqual(calls,[{...target,readOnly:true}]);
 await view.find('Actualizar opciones').click();
 assert.deepEqual(calls[1],{...target,expandOptions:true,baseRevision:4,weekStart:week.start});
 assert.ok(view.find('No se encontraron más opciones'));
});

test('revision 1971: explicit regeneration preserves history and rechecks inventory',async()=>{
 const c=require('../server/real-food-catalog.cjs'),pack=c.loadCatalogApprovalPackage();
 const foods=c.realFoodCatalog(pack.registry,undefined,pack.profileManifest).list();
 const ids=new Set([173904,170894,173944,167762,170567,171711,170187,173806,171477,168877,170379,171413,175168,169736,170457,171986,173241,171705]);
 const versions=[];
 let goal={...current,targetId:'old'};
 const {valid}=require('../../nutrika/domain/weekly-menu.cjs');
 const handler=require('../server/weekly-menu-http.cjs').weeklyMenuHandler({
  now:()=>new Date(2026,11,16),verifySession:async()=>'actor',
  profileService:{read:async()=>({current:goal})},
  inventoryService:{read:async()=>({foods,items:foods.filter(f=>ids.has(+f.foodId.split(':').at(-1))).map(food=>({food,selected:true,favorite:false}))})},
  store:{load:async()=>versions.at(-1),save:async(token,t,start,{baseRevision,snapshot})=>{
   assert.equal(baseRevision,versions.length);versions.push({revision:baseRevision+1,snapshot:structuredClone(snapshot)});return versions.at(-1);
  }}});
 async function call(payload,expected=200){
  const req=Object.assign(Readable.from([Buffer.from(JSON.stringify({...target,...payload}))]),{method:'POST',url:'/api/menu',headers:{origin,authorization:'Bearer synthetic','content-type':'application/json'}});
  let result,status;await handler(req,{writeHead(n){status=n;},end(b){result=JSON.parse(b);}},origin);
  assert.equal(status,expected);return result.data;
 }
 assert.equal((await call({choices:{}})).status,'READY');
 ids.add(+foods.find(f=>!ids.has(+f.foodId.split(':').at(-1))).foodId.split(':').at(-1));
 assert.equal(ids.size,19);
 assert.equal((await call({readOnly:true})).status,'READY');
 goal={...current,targetId:'new',revision:3,macros:{proteinG:145,carbsG:215,fatG:59,kcal:1971}};
 const stale=await call({readOnly:true});
 assert.equal(stale.reason,'PRESCRIPTION');assert.equal(stale.storageRevision,1);
 assert.equal((await call({choices:{}})).status,'WEEK_INPUT_CHANGED');
 assert.equal(versions.length,1);
 const action={regenerate:true,weekStart:week.start,baseRevision:1};
 await call({...action,weekStart:'2026-12-07'},400);
 const fresh=await call(action);
 assert.equal(fresh.status,'READY');assert.ok(valid(fresh.totals,goal.macros));
 assert.deepEqual(fresh.current,goal);assert.deepEqual(await call({readOnly:true}),fresh);
 assert.equal(versions[0].snapshot.current.targetId,'old');
 await call(action,400);
 ids.clear();
 assert.equal((await call({readOnly:true})).reason,'INVENTORY');
 assert.equal((await call({...action,baseRevision:2})).retryRegeneration,true);
 assert.equal(versions.length,2);
});
test('revision 1971: bilingual new menu action only on explicit click',async()=>{
 for(const lang of ['es','en']){
  const calls=[];
  const view=await page(async(url,opts)=>{
   calls.push(JSON.parse(opts.body));
   return {ok:true,json:async()=>({data:{...snapshot(),status:'WEEK_INPUT_CHANGED',reason:'PRESCRIPTION',storageRevision:2}})};
  },'menu',lang);
  await settle();
  assert.deepEqual(calls,[{...target,readOnly:true}]);
  await view.find(lang==='en'?'Generate new menu':'Generar nuevo menú').click();
  assert.deepEqual(calls[1],{...target,regenerate:true,baseRevision:2,weekStart:week.start});
 }
});

test('usable breakfasts: whole-day adjustment, explicit expansion and saved selection',async()=>{
 const c=require('../server/real-food-catalog.cjs'),pack=c.loadCatalogApprovalPackage();
 const foods=c.realFoodCatalog(pack.registry,undefined,pack.profileManifest).list();
 const ids=[173904,170894,173944,167762,170567,171711,170187,173806,171477,168877,170379,171413,175168,169736,170457,171986,173241,171705];
 const inventory={foods,items:foods.filter(f=>ids.includes(+f.foodId.split(':').at(-1))).map(food=>({food,selected:true,favorite:false}))};
 const goal={...current,macros:{kcal:1971,proteinG:135,carbsG:225,fatG:59}};
 const {buildWeeklyMenu,chooseWeekly,valid}=require('../../nutrika/domain/weekly-menu.cjs');
 const menu=buildWeeklyMenu({...inventory,current:goal,actorId:'actor'},'2026-12-18');
 assert.equal(menu.status,'READY');assert.equal(menu.meals[0].options.length,3);
 const original=structuredClone(menu);
 for(const id of ['yogurt-berries-almonds','yogurt-blueberries-walnuts']){
  const option=menu.meals[0].options.find(o=>o.recipeId===id);assert.ok(option);
  const chosen=chooseWeekly(menu,{BREAKFAST:option.id});
  assert.equal(chosen.status,'READY');assert.ok(valid(chosen.totals,goal.macros));
  assert.equal(chosen.meals[0].selected.recipeId,id);
  assert.deepEqual(chosen.meals.map(m=>m.selected.recipeId).slice(1),menu.meals.map(m=>m.selected.recipeId).slice(1));
 }
 assert.deepEqual(menu,original);
 const prior=structuredClone(menu);
 prior.meals[0].options=prior.meals[0].options.filter(o=>o.id===prior.meals[0].selected.id);
 const priorSelection=structuredClone(prior.meals.map(m=>m.selected));
 let saved={revision:1,snapshot:prior},writes=0;
 const handler=require('../server/weekly-menu-http.cjs').weeklyMenuHandler({
  now:()=>new Date(2026,11,18),verifySession:async()=>'actor',
  profileService:{read:async()=>({current:goal})},inventoryService:{read:async()=>inventory},
  store:{load:async()=>saved,save:async(token,t,start,cmd)=>{
   assert.equal(cmd.baseRevision,saved.revision);saved={revision:saved.revision+1,snapshot:structuredClone(cmd.snapshot)};writes++;return saved;
  }}});
 const call=async payload=>{
  const req=Object.assign(Readable.from([Buffer.from(JSON.stringify({...target,...payload}))]),{method:'POST',url:'/api/menu',headers:{origin,authorization:'Bearer synthetic','content-type':'application/json'}});
  let result,status;await handler(req,{writeHead(s){status=s;},end(s){result=JSON.parse(s);}},origin);
  assert.equal(status,200);return result.data;
 };
 assert.equal((await call({readOnly:true})).meals[0].options.length,1);assert.equal(writes,0);
 const expanded=await call({expandOptions:true,baseRevision:1,weekStart:menu.week.start});
 assert.equal(expanded.meals[0].options.length,3);
 assert.deepEqual(expanded.meals.map(m=>m.selected),priorSelection);
 const id=expanded.meals[0].options.find(o=>o.recipeId==='yogurt-berries-almonds').id;
 const selected=await call({choices:{BREAKFAST:id},baseRevision:2});
 assert.equal(selected.status,'READY');assert.ok(valid(selected.totals,goal.macros));
 assert.deepEqual(await call({readOnly:true}),selected);assert.equal(writes,2);
});
test('usable breakfasts: hides pending cards, keeps actionable missing-food suggestions ES/EN',async()=>{
 for(const lang of ['es','en']){
  const saved=snapshot(),m=saved.meals[0];
  m.pendingRecipes=[{name:['PENDIENTE','PENDING'],recipeId:'blocked'}];
  m.missing=[{name:['FALTANTE','MISSING'],foods:[{name:'Food',foodId:'missing'}]}];
  const before=structuredClone(saved);
  const p=await page(async()=>({ok:true,json:async()=>({data:saved})}),'menu',lang);await settle();
  assert.ok(!p.find('PENDIENTE'));assert.ok(!p.find('PENDING'));
  assert.ok(p.find(lang==='en'?'Add missing foods for:':'Agregar faltantes para:'));
  assert.ok(p.find(lang==='en'?'Selected':'Seleccionada'));
  assert.deepEqual(saved,before);
 }
});
