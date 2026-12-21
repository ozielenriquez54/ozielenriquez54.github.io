'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
function dom(){const make=tag=>({tagName:tag,children:[],listeners:{},style:{},value:'',isConnected:true,_text:'',get textContent(){return this._text+this.children.map(c=>c.textContent).join(' ');},set textContent(v){this._text=String(v);this.children=[];},append(...c){this.children.push(...c);},replaceChildren(...c){this.children=c;},setAttribute(){},addEventListener(k,f){(this.listeners[k]??=[]).push(f);},async emit(k){for(const f of this.listeners[k]??[])await f({preventDefault(){}});}});return {createElement:make,addEventListener(){}};}
const find=(n,p)=>[...(p(n)?[n]:[]),...n.children.flatMap(c=>find(c,p))];
function setup(extra={}){const doc=dom(),ctx=vm.createContext({document:doc,...extra});vm.runInContext(fs.readFileSync(require.resolve('../../nutrika/pilot-barcode.js'),'utf8'),ctx);return {doc,ctx,host:doc.createElement('section')};}

test('shared label variants preserve brand source and non-100 reference in ES EN without automatic save',async()=>{
 for(const lang of ['es','en']){
  const {doc,ctx,host}=setup(),imports=[];
  const draft={barcode:'12345678',brand:'Fixture Brand',displayName:'Label fixture',profile:'AS_SOLD',referenceQuantity:32,referenceUnit:'g',kcal:190,proteinG:8,carbsG:7,fatG:16,sourceKind:'LABEL',sourceReference:'Open Food Facts https://world.openfoodfacts.org/product/12345678'};
  const ui=ctx.PilotBarcode.mount(host,{document:doc,lang:()=>lang,lookup:async()=>({status:'LABEL_VARIANTS',drafts:[draft,{...draft,referenceQuantity:30,kcal:180}]}),onDraft:d=>imports.push(d),onExisting:()=>assert.fail()});
  await ui.searchCode('12345678');assert.equal(imports.length,0);
  await find(host,n=>n.tagName==='button'&&/^1\./.test(n.textContent))[0].emit('click');
  assert.match(host.textContent,/Fixture Brand/);assert.match(host.textContent,/ODbL/);
  assert.match(host.textContent,/32 g/);assert.doesNotMatch(host.textContent,/100 g/);
  find(host,n=>n.type==='checkbox')[0].checked=true;find(host,n=>n.tagName==='select')[0].value='g';
  await find(host,n=>n.tagName==='button'&&/Usar datos|Use data/.test(n.textContent))[0].emit('click');
  assert.equal(imports[0].referenceQuantity,32);assert.equal(imports[0].brand,draft.brand);assert.equal(imports[0].sourceReference,draft.sourceReference);assert.equal(imports[0].sourceKind,'LABEL');
 }
});

test('shared label metadata reaches existing inventory and Diary forms with explicit save and opt out ES EN',async()=>{
 for(const kind of ['inventory','diary'])for(const language of ['es','en']){
  const doc=dom(),ctx=vm.createContext({document:doc}),root=doc.createElement('main'),writes=[];
  for(const name of ['pilot-client-i18n','pilot-barcode','pilot-inventory','pilot-diary-ui'])vm.runInContext(fs.readFileSync(require.resolve('../../nutrika/'+name+'.js'),'utf8'),ctx);
  ctx.PilotClientI18n.setLang(language);
  const draft={barcode:'12345678',brand:'Fixture Brand',displayName:'Fixture label',profile:'AS_SOLD',referenceQuantity:32,referenceUnit:'g',kcal:190,proteinG:8,carbsG:7,fatG:16,sourceKind:'LABEL',sourceReference:'Package label'};
  const target={gymId:'g',clientId:'c'};
  const model={invalidate(){},lookupBarcode:async()=>({status:'FOUND',draft}),foods:async()=>[],save:()=>assert.fail('No intake'),
   read:async()=>kind==='inventory'?{foods:[],items:[]}:{status:'OPEN',entries:[],totals:{}},
   createFood:async(...args)=>{writes.push(kind==='inventory'?args[0]:{...args[0],food:args[1]});return {foodId:'own-copy'};}};
  if(kind==='inventory')await ctx.PilotInventory.mount(root,{model,document:doc,i18n:ctx.PilotClientI18n}).show(target);
  else{
   await ctx.PilotDiaryUI.mount(root,{model,document:doc,i18n:ctx.PilotClientI18n}).show(target,'2026-12-21');
   await find(root,n=>n.tagName==='button'&&/Agregar alimento|Add food/.test(n.textContent))[0].emit('click');
  }
  const code=find(root,n=>n.inputMode==='numeric')[0];code.value='12345678';
  await find(root,n=>n.tagName==='button'&&/Buscar código|Find barcode/.test(n.textContent))[0].emit('click');
  find(root,n=>n.type==='checkbox').at(-1).checked=true;
  find(root,n=>n.tagName==='select'&&n.children.some(c=>c.textContent==='32 g'))[0].value='g';
  await find(root,n=>n.tagName==='button'&&/Usar datos|Use data/.test(n.textContent))[0].emit('click');
  const share=find(root,n=>n.name==='shareLabel')[0];assert.ok(share,kind+' '+language+' '+root.textContent);assert.equal(share.checked,true);assert.equal(writes.length,0);
  // Exercise private opt-out in English and shared publication in Spanish.
  share.checked=language==='es';await share.emit('change');
  const form=find(root,n=>n.tagName==='form'&&find(n,c=>c.name==='shareLabel').length)[0];await form.emit('submit');
  assert.equal(writes.length,1);const saved=writes[0].food;
  assert.equal(saved.brand,draft.brand);assert.equal(saved.shareLabel,language==='es');assert.equal(Number(saved.referenceQuantity),32);assert.equal(saved.sourceReference,draft.sourceReference);assert.equal(saved.sourceKind,'LABEL');assert.equal(writes[0].clientId,'c');
 }
});
test('barcode ES EN confirmation, missing nutrition and unit choice never save or log automatically',async()=>{
 for(const lang of ['es','en']){
  const {doc,ctx,host}=setup();const imports=[];const draft={barcode:'12345678',displayName:'Synthetic',kcal:100,proteinG:12.345,carbsG:0,fatG:null,referenceQuantity:100,referenceUnit:null,sourceUrl:'https://world.openfoodfacts.org/product/12345678'};
  const ui=ctx.PilotBarcode.mount(host,{document:doc,lang:()=>lang,lookup:async()=>({status:'FOUND',draft}),onDraft:d=>imports.push(d),onExisting:()=>assert.fail()});
  await ui.searchCode('12345678');assert.equal(imports.length,0);
  const use=find(host,n=>n.tagName==='button'&&/Usar datos|Use data/.test(n.textContent))[0];await use.emit('click');assert.equal(imports.length,0);
  assert.match(host.textContent,lang==='en'?/Missing in source/:/Falta en la fuente/);
  find(host,n=>n.type==='checkbox')[0].checked=true;find(host,n=>n.tagName==='select')[0].value='ml';await use.emit('click');
  assert.equal(imports.length,1);assert.equal(imports[0].referenceUnit,'ml');assert.equal(imports[0].fatG,null);assert.equal(imports[0].proteinG,12.345);
 }
});
test('barcode cancelled or obsolete lookup never fills another scope; missing product permits manual label',async()=>{
 const {doc,ctx,host}=setup();let resolve,current=true;const drafts=[];
 const ui=ctx.PilotBarcode.mount(host,{document:doc,lookup:()=>new Promise(r=>resolve=r),isCurrent:()=>current,onDraft:d=>drafts.push(d),onExisting:()=>{}});
 const pending=ui.searchCode('12345678');current=false;resolve({status:'FOUND',draft:{displayName:'old'}});await pending;assert.equal(drafts.length,0);assert.doesNotMatch(host.textContent,/old/);
 const other=doc.createElement('section');const fresh=ctx.PilotBarcode.mount(other,{document:doc,lookup:async()=>({status:'NOT_FOUND'}),onDraft:d=>drafts.push(d),onExisting:()=>{}});
 await fresh.searchCode('12345678');await find(other,n=>n.tagName==='button'&&/Capturar etiqueta/.test(n.textContent))[0].emit('click');assert.equal(drafts[0].barcode,'12345678');assert.equal(drafts[0].kcal,undefined);
});
test('camera uses existing html5-qrcode and stops after permission resolves when cancelled',async()=>{
 let resolve,stops=0,clears=0,starts=0;
 class Scanner{start(){starts++;return new Promise(r=>resolve=r);}async stop(){stops++;}clear(){clears++;}}
 const {doc,ctx,host}=setup({Html5Qrcode:Scanner,Html5QrcodeSupportedFormats:{EAN_13:1,EAN_8:2,UPC_A:3,UPC_E:4}});
 const ui=ctx.PilotBarcode.mount(host,{document:doc,lookup:async()=>assert.fail(),onDraft:()=>assert.fail(),onExisting:()=>{}});
 const opening=find(host,n=>n.tagName==='button'&&/Escanear/.test(n.textContent))[0].emit('click');assert.equal(starts,1);ui.stop();resolve();await opening;await new Promise(r=>setImmediate(r));assert.equal(stops,1);assert.equal(clears,1);
});
test('imported reference remains exact despite ounce preference and ES EN toggles',()=>{
 const doc=dom(),ctx=vm.createContext({document:doc,localStorage:{getItem(){return null;},setItem(){}},PilotClientShell:{onLanguageChange(){}}});
 for(const name of ['pilot-client-i18n','pilot-inventory'])vm.runInContext(fs.readFileSync(require.resolve('../../nutrika/'+name+'.js'),'utf8'),ctx);
 const measures=ctx.PilotInventory.createMeasures(doc);measures.scope('synthetic',{gymId:'g',clientId:'c'});
 const qty=doc.createElement('input'),unit=doc.createElement('select');qty.value='100';unit.value='g';
 const reference=measures.reference(qty,unit);reference.load(100,'ml');assert.equal(reference().referenceQuantity,'100');assert.equal(reference().referenceUnit,'ml');
 ctx.PilotClientI18n.setLang('en');assert.equal(reference().referenceQuantity,'100');reference.load(100,'g');assert.equal(reference().referenceQuantity,'100');assert.equal(reference().referenceUnit,'g');
});
test('existing inventory form imports reviewed barcode data and only creates on explicit submit',async()=>{
 for(const lang of ['es','en']){
  const doc=dom(),ctx=vm.createContext({document:doc}),root=doc.createElement('main'),writes=[];
  for(const name of ['pilot-barcode','pilot-inventory'])vm.runInContext(fs.readFileSync(require.resolve('../../nutrika/'+name+'.js'),'utf8'),ctx);
  const draft={barcode:'12345678',displayName:'Synthetic pack',profile:'AS_SOLD',referenceQuantity:100,referenceUnit:null,kcal:200,proteinG:20,carbsG:15,fatG:6.666,sourceKind:'MANUAL',sourceReference:'Open Food Facts synthetic',sourceUrl:'https://world.openfoodfacts.org/product/12345678'};
  const model={invalidate(){},read:async()=>({foods:[],items:[]}),lookupBarcode:async()=>({status:'FOUND',draft}),createFood:async c=>{writes.push(c);}};
  const ui=ctx.PilotInventory.mount(root,{model,document:doc,i18n:{getLang:()=>lang}});await ui.show({gymId:'g',clientId:'c'});
  const code=find(root,n=>n.inputMode==='numeric')[0];code.value='12345678';await find(root,n=>n.tagName==='button'&&/Buscar código|Find barcode/.test(n.textContent))[0].emit('click');
  find(root,n=>n.type==='checkbox')[0].checked=true;
  const selects=find(root,n=>n.tagName==='select');selects.find(n=>n.children.some(c=>c.textContent==='100 ml')).value='ml';
  await find(root,n=>n.tagName==='button'&&/Usar datos|Use data/.test(n.textContent))[0].emit('click');assert.equal(writes.length,0);
  await find(root,n=>n.tagName==='form')[0].emit('submit');assert.equal(writes.length,1);assert.equal(writes[0].food.barcode,'12345678');assert.equal(writes[0].food.referenceUnit,'ml');assert.equal(Number(writes[0].food.proteinG),20);assert.equal(writes[0].gymId,'g');assert.equal(writes[0].clientId,'c');
 }
});

test('reviewed barcode remains transferable after visibility pause and same-user revalidation',async()=>{
 for(const lang of ['es','en']){
 const events={},doc=dom();doc.addEventListener=(type,fn)=>{events[type]=fn;};
 const {ctx,host}=setup({document:doc});const drafts=[];
 const ui=ctx.PilotBarcode.mount(host,{document:doc,lang:()=>lang,lookup:async()=>({status:'FOUND',draft:{barcode:'12345678',displayName:'Synthetic',referenceQuantity:100,kcal:589,proteinG:24,carbsG:21,fatG:49}}),onDraft:d=>drafts.push(d),onExisting:()=>{}});
 await ui.searchCode('12345678');find(host,n=>n.type==='checkbox')[0].checked=true;find(host,n=>n.tagName==='select')[0].value='g';
 doc.hidden=true;events.visibilitychange();doc.hidden=false;events.visibilitychange();
 if(ctx.PilotBarcode.pause)ctx.PilotBarcode.pause();
 await find(host,n=>n.tagName==='button'&&/Usar datos|Use data/.test(n.textContent))[0].emit('click');
 assert.equal(drafts.length,1);assert.equal(drafts[0].referenceUnit,'g');assert.equal(drafts[0].proteinG,24);
 }
});

test('paused barcode still rejects changed scope, cancelled drafts and late requests',async()=>{
 const {doc,ctx,host}=setup();let allowed=true,resolve;const drafts=[];
 const ui=ctx.PilotBarcode.mount(host,{document:doc,isCurrent:()=>allowed,lookup:async()=>({status:'FOUND',draft:{barcode:'12345678',displayName:'Synthetic'}}),onDraft:d=>drafts.push(d),onExisting:()=>{}});
 await ui.searchCode('12345678');find(host,n=>n.type==='checkbox')[0].checked=true;find(host,n=>n.tagName==='select')[0].value='g';
 const use=find(host,n=>n.tagName==='button'&&/Usar datos/.test(n.textContent))[0];ctx.PilotBarcode.pause();allowed=false;await use.emit('click');assert.equal(drafts.length,0);assert.match(host.textContent,/Verificando sesión/);
 allowed=true;ctx.PilotBarcode.cancel();await use.emit('click');assert.equal(drafts.length,0);assert.equal(find(host,n=>n.tagName==='select').length,0);
 const next=doc.createElement('section');const pendingUI=ctx.PilotBarcode.mount(next,{document:doc,lookup:()=>new Promise(r=>resolve=r),onDraft:d=>drafts.push(d),onExisting:()=>{}});
 const pending=pendingUI.searchCode('12345678');ctx.PilotBarcode.pause();resolve({status:'FOUND',draft:{displayName:'Stale product'}});await pending;
 assert.doesNotMatch(next.textContent,/Stale product/);assert.equal(drafts.length,0);
});
