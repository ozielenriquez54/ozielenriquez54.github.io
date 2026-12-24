'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
function dom(){const make=tag=>({tagName:tag,children:[],listeners:{},attributes:{},style:{},value:'',isConnected:true,_text:'',get textContent(){return this._text+this.children.map(c=>c.textContent).join(' ');},set textContent(v){this._text=String(v);this.children=[];},append(...c){this.children.push(...c);},replaceChildren(...c){this.children=c;},setAttribute(k,v){this.attributes[k]=String(v);},addEventListener(k,f){(this.listeners[k]??=[]).push(f);},async emit(k){for(const f of this.listeners[k]??[])await f({preventDefault(){}});}});return {createElement:make,addEventListener(){}};}
const find=(n,p)=>[...(p(n)?[n]:[]),...n.children.flatMap(c=>find(c,p))],tick=()=>new Promise(r=>setImmediate(r));
const draft={barcode:'123456789012',brand:'Northern Forest',displayName:'Maple syrup',profile:'AS_SOLD',referenceQuantity:30,referenceUnit:'ml',kcal:80,proteinG:0,carbsG:20,fatG:0,sourceKind:'LABEL',sourceReference:'Package label'};
function setup(){const doc=dom(),ctx=vm.createContext({document:doc,URLSearchParams,AbortSignal});for(const file of ['pilot-client-i18n','pilot-barcode','pilot-product-search','pilot-inventory','pilot-diary-service','pilot-diary-ui'])vm.runInContext(fs.readFileSync(require.resolve('../../nutrika/'+file+'.js'),'utf8'),ctx);return {doc,ctx};}
test('local name filtering retains short searches and never reuses another brand as the own copy',async()=>{
 const {doc,ctx}=setup();assert.equal(ctx.PilotProductSearch.matches(draft,'m'),true);assert.equal(ctx.PilotProductSearch.matches(draft,' NORTHERN MIEL DE MÁPLE '),true);
 const host=doc.createElement('section'),input=doc.createElement('input');input.value='maple';let imported=0;
 const ui=ctx.PilotProductSearch.mount(host,input,{document:doc,search:async()=>({items:[draft]}),ownedFoods:()=>[{...draft,brand:'Different brand',barcodes:[draft.barcode]}],onDraft:()=>imported++,onExisting:()=>assert.fail('Wrong brand')});
 await ui.refresh();await find(host,n=>n.tagName==='button')[0].emit('click');assert.equal(imported,1);
});
test('name search uses the normal Diary and inventory input in ES EN; explicit own-copy save only',async()=>{
 for(const kind of ['inventory','diary'])for(const language of ['es','en']){
  const {doc,ctx}=setup(),root=doc.createElement('main'),queries=[],writes=[];ctx.PilotClientI18n.setLang(language);
  const model={invalidate(){},lookupBarcode:()=>assert.fail('No barcode needed'),searchLabels:async(target,q)=>{queries.push({target,q});return {items:[draft],hasMore:false};},foods:async()=>[],save:()=>assert.fail('No consumption or inventory changes'),
   read:async()=>kind==='inventory'?{foods:[],items:[]}:{status:'OPEN',entries:[],totals:{}},createFood:async(...args)=>{writes.push(kind==='inventory'?args[0]:{...args[0],food:args[1]});return {foodId:'own'};}};
  const target={gymId:'g',clientId:'c'};
  if(kind==='inventory')await ctx.PilotInventory.mount(root,{model,document:doc,i18n:ctx.PilotClientI18n}).show(target);
  else{await ctx.PilotDiaryUI.mount(root,{model,document:doc,i18n:ctx.PilotClientI18n}).show(target,'2026-12-21');await find(root,n=>n.tagName==='button'&&/Agregar alimento|Add food/.test(n.textContent))[0].emit('click');}
  const input=find(root,n=>n.type==='search')[0],q=language==='es'?'miel de maple':'maple syrup';input.value=q;await input.emit('input');await tick();
  assert.equal(queries.length,1);assert.equal(queries[0].q,q);assert.equal(queries[0].target.clientId,'c');
  assert.match(root.textContent,/Northern Forest/);assert.match(root.textContent,/30 ml/);assert.equal(input.value,q);assert.ok(find(root,n=>n===input).length);assert.equal(writes.length,0);
  await find(root,n=>n.tagName==='button'&&/Usar esta etiqueta|Use this label/.test(n.textContent))[0].emit('click');
  assert.equal(writes.length,0);const form=find(root,n=>n.tagName==='form'&&find(n,c=>c.name==='shareLabel').length)[0];await form.emit('submit');
  assert.equal(writes.length,1);const food=writes[0].food;assert.equal(food.barcode,draft.barcode);assert.equal(food.brand,draft.brand);assert.equal(Number(food.referenceQuantity),30);assert.equal(food.referenceUnit,'ml');assert.equal(food.sourceReference,draft.sourceReference);
 }
});
test('shared search discards stale queries and scope changes, supports retry and reuses existing own food',async()=>{
 const {doc,ctx}=setup(),host=doc.createElement('section'),input=doc.createElement('input');let current=true,queries=[],imports=0,reused=0;
 const own={...draft,foodId:'mine',barcodes:[draft.barcode]};
 const ui=ctx.PilotProductSearch.mount(host,input,{document:doc,isCurrent:()=>current,ownedFoods:()=>[own],search:q=>new Promise((resolve,reject)=>queries.push({q,resolve,reject})),onDraft:()=>imports++,onExisting:f=>{assert.equal(f.foodId,'mine');reused++;}});
 input.value='maple';const first=ui.refresh();input.value='Northern';const second=ui.refresh();queries[1].resolve({items:[draft],hasMore:false});await second;
 queries[0].resolve({items:[{...draft,displayName:'Obsolete'}],hasMore:false});await first;assert.doesNotMatch(host.textContent,/Obsolete/);
 const use=find(host,n=>n.tagName==='button')[0];await use.emit('click');assert.equal(reused,1);assert.equal(imports,0);
 current=false;await use.emit('click');assert.equal(reused,1);ui.clear();assert.equal(host.children.length,0);
 current=true;input.value='syrup';const pending=ui.refresh();current=false;queries[2].resolve({items:[draft]});await pending;assert.doesNotMatch(host.textContent,/Northern Forest/);
 current=true;input.value='forest';const failing=ui.refresh();queries[3].reject(Error('offline'));await failing;assert.match(host.textContent,/Reintentar/);assert.equal(input.value,'forest');
 const retry=find(host,n=>n.tagName==='button')[0].emit('click');queries[4].resolve({items:[],hasMore:false});await retry;assert.match(host.textContent,/Sin productos/);
 input.value='a';await ui.refresh();assert.equal(host.children.length,0);assert.equal(queries.length,5);
});
test('both search models preserve query encoding and reject responses after the authenticated user changes',async()=>{
 for(const name of ['PilotDiaryService','PilotInventory']){
  const {ctx}=setup();let actor='first',resolve,url;
  const client={auth:{getSession:async()=>({data:{session:{user:{id:actor},access_token:'synthetic'}}})}};
  const model=ctx[name].createModel(client,async path=>{url=path;await new Promise(r=>resolve=r);return {ok:true,json:async()=>({data:{items:[draft]}})};});
  const pending=model.searchLabels({gymId:'gym',clientId:'client'},'miel de maple & marca');await tick();
  const params=new URL('http://localhost'+url).searchParams;assert.equal(params.get('q'),'miel de maple & marca');assert.equal(params.get('gymId'),'gym');
  actor='different';resolve();await assert.rejects(()=>pending);
 }
});

test('pilot serves the shared search script and connects its read-only endpoint',async t=>{
 const {createPilotServer}=require('../server/pilot-http.cjs');
 const app=createPilotServer({env:{PILOT_LOCAL_PREVIEW:'1'},diaryService:{searchLabels:async(token,target,q)=>{assert.equal(token,'synthetic');assert.equal(q,'miel de maple');return {items:[draft],hasMore:false};}}});
 await new Promise(resolve=>app.server.listen(0,'127.0.0.1',resolve));t.after(()=>new Promise(resolve=>app.server.close(resolve)));
 const origin='http://127.0.0.1:'+app.server.address().port;
 const html=await (await fetch(origin+'/index.html')).text();assert.match(html,/src="\/pilot-product-search.js"/);
 const asset=await fetch(origin+'/pilot-product-search.js');assert.equal(asset.status,200);assert.match(await asset.text(),/PilotProductSearch/);
 const response=await fetch(origin+'/api/diary/label-search?gymId=g&clientId=c&q=miel%20de%20maple',{headers:{Authorization:'Bearer synthetic'}});assert.equal(response.status,200);assert.equal((await response.json()).data.items[0].brand,draft.brand);
});


test('Diary shared own-food action visibly opens quantity in ES EN without logging until Add',async()=>{
 for(const language of ['es','en']){
  const {doc,ctx}=setup(),root=doc.createElement('main'),events=[],writes=[];
  const storage=new Map();ctx.localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)};
  const make=doc.createElement;doc.createElement=tag=>{const n=make(tag);n.focus=()=>events.push({type:'focus',node:n});n.scrollIntoView=()=>events.push({type:'scroll',node:n});return n;};
  ctx.PilotClientI18n.setLang(language);
  const own={...draft,foodId:'own-maple',barcodes:[draft.barcode],weighingBasis:'AS_SOLD',preparationState:'AS_SOLD'};
  const model={invalidate(){},foods:async()=>[own],read:async()=>({status:'OPEN',entries:[],totals:{}}),searchLabels:async()=>({items:[draft]}),save:async c=>{writes.push(c);return {status:'OPEN',entries:[],totals:{}};}};
  await ctx.PilotDiaryUI.mount(root,{model,document:doc,i18n:ctx.PilotClientI18n,newId:()=> 'synthetic-operation'}).show({gymId:'g',clientId:'c'},'2026-12-21');
  await find(root,n=>n.tagName==='button'&&/Agregar alimento|Add food/.test(n.textContent))[0].emit('click');
  const input=find(root,n=>n.type==='search')[0];input.value='maple';await input.emit('input');await tick();
  const button=find(root,n=>n.tagName==='button'&&n.textContent===(language==='es'?'Elegir cantidad':'Choose amount'))[0];assert.ok(button);
  await button.emit('click');assert.equal(writes.length,0);assert.equal(input.value,'maple');
  const focus=events.find(e=>e.type==='focus').node,detail=events.find(e=>e.type==='scroll').node;
  assert.equal(focus.type,'number');assert.equal(focus.value,'30');assert.equal(detail.hidden,false);assert.ok(find(detail,n=>n===focus).length);
  focus.value='20';await find(detail,n=>n.tagName==='form')[0].emit('submit');assert.equal(writes.length,1);
  assert.match(JSON.stringify(writes[0]),/own-maple/);assert.match(JSON.stringify(writes[0]),/"quantity":20/);
 }
});
