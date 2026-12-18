'use strict';
// Exact approved Mi plan cases and synthetic helpers; no other development suites.
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const UI=require('../../nutrika/pilot-profile-ui.js');
const {propose}=require('../../nutrika/domain/nutrition-proposal.cjs');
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
function dom(){const make=tag=>({tagName:tag,style:{},children:[],listeners:{},disabled:false,value:'',_text:'',
 get textContent(){return this._text+this.children.map(c=>c.textContent).join(' ');},set textContent(v){this._text=String(v);this.children=[];},
 append(...c){this.children.push(...c);},replaceChildren(...c){this.children=c;this._text='';},setAttribute(){},reportValidity:()=>true,
 addEventListener(k,f){(this.listeners[k]??=[]).push(f);},async emit(k){for(const f of this.listeners[k]??[])await f({preventDefault(){}});}});return {createElement:make};}
const find=(n,p)=>[...(p(n)?[n]:[]),...n.children.flatMap(c=>find(c,p))];
const tick=()=>new Promise(r=>setImmediate(r));


function fixture(role='CLIENT',state,lang='es'){
 const doc=dom(),root=doc.createElement('main'),saved=[];
 const value=state??{profile:{revision:1,data:profile},proposals:[{id:'proposal',status:'PENDING',data:propose(profile)}],current:null,canApprove:role==='COACH'};
 const model={invalidate(){},newId:()=>String(saved.length),read:async()=>value,save:async c=>{saved.push(c);return {};}};
 const ui=UI.mount(root,{model,targets:{invalidate(){},list:async()=>[target]},role,document:doc,i18n:{getLang:()=>lang}});
 return {root,saved,ui,model,setLanguage(value){lang=value;ui.changeLanguage();}};
}


test('Mi plan: operation identifier remains synchronous and invalid serialized Promise cannot write',async()=>{
 const h=harness();await h.ui.refresh();
 const operationId=h.modules.ProfileUI.options.model.newId();
 assert.equal(typeof operationId,'string');assert.equal(JSON.parse(JSON.stringify({operationId})).operationId,'synthetic-operation');
 const {createProfileService}=require('../server/client-profile-service.cjs');let entered=false;
 const service=createProfileService({verifySession:async()=>{entered=true;},transaction:async()=>{entered=true;}});
 const invalid=JSON.parse(JSON.stringify({gymId:'synthetic',clientId:'synthetic',operationId:Promise.resolve('id'),kind:'PROFILE',baseRevision:0,profile:{}}));
 await assert.rejects(service.save('synthetic',invalid),/INVALID_OPERATION/);assert.equal(entered,false);
});

test('Mi plan: same actor SIGNED_IN and focus preserve profile while user, client and logout clear it',async()=>{
 const h=harness();await h.ui.refresh();let start=h.calls.length;
 h.ui.sessionChanged('a');await h.ui.refresh();
 assert.ok(h.calls.slice(start).some(c=>c[0]==='ProfileUI'&&c[1]==='suspend'));
 assert.ok(!h.calls.slice(start).some(c=>c[0]==='ProfileUI'&&c[1]==='clear'));
 start=h.calls.length;h.ui.suspend();await h.ui.refresh();
 assert.ok(!h.calls.slice(start).some(c=>c[0]==='ProfileUI'&&c[1]==='clear'));
 start=h.calls.length;await h.ui.refresh({gymId:'g2',clientId:'b'});
 assert.ok(h.calls.slice(start).some(c=>c[0]==='ProfileUI'&&c[1]==='clear'));
 start=h.calls.length;h.ui.sessionChanged('b');
 assert.ok(h.calls.slice(start).some(c=>c[0]==='ProfileUI'&&c[1]==='clear'));
 h.setUser('b');await h.ui.refresh();start=h.calls.length;h.ui.clear();
 assert.ok(h.calls.slice(start).some(c=>c[0]==='ProfileUI'&&c[1]==='clear'));
});

test('Mi plan: auth delegates SIGNED_IN identity checks without clearing and logout still clears',async()=>{
 const els={},handlers={},events=[];let refreshes=0,clears=0;
 const document={body:{dataset:{role:'CLIENT'}},getElementById:id=>els[id]??=element(id),querySelectorAll:()=>[],addEventListener(k,f){handlers[k]=f;}};
 const context={document,window:{addEventListener(k,f){handlers[k]=f;}},location:{pathname:'/index.html',origin:'https://example.invalid',search:'',hash:''},history:{replaceState(){}},sessionStorage:{getItem(){},setItem(){},removeItem(){}},
  fetch:async()=>({json:async()=>({publicKey:'synthetic',journeyAvailable:true})}),supabase:{},
  PilotAuth:{createClient:()=>({auth:{onAuthStateChange(f){handlers.auth=f;}}}),controller:()=>({verify:async()=>({status:'AUTHORIZED'}),invalidate(){}})},
  PilotMacrosService:{createModel:()=>({})},PilotMacrosUI:{mount(){throw Error('LEGACY_MOUNT');}},PilotClientJourney:{mount:()=>({refresh(){refreshes++;},clear(){clears++;},sessionChanged(id){events.push(id);},revalidate(){},suspend(){}})},setInterval(){},setTimeout(){}};
 await vm.runInNewContext(source('pilot-auth-ui.js'),context);assert.equal(refreshes,1);assert.equal(els['pilot-access'].hidden,false);
 const before=clears;handlers.auth('SIGNED_IN',{user:{id:'synthetic-actor'}});assert.deepEqual(events,['synthetic-actor']);assert.equal(clears,before);
 handlers.auth('SIGNED_OUT');assert.ok(clears>before);assert.equal(els['pilot-access'].hidden,true);
});

test('Mi plan: focus suspension preserves a dirty form and ignores obsolete read failure',async()=>{
 const f=fixture();await f.ui.refresh();
 const form=find(f.root,n=>n.tagName==='form')[0],weight=find(form,n=>n.name==='peso')[0];
 weight.value='83';await form.emit('input');
 const read=f.model.read;let reject;
 f.model.read=()=>new Promise((_,r)=>{reject=r;});const prior=f.ui.revalidate();
 f.ui.suspend();assert.equal(f.root.inert,true);reject(Error('invalidated'));await prior;
 assert.equal(find(f.root,n=>n.name==='peso')[0],weight);assert.equal(weight.value,'83');
 f.model.read=async()=>({...await read(),proposals:[]});await f.ui.revalidate();
 assert.equal(f.root.inert,false);assert.equal(find(f.root,n=>n.name==='peso')[0],weight);
 assert.equal(weight.value,'83');assert.equal(f.saved.length,0);
 f.ui.clear();assert.equal(find(f.root,n=>n.tagName==='form').length,0);
});

test('Mi plan: uncertain save retains draft and blocks another POST until explicit state read',async()=>{
 const f=fixture();await f.ui.refresh();let attempts=0,reads=0;
 const original=f.model.read;f.model.read=async()=>{reads++;return original();};
 f.model.save=async()=>{attempts++;throw Error('response-lost');};
 const form=find(f.root,n=>n.tagName==='form')[0],weight=find(form,n=>n.name==='peso')[0];
 weight.value='83';await form.emit('input');await form.emit('submit');await tick();
 assert.equal(attempts,1);assert.equal(find(f.root,n=>n.name==='peso')[0],weight);
 assert.equal(weight.value,'83');await form.emit('submit');await tick();assert.equal(attempts,1);
 f.ui.suspend();await f.ui.revalidate();assert.equal(weight.value,'83');assert.equal(attempts,1);
 const consult=find(f.root,n=>n.tagName==='button'&&n.textContent==='Consultar estado')[0];
 await consult.emit('click');assert.equal(reads,2);assert.equal(attempts,1);
});

test('revision 1971: client sees coach macros only, no projection or calculator',async()=>{
 const p={sexo:'m',edad:35,peso:80,estatura:175,actividad:1.55,goal:'bajar_grasa',weeksGoal:12,pesoObjetivo:75};
 const value={profile:{revision:1,data:p},proposals:[{status:'PENDING',data:propose(p)}],current:{origin:'COACH',macros:{proteinG:145,carbsG:215,fatG:59,kcal:1971}}};
 const f=fixture('CLIENT',value);await f.ui.refresh();
 assert.match(f.root.textContent,/Macros vigentes/);assert.match(f.root.textContent,/1971/);
 assert.doesNotMatch(f.root.textContent,/Nutrika|diagnóstico inicial|próximas 4|reverse/i);
 f.setLanguage('en');assert.match(f.root.textContent,/Current macros/);
 value.current.origin='CLIENT_CALCULATOR';await f.ui.refresh();
 assert.doesNotMatch(f.root.textContent,/1971|Nutrika/);
});

test('review editor and phase cues: bounded coach action, current client instructions ES/EN',async()=>{
 const reviews=require('../../nutrika/pilot-reviews.js'),doc=dom(),container=doc.createElement('div');
 const head={status:'ACTIVE',phaseKind:'REVERSE',targetId:'id',nextReviewOn:'2026-12-14'};
 const evidence={periodFrom:'2026-12-01',periodTo:head.nextReviewOn,expectedTargetId:'id',baseRevision:1,evidenceToken:'synthetic',records:[],summary:{averageWeight:null,averageKcalComplete:null,weightDays:0,habitsDays:0,completeIntakeDays:0,evaluable:0,adherent:0}};
 const model={invalidate(){},read:async()=>({head,currentTargetId:'id',canReview:true,history:[]}),preview:async()=>evidence};
 for(const lang of ['en','es']){
  await reviews.mount(container,{model,role:'CLIENT',document:doc,i18n:{getLang:()=>lang}}).show(target);
  assert.match(container.textContent,lang==='en'?/Next review: 2026-12-14/:/Próxima evaluación: 2026-12-14/);
  assert.doesNotMatch(container.textContent,/Initial|diagnóstico|Consultar registros|Load period/);
 }
 const data=propose(profile),state={profile:{data:profile,revision:2},current:{origin:'COACH',targetId:'id',macros:{proteinG:145,carbsG:215,fatG:59,kcal:1971}},canApprove:true,proposals:[]};
 const f=fixture('COACH',state,'en');await f.ui.refresh();
 f.model.save=async c=>{f.saved.push(c);state.proposals=[{id:'new',status:'PENDING',data:{...data,review:{periodTo:head.nextReviewOn,reason:'COVERAGE'},candidate:state.current.macros}}];};
 assert.equal(await f.ui.review({...target,gymId:'other'},evidence),false);
 await reviews.mount(container,{model,role:'COACH',onProposal:f.ui.review,document:doc,i18n:{getLang:()=>'en'}}).show(target);
 const click=txt=>find(container,n=>n.tagName==='button'&&n.textContent.includes(txt))[0].emit('click');
 await click('Load period');await click('Prepare 14-day');
 assert.equal(f.saved.length,1);assert.equal(f.saved[0].kind,'PROPOSE');
 const carbs=find(f.root,n=>n.name==='carbsG')[0];assert.equal(carbs.value,'215');
 carbs.value='220';await carbs.emit('input');
 assert.match(f.root.textContent,/1991/);assert.equal(f.saved.length,1);
});
