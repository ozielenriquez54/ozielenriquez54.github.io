'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const target={gymId:'gym-test',clientId:'client-test'},today='2026-12-19';
const walk=(n,p)=>[...(p(n)?[n]:[]),...n.children.flatMap(c=>walk(c,p))];
function setup(history){
 const make=tag=>({tagName:tag,children:[],listeners:{},style:{},attrs:{},value:'',_text:'',
  get textContent(){return this._text+this.children.map(c=>c.textContent).join(' ');},set textContent(v){this._text=String(v);this.children=[];},
  append(...items){this.children.push(...items);},replaceChildren(...items){this.children=items;this._text='';},
  setAttribute(k,v){this.attrs[k]=v;},querySelector(tag){return walk(this,n=>n!==this&&n.tagName===tag)[0]??null;},
  addEventListener(k,f){this.listeners[k]=f;},async emit(k){await this.listeners[k]?.({preventDefault(){}});}});
 const doc={createElement:make,createElementNS:(_,tag)=>make(tag)},scroll=[],reads=[],navigation=[],logs=[],weekly=[];
 const storage=new Map(),ctx=vm.createContext({document:doc,localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},scrollY:375,scrollTo:opts=>scroll.push(opts.top)});
 for(const name of ['client-i18n','diary-ui','client-home-ui'])vm.runInContext(fs.readFileSync(require.resolve('../../nutrika/pilot-'+name+'.js'),'utf8'),ctx);
 const old={targetId:'old-target',origin:'COACH',revision:1,macros:{kcal:1000,proteinG:80,carbsG:100,fatG:40}};
 const profile={current:{...old,targetId:'new-target',revision:2,macros:{kcal:2000,proteinG:150,carbsG:225,fatG:55}},targetHistory:[old],recordTargets:[{kind:'INTAKE_DAY',date:'2026-12-18',revision:1,recordId:'food-day',targetId:old.targetId}]};
 const defaultHistory=async(_,from,to)=>({days:Array.from({length:30},(_,i)=>{const d=new Date(from+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+i);const date=d.toISOString().slice(0,10);return {date,...(date==='2026-12-18'?{intake:{revision:1,recordId:'food-day',status:'COMPLETE',totals:{kcal:188,proteinG:20,carbsG:10,fatG:7}}}:{})};})});
 const slots={today:make('div'),progress:make('div')};
 const model={history:async(...args)=>{reads.push(args);return (history??defaultHistory)(...args);},save(){assert.fail('date navigation must not write');}};
 const ui=ctx.PilotClientHomeUI.mount(slots,{model,profiles:{read:async()=>profile},document:doc,diaryAvailable:true,
  domain:{dailyAdherence:()=>({status:'NOT_ADHERENT'})},navigate:opts=>navigation.push(opts),log:{show:(...a)=>logs.push(a)},
  TrackingUI:{mount:()=>({clear(){},weekly:(...a)=>weekly.push(a)})}});
 const input=()=>walk(slots.today,n=>n.type==='date')[0],button=text=>walk(slots.today,n=>n.tagName==='button'&&n.textContent.includes(text))[0];
 const select=async date=>{input().value=date;await input().emit('change');};
 return {ui,ctx,slots,reads,scroll,navigation,logs,weekly,input,button,select,profile};
}
test('progress date: historical totals and linked prescription, range, navigation and no writes',async()=>{
 const s=setup(),before=JSON.stringify(s.profile);await s.ui.show(target,today);await s.select('2026-12-18');
 assert.equal(s.reads.at(-1)[1],'2026-11-19');assert.equal(s.reads.at(-1)[2],'2026-12-18');
 assert.match(s.slots.today.textContent,/Resumen del día/);assert.match(s.slots.today.textContent,/Objetivo de este día/);
 assert.match(s.slots.today.textContent,/812/);assert.doesNotMatch(s.slots.today.textContent,/Tu objetivo de hoy/);
 assert.match(s.slots.progress.textContent,/0 de 1 día evaluado/);
 await s.button('Registrar peso').emit('click');assert.equal(s.logs.at(-1)[1],'2026-12-18');
 await s.button('Registrar comida').emit('click');assert.equal(s.navigation.at(-1).date,'2026-12-18');
 const details=s.slots.progress.querySelector('details');details.open=true;await details.emit('toggle');assert.equal(s.weekly.at(-1)[1],'2026-12-12');
 await s.ui.refresh();assert.equal(s.input().value,'2026-12-18');assert.equal(s.slots.progress.querySelector('details').open,true);assert.equal(s.scroll.at(-1),375);
 s.ctx.PilotClientI18n.setLang('en');await s.ui.refresh();assert.equal(s.input().value,'2026-12-18');assert.match(s.slots.today.textContent,/Target for this day/);
 await s.select('2026-12-17');assert.match(s.slots.today.textContent,/No target is linked to this day/);assert.doesNotMatch(s.slots.today.textContent,/2,000/);
 await s.button('Back to today').emit('click');assert.equal(s.input().value,today);assert.match(s.slots.today.textContent,/Today’s target/);
 assert.equal(JSON.stringify(s.profile),before);
});
test('progress date: invalid dates, same-scope refresh and scope changes',async()=>{
 const s=setup();await s.ui.show(target,today);const count=s.reads.length;
 for(const invalid of ['', '2026-02-30','2026-12-20']){await s.select(invalid);assert.equal(s.input().value,today);}
 assert.equal(s.reads.length,count);await s.button('Día anterior').emit('click');assert.equal(s.input().value,'2026-12-18');
 await s.ui.show({...target},today);assert.equal(s.input().value,'2026-12-18');
 const other={gymId:'other-gym',clientId:'other-client'};await s.ui.show(other,today);assert.equal(s.input().value,today);assert.deepEqual(s.reads.at(-1)[0],other);
 await s.select('2026-12-18');s.ui.clear();await s.ui.show(target,today);assert.equal(s.input().value,today);
});
test('progress date: late responses cannot replace a newer date or a cleared scope',async()=>{
 const pending=[];const s=setup((_,from,to)=>new Promise(resolve=>pending.push({to,resolve})));
 const first=s.ui.show(target,today);pending.shift().resolve({days:[{date:today}]});await first;
 const older=s.select('2026-12-18'),newer=s.select('2026-12-17');
 pending[1].resolve({days:[{date:'2026-12-17'}]});await newer;pending[0].resolve({days:[{date:'2026-12-18'}]});await older;
 assert.equal(s.input().value,'2026-12-17');pending.length=0;
 const stale=s.select('2026-12-16');s.ui.clear();pending[0].resolve({days:[{date:'2026-12-16'}]});await stale;assert.equal(s.slots.today.children.length,0);
});
test('progress date: loading keeps previous summary visible until the chosen date arrives',async()=>{
 let release;const s=setup((_,from,to)=>to===today?Promise.resolve({days:[{date:today}]}):new Promise(r=>release=r));
 await s.ui.show(target,today);const head=s.slots.today.children[0];
 const change=s.select('2026-12-18');assert.equal(s.slots.today.children[0],head);assert.match(s.slots.today.textContent,/Cargando/);
 assert.ok(s.slots.today.textContent.includes('Tu objetivo de hoy'));
 release({days:[{date:'2026-12-18'}]});await change;assert.doesNotMatch(s.slots.today.textContent,/Cargando/);assert.match(s.slots.today.textContent,/Resumen del día/);
});
test('progress date: composition routes selected date to Diary only in active scope',async()=>{
 // Reuse the existing composition harness without running its unrelated test cases.
 const element="function element(tag){return {tag,children:[],hidden:false,parentElement:{},textContent:'',append(...c){this.children.push(...c);},replaceChildren(...c){this.children=c;},setAttribute(){},addEventListener(k,f){this[k]=f;}};}\n",harness="function harness(role='CLIENT'){\n let user='a',lang='es',pending=null,list=[{gymId:'g1',clientId:'a',label:'A'},{gymId:'g2',clientId:'b',label:'B'}];\n const els={},modules={},listeners=[],calls=[];\n const doc={getElementById:id=>els[id]??=element(id),createElement:element,querySelectorAll:()=>[]};\n const client={auth:{getSession:async()=>({data:{session:user?{user:{id:user},access_token:'synthetic'}:null}})}};\n const api=name=>({createModel:()=>({invalidate(){},newId:()=> 'synthetic-operation',read:async()=>({}),list:async()=>pending?await pending:list}),mount:(container,options)=>{\n  const ui={options,clear(){calls.push([name,'clear']);},suspend(){calls.push([name,'suspend']);},show:async target=>{calls.push([name,'show',target.gymId,target.clientId]);},refresh:async()=>calls.push([name,'refresh']),revalidate:async()=>calls.push([name,'revalidate'])};modules[name]=ui;return ui;\n }});\n const context={document:doc,PilotClientI18n:{getLang:()=>lang},PilotClientShell:{showTab:(tab)=>calls.push(['tab',tab]),navigate(){},foodPanel(){},onLanguageChange:fn=>listeners.push(fn)}};\n for(const name of ['MacrosService','ProfileService','ProfileUI','Reviews','Inventory','Menu','TrackingService','TrackingUI','ClientHomeUI','DiaryService','DiaryUI','CoachObserver'])context['Pilot'+name]=api(name);\n vm.runInNewContext(source('pilot-client-journey.js'),context);\n const ui=context.PilotClientJourney.mount({client,role});\n return {ui,els,modules,calls,listeners,setList(v){list=v;},setUser(v){user=v;},setLang(v){lang=v;},delay(){let resolve;pending=new Promise(r=>resolve=r);return v=>{resolve(v);pending=null;};}};\n}\n";
 const context=vm.createContext({vm,source:name=>fs.readFileSync(require.resolve('../../nutrika/'+name),'utf8')});
 vm.runInContext(element+'\n'+harness+'\nthis.fixture=harness();',context);
 const h=context.fixture;await h.ui.refresh();const calls=[];
 h.modules.DiaryUI.show=async(t,date)=>calls.push([t.gymId,t.clientId,date]);
 h.modules.ClientHomeUI.options.navigate({tab:'food',date:'2026-12-18'});assert.deepEqual(calls,[['g1','a','2026-12-18']]);
 h.ui.suspend();h.modules.ClientHomeUI.options.navigate({tab:'food',date:'2026-12-17'});assert.equal(calls.length,1);
 await h.ui.refresh({gymId:'g2',clientId:'b'});calls.length=0;
 h.modules.ClientHomeUI.options.navigate({tab:'food',date:'2026-12-16'});assert.deepEqual(calls,[['g2','b','2026-12-16']]);
 h.ui.clear();h.modules.ClientHomeUI.options.navigate({tab:'food',date:'2026-12-15'});assert.equal(calls.length,1);
});
