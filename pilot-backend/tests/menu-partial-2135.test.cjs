'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {Readable}=require('node:stream');
const {chooseWeekly,valid}=require('../../nutrika/domain/weekly-menu.cjs');
const {createWeeklyMenuStore}=require('../server/weekly-menu-store.cjs');
const {calculatePortion}=require('../../nutrika/domain/catalog/portions.cjs');
const {weeklyMenuHandler}=require('../server/weekly-menu-http.cjs');
const c=require('../server/real-food-catalog.cjs'),pack=c.loadCatalogApprovalPackage();
const foods=c.realFoodCatalog(pack.registry,undefined,pack.profileManifest).list();
// A partial pantry: breakfast/snack staples and chicken, salmon, tuna meals.
const ids=[173904,170894,173944,167762,170567,171711,170187,173806,
  171477,168877,170379,171413,175168,169736,170457,171986,173241,171705];
const current={targetId:'00000000-0000-4000-8000-000000000001',origin:'COACH',revision:1,
  macros:{kcal:2135,proteinG:176,carbsG:225,fatG:59}};
const actorId='00000000-0000-4000-8000-000000000002';
const input=selected=>({actorId,current,foods,items:foods.filter(f=>selected.includes(Number(f.foodId.split(':').at(-1))))
  .map(food=>({food,selected:true,favorite:false}))});
function check(menu,selected){
  const allowed=new Set(input(selected).items.map(i=>i.food.foodId));
  for(const meal of menu.meals){
    assert.equal(new Set(meal.options.map(o=>o.recipeId)).size,meal.options.length);
    for(const o of [...meal.options,...(meal.selected?[meal.selected]:[])])for(const ingredient of o.ingredients){
      assert.ok(allowed.has(ingredient.food.foodId));
      assert.deepEqual(calculatePortion(ingredient.food,{...ingredient.amount,
        preparationState:ingredient.food.preparationState,weighingBasis:ingredient.food.weighingBasis}).nutritionSnapshot,ingredient.totals);
      if(ingredient.food.accountingPolicy.id==='VEGETABLE_ZERO')assert.equal(ingredient.amount.kind,'UNWEIGHED');
    }
  }
  if(menu.status==='READY'){
    assert.equal(menu.meals.length,4);assert.ok(menu.meals.every(m=>m.options.length>=1&&m.options.length<=3));assert.ok(valid(menu.totals,current.macros));
  }else assert.ok(['INCOMPLETE','INSUFFICIENT_OPTIONS','OUTSIDE_TOLERANCE'].includes(menu.status));
}
test('partial 18-food inventory at 2135 P176 C225 F59 and salmon withdrawal through weekly storage',async()=>{
  let selected=[...ids],date='2026-12-10',reads=0,saves=0;
  const snapshots=new Map(),origin='http://synthetic.local';
  const store=createWeeklyMenuStore({verifySession:async()=>actorId,transaction:async fn=>fn({query:async(sql,args)=>{
    const week=args[3];
    if(sql.includes('weekly_menu_load'))return {rows:[{value:snapshots.get(week)??null}]};
    assert.ok(sql.includes('weekly_menu_save'));assert.equal(args[4],snapshots.get(week)?.revision??0);
    const value={revision:args[4]+1,snapshot:JSON.parse(args[7])};saves++;snapshots.set(week,value);
    return {rows:[{value:{revision:value.revision}}]};
  }})});
  const handler=weeklyMenuHandler({now:()=>new Date(date+'T12:00:00Z'),verifySession:async()=>actorId,
    profileService:{read:async()=>({current})},inventoryService:{read:async()=>{reads++;return input(selected);}},
    store});
  async function request(choices={},baseRevision=0){
    const req=Readable.from([Buffer.from(JSON.stringify({gymId:'00000000-0000-4000-8000-000000000003',clientId:actorId,choices,baseRevision}))]);
    Object.assign(req,{url:'/api/menu',method:'POST',headers:{origin,authorization:'Bearer synthetic','content-type':'application/json'}});
    let status,body;await handler(req,{writeHead(s){status=s;},end(b){body=JSON.parse(b);}},origin);
    assert.equal(status,200);return body.data;
  }
  const before=await request();check(before,selected);
  assert.equal(before.status,'READY');assert.deepEqual(before.meals.map(m=>m.options.length),[2,2,3,3]);
  assert.equal(saves,1);assert.deepEqual(await request(),before);assert.equal(saves,1);
  const meal=before.meals[0],alternative=meal.options.find(o=>o.id!==meal.selected.id);
  const chosen=await request({[meal.meal]:alternative.id},before.storageRevision);check(chosen,selected);
  assert.equal(chosen.status,'READY');assert.equal(chosen.meals[0].selected.id,alternative.id);
  assert.equal(chosen.storageRevision,2);assert.deepEqual(await request(),chosen);assert.equal(saves,2);
  const single=structuredClone(chosen);single.meals.forEach(m=>{m.options=m.options.filter(o=>o.id===m.selected.id);});
  assert.equal(chooseWeekly(single,{}).status,'READY');
  const missing=structuredClone(single);missing.meals.pop();assert.throws(()=>chooseWeekly(missing,{}),/MENU_CHOICE_UNAVAILABLE/);
  const impossible=structuredClone(single);impossible.current.macros={kcal:100000,proteinG:100000,carbsG:100000,fatG:100000};
  assert.equal(chooseWeekly(impossible,{}).status,'SELECTION_UNRESOLVED');
  const original=JSON.stringify([...snapshots]);
  const storedWithSalmon=['READY','SELECTION_UNRESOLVED'].includes(before.status)&&before.meals.some(m=>m.options.some(o=>o.ingredients.some(i=>i.food.foodId==='usda:fdc:175168')));
  assert.ok(storedWithSalmon);
  selected=selected.filter(id=>id!==175168);
  const after=await request();
  if(storedWithSalmon){
    assert.equal(after.status,'WEEK_INPUT_CHANGED');assert.deepEqual(after.meals,[]);
    assert.equal(JSON.stringify([...snapshots]),original,'old snapshot retained, never offered as current');
  }else check(after,selected);
  date='2026-12-14';const next=await request();check(next,selected);
  assert.equal(next.status,'READY');assert.deepEqual(next.meals.map(m=>m.options.length),[2,2,2,3]);
  assert.ok(next.meals.every(m=>m.options.every(o=>o.ingredients.every(i=>i.food.foodId!=='usda:fdc:175168'))));
  assert.ok(reads>=5);
  console.log(JSON.stringify({inventoryCount:ids.length,before:{status:before.status,options:before.meals.map(m=>m.options.length),totals:before.totals},
    withdrawal:after.status,nextWeek:{status:next.status,options:next.meals.map(m=>m.options.length),pending:next.meals.map(m=>m.pendingRecipes?.length??0)},saves}));
});
test('limited variety UI separates selectable options and nutritional blocks in ES and EN',async()=>{
  const make=tag=>({tagName:tag,children:[],style:{},listeners:{},attrs:{},_text:'',
    get textContent(){return this._text+this.children.map(c=>c.textContent).join(' ');},
    set textContent(v){this._text=String(v);this.children=[];},append(...c){this.children.push(...c);},
    replaceChildren(...c){this.children=c;this._text='';},setAttribute(k,v){this.attrs[k]=v;},addEventListener(k,f){this.listeners[k]=f;}});
  const walk=n=>[n,...n.children.flatMap(walk)];
  const options=[1,2].map(n=>({id:'synthetic-'+n,recipeId:'synthetic-'+n,name:['Receta '+n,'Recipe '+n],factor:1,
    totals:{kcal:500,proteinG:40,carbsG:50,fatG:15},ingredients:[],steps:[]}));
  const data={weekly:true,status:'INSUFFICIENT_OPTIONS',week:{start:'2026-12-07',end:'2026-12-13'},current,
    meals:[{meal:'LUNCH',options,selected:options[0],missing:[],pendingRecipes:[]}],
    totals:options[0].totals,difference:{kcal:0,proteinG:0,carbsG:0,fatG:0}};
  for(const lang of ['es','en'])for(const status of ['READY','SELECTION_UNRESOLVED','INSUFFICIENT_OPTIONS']){
    data.status=status;
    const root=make('main');let writes=0;
    const ui=require('../../nutrika/pilot-menu.js').mount(root,{document:{createElement:make},i18n:{getLang:()=>lang},
      model:{invalidate(){},generate:async()=>data,addFoods:async()=>{writes++;},recordMeal:async()=>{writes++;}}});
    ui.show({gymId:'synthetic-gym',clientId:actorId});await ui.generate();
    const enabled=status!=='INSUFFICIENT_OPTIONS';
    assert.match(root.textContent,enabled?(lang==='es'?/2\/3 opciones seleccionables/:/2\/3 selectable weekly menu options/):(lang==='es'?/2\/3 opciones candidatas/:/2\/3 candidate options/));
    if(enabled)assert.match(root.textContent,lang==='es'?/Variedad limitada/:/Limited variety/);
    const cards=walk(root).filter(n=>n.tagName==='article');assert.equal(cards.length,2);
    assert.equal(cards[1].children.find(n=>n.tagName==='button').disabled,!enabled);
    assert.equal(writes,0);
  }
});
