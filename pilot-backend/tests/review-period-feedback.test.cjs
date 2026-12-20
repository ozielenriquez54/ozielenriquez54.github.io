'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const UI=require('../../nutrika/pilot-reviews.js');
const find=(n,p)=>[...(p(n)?[n]:[]),...n.children.flatMap(c=>find(c,p))];
function fixture({lang='es',date='2026-12-19',preview,empty=false}={}){
 const make=tag=>({tagName:tag,children:[],attrs:{},style:{},listeners:{},_text:'',value:'',checked:false,
 get textContent(){return this._text+this.children.map(n=>n.textContent).join(' ');},set textContent(v){this._text=String(v);this.children=[];},append(...c){this.children.push(...c);},replaceChildren(...c){this.children=c;this._text='';},setAttribute(k,v){this.attrs[k]=v;},addEventListener(k,f){this.listeners[k]=f;},reportValidity:()=>true,async emit(k){return this.listeners[k]?.({preventDefault(){}});}});
 const doc={createElement:make},container=make('main'),target={gymId:'gym-synthetic',clientId:'client-synthetic'},calls=[];
 const event={kind:'START',revision:1,phaseKind:'DEFICIT',startedOn:'2026-12-18',recordedAt:'2026-12-18T10:00:00Z'};
 const state={canReview:true,currentTargetId:'target-synthetic',head:{...event,status:'ACTIVE',nextReviewOn:'2026-12-31'},history:empty?[]:[event]};
 const snapshot=JSON.stringify(state),model={invalidate(){},read:async t=>{calls.push(['read',t]);return state;},preview:async(t,d)=>{calls.push(['preview',t,d]);return preview?preview(t,d):{periodFrom:'2026-12-18',periodTo:d,records:[],summary:{weightDays:0,habitsDays:0,completeIntakeDays:0,averageWeight:null,averageKcalComplete:null}};},save(){assert.fail('no save authorized by reading');}};
 const ui=UI.mount(container,{model,role:'COACH',document:doc,i18n:{getLang:()=>lang},today:()=>date});
 const load=()=>find(container,n=>n.tagName==='button'&&/Consultar registros|Load period/.test(n.textContent))[0];
 const history=()=>find(container,n=>n.tagName==='details'&&/Historial de fase|Phase and decision/.test(n.textContent))[0];
 const end=()=>find(container,n=>n.type==='date')[0];
 return {ui,container,target,calls,state,snapshot,load,history,end,setDate:v=>date=v};
}
test('future review explains the exact date ES EN and history opens with no preview or writes',async()=>{
 for(const lang of ['es','en']){
  const f=fixture({lang});await f.ui.show(f.target);
  assert.match(f.container.textContent,lang==='es'?/Todavía no se puede evaluar/:/not available yet/);assert.match(f.container.textContent,/2026-12-31/);
  await f.load().emit('click');assert.equal(f.calls.length,1);
  f.history().open=true;await f.history().emit('toggle');assert.match(f.history().textContent,/2026-12-18/);
  assert.equal(f.calls.length,1);assert.equal(f.end().value,'2026-12-31');assert.equal(JSON.stringify(f.state),f.snapshot);
  f.end().value='2026-12-19';await f.end().emit('change');await f.load().emit('click');assert.equal(f.calls.length,1);
  assert.match(f.container.textContent,lang==='es'?/primera fecha disponible/:/earliest available/);assert.equal(f.history().open,true);
 }
});
test('available period loads independently; errors preserve history and chosen date, retry recovers',async()=>{
 let fail=true;const f=fixture({date:'2027-01-02',preview:async(_,d)=>{if(fail)throw Error('unavailable');return {periodFrom:'2026-12-19',periodTo:d,records:[],summary:{weightDays:0,habitsDays:0,completeIntakeDays:0,averageWeight:null,averageKcalComplete:null}};}});
 await f.ui.show(f.target);f.end().value='2027-01-01';await f.end().emit('change');
 f.history().open=true;await f.history().emit('toggle');const originalHistory=f.history();await f.load().emit('click');
 assert.equal(f.history(),originalHistory);assert.equal(f.history().open,true);assert.equal(f.end().value,'2027-01-01');assert.match(f.container.textContent,/No se pudo consultar el periodo/);
 fail=false;await f.load().emit('click');assert.equal(f.history().open,true);assert.equal(f.end().value,'2027-01-01');assert.match(f.container.textContent,/Cobertura del periodo/);
 assert.equal(JSON.stringify(f.state),f.snapshot);assert.equal(f.calls.filter(c=>c[0]==='preview').length,2);
});
test('empty history is explicit and a late preview cannot repopulate a cleared session',async()=>{
 let resolve;const f=fixture({date:'2026-12-31',empty:true,preview:()=>new Promise(r=>resolve=r)});
 await f.ui.show(f.target);assert.match(f.history().textContent,/Todavía no hay eventos/);
 const pending=f.load().emit('click');assert.match(f.container.textContent,/Consultando los registros/);assert.equal(f.load().disabled,true);
 f.ui.clear();resolve({records:[]});await pending;assert.equal(f.container.children.length,0);
});
test('history model uses an independent GET with no period date and no writes',async()=>{
 const urls=[],client={auth:{getSession:async()=>({data:{session:{user:{id:'synthetic'},access_token:'synthetic'}}})}};
 const model=UI.createModel(client,async(url,options)=>{urls.push(url);assert.equal(options.method,'GET');return {ok:true,json:async()=>({data:{history:[],head:{nextReviewOn:'2026-12-31'}}})};});
 const result=await model.read({gymId:'g',clientId:'c'});assert.deepEqual(result.history,[]);assert.equal(urls.length,1);assert.ok(!urls[0].includes('periodTo'));
});
