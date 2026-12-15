'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const UI=require('../../nutrika/pilot-inventory.js'),catalog=require('../server/real-food-catalog.cjs');
const p=catalog.loadCatalogApprovalPackage(),foods=catalog.realFoodCatalog(p.registry,undefined,p.profileManifest).list().slice(0,3);
const make=tag=>({tagName:tag,children:[],attrs:{},style:{},listeners:{},value:'',disabled:false,_text:'',get textContent(){return this._text+this.children.map(n=>n.textContent).join(' ');},set textContent(v){this._text=String(v);this.children=[];},append(...c){this.children.push(...c);},replaceChildren(...c){this.children=c;this._text='';},setAttribute(k,v){this.attrs[k]=v;},addEventListener(k,f){this.listeners[k]=f;}});
const find=(n,p)=>[...(p(n)?[n]:[]),...n.children.flatMap(c=>find(c,p))];
test('inventory revalidation retains the visible controls, focus, details and checks; drops stale scope responses',async()=>{
 const root=make('main'),scope={gymId:'g',clientId:'c'};
 const doc={createElement:make,body:make('body')};
 root.contains=n=>find(root,x=>x===n).length>0;
 let resolve,items=[];
 const model={invalidate(){},read:async()=>structuredClone({foods,items})};
 const ui=UI.mount(root,{model,document:doc,i18n:{getLang:()=> 'es'}});
 await ui.show(scope);
 const first=p=>find(root,p)[0],search=first(n=>n.type==='search'),filter=first(n=>n.tagName==='select');
 filter.value=foods[0].category;filter.listeners.change();
 search.value='pollo';search.listeners.input();
 const row=first(n=>n.className==='inv-row'),detail=first(n=>n.className==='inv-details'),check=first(n=>n.type==='checkbox');
 check.checked=true;check.listeners.change();detail.open=true;
 doc.activeElement=search;search.focus=opts=>{assert.equal(opts.preventScroll,true);doc.activeElement=search;};
 const read=model.read;model.read=()=>new Promise(r=>{resolve=r;});
 ui.suspend();doc.activeElement=doc.body;const reading=ui.refresh();
 assert.ok(root.inert&&root.contains(row));assert.doesNotMatch(root.textContent,/Consultando/);
 resolve({foods,items:[]});await reading;
 assert.equal(doc.activeElement,search);assert.ok(root.contains(filter)&&root.contains(row)&&root.contains(check)&&detail.open&&check.checked);
 assert.equal(search.value,'pollo');assert.equal(filter.value,foods[0].category);
 ui.suspend();const stale=ui.refresh();model.read=read;await ui.show({...scope,gymId:'other'});
 resolve({foods:[],items:[]});await stale;
 assert.equal(first(n=>n.type==='search').value,'');assert.ok(!root.contains(row));
 assert.equal(find(root,n=>n.type==='checkbox'&&n.checked).length,0);
 ui.clear();await ui.refresh();assert.equal(root.children.length,0);
});

test('inventory session suspension discards late reads and preserves only unconfirmed batch checks',async()=>{
 const root=make('main'),items=[],writes=[];
 let finish;
 const model={invalidate(){},read:async()=>structuredClone({foods,items}),save:async c=>{
  writes.push(c.foodId);items.push({food:foods[0],selected:true,revision:1});
  return new Promise(resolve=>{finish=resolve;});
 }};
 const ui=UI.mount(root,{model,document:{createElement:make}});
 await ui.show({gymId:'g',clientId:'c'});
 const click=cls=>find(root,n=>n.className==='tg-btn inv-'+cls)[0].listeners.click();
 await click('toggle');const saving=click('batch');await new Promise(r=>setImmediate(r));
 ui.suspend();await ui.refresh();finish([]);await saving;
 assert.equal(writes.length,1);assert.match(root.textContent,/Agregar 2/);assert.equal(root.inert,false);
 assert.equal(find(root,n=>n.type==='checkbox'&&n.disabled).length,1);
});

test('select visible, cancel removal, then reconcile partial removal across filters without duplicates',async()=>{
 const root=make('main'),items=foods.map((food,i)=>({food:{...food,category:i?'OTHER':'FRUIT'},selected:true,revision:2}));
 const writes=[];let approve=false,ask=0;
 const model={invalidate(){},read:async()=>structuredClone({foods,items}),save:async c=>{
  assert.equal(c.kind,'REMOVE');assert.equal(c.baseRevision,2);writes.push(c.foodId);
  if(writes.length===2)throw Error('interrupted');
  items.find(x=>x.food.foodId===c.foodId).selected=false;return structuredClone(items);
 }};
 const ui=UI.mount(root,{model,document:{createElement:make},i18n:{getLang:()=> 'es'},confirmRemoval:msg=>{ask++;assert.match(msg,/Retirar/);return approve;}});
 await ui.show({gymId:'g',clientId:'c'});
 const click=cls=>find(root,n=>n.className==='tg-btn inv-'+cls)[0].listeners.click();
 const filter=find(root,n=>n.tagName==='select')[0];
 for(const id of ['FRUIT','OTHER']){filter.value=id;filter.listeners.change();await click('toggle');}
 await click('batch');assert.equal(ask,1);assert.deepEqual(writes,[]);
 ui.suspend();await ui.refresh();assert.match(root.textContent,/Retirar seleccionados \(3\)/);
 approve=true;await click('batch');assert.match(root.textContent,/No se pudo confirmar/);
 await ui.refresh();assert.match(root.textContent,/Retirar seleccionados \(2\)/);
 await click('batch');assert.equal(ask,3);assert.ok(items.every(x=>!x.selected));
 assert.equal(writes.filter(id=>id===foods[0].foodId).length,1);
});
test('food list search, separate catalog, favorites, selection/removal, reference and languages',async()=>{
 const root=make('main'),snapshot=JSON.stringify(foods),items=[{food:foods[0],selected:true,favorite:false,revision:1}];let lang='es';
 const model={invalidate(){},async read(){return structuredClone({foods,items});},async save(c){assert.equal(c.gymId,'gym');assert.equal(c.clientId,'client');let item=items.find(i=>i.food.foodId===c.foodId);assert.equal(c.foodRevision,1);assert.equal(c.baseRevision,item?.revision??0);if(!item){item={food:foods.find(f=>f.foodId===c.foodId),selected:false,revision:0};items.push(item);}item.revision++;if(c.kind==='ADD')item.selected=true;if(c.kind==='REMOVE')item.selected=false;if(c.kind==='FAVORITE')item.favorite=c.favorite;return structuredClone(items);}};
 const ui=UI.mount(root,{model,document:{createElement:make},i18n:{getLang:()=>lang},confirmRemoval:()=>true});await ui.show({gymId:'gym',clientId:'client'});
 const button=prefix=>find(root,n=>n.tagName==='button'&&(n.attrs['aria-label']??n.textContent).startsWith(prefix)&&!n.disabled)[0];
 const rows=()=>find(root,n=>n.className==='inv-row');assert.equal(rows().length,1);assert.match(rows()[0].textContent,/kcal/);assert.match(rows()[0].textContent,new RegExp(String(foods[0].referenceQuantity)));
 await button('Marcar favorito:').listeners.click();await button('Favoritos').listeners.click();assert.equal(rows().length,1);
 await button('Catálogo').listeners.click();assert.equal(rows().length,3);const choose=find(root,n=>n.type==='checkbox'&&!n.disabled)[0];choose.checked=true;choose.listeners.change();await button('Agregar 1 alimentos').listeners.click();assert.equal(items.filter(i=>i.selected).length,2);
 await button('Mi inventario').listeners.click();assert.equal(rows().length,2);
 const search=find(root,n=>n.type==='search')[0];
 // Searching an unselected food works from inventory without clicking Catalog.
 search.value=UI.foodLabel(foods[2],'es');search.listeners.input();assert.equal(rows().length,1);assert.ok(find(root,n=>n.type==='checkbox'&&!n.disabled)[0]);assert.equal(button('Catálogo').attrs['aria-pressed'],'true');assert.equal(items.filter(i=>i.selected).length,2);
 search.value='NO_MATCH_XYZ';search.listeners.input();assert.equal(rows().length,0);search.value='';search.listeners.input();assert.equal(rows().length,2);assert.equal(button('Mi inventario').attrs['aria-pressed'],'true');
 await button('Favoritos').listeners.click();search.value=UI.foodLabel(foods[2],'es');search.listeners.input();assert.ok(find(root,n=>n.type==='checkbox'&&!n.disabled)[0]);search.value='';search.listeners.input();assert.equal(button('Favoritos').attrs['aria-pressed'],'true');await button('Mi inventario').listeners.click();
 await button('Retirar del inventario:').listeners.click();assert.equal(rows().length,1);assert.equal(items.filter(i=>i.selected).length,1);
 lang='en';await ui.refresh();assert.match(root.textContent,/My inventory/);assert.match(root.textContent,/Log food in Diary/);assert.match(root.textContent,/Protein/);assert.equal(JSON.stringify(foods),snapshot);
});

test('multiple checks survive search, categories and ES/EN; deduplicate and clear on scope change',async()=>{
 const root=make('main'),all=[{...foods[0],category:'COOKING_PROTEIN'},{...foods[1],category:'FRUIT'},{...foods[2],category:'OTHER'}],items=[],writes=[];let lang='es';
 const model={invalidate(){},read:async()=>structuredClone({foods:[...all,all[0]],items}),save:async c=>{writes.push(c);const food=all.find(f=>f.foodId===c.foodId);items.push({food,selected:true,favorite:false,revision:1});return structuredClone(items);}};
 const ui=UI.mount(root,{model,document:{createElement:make},i18n:{getLang:()=>lang}});await ui.show({gymId:'g',clientId:'a'});
 const checks=()=>find(root,n=>n.type==='checkbox'),search=()=>find(root,n=>n.type==='search')[0],filter=()=>find(root,n=>n.attrs['aria-label']===(lang==='es'?'Categoría nutricional':'Nutrition category'))[0];
 const batch=()=>find(root,n=>n.className==='tg-btn inv-batch')[0];
 assert.equal(checks().length,3);checks()[0].checked=true;checks()[0].listeners.change();
 filter().value='FRUIT';filter().listeners.change();assert.equal(checks().length,1);checks()[0].checked=true;checks()[0].listeners.change();assert.match(batch().textContent,/Agregar 2/);assert.equal(writes.length,0);
 search().value='NO_MATCH';search().listeners.input();assert.equal(checks().length,0);assert.match(batch().textContent,/Agregar 2/);
 search().value='';search().listeners.input();filter().value='all';filter().listeners.change();assert.equal(checks().filter(c=>c.checked).length,2);
 lang='en';await ui.refresh();assert.match(batch().textContent,/Add 2 foods/);assert.equal(checks().filter(c=>c.checked).length,2);
 await batch().listeners.click();assert.equal(writes.length,2);assert.equal(new Set(writes.map(c=>c.foodId)).size,2);assert.ok(writes.every(c=>c.gymId==='g'&&c.clientId==='a'));assert.equal(checks().filter(c=>c.disabled).length,2);assert.equal(batch().disabled,true);
 const openCatalog=()=>find(root,n=>n.tagName==='button'&&n.textContent==='Catalog')[0].listeners.click();
 const next=checks().find(c=>!c.disabled);next.checked=true;next.listeners.change();await ui.show({gymId:'other',clientId:'b'});
 assert.match(batch().textContent,/Remove selected \(0\)/);await openCatalog();assert.match(batch().textContent,/Add 0 foods/);
 checks().find(c=>!c.disabled).checked=true;checks().find(c=>!c.disabled).listeners.change();ui.clear();await ui.show({gymId:'g',clientId:'a'});await openCatalog();assert.match(batch().textContent,/Add 0 foods/);
});

test('partial batch failure reconciles confirmed saves and retries only pending selections',async()=>{
 const root=make('main'),items=[],writes=[];let fail=true;
 const model={invalidate(){},read:async()=>structuredClone({foods,items}),save:async c=>{writes.push(c.foodId);if(writes.length===2&&fail){fail=false;throw Error('unknown');}items.push({food:foods.find(f=>f.foodId===c.foodId),selected:true,revision:1});return structuredClone(items);}};
 const ui=UI.mount(root,{model,document:{createElement:make},i18n:{getLang:()=> 'es'}});await ui.show({gymId:'g',clientId:'c'});
 for(const check of find(root,n=>n.type==='checkbox')){check.checked=true;check.listeners.change();}
 await find(root,n=>n.className==='tg-btn inv-batch')[0].listeners.click();assert.equal(items.length,1);assert.match(root.textContent,/No se pudo confirmar/);
 await ui.refresh();const batch=find(root,n=>n.className==='tg-btn inv-batch')[0];assert.match(batch.textContent,/Agregar 2/);await batch.listeners.click();assert.equal(items.length,3);assert.equal(writes.filter(id=>id===foods[0].foodId).length,1);
});
