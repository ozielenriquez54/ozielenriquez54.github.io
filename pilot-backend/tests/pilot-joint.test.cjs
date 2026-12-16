'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const UI=require('../../nutrika/pilot-profile-ui.js');
const source=name=>fs.readFileSync(require.resolve('../../nutrika/'+name),'utf8');
function element(tag){return {tag,children:[],hidden:false,parentElement:{},textContent:'',append(...c){this.children.push(...c);},replaceChildren(...c){this.children=c;},setAttribute(){},addEventListener(k,f){this[k]=f;}};}

function harness(role='CLIENT'){
 let user='a',lang='es',pending=null,list=[{gymId:'g1',clientId:'a',label:'A'},{gymId:'g2',clientId:'b',label:'B'}];
 const els={},modules={},listeners=[],calls=[];
 const doc={getElementById:id=>els[id]??=element(id),createElement:element,querySelectorAll:()=>[]};
 const client={auth:{getSession:async()=>({data:{session:user?{user:{id:user},access_token:'synthetic'}:null}})}};
 const api=name=>({createModel:()=>({invalidate(){},newId:()=> 'synthetic-operation',read:async()=>({}),list:async()=>pending?await pending:list}),mount:(container,options)=>{
  const ui={options,clear(){calls.push([name,'clear']);},suspend(){calls.push([name,'suspend']);},show:async target=>{calls.push([name,'show',target.gymId,target.clientId]);},refresh:async()=>calls.push([name,'refresh']),revalidate:async()=>calls.push([name,'revalidate'])};modules[name]=ui;return ui;
 }});
 const context={document:doc,PilotClientI18n:{getLang:()=>lang},PilotClientShell:{showTab:(tab)=>calls.push(['tab',tab]),navigate(){},foodPanel(){},onLanguageChange:fn=>listeners.push(fn)}};
 for(const name of ['MacrosService','ProfileService','ProfileUI','Reviews','Inventory','Menu','TrackingService','TrackingUI','ClientHomeUI','DiaryService','DiaryUI','CoachObserver'])context['Pilot'+name]=api(name);
 vm.runInNewContext(source('pilot-client-journey.js'),context);
 const ui=context.PilotClientJourney.mount({client,role});
 return {ui,els,modules,calls,listeners,setList(v){list=v;},setUser(v){user=v;},setLang(v){lang=v;},delay(){let resolve;pending=new Promise(r=>resolve=r);return v=>{resolve(v);pending=null;};}};
}


const profile={sexo:'m',edad:28,peso:80,estatura:175,actividad:1.55,goal:'bajar_grasa',weeksGoal:8,pesoObjetivo:68};
const target={gymId:'g',clientId:'c',label:'Synthetic gym'};
function dom(){const make=tag=>({style:{},tagName:tag,children:[],listeners:{},disabled:false,value:'',_text:'',
 get textContent(){return this._text+this.children.map(c=>c.textContent).join(' ');},set textContent(v){this._text=String(v);this.children=[];},
 append(...c){this.children.push(...c);},replaceChildren(...c){this.children=c;this._text='';},setAttribute(){},reportValidity:()=>true,
 addEventListener(k,f){(this.listeners[k]??=[]).push(f);},async emit(k){for(const f of this.listeners[k]??[])await f({preventDefault(){}});}});return {createElement:make,createElementNS:(_,tag)=>make(tag)};}
const find=(n,p)=>[...(p(n)?[n]:[]),...n.children.flatMap(c=>find(c,p))];
const tick=()=>new Promise(r=>setImmediate(r));

test('coach names are optional, limited to listed gym/client pairs and never sent to a client',async()=>{
 const actor='10000000-0000-4000-a000-000000000001';
 const tables={gym_memberships:[{id:'m',user_id:actor,gym_id:'g',active:true,roles:['COACH','CLIENT']}],
  clients:['a','b','c','d','other'].map(id=>({id,gym_id:'g',membership_id:id==='other'?'m':id})),
  coach_clients:['a','b','c','d'].map(client_id=>({gym_id:'g',client_id,coach_membership_id:'m',active:true}))};
 const client={auth:{getUser:async()=>({data:{user:{id:actor}}})},from(table){return {select(){return this;},eq(){return this;},then(resolve){resolve({data:tables[table]});}};}};
 const calls=[];
 const service=require('../server/manual-macros-service.cjs').createManualMacrosService({createSession:()=>client,readClientNames:async id=>{
  calls.push(id);if(calls.length>1)throw Error('offline');
  return [['g','a',' Demo '],['another','b','Wrong gym'],['g','c','private@example.invalid'],['g','d',actor],['g','other','Wrong client']].map(([gym_id,client_id,client_name])=>({gym_id,client_id,client_name}));
 }});
 const list=role=>service.list({token:'synthetic',role});
 assert.deepEqual((await list('COACH')).map(t=>t.clientName),['Demo',undefined,undefined,undefined]);
 assert.deepEqual((await list('CLIENT')).map(t=>t.clientName),[undefined]);
 assert.deepEqual(calls,[actor]);
 assert.equal((await list('COACH')).filter(t=>!t.clientName).length,4);
});

for(const [status,id,es,en] of [
 ['INITIAL','v','Objetivos iniciales activos de Nutrika','Active initial targets from Nutrika'],
 ['INITIAL','previous','Cálculo inicial anterior de Nutrika','Previous initial calculation from Nutrika'],
 ['PENDING',null,'pendiente de revisión','pending review'],
 ['APPROVED','v','aprobada','approved']
])test('coach status '+status+' '+id,async()=>{
 const doc=dom(),root=doc.createElement('main'),data=require('../../nutrika/domain/nutrition-proposal.cjs').propose(profile);
 let lang='es';
 const state={profile:{revision:1,data:profile},proposals:[{status,data,targetId:id}],current:{targetId:'v',macros:data.candidate},canApprove:true};
 const ui=UI.mount(root,{document:doc,role:'COACH',targets:{list:async()=>[target],invalidate(){}},model:{read:async()=>state,invalidate(){}},i18n:{getLang:()=>lang}});
 await ui.refresh();
 assert.match(root.textContent,/El cliente puede activar/);
 assert.ok(find(root,n=>n.tagName==='h3'&&n.textContent===es).length);
 assert.equal(root.textContent.includes('Aprobar y asignar estos macros'),status==='PENDING');
 lang='en';ui.changeLanguage();
 assert.match(root.textContent,/Clients can activate/);
 assert.ok(find(root,n=>n.tagName==='h3'&&n.textContent===en).length);
});



const home=require('../../nutrika/pilot-client-home-ui.js'),tracking=require('../../nutrika/pilot-tracking-ui.js');
const fmt=require('../../nutrika/pilot-client-i18n.js'),foods=require('../../nutrika/pilot-inventory.js');
for(const role of ['CLIENT','COACH'])test(role+' revalidation preserves live views; scope change clears them',async()=>{
 const h=harness(role);await h.ui.refresh();h.calls.length=0;
 const select=h.els['journey-target-root'].children[0].children[0];
 const resume=h.delay(),refresh=h.ui.revalidate();
 const action=h.modules[role==='CLIENT'?'TrackingUI':'CoachObserver'].options.model.read({gymId:'g1',clientId:'a'});
 await tick();resume([{gymId:'g1',clientId:'a',label:'A'},{gymId:'g2',clientId:'b',label:'B'}]);
 await refresh;await action;
 assert.equal(select,h.els['journey-target-root'].children[0].children[0]);
 assert.deepEqual(h.calls.filter(([key])=>['DiaryUI','ClientHomeUI','Reviews','CoachObserver','TrackingUI'].includes(key)),[]);
 const release=h.delay(),change=h.ui.revalidate(),late=h.modules.ProfileUI.options.model.read({gymId:'g1',clientId:'a'});
 await tick();release([{gymId:'g2',clientId:'b',label:'B'}]);await assert.rejects(late,/JOURNEY_CHANGED/);await change;
 assert.ok(h.calls.some(([k,v])=>k==='Reviews'&&v==='clear'));
 h.ui.sessionChanged('other');assert.equal(h.els['journey-target-root'].children.length,0);
});
test('weight and habits save updates both progress cards with linked goals and evaluable days',async()=>{
 const doc=dom(),today=doc.createElement('div'),progress=doc.createElement('div'),log=doc.createElement('div');
 const date='2026-12-15',day={date,weight:{weightKg:80.067,revision:1},habits:{values:{steps:123},completion:{}},intake:{revision:1,recordId:'r',status:'COMPLETE',totals:{kcal:1500.2,proteinG:105.44,carbsG:150,fatG:54}}};
 const version={targetId:'v',macros:{kcal:2135,proteinG:176,carbsG:225,fatG:59}};
 const profiles={read:async()=>({profile:{data:{pesoObjetivo:75,peso:90}},current:version,recordTargets:[{kind:'INTAKE_DAY',recordId:'r',revision:1,date,targetId:'v'}],targetHistory:[version]})};
 const saved=[],model={history:async()=>({days:[day]}),save:async c=>saved.push(c)};
 const ui=home.mount({today,progress},{document:doc,model,profiles,domain:require('../../nutrika/domain/tracking/adherence.cjs'),i18n:fmt,macros:{read:()=>assert.fail('redundant read')}});
 await ui.show(target,date);
 let updated;
 const form=tracking.mount(log,{model,profiles,document:doc,newId:()=> 'test',onSaved:()=>{updated=ui.refresh();}});
 await form.show(target,date);
 const fields=find(log,n=>n.tagName==='input');
 assert.equal(fields[1]?.value,'80.1',log.textContent);
 await find(log,n=>n.tagName==='form')[0].emit('submit');await updated;
 assert.deepEqual(saved.map(c=>c.kind),['WEIGHT_DAY','HABITS_DAY']);assert.equal(saved[0].weightKg,80.067);
 assert.match(progress.textContent,/0 de 1 día evaluado/);assert.match(progress.textContent,/75 kg/);
 assert.match(today.textContent,/80[.,]1 kg/);assert.doesNotMatch(today.textContent,/90 kg/);
 assert.match(today.textContent,/Registro completo/);
});
test('units preserve original metric data across ES EN and unedited submit',async()=>{
 const doc=dom(),root=doc.createElement('main'),saved=[],data={...profile,peso:80.037,estatura:182.87,pesoObjetivo:75.036};
 let lang='es';
 const ui=UI.mount(root,{document:doc,role:'CLIENT',targets:{list:async()=>[target],invalidate(){}},model:{read:async()=>({profile:{revision:1,data},proposals:[],current:null}),invalidate(){},newId:()=> 'test',save:async c=>saved.push(c)},i18n:{getLang:()=>lang}});
 await ui.refresh();lang='en';ui.changeLanguage();
 const value=k=>find(root,n=>n.name===k)[0].value;
 assert.match(value('peso'),/^\d+(\.\d)?$/);assert.equal(value('estatura'),'6');assert.equal(value('heightInches'),'0');
 lang='es';ui.changeLanguage();await find(root,n=>n.tagName==='form')[0].emit('submit');await tick();
 for(const k of ['peso','estatura','pesoObjetivo'])assert.equal(saved[0].profile[k],data[k]);
});
test('catalog names and fractions are display-only',()=>{
 const f={foodId:'usda:fdc:173424',displayName:'Huevo entero duro (USDA FDC)'};
 assert.equal(foods.foodLabel(f),'Huevo entero duro');assert.match(foods.foodLabel(f,'en'),/egg/);
 assert.match(f.displayName,/USDA/);assert.equal(foods.portion(1.25,'pieza','en'),'1 ¼ pieces');
});

test('authorized coach selection is scoped, keeps draft and needs no typed ID',async()=>{
 const doc=dom(),root=doc.createElement('div'),rows=[{gym_id:'a',roles:['ADMIN','COACH'],active:true,user_id:'self'},{gym_id:'b',roles:['OWNER'],active:true,user_id:'self'}];
 const client={auth:{getSession:async()=>({data:{session:{user:{id:'self'}}}})},from:table=>({
  select(){return this;},eq(){return this;},in(){return this;},contains(){this.coaches=true;return this;},
  then(fn){return Promise.resolve(fn({data:table==='gyms'?[{id:'a',name:'Gym A'},{id:'b',name:'Gym B'}]:this.coaches?[...rows,{gym_id:'b',roles:['COACH'],active:true,user_id:'other'}]:rows}));}
 })};
 const admin=require('../../nutrika/pilot-admin-provisioning-ui.js').mount(root,{client,document:doc});
 await admin.refresh();
 const fields=find(root,n=>n.tagName==='input'),[coach,gym]=find(root,n=>n.tagName==='select');
 assert.equal(fields.length,2);fields[0].value='draft';
 gym.value='a';await gym.emit('change');assert.equal(coach.value,'self');
 assert.ok(!coach.children.some(n=>n.value==='other'));
 await admin.refresh();assert.equal(find(root,n=>n.tagName==='input')[0],fields[0]);
 gym.value='b';await gym.emit('change');assert.equal(coach.value,'');
 assert.ok(coach.children.some(n=>n.value==='other'));assert.ok(!coach.children.some(n=>n.value==='self'));
});
test('both language selectors use authorized labels and hide technical keys',()=>{
 const ctx={document:{readyState:'loading',addEventListener(){}},PilotClientI18n:{getLang:()=> 'en'}};
 vm.runInNewContext(source('pilot-client-shell.js'),ctx);
 const t={gymName:'Gym A',clientName:'Sample',clientId:'hidden',gymId:'hidden'};
 assert.equal(ctx.PilotClientShell.targetLabel(t,'CLIENT',0),'My goals · Gym A');
 assert.equal(ctx.PilotClientShell.targetLabel(t,'COACH',0),'Sample · Gym A');
});

test('client and coach see localized food, fractions and rounded display without changing historical amounts',async()=>{
 const doc=dom(),root=doc.createElement('main'),progress=doc.createElement('main'),date='2026-12-15';
 const totals={proteinG:12.38,carbsG:1.2,fatG:4.123,kcal:94.7},day={date,status:'COMPLETE',totals,entries:[{mealType:'BREAKFAST',foodId:'usda:fdc:173424',foodRevision:1,foodSnapshot:{definitionSnapshot:{displayName:'Huevo entero duro (USDA FDC)'}},quantity:1.5,unit:'pieza',nutritionSnapshot:totals}]};
 const before=JSON.stringify(day);
 const ctx={PilotInventory:foods,PilotClientI18n:{getLang:()=> 'en',locale:()=> 'en-US',t:(key,vars)=>fmt.t(key,vars,'en')}};
 vm.runInNewContext(source('pilot-diary-ui.js'),ctx);
 const diary=ctx.PilotDiaryUI.mount(root,{document:doc,model:{read:async()=>day,foods:async()=>[]}});
 await diary.show(target,date);
 for(const text of [/Whole egg/,/1 ½ pieces/,/12.4/,/95/])assert.match(root.textContent,text);
 vm.runInNewContext(source('pilot-coach-observer.js'),ctx);
 const observer=ctx.PilotCoachObserver.mount({diary:root,progress},{document:doc,model:{invalidate(){},history:async()=>({days:[{date,intake:day}]})}});
 await observer.show(target,date);
 for(const text of [/Whole egg/,/1 ½ pieces/,/12.4/,/95/])assert.match(root.textContent,text);
 assert.doesNotMatch(root.textContent,/USDA|12.38/);assert.equal(JSON.stringify(day),before);
});
