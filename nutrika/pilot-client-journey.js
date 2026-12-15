(function(root){
 'use strict';
 // Composition only: authentication and every domain command stay in their existing modules.
 function mount({client,role,document:doc=root.document}){
  if(!['CLIENT','COACH'].includes(role))throw Error('JOURNEY_ROLE_REQUIRED');
  const shell=root.PilotClientShell,host=doc.getElementById('journey-target-root');
  let active=false,epoch=0,current=null,actor=null,choices=[];
  const models=[],uis=[];
  const tr=(es,en)=>root.PilotClientI18n.getLang()==='en'?en:es;
  const node=(tag,text)=>{const e=doc.createElement(tag);if(text!==undefined)e.textContent=text;return e;};
  const today=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');};
  const same=(a,b)=>a&&b&&a.gymId===b.gymId&&a.clientId===b.clientId;
  function model(api,...args){
   const source=api.createModel(client,...args);models.push(source);
   return Object.fromEntries(Object.entries(source).map(([k,fn])=>[k,k==='invalidate'?()=>fn():k==='newId'?()=>{
    if(!active||!current)throw Error('JOURNEY_INACTIVE');
    return fn();
   }:async(...a)=>{
    if(!active||!current)throw Error('JOURNEY_INACTIVE');
    if(a[0]?.gymId!==undefined&&!same(a[0],current))throw Error('JOURNEY_SCOPE_CHANGED');
    const ticket=epoch;
    const result=await fn(...a);if(!active||ticket!==epoch)throw Error('JOURNEY_CHANGED');return result;
   }]));
  }
  const targets=root.PilotMacrosService.createModel(client,role);
  const macros=()=>model(root.PilotMacrosService,role),profiles=()=>model(root.PilotProfileService);
  const keep=ui=>{uis.push(ui);return ui;};
  let home,diary,inventory,menu,observer;
  const refreshRecords=()=>active&&current?Promise.all([home?.show(current,today()),diary?.show(current,today()),observer?.refresh()]):Promise.resolve();
  const reviews=keep(root.PilotReviews.mount(doc.getElementById('review-root'),{model:model(root.PilotReviews)}));
  const profile=keep(root.PilotProfileUI.mount(doc.getElementById('profile-root'),{model:profiles(),role,
   targets:{invalidate(){},list:async()=>active&&current?[current]:[]},
   onApproved:()=>{if(active){menu?.clear();void refreshRecords();void reviews.refresh();}}
  }));
  doc.getElementById('macros-root').parentElement.hidden=true;
  if(role==='CLIENT'){
   menu=keep(root.PilotMenu.mount(doc.getElementById('menu-root'),{model:model(root.PilotMenu),onInventoryChanged:()=>active&&inventory.refresh(),onRecorded:refreshRecords}));
   shell.onTabChange?.(tab=>{if(tab==='menu'&&current){if(active)void menu.open();else menu.deferRead();}});
   inventory=keep(root.PilotInventory.mount(doc.getElementById('inventory-root'),{model:model(root.PilotInventory),onChanged:()=>active&&menu.clear()}));
   const log=keep(root.PilotTrackingUI.mount(doc.getElementById('tracking-root'),{model:model(root.PilotTrackingService),profiles:profiles(),onSaved:()=>active&&home.refresh()}));
   home=keep(root.PilotClientHomeUI.mount({today:doc.getElementById('home-today-root'),progress:doc.getElementById('home-progress-root')},{model:model(root.PilotTrackingService),profiles:profiles(),macros:macros(),log,logMacros:macros(),weeklyMacros:macros(),diaryAvailable:true,profileAvailable:true,navigate:shell.navigate}));
   diary=keep(root.PilotDiaryUI.mount(doc.getElementById('diary-root'),{model:model(root.PilotDiaryService),profiles:profiles(),macros:macros(),panel:shell.foodPanel(),onChanged:()=>active&&home.refresh()}));
  }else{
   for(const e of doc.querySelectorAll('[data-tab="foods"], [data-tab="menu"]'))e.hidden=true;
   observer=keep(root.PilotCoachObserver.mount({diary:doc.getElementById('diary-root'),progress:doc.getElementById('home-progress-root')},{model:model(root.PilotTrackingService),navigate:shell.navigate}));
  }
  function resetViews(){for(const ui of uis)ui.clear();for(const m of models)m.invalidate();}
  function clear(){active=false;epoch++;targets.invalidate();current=null;actor=null;choices=[];resetViews();host.replaceChildren();}
  function suspend(){menu?.pauseRead();active=false;epoch++;profile.suspend?.();inventory?.suspend?.();targets.invalidate();for(const m of models)m.invalidate();}
  function sessionChanged(userId){if(!userId||actor!==userId)clear();else suspend();}
  function chrome(){
   host.replaceChildren();if(!active)return;
   if(!choices.length){host.append(node('p',tr('No hay un cliente y gimnasio autorizados para esta vista.','No authorized client and gym are available for this view.')));return;}
   const label=node('label',tr('Cliente y gimnasio','Client and gym')),select=node('select');
   select.setAttribute('aria-label',label.textContent);
   choices.forEach((t,i)=>{const option=node('option',t.label);option.value=String(i);select.append(option);});
   select.value=String(choices.findIndex(t=>same(t,current)));
   select.addEventListener('change',()=>{const next=choices[Number(select.value)];if(next&&!same(next,current))void refresh(next);});
   label.append(select);host.append(label);
  }
  async function refresh(requested=null){
   const ticket=++epoch;menu?.pauseRead();active=false;profile.suspend?.();inventory?.suspend?.();targets.invalidate();
   try{
    const before=await client.auth.getSession(),session=before.data?.session;
    if(before.error||!session?.user?.id)throw Error();
    const list=await targets.list(),after=await client.auth.getSession();
    if(ticket!==epoch)return;
    if(after.error||after.data?.session?.user?.id!==session.user.id)throw Error();
    const next=list.find(t=>same(t,requested??current))??list[0];
    const changed=actor!==session.user.id||!same(current,next);
    if(changed)resetViews();
    actor=session.user.id;choices=list;current=next??null;active=true;chrome();
    if(!current)return;
    if(changed){
     menu?.show(current);
     if(menu&&shell.currentTab?.()==='menu')void menu.open();
     else shell.showTab('plan',{scroll:false});
     await Promise.all([profile.refresh(),reviews.show(current),inventory?.show(current),home?.show(current,today()),diary?.show(current,today()),observer?.show(current,today())]);
    }else {
     if(menu&&shell.currentTab?.()==='menu')menu.resumeRead();
     await Promise.all([profile.revalidate(),reviews.refresh(),inventory?.refresh(),home?.refresh(),diary?.refresh(),observer?.refresh()]);
    }
   }catch{if(ticket===epoch){clear();host.append(node('p',tr('No se pudo verificar el acceso. Vuelve a iniciar sesión o recarga.','Access could not be verified. Sign in again or reload.')));}}
  }
  shell.onLanguageChange(()=>{chrome();if(active){void home?.refresh();void diary?.refresh();void observer?.refresh();}});
  return {clear,suspend,sessionChanged,refresh,revalidate:()=>refresh()};
 }
 const api={mount};if(typeof module==='object'&&module.exports)module.exports=api;else root.PilotClientJourney=api;
})(globalThis);
