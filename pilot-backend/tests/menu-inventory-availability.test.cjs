'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {buildWeeklyMenu, valid} = require('../../nutrika/domain/weekly-menu.cjs');
const {recipes} = require('../../nutrika/domain/daily-menu.cjs');
const {mount} = require('../../nutrika/pilot-menu.js');
const catalog = require('../server/real-food-catalog.cjs');
const approved = catalog.loadCatalogApprovalPackage();
const foods = catalog.realFoodCatalog(approved.registry, undefined, approved.profileManifest).list();
const base = {foods, actorId:'synthetic-client', current:{targetId:'synthetic-target', origin:'COACH',
  revision:1, macros:{kcal:2185, proteinG:150, carbsG:250, fatG:65}}};
function element(tagName) {
  return {tagName, children:[], attributes:{}, style:{}, listeners:{}, _text:'',
    get textContent() { return this._text + this.children.map(c => c.textContent).join(' '); },
    set textContent(value) { this._text=String(value); this.children=[]; },
    append(...children) { this.children.push(...children); },
    replaceChildren(...children) { this.children=children; this._text=''; },
    setAttribute(key,value) { this.attributes[key]=value; },
    addEventListener(key,fn) { this.listeners[key]=fn; }};
}
function walk(node) { return [node, ...node.children.flatMap(walk)]; }
test('inventory update after incomplete weekly menu keeps ingredient-complete chicken visible without approving it', async () => {
  const {Readable}=require('node:stream');
  const {weeklyMenuHandler}=require('../server/weekly-menu-http.cjs');
  const origin='http://synthetic.local';
  let ids=[171477], stored=null, saves=0, reads=0;
  const handler=weeklyMenuHandler({now:()=>new Date('2026-12-09T12:00:00Z'),
    verifySession:async()=>base.actorId, profileService:{read:async()=>({current:base.current})},
    inventoryService:{read:async()=>{reads++;return {foods,items:foods.filter(f=>ids.includes(Number(f.foodId.split(':').at(-1)))).map(food=>({food,selected:true,favorite:false}))};}},
    store:{load:async()=>stored,save:async(_token,_target,_week,command)=>{saves++;stored={revision:saves,snapshot:structuredClone(command.snapshot)};return {revision:saves};}}});
  async function request() {
    const req=Readable.from([Buffer.from(JSON.stringify({gymId:'synthetic-gym',clientId:'synthetic-client',choices:{}}))]);
    Object.assign(req,{url:'/api/menu',method:'POST',headers:{origin,authorization:'Bearer synthetic','content-type':'application/json'}});
    let status,body;
    await handler(req,{writeHead(code){status=code;},end(value){body=JSON.parse(value);}},origin);
    assert.equal(status,200);return body.data;
  }
  const before=await request();
  assert.equal(before.status,'INCOMPLETE');assert.equal(stored,null);
  assert.ok(before.meals.find(m=>m.meal==='LUNCH').missing.some(m=>m.recipeId==='chicken-rice-broccoli'));
  ids=[171477,168877,170379,171413,169703];
  const after=await request();
  assert.equal(reads,4,'each request rereads current inventory before/after generation');
  assert.equal(after.status,'INCOMPLETE');assert.equal(stored,null);assert.equal(saves,0);
  for(const key of ['LUNCH','DINNER']) {
    const meal=after.meals.find(m=>m.meal===key);
    assert.equal(meal.options.length,0);
    assert.equal(meal.missing.some(m=>m.recipeId==='chicken-rice-broccoli'),false);
    assert.deepEqual(meal.missing.map(m=>m.recipeId),['thigh-rice-broccoli','tilapia-rice-avocado']);
    assert.deepEqual(meal.pendingRecipes.map(m=>[m.recipeId,m.reason]),[['chicken-rice-broccoli','INCOMPLETE_DAY']]);
  }
  for(const lang of ['es','en']) {
    const {root,effects}=await view(after,lang);
    for(const section of root.children.filter(n=>n.tagName==='section').slice(1,3)) {
      assert.match(section.textContent,lang==='es'?/0\/3 opciones candidatas/:/0\/3 candidate options/);
      const pending=walk(section).filter(n=>n.className==='menu-option is-pending');
      assert.equal(pending.length,1);
      assert.match(pending[0].textContent,lang==='es'?/Ingredientes completos/:/Ingredients complete/);
      assert.match(pending[0].textContent,lang==='es'?/Falta completar las cuatro comidas/:/All four meals must be completed/);
      assert.equal(walk(pending[0]).filter(n=>['button','select'].includes(n.tagName)).length,0);
      assert.equal(walk(section).filter(n=>n.className==='menu-option is-missing').length,2);
    }
    assert.deepEqual(effects,{inventoryWrites:0,diaryWrites:0});
  }
  ids=foods.map(f=>Number(f.foodId.split(':').at(-1)));
  const ready=await request();
  assert.equal(ready.status,'READY');assert.equal(saves,1);
  assert.ok(ready.meals.every(m=>m.options.length===3&&m.pendingRecipes.length===0));
  const saved=JSON.stringify(stored);
  assert.deepEqual(await request(),ready);assert.equal(JSON.stringify(stored),saved);assert.equal(saves,1);
});
async function view(menu, lang) {
  const root=element('main'), effects={inventoryWrites:0, diaryWrites:0};
  const ui=mount(root, {document:{createElement:element}, i18n:{getLang:()=>lang},
    model:{invalidate(){}, generate:async()=>menu,
      addFoods:async()=>{effects.inventoryWrites++;}, recordMeal:async()=>{effects.diaryWrites++;}}});
  ui.show({gymId:'synthetic-gym',clientId:'synthetic-client'});
  await ui.generate();
  assert.doesNotMatch(root.textContent, /No se pudo confirmar|could not be confirmed/);
  return {root,effects};
}
test('chicken-only inventory: zero selectable options, two separate missing-recipe suggestions, no automatic additions', async () => {
  const chicken=foods.find(f=>f.foodId==='usda:fdc:171477');
  assert.ok(chicken);
  const input={...base,items:[{food:chicken, selected:true, favorite:false}]};
  const snapshot=JSON.stringify(input);
  const menu=buildWeeklyMenu(input,'2026-12-07');
  assert.equal(menu.status,'INCOMPLETE');
  assert.equal(menu.meals.length,4);
  for(const meal of menu.meals) {
    assert.equal(meal.options.length,0);
    assert.equal(meal.selected,null);
    const expected=recipes.filter(r=>r.meals.includes(meal.meal)).map(r=>({
      recipeId:r.id, missing:r.ingredients.map(([id])=>'usda:fdc:'+id).filter(id=>id!==chicken.foodId)
    })).filter(r=>r.missing.length).sort((a,b)=>a.missing.length-b.missing.length).slice(0,2);
    assert.equal(meal.missing.length,2);
    assert.deepEqual(meal.missing.map(m=>m.recipeId),expected.map(m=>m.recipeId));
    for(const [i,suggestion] of meal.missing.entries()) {
      assert.deepEqual(suggestion.foods.map(f=>f.foodId),expected[i].missing);
      assert.ok(suggestion.foods.every(f=>f.name && f.foodId!==chicken.foodId));
    }
  }
  for(const lang of ['es','en']) {
    const {root,effects}=await view(menu,lang);
    const sections=root.children.filter(n=>n.tagName==='section');
    assert.equal(sections.length,4);
    for(const [i,section] of sections.entries()) {
      assert.match(section.textContent,/0\/3/);
      const cards=walk(section).filter(n=>n.tagName==='article');
      assert.equal(cards.length,2);
      assert.ok(cards.every(c=>c.className==='menu-option is-missing'));
      for(const [j,card] of cards.entries()) {
        assert.match(card.textContent,lang==='es'?/Faltan ingredientes/:/Ingredients needed/);
        for(const food of menu.meals[i].missing[j].foods) assert.ok(card.textContent.includes(food.name));
        const buttons=walk(card).filter(n=>n.tagName==='button');
        assert.equal(buttons.length,1);
        assert.match(buttons[0].textContent,lang==='es'?/^Agregar faltantes para:/:/^Add missing foods for:/);
        assert.equal(walk(card).filter(n=>n.tagName==='select').length,0);
      }
    }
    assert.match(root.textContent,lang==='es'?/Todavía no hay un menú generado/:/No menu has been generated yet/);
    assert.deepEqual(effects,{inventoryWrites:0,diaryWrites:0});
  }
  assert.equal(JSON.stringify(input),snapshot);
});
test('sufficient inventory: three distinct available recipes in each meal, no missing cards or automatic writes', async () => {
  const input={...base,items:foods.map(food=>({food,selected:true,favorite:food.foodId==='usda:fdc:171477'}))};
  const snapshot=JSON.stringify(input), menu=buildWeeklyMenu(input,'2026-12-07');
  assert.equal(menu.status,'READY');
  assert.ok(valid(menu.totals,base.current.macros));
  for(const meal of menu.meals) {
    assert.equal(meal.options.length,3);
    assert.equal(new Set(meal.options.map(o=>o.recipeId)).size,3);
    assert.ok(meal.options.some(o=>o.id===meal.selected.id));
    for(const option of meal.options) {
      assert.ok(option.ingredients.every(i=>input.items.some(x=>x.selected&&x.food.foodId===i.food.foodId)));
    }
  }
  for(const lang of ['es','en']) {
    const {root,effects}=await view(menu,lang);
    const sections=root.children.filter(n=>n.tagName==='section');
    assert.equal(sections.length,4);
    for(const section of sections) {
      assert.match(section.textContent,/3\/3/);
      const cards=walk(section).filter(n=>n.tagName==='article');
      assert.equal(cards.length,3);
      assert.ok(cards.every(c=>!c.className.includes('is-missing')));
      const picks=cards.map(c=>c.children.find(n=>n.tagName==='button'));
      assert.equal(picks.filter(b=>!b.disabled).length,2);
      assert.equal(picks.filter(b=>b.attributes['aria-pressed']==='true').length,1);
    }
    assert.deepEqual(effects,{inventoryWrites:0,diaryWrites:0});
  }
  assert.equal(JSON.stringify(input),snapshot);
});
