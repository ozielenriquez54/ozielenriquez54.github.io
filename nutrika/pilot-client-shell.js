(function(root){
  'use strict';
  // Shell de la experiencia del cliente: pestañas (Hoy, Alimentación, Progreso,
  // Mi plan), hoja de registro de peso/hábitos e idioma. No toca autenticación,
  // datos ni red: solo muestra/oculta contenedores que ya llenan los módulos.
  const doc=root.document;
  const TABS=['plan','foods','menu','food','progress'];
  const i18n=root.PilotClientI18n;
  const listeners=[],tabListeners=[];
  let currentTab;
  const $=id=>doc.getElementById(id);
  const reference=doc.body?.dataset.previewReference==='true';
  const tabKey=reference?'twogramms-reference-tab':'twogramms-tab';
  if(i18n?.STRINGS){
    Object.assign(i18n.STRINGS.es,{'visual.reference':'Referencia visual del 12 de noviembre · componentes actuales. DATOS SINTÉTICOS: sin sesión ni servicios; se descartan al recargar.','visual.connected':'Abrir recorrido conectado local','visual.compare':'Comparar con referencia visual','visual.food':'Alimentación'});
    Object.assign(i18n.STRINGS.en,{'visual.reference':'November 12 visual reference · current components. SYNTHETIC DATA: no session or services; discarded on reload.','visual.connected':'Open local connected journey','visual.compare':'Compare with visual reference','visual.food':'Nutrition'});
  }
  const storage={get(){try{return root.sessionStorage.getItem(tabKey);}catch{return null;}},set(v){try{root.sessionStorage.setItem(tabKey,v);}catch{}}};

  function targetLabel(target,role,index){
    const en=i18n?.getLang()==='en';
    const person=role==='CLIENT'?(en?'My goals':'Mis objetivos'):target.clientName||(en?'Client ':'Cliente ')+(target.clientNumber??index+1);
    return person+' · '+(target.gymName||((en?'Gym ':'Gimnasio ')+(target.gymNumber??1)));
  }
  function applyLanguage(){
    if(!i18n)return;
    const lang=i18n.getLang();doc.documentElement.lang=lang;
    for(const el of doc.querySelectorAll('[data-i18n]'))el.textContent=i18n.t(el.dataset.i18n);
    for(const el of doc.querySelectorAll('[data-i18n-aria]'))el.setAttribute('aria-label',i18n.t(el.dataset.i18nAria));
    const note=$('lang-note');if(note){const text=i18n.t('shell.partial');note.textContent=text;note.hidden=!text;}
  }
  function showTab(tab,{scroll=true}={}){
    root.PilotBarcode?.cancel();
    if(tab==='today')tab='progress';
    if(!TABS.includes(tab))tab='plan';
    for(const panel of doc.querySelectorAll('[data-panel]'))panel.hidden=panel.dataset.panel!==tab;
    for(const b of doc.querySelectorAll('[data-tab]')){if(b.dataset.tab===tab)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');}
    const repeatMenu=tab==='menu'&&currentTab===tab;
    currentTab=tab;storage.set(tab);
    for(const fn of tabListeners)fn(tab);
    if(repeatMenu)return;
    if(scroll)root.scrollTo?.({top:0,behavior:'instant'});
  }
  const dialog=()=>$('log-dialog');
  function openLog({focus}={}){
    const d=dialog();if(!d)return;
    if(!d.open){if(typeof d.showModal==='function')d.showModal();else d.setAttribute('open','');}
    // La interfaz de seguimiento se vuelve a dibujar al cargar el día; enfoca después.
    root.setTimeout(()=>{
      const r=$('tracking-root');if(!r)return;
      const target=focus==='habits'?r.querySelector('fieldset input[type=checkbox]'):r.querySelector('input[type=number]');
      target?.focus?.();target?.scrollIntoView?.({block:'center'});
    },350);
  }
  function closeLog(){const d=dialog();if(!d)return;if(typeof d.close==='function'&&d.open)d.close();else d.removeAttribute('open');}
  // Panel de alimentos (Alimentación): PilotDiaryUI dibuja dentro de #food-sheet-root.
  const foodDialog=()=>$('food-dialog');
  function openFood(){const d=foodDialog();if(d&&!d.open){if(typeof d.showModal==='function')d.showModal();else d.setAttribute('open','');}}
  function closeFood(){root.PilotBarcode?.cancel();const d=foodDialog();if(!d)return;$('food-sheet-root')?.replaceChildren();if(typeof d.close==='function'&&d.open)d.close();else d.removeAttribute('open');}
  const foodPanel=()=>foodDialog()?{get root(){return $('food-sheet-root');},open:openFood,close:closeFood}:null;
  function navigate(opts={}){
    if(opts.tab)showTab(opts.tab);
    if(opts.log)openLog(opts);
  }
  function init(){
    applyLanguage();
    for(const b of doc.querySelectorAll('[data-tab]'))b.addEventListener('click',()=>showTab(b.dataset.tab));
    showTab(storage.get()??(reference?'progress':'plan'),{scroll:false});
    $('log-close')?.addEventListener('click',closeLog);
    dialog()?.addEventListener('click',e=>{if(e.target===dialog())closeLog();}); // toque fuera de la hoja
    foodDialog()?.addEventListener('click',e=>{if(e.target===foodDialog())closeFood();});
    foodDialog()?.addEventListener('close',()=>$('food-sheet-root')?.replaceChildren());
    $('lang-toggle')?.addEventListener('click',()=>{i18n.setLang(i18n.getLang()==='en'?'es':'en');applyLanguage();for(const fn of listeners)fn();});
    // Al cerrar sesión o perder la autorización, la hoja de registro se cierra.
    const access=$('pilot-access');
    if(access&&root.MutationObserver)new root.MutationObserver(()=>{if(access.hidden){closeLog();closeFood();}}).observe(access,{attributes:true,attributeFilter:['hidden']});
  }
  root.PilotClientShell={navigate,showTab,targetLabel,currentTab:()=>currentTab,onTabChange(fn){tabListeners.push(fn);},openLog,closeLog,foodPanel,onLanguageChange(fn){listeners.push(fn);},applyLanguage};
  if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',init);else init();
})(globalThis);
