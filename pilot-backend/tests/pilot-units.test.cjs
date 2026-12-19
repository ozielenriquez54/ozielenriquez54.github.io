'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const target={gymId:'g',clientId:'c',label:'Synthetic gym'};
function dom(){const make=tag=>({style:{},tagName:tag,children:[],listeners:{},disabled:false,value:'',_text:'',
 get textContent(){return this._text+this.children.map(c=>c.textContent).join(' ');},set textContent(v){this._text=String(v);this.children=[];},
 append(...c){this.children.push(...c);},replaceChildren(...c){this.children=c;this._text='';},setAttribute(){},reportValidity:()=>true,
 addEventListener(k,f){(this.listeners[k]??=[]).push(f);},async emit(k){for(const f of this.listeners[k]??[])await f({preventDefault(){}});}});return {createElement:make,createElementNS:(_,tag)=>make(tag)};}
const find=(n,p)=>[...(p(n)?[n]:[]),...n.children.flatMap(c=>find(c,p))];

const load=(ctx,name)=>vm.runInContext(fs.readFileSync(require.resolve('../../nutrika/pilot-'+name+'.js'),'utf8'),ctx);
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-10,a+' != '+b);
function setup(storage=new Map()){
 const doc=dom(),listeners=[],ctx=vm.createContext({document:doc,localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},PilotClientShell:{showTab(){},onLanguageChange:fn=>listeners.push(fn)}});
 for(const name of ['client-i18n','profile-locale','inventory','tracking-ui','diary-ui','client-home-ui','coach-observer'])load(ctx,name);
 const switchTo=lang=>{ctx.PilotClientI18n.setLang(lang);listeners.forEach(fn=>fn());};
 const measures=ctx.PilotInventory.createMeasures(doc);
 measures.scope('actor',target);
 return {doc,ctx,measures,switchTo,units:ctx.PilotClientI18n.units};
}
test('ES EN body conversions, edited values and metric precision after toggles',()=>{
 const {units,doc}=setup();
 for(const [base,alternate,original,edited,expected]of [['kg','lb',79.98765,180,81.6466266],['L','fl oz',1.9987,16,0.473176473]]){
  const input=doc.createElement('input'),binding=units.bind(input,original,base,base);
  for(let i=0;i<10;i++){binding.show(alternate);binding.show(base);}
  assert.equal(binding.read(),original);binding.show(alternate);assert.match(input.value,/^\d+(\.\d)?$/);
  input.value=String(edited);binding.show(base);near(binding.read(),expected);binding.show(alternate);assert.equal(input.value,String(edited));
 }
});
test('Log weight saves lb and US fl oz in metric, reload and no-op submit do not rewrite',async()=>{
 const {doc,ctx,switchTo}=setup(),root=doc.createElement('div'),day={},writes=[];
 const model={history:async()=>({days:[day]}),save:async c=>{writes.push(c);if(c.kind==='WEIGHT_DAY')day.weight=c;else day.habits=c;}};
 switchTo('en');
 const ui=ctx.PilotTrackingUI.mount(root,{model,onSaved(){},newId:()=> 'id'});
 await ui.show(target,'2026-12-15');
 const fields=()=>find(root,n=>n.type==='number'),save=()=>find(root,n=>n.tagName==='form')[0].emit('submit');
 assert.match(root.textContent,/Weight \(lb\)/);assert.match(root.textContent,/Water \(fl oz\)/);
 fields()[0].value='180.1';fields()[1].value='60.3';switchTo('es');switchTo('en');await save();
 near(day.weight.weightKg,180.1*0.45359237);near(day.habits.values.waterLiters,60.3*0.0295735295625);
 assert.equal(fields()[1].value,'60.3');switchTo('es');await save();assert.equal(writes.length,2);
 assert.match(root.textContent,/kg/);assert.match(root.textContent,/Agua \(L\)/);
});
test('progress, graph, history, goal, averages, differences and coach use display units only',async()=>{
 const {ctx,doc,switchTo}=setup(),today=doc.createElement('div'),progress=doc.createElement('div'),diary=doc.createElement('div');
 const days=Array.from({length:14},(_,i)=>({date:'2026-12-'+String(i+1).padStart(2,'0'),weight:{weightKg:i<7?79:80},habits:{values:{waterLiters:2}}}));
 const before=JSON.stringify(days),model={history:async()=>({days}),invalidate(){}},profiles={read:async()=>({profile:{data:{pesoObjetivo:75}}})};
 switchTo('en');
 const view=ctx.PilotClientHomeUI.mount({today,progress},{model,profiles});
 await view.show(target,'2026-12-14');
 assert.match(today.textContent,/176.4 lb/);assert.match(today.textContent,/174.2 lb/);assert.match(progress.textContent,/165.3 lb/);
 assert.match(progress.textContent,/2.2 lb vs/);assert.match(progress.textContent,/174.2–176.4 lb/);assert.doesNotMatch(progress.textContent,/kg/);
 switchTo('es');await view.refresh();assert.match(progress.textContent,/75 kg/);assert.match(progress.textContent,/79–80 kg/);
 switchTo('en');const coach=ctx.PilotCoachObserver.mount({progress,diary},{model});await coach.show(target,'2026-12-14');
 assert.match(progress.textContent,/67.6 fl oz/);assert.match(progress.textContent,/176.4 lb/);assert.equal(JSON.stringify(days),before);
});
test('food switches preserve original quantity and isolate persisted preferences by account and gym',async()=>{
 const store=new Map(),{measures,doc,switchTo}=setup(store);
 for(const [base,unit,expected] of [['g','oz',28.349523125],['ml','fl oz',29.5735295625]]){
  const input=doc.createElement('input'),holder=doc.createElement('span'),read=measures.bind(input,holder,base,100.123456);
  const select=holder.children[0];select.value=unit;await select.emit('change');assert.equal(read(),100.123456);
  switchTo('en');const next=setup(store).measures;assert.equal(next.selected(base),unit);next.scope('other',target);assert.equal(next.selected(base),base);
  next.scope('actor',{...target,gymId:'other'});assert.equal(next.selected(base),base);
  input.value='1';select.value=base;await select.emit('change');near(read(),expected);
 }
 assert.equal(measures.display(1.5,'pieza'),'1 ½ pieces');
});
test('personal food reference uses exact grams or ml, never a guessed mass-volume conversion',async()=>{
 const {doc,measures}=setup(),qty=doc.createElement('input'),select=doc.createElement('select');
 qty.value='100';select.value='g';const read=measures.reference(qty,select);
 select.value='oz';await select.emit('change');assert.equal(read().referenceQuantity,'100');
 qty.value='2';assert.equal(read().referenceUnit,'g');near(+read().referenceQuantity,56.69904625);
 select.value='fl oz';await select.emit('change');assert.equal(qty.value,'');qty.value='8';
 assert.equal(read().referenceUnit,'ml');near(+read().referenceQuantity,236.5882365);
});

test('Diary edits store grams, unit-only edits leave history alone, unweighed vegetables stay unmeasured',async()=>{
 const {ctx,doc,measures}=setup(),root=doc.createElement('div'),panel={root:doc.createElement('div'),open(){},close(){}},writes=[];
 const food={foodId:'meal',revision:1,displayName:'Food',referenceQuantity:100,referenceUnit:'g',weighingBasis:'COOKED',preparationState:'COOKED'};
 const veg={...food,foodId:'other',displayName:'Veg',referenceQuantity:null,referenceUnit:null,weighingBasis:'UNWEIGHED'};
 const entry={entryId:'e',mealType:'BREAKFAST',quantity:100.0123,unit:'g',foodSnapshot:{definitionSnapshot:food,amountKind:'MEASURED'}};
 const model={read:async()=>({entries:[entry],status:'OPEN'}),foods:async()=>[food,veg],save:async c=>writes.push(c)};
 const ui=ctx.PilotDiaryUI.mount(root,{model,measures,panel,newId:()=> 'op'});
 await ui.show(target,'2026-12-15');
 const button=cls=>find(root,n=>n.className===cls)[0];
 const form=()=>find(panel.root,n=>n.className==='tg-pick-form')[0];
 await button('tg-entry').emit('click');
 const select=find(form(),n=>n.tagName==='select')[0];select.value='oz';await select.emit('change');await form().emit('submit');
 assert.equal(writes.length,0);
 await button('tg-entry').emit('click');
 find(form(),n=>n.type==='number')[0].value='2';await form().emit('submit');
 assert.equal(writes[0].amount.unit,'g');near(writes[0].amount.quantity,56.69904625);
 await button('tg-add').emit('click');await find(panel.root,n=>n.className==='tg-result')[1].emit('click');await form().emit('submit');
 assert.equal(writes[1].amount.kind,'UNWEIGHED');assert.equal(writes[1].amount.quantity,null);assert.equal(writes[1].amount.unit,null);
});
test('weekly detail in English shows weight, hydration and unchanged nutrient units',async()=>{
 const {ctx,doc,switchTo}=setup(),root=doc.createElement('div');switchTo('en');
 const day={date:'2026-12-15',weight:{weightKg:80},habits:{values:{waterLiters:1}},intake:{status:'COMPLETE',revision:1,totals:{kcal:2135,proteinG:176,carbsG:225,fatG:59}}};
 const ui=ctx.PilotTrackingUI.mount(root,{profiles:{read:async()=>({})},model:{history:async()=>({days:[day]})}});
 await ui.weekly(target,'2026-12-14');
 for(const re of [/176.4 lb/,/33.8 fl oz/,/2135 kcal/,/59 g/])assert.match(root.textContent,re);
 assert.doesNotMatch(root.textContent,/\bkg\b|\bL\b/);
});
test('menu fl oz is sent as original ml and changing display units never logs a meal',async()=>{
 const {ctx,doc,measures}=setup();load(ctx,'menu');
 const root=doc.createElement('main'),totals={kcal:100,proteinG:10,carbsG:10,fatG:2};
 const ingredient={food:{foodId:'a',displayName:'Milk',preparationState:'AS_SOLD'},amount:{kind:'MEASURED',unit:'ml',quantity:215.123456}};
 const option={name:['Leche','Milk'],id:'a',recipeId:'milk',totals,ingredients:[ingredient],steps:[]};
 const menu={weekly:true,status:'READY',week:{start:'2026-12-14',end:'2026-12-20'},current:{revision:1,macros:totals},meals:[{meal:'BREAKFAST',options:[option],selected:option,missing:[]}],difference:totals,totals};
 const calls=[],model={read:async()=>menu,invalidate(){},recordMeal:async(...args)=>{calls.push(args);return {added:1};}};
 const view=ctx.PilotMenu.mount(root,{model,measures});view.show(target);await view.open();
 await find(root,n=>n.tagName==='button'&&n.textContent.includes('Registrar en Diario'))[0].emit('click');
 const form=find(root,n=>n.tagName==='form')[0],select=find(form,n=>n.tagName==='select')[0];
 select.value='fl oz';await select.emit('change');assert.equal(calls.length,0);
 await form.emit('submit');assert.equal(calls[0][3][0].amount.quantity,215.123456);assert.equal(calls[0][3][0].amount.unit,'ml');
});

test('rounding parity: Diary and Progress format original macros once in ES EN without writes',async()=>{
 const {ctx,doc,switchTo}=setup(),diary=doc.createElement('div'),today=doc.createElement('div'),progress=doc.createElement('div');
 const goal={kcal:1971,proteinG:135,carbsG:225,fatG:59},writes=[];
 const totals={kcal:188.5,proteinG:46.15,carbsG:44.05,fatG:8.65};
 const entries=[{entryId:'synthetic',mealType:'BREAKFAST',mealId:'breakfast',quantity:100,unit:'g',foodSnapshot:{amountKind:'MEASURED',definitionSnapshot:{displayName:'Synthetic'}},nutritionSnapshot:totals}];
 const day={status:'COMPLETE',entries,totals,revision:1},before=JSON.stringify(day),macros={read:async()=>({macros:goal})};
 const model={invalidate(){},read:async()=>day,foods:async()=>[],save:async c=>writes.push(c)};
 const log=ctx.PilotDiaryUI.mount(diary,{model,macros,newId:()=> 'id'});
 const home=ctx.PilotClientHomeUI.mount({today,progress},{model:{history:async()=>({days:[{date:'2026-12-18',intake:day}]})},macros,domain:{dailyAdherence:()=>({status:'NOT_ADHERENT'})}});
 for(const language of ['es','en']){
  switchTo(language);await log.show(target,'2026-12-18');await home.show(target,'2026-12-18');
  const values=n=>find(n,e=>e.className==='tg-macro-value').map(e=>find(e,c=>c.tagName==='strong')[0].textContent);
  assert.deepEqual(values(diary),values(today));assert.deepEqual(values(diary),['46.2','44.1','8.7']);
  assert.match(find(diary,n=>n.className==='tg-entry')[0].textContent,/46.2 g/);
  assert.match(find(diary,n=>n.className==='tg-muted tg-meal-macros')[0].textContent,/46.2/);
  assert.match(diary.textContent,/189/);assert.match(today.textContent,/1,782/);
 }
 assert.equal(JSON.stringify(day),before);assert.equal(writes.length,0);
 const subtotal=ctx.PilotDiaryUI.subtotal([{nutritionSnapshot:{proteinG:0.04}},{nutritionSnapshot:{proteinG:0.04}}]);
 near(subtotal.proteinG,0.08);assert.equal(subtotal.proteinG.toLocaleString('en-US',{maximumFractionDigits:1}),'0.1');
});

test('entry macros: saved portions and edit details show historical per-food values ES EN',async()=>{
 const {ctx,doc,switchTo}=setup(),root=doc.createElement('div'),writes=[];
 const entry={entryId:'e',foodId:'f',foodRevision:1,mealType:'BREAKFAST',mealId:'breakfast',quantity:50,unit:'g',
  foodSnapshot:{amountKind:'MEASURED',definitionSnapshot:{displayName:'Synthetic food',proteinG:40,carbsG:20,fatG:10}},
  nutritionSnapshot:{kcal:165,proteinG:20.1234,carbsG:10.2345,fatG:5.3456}};
 const day={status:'OPEN',entries:[entry],totals:entry.nutritionSnapshot,revision:1};
 const original=JSON.stringify(day);
 const model={invalidate(){},read:async()=>day,foods:async()=>[],save:async c=>writes.push(c)};
 const ui=ctx.PilotDiaryUI.mount(root,{model,newId:()=> 'id'});
 for(const language of ['es','en']){
  switchTo(language);await ui.show(target,'2026-12-18');
  const row=find(root,n=>n.className==='tg-entry')[0];assert.ok(row);
  assert.match(row.textContent,language==='en'?/Protein 20.1 g/:/Proteína 20.1 g/);
  assert.match(row.textContent,/10.2 g/);assert.match(row.textContent,/5.3 g/);
  assert.doesNotMatch(row.textContent,/40 g/);
  await row.emit('click');
  const details=find(root,n=>n.className==='tg-sheet-body')[0];
  assert.match(details.textContent,/20.1 g/);
 }
 assert.equal(JSON.stringify(day),original);assert.equal(writes.length,0);
 day.status='COMPLETE';await ui.show(target,'2026-12-18');
 assert.match(find(root,n=>n.className==='tg-entry')[0].textContent,/20.1 g/);
});
