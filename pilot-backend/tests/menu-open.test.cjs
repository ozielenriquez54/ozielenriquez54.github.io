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
async function page(fetch,tab='menu'){
 const nodes={},doc={createElement:element,documentElement:{},querySelectorAll:()=>[],getElementById:id=>nodes[id]??=element(id)};
 const client={auth:{getSession:async()=>({data:{session:{user:{id:'actor'},access_token:'token'}}})}};
 const stub={foodLabel:f=>f.displayName,mount:()=>({clear(){},refresh(){},show(){},revalidate(){}}),createModel:()=>({invalidate(){},list:async()=>[target]})};
 const ctx=vm.createContext({document:doc,fetch,AbortSignal,sessionStorage:{getItem:()=>tab,setItem(){}},scrollY:350,scrollTo({top}){ctx.scrollY=top;},
  PilotClientI18n:{getLang:()=>'es',t:()=>''}});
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
