(function(root){
 'use strict';
 const domain=typeof module==='object'&&module.exports?require('./domain/manual-macros.cjs'):root.PilotManualMacros;
 const planning=typeof module==='object'&&module.exports?require('./domain/nutrition-planning.cjs'):root.PilotNutritionPlanning;
 const locale=typeof module==='object'&&module.exports?require('./pilot-profile-locale.js'):root.PilotProfileLocale;
 // Scoped presentation: reuse Twogramms tokens without changing other modules.
 const css=`#profile-root{font:15px/1.5 system-ui,sans-serif;color:var(--tg-body,#334155);display:grid;gap:14px}
 #profile-root h2,#profile-root h3,#profile-root h4{color:var(--tg-ink,#0f172a);margin:12px 0 8px}
 #profile-root .np-form,#profile-root .np-macros{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:16px}
 #profile-root .np-wide{grid-column:1/-1}#profile-root label{display:block;font-weight:600;font-size:.88rem;margin:0}
 #profile-root input[type=number],#profile-root select{font:inherit;display:block;width:100%;min-height:44px;box-sizing:border-box;margin:6px 0;padding:10px 12px;border:1px solid var(--tg-line,#e3e8f0);border-radius:12px;background:var(--tg-card,#fff);color:inherit}
 #profile-root button{font:inherit;min-height:44px;padding:8px 16px;border-radius:12px;border:1px solid var(--tg-blue,#2563eb);background:var(--tg-blue,#2563eb);color:white;cursor:pointer;margin:6px 6px 6px 0}
 #profile-root button:disabled{opacity:.45;cursor:not-allowed}#profile-root .np-note{background:var(--tg-blue-soft,#e8f0fe);padding:12px 14px;border-radius:12px}
 #profile-root .np-proposal{background:var(--tg-warn-soft,#fdf2e3);padding:12px 14px;border-radius:12px}
 #profile-root .np-current{background:var(--tg-good-soft,#e5f6ef);padding:12px 14px;border-radius:12px}
 #profile-root details{margin-top:14px;border:1px solid var(--tg-line,#e3e8f0);border-radius:12px;padding:12px 14px}
 #profile-root summary{cursor:pointer;font-weight:650;min-height:44px;display:flex;align-items:center;color:var(--tg-blue,#2563eb)}
 #profile-root .np-help{font-size:.86rem;color:var(--tg-muted,#64748b);font-weight:400}#profile-root .np-week{padding:10px 0;border-bottom:1px solid var(--tg-line,#e3e8f0);font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
 #profile-root .np-phase{border:1px solid var(--tg-line,#e3e8f0);border-radius:16px;padding:16px;margin:12px 0;background:var(--tg-card,#fff)}
 #profile-root .np-next-weeks{display:grid;gap:20px}#profile-root .np-block{border-left:3px solid var(--tg-blue,#2563eb);padding-left:16px;min-width:0}#profile-root .np-guidance{margin:12px 0;overflow-wrap:anywhere}#profile-root .np-current{background:var(--tg-card,#fff)}
 #profile-root .np-path{display:flex;list-style:none;padding:0;margin:16px 0;gap:8px;overflow-wrap:anywhere}#profile-root .np-path li{flex:1;border-top:4px solid var(--tg-line,#e3e8f0);padding-top:8px;font-size:.82rem}#profile-root .np-path li[aria-current=step]{border-color:var(--tg-blue,#2563eb);font-weight:700}
 #profile-root :focus-visible{outline:3px solid var(--tg-blue,#2563eb);outline-offset:2px}`;
 const activities=[
  ['1.2','Sedentario','Sin entrenamiento habitual o muy ocasional; paseos breves de 10–20 minutos. Gran parte del día sentado y poco movimiento cotidiano.'],
  ['1.375','Ligero','Como referencia, 1–3 sesiones por semana de 20–40 minutos. Día mayormente sentado, con caminatas y tareas ligeras.'],
  ['1.55','Moderado','Como referencia, 3–5 sesiones por semana de 30–60 minutos. Caminatas y movimiento cotidiano regular, además del entrenamiento.'],
  ['1.725','Activo','Como referencia, 6–7 sesiones por semana de 45–75 minutos. Bastante tiempo de pie o caminando y movimiento frecuente durante el día.'],
  ['1.9','Muy activo','Entrenamiento intenso casi diario de 60–90 minutos o más, a veces dos sesiones, junto con trabajo físico o movimiento cotidiano muy elevado.']
 ];
 function mount(container,{model,targets,role,document:doc=root.document,onProfileSaved=()=>{},onApproved=()=>{},i18n=locale.i18n}){
  let epoch=0,validationEpoch=0,selected=null,visible=null;
  let lang=i18n.getLang(),bindings=new Map(),attributes=new Map(),unitBindings=[],redrawLanguage=()=>{};
  const t=(s,v={})=>locale.t(s,Object.fromEntries(Object.entries(v).map(([k,value])=>[k,
   typeof value!=='number'?value:/kcal|energy|gasto|tdee|^start$/i.test(k)?Math.round(value):['p','c','f','proteinG','carbsG','fatG'].includes(k)?Number(value.toFixed(1)):value])),lang);
  const text=(n,s,v={})=>{bindings.set(n,[s,v]);n.textContent=t(s,v);};
  const attribute=(n,key,s)=>{attributes.set(n,[key,s]);n.setAttribute(key,t(s));};
  const forget=n=>{bindings.delete(n);attributes.delete(n);for(const child of n.children??[])forget(child);};
  const node=(tag,value)=>{const n=doc.createElement(tag);if(value!==undefined){if(tag==='label'){const span=doc.createElement('span');text(span,value);n.append(span);}else if(tag==='style')n.textContent=value;else text(n,value);}return n;};
  const button=(text,fn)=>{const b=node('button',text);b.type='button';b.addEventListener('click',fn);return b;};
  function clear(){epoch++;validationEpoch++;visible=null;bindings.clear();attributes.clear();unitBindings=[];redrawLanguage=()=>{};model.invalidate();targets.invalidate();container.replaceChildren();container.inert=false;}
  function suspend(){validationEpoch++;container.inert=true;}
  function changeLanguage(){
   const metrics=unitBindings.map(b=>b.read());lang=i18n.getLang();
   for(const [n,[s,v]] of bindings)n.textContent=n.targetLabel?n.targetLabel():t(s,v);
   for(const [n,[key,s]] of attributes)n.setAttribute(key,t(s));
   unitBindings.forEach((b,i)=>b.show(metrics[i]));redrawLanguage();
  }
  root.PilotClientShell?.onLanguageChange(changeLanguage);
  async function refresh(){
   clear();const ticket=epoch;container.append(node('p','Verificando perfil y acceso…'));
   try{
    const list=await targets.list();if(ticket!==epoch)return;
    container.replaceChildren();container.append(node('style',css),node('h2',role==='COACH'?'Perfil y revisión nutricional':'Perfil y objetivos'));
    if(!list.length){container.append(node('p','No hay clientes autorizados.'));return;}
    const select=node('select');attribute(select,'aria-label','Cliente y gimnasio');
    list.forEach((t,i)=>{const o=node('option',t.label);o.targetLabel=()=>root.PilotClientShell?.targetLabel?.(t,role,i)??t.label;o.textContent=o.targetLabel();o.value=String(i);select.append(o);});
    let index=list.findIndex(t=>t.gymId===selected?.gymId&&t.clientId===selected?.clientId);if(index<0)index=0;
    select.value=String(index);selected=list[index];container.append(select);
    const detail=node('section');container.append(detail);
    select.addEventListener('change',()=>{selected=list[Number(select.value)];void refresh();});
    const target={gymId:selected.gymId,clientId:selected.clientId};
    const state=await model.read(target);if(ticket!==epoch)return;
    if(role==='CLIENT'&&!state.profile&&!state.current)root.PilotClientShell?.showTab('plan',{scroll:false});
    visible={target,state};render(detail,state,target,ticket);
   }catch{if(ticket===epoch){container.replaceChildren(node('p','No se pudo verificar el perfil. No se muestran datos anteriores.'),button('Reintentar',refresh));}}
  }
  function clientOverview(detail,state){
   const approved=state.current?state.proposals.find(p=>['APPROVED','INITIAL'].includes(p.status)&&p.targetId===state.current.targetId):null;
   const latest=state.proposals[0],goal=approved?.data.profile.goal;
   const goals={bajar_grasa:'Bajar grasa',ganar_musculo:'Ganar músculo',mantenimiento:'Mantenimiento'};
   const hero=node('article');hero.className='np-phase np-current';
   hero.append(node('h3',state.current?'Tus objetivos vigentes':'Tu diagnóstico inicial'));
   if(state.current){
    const m=state.current.macros,values=node('p');text(values,'Macros iniciales: P {p}, C {c}, G {f} g · {kcal} kcal',{p:m.proteinG,c:m.carbsG,f:m.fatG,kcal:m.kcal});hero.append(values);
    hero.append(node('h4','Objetivo de esta prescripción'),node('p',goals[goal]??'Confirma el objetivo con tu coach'));
    hero.append(node('p','Utiliza estos objetivos. Un ajuste posterior del coach los sustituirá cuando esté vigente, conservando las versiones anteriores.'));
    if(latest?.status==='PENDING')hero.append(node('p','Hay una nueva propuesta pendiente. Sigue con tu prescripción actual hasta que tu coach apruebe un cambio.'));
   }else{
    hero.className='np-phase np-proposal';hero.append(node('p','Guarda tu perfil, calcula con Nutrika y confirma tus objetivos iniciales para utilizarlos sin esperar aprobación del coach.'));
   }
   const versions=[];
   function versionCard(parent,v){
    const line=node('p');const update=()=>text(line,'Versión {version} · {origin} · Inicio: {date}',{version:v.revision??t('No disponible'),origin:t(v.origin==='CLIENT_CALCULATOR'?'Cliente / calculadora':v.origin==='COACH'?'Coach':'No disponible'),date:v.effectiveFrom??t('No disponible')});versions.push(update);update();parent.append(line);
   }
   redrawLanguage=()=>{for(const update of versions)update();};
   if(state.current)versionCard(hero,state.current);
   if(state.targetHistory?.length){const history=node('details');history.append(node('summary','Historial de objetivos'));for(const v of state.targetHistory){const row=node('article');versionCard(row,v);if(v.macros){const m=v.macros,line=node('p');text(line,'Macros iniciales: P {p}, C {c}, G {f} g · {kcal} kcal',{p:m.proteinG,c:m.carbsG,f:m.fatG,kcal:m.kcal});row.append(line);}history.append(row);}hero.append(history);}
   detail.append(hero,node('h3','Tus próximas 4 semanas'),node('p','Guía futura en dos bloques de 14 días, no un registro de avance. El diagnóstico inicial de 7 días se conserva; no retrasa el uso de tus objetivos iniciales.'));
   detail.append(node('p',root.PilotReviews?'Consulta la fase confirmada y sus revisiones en Fase y evaluaciones del coach. Esta guía de cuatro semanas no indica avance real.':'No hay una fase activa ni un inicio de evaluación confirmados en esta vista. Las evaluaciones requieren registros suficientes; no se asignan fechas ni cambios automáticos.'));
   const weeks=node('div');weeks.className='np-next-weeks';
   const focus=!state.current?'Conocer tu rutina y completar el diagnóstico.':goal==='bajar_grasa'?'Observar cómo llevas la prescripción orientada a bajar grasa.':goal==='ganar_musculo'?'Observar cómo llevas la prescripción orientada a ganar músculo.':goal==='mantenimiento'?'Observar la constancia con tu prescripción de mantenimiento.':'Entender cómo llevas tu prescripción y aclarar la fase con tu coach.';
   const titles=['Semana 1 — Comienza tu plan','Semana 2 — Revisa tu progreso','Semana 3 — Continúa o ajusta','Semana 4 — Evalúa el siguiente bloque'];
   const actions=['Conoce tus objetivos, selecciona alimentos y comienza a registrar comidas, peso y hábitos para establecer tu punto de partida.','Continúa con tus objetivos vigentes y reúne registros de peso, hábitos y adherencia.','Mantén tus objetivos vigentes. Usa nuevos macros solo si hay un ajuste del coach que ya esté efectivo.','Reúne las observaciones del segundo bloque para decidir los siguientes pasos con datos disponibles.'];
   const aims=[focus,'Observar tu constancia y las dificultades del primer bloque.','Dar continuidad al plan sin anticipar ajustes ni cambios de fase.','Valorar la evolución registrada, sin prometer resultados.'];
   for(let block=0;block<2;block++){
    const group=node('section');group.className='np-block';group.append(node('h3',block===0?'Bloque 1 · 14 días':'Bloque 2 · 14 días'));
    for(let i=block*2;i<block*2+2;i++){
     const card=node('article');card.className='np-phase np-guidance';card.append(node('h4',titles[i]),node('h4','Qué buscamos'),node('p',aims[i]),node('h4','Qué puedes hacer'),node('p',actions[i]),node('h4','Seguimiento'));
     card.append(node('p',i%2===1?'Al completar el bloque de 14 días, revisa peso, hábitos y adherencia si existen registros suficientes. Si faltan, continúa reuniendo información.':i===0?'Durante el diagnóstico inicial de 7 días, registra tu rutina y las dudas que surjan.':'Observa cómo llevas los objetivos efectivos, sin interpretar esta semana como una fase nueva.'));
     group.append(card);
    }
    weeks.append(group);
   }
   detail.append(weeks);
   const reverse=node('section');reverse.className='np-reverse';reverse.append(node('h3','Tu reverse dieting · proyección'));
   if(!state.current||!approved){
    reverse.append(node('p','Para mostrar esta proyección necesitamos objetivos vigentes vinculados a su perfil de cálculo.'));
   }else if(approved.data.profile.goal!=='bajar_grasa'){
    reverse.append(node('p','Nutrika no propone una etapa de reverse para este objetivo. Tus objetivos vigentes se mantienen.'));
   }else{
    try{
     const {proteinG,carbsG,fatG}=state.current.macros;
     const result=planning.recalculate(approved.data.profile,{proteinG,carbsG,fatG}),rows=result.plan.weeklyTimeline;
     if(!rows?.length||rows.some(r=>!['week','kcal','p','c','f'].every(k=>Number.isFinite(r[k]))))throw Error('REVERSE_UNAVAILABLE');
     reverse.append(node('p','Referencia diaria calculada por Nutrika para cada semana de una posible transición hacia mantenimiento. No es tu fase actual ni cambia tus objetivos del Diario.'));
     const baseline=node('p');text(baseline,'Punto de partida vigente: {kcal} kcal al día · P {p}, C {c}, G {f} g.',{kcal:state.current.macros.kcal,p:state.current.macros.proteinG,c:state.current.macros.carbsG,f:state.current.macros.fatG});reverse.append(baseline);
     const label=node('label','Consultar semana de reverse'),select=node('select');attribute(select,'aria-label','Consultar semana de reverse');
     for(const row of rows){const option=node('option');text(option,'Semana {week} de reverse',{week:row.week});option.value=String(row.week);select.append(option);}select.value=String(rows[0].week);label.append(select);reverse.append(label);
     const reference=node('p');reference.className='np-note';reference.setAttribute('aria-live','polite');reverse.append(reference);
     const show=()=>{const row=rows.find(r=>String(r.week)===select.value);if(row)text(reference,'Referencia diaria · Semana {week}: {kcal} kcal · Proteínas {p} g · Carbohidratos {c} g · Grasas {f} g.',row);};select.addEventListener('change',show);show();
     reverse.append(node('p','Estos valores corresponden a cada día de la semana consultada, no al total semanal. El inicio y los ajustes requieren revisión; aquí no se asignan fechas ni se activan cambios.'));
    }catch{reverse.append(node('p','No se pudo calcular la proyección de reverse con estos datos. Tus objetivos vigentes no cambian.'));}
   }
   detail.append(reverse);
   const next=node('article');next.className='np-phase';next.append(node('h3','Ahora selecciona tus alimentos'),node('p','Agrega los alimentos que tienes disponibles, los que te gustan y tus recetas favoritas. Twogramms utilizará esta información para preparar tu menú de acuerdo con tus objetivos nutricionales.'),node('p',root.PilotMenu?'Después, abre Mi menú para preparar opciones con tus alimentos seleccionados.':'El generador de menús sigue pendiente de integración; todavía no se preparan menús automáticamente.'),button('Ir a Mis alimentos',()=>root.PilotClientShell?.showTab('foods')));detail.append(next);
   const future=node('details');future.className='np-future';future.append(node('summary','Más adelante · opciones para revisar con tu coach'));
   const source=approved??(!state.current?latest:null);
   if(source?.data.profile.goal==='bajar_grasa'){
    future.append(node('h4','Pausa de dieta'),node('p','Es una pausa del déficit para trabajar cerca del mantenimiento. Aquí es solo una opción futura: tu coach debe confirmar si corresponde y aprobar sus macros.'));
    future.append(node('h4','Reverse diet'),node('p','Es una transición gradual hacia mantenimiento. Tu coach revisaría cada ajuste; no comienza al terminar una semana del calendario.'));
   }else if(source?.data.profile.goal==='ganar_musculo'){
    future.append(node('h4','Pausas de mantenimiento'),node('p','Tu coach puede revisar una pausa del superávit. No está activa ni tiene macros asignados por esta guía.'));
   }
   future.append(node('h4','Mantenimiento'),node('p','Busca sostener hábitos y revisar la estabilidad. Solo será tu fase cuando tu coach la confirme; esta explicación no sustituye una prescripción.'));
   detail.append(future);
  }
  function render(detail,state,target,ticket){
   const info=node('p',role==='CLIENT'?'Guarda tu perfil para calcular tus objetivos con Nutrika. El peso mostrado es el del perfil, no una medición diaria actualizada.':'El cliente puede activar sus primeros objetivos con Nutrika. El coach asignado debe aprobar los ajustes posteriores. Guardar el perfil conserva los objetivos vigentes.');info.className='np-note';detail.append(info);
   const form=node('form'),fields={};
   form.className='np-form';
   const descriptors=[['sexo','Sexo utilizado por la fórmula',[['m','Hombre'],['f','Mujer']]],['edad','Edad (años)',14,90,1],['peso','Peso de referencia (kg)',30,250,0.1],['estatura','Estatura (cm)',120,230,0.1],['actividad','Actividad habitual',[[1.2,'Sedentario'],[1.375,'Ligero'],[1.55,'Moderado'],[1.725,'Activo'],[1.9,'Muy activo']]],['goal','Objetivo',[['bajar_grasa','Bajar grasa'],['ganar_musculo','Ganar músculo'],['mantenimiento','Mantenimiento']]],['weeksGoal','Plazo deseado (semanas)',2,52,1],['pesoObjetivo','Peso objetivo (kg), opcional',20,300,0.1]];
   for(const [key,label,min,max,step] of descriptors){
    if(key==='sexo'||key==='goal'){const heading=node('h3',key==='sexo'?'Tu perfil nutricional':'Tus objetivos físicos');heading.className='np-wide';form.append(heading);}
    const wrap=node('label',label+' '),input=node(Array.isArray(min)?'select':'input');input.name=key;
    if(Array.isArray(min)){const blank=node('option','Seleccionar');blank.value='';input.append(blank);for(const [v,label] of min){const o=node('option',label);o.value=String(v);input.append(o);}}
    else{input.type='number';input.min=String(min);input.max=String(max);input.step=String(step);}
    input.required=key!=='pesoObjetivo';input.value=String(state.profile?.data[key]??'');fields[key]=input;wrap.append(input);form.append(wrap);
    if(['peso','pesoObjetivo','estatura'].includes(key)){
     const inches=node('input'),inchWrap=node('label','Pulgadas');inches.type='number';inches.name='heightInches';inches.min='0';inches.max='11.999999999';inches.step='any';inchWrap.append(inches);
     if(key==='estatura')form.append(inchWrap);
     let internal=state.profile?.data[key]??null,shown='',shownInches='',mode=lang;
     const read=()=>{
      if(input.value===shown&&(key!=='estatura'||mode!=='en'||inches.value===shownInches))return internal;
      if(input.value==='')return key==='estatura'&&mode==='en'&&inches.value!==''?NaN:null;
      const v=Number(input.value);
      return mode!=='en'?v:key==='estatura'?(inches.value===''?NaN:locale.units.feetToCm(v,Number(inches.value))):locale.units.lbToKg(v);
     };
     const show=value=>{
      internal=value;mode=lang;input.step='any';inchWrap.hidden=lang!=='en';inches.required=key==='estatura'&&lang==='en';
      if(key==='estatura'&&lang==='en'){
       input.min='3';input.max='7';input.step='1';const h=value===null?null:locale.units.cmToFeet(value);
       const rounded=h?Number(h.inches.toFixed(1)):0;
       input.value=h?String(h.feet+(rounded===12?1:0)):'';inches.value=h?String(rounded===12?0:rounded):'';
      }else{
       const imperial=lang==='en';input.min=String(imperial?locale.units.kgToLb(min):min);input.max=String(imperial?locale.units.kgToLb(max):max);
       input.value=value===null?'':String(Number((imperial?locale.units.kgToLb(value):value).toFixed(1)));
       if(imperial){input.min=String(Math.floor(Number(input.min)*10)/10);input.max=String(Math.ceil(Number(input.max)*10)/10);}
      }
      shown=input.value;shownInches=inches.value;
     };
     fields[key]={read};unitBindings.push({read,show});show(internal);
    }
    if(key==='actividad'){
     const help=node('p');help.id='nutrition-activity-help';help.className='np-help';help.setAttribute('aria-live','polite');input.setAttribute('aria-describedby',help.id);
     const describe=()=>{const item=activities.find(([value])=>value===input.value);text(help,item?item[2]:'Selecciona el nivel que mejor describa tu entrenamiento y tu movimiento cotidiano.');};
     input.addEventListener('change',describe);describe();wrap.append(help);
     const guide=node('details');guide.className='np-wide';guide.append(node('summary','Cómo elegir entre los cinco niveles de actividad'));
     guide.append(node('p','Referencias orientativas para describir tu rutina, no una pauta de ejercicio. La duración por sí sola no determina tu nivel: considera también la intensidad y el movimiento fuera del entrenamiento. Tu coach puede ayudarte a elegir.'));
     for(const [,name,description] of activities){guide.append(node('h4',name),node('p',description));}form.append(guide);
    }
   }
   const feedback=node('p');feedback.setAttribute('role','status');
   let saving=false,uncertain=false;
   for(const event of ['input','change'])form.addEventListener(event,()=>{if(visible)visible.dirty=true;});
   async function act(command,approved=false){
    if(ticket!==epoch||saving||uncertain||container.inert)return;saving=true;detail.inert=true;
    if(visible)visible.dirty=true;
    try{await model.save({...target,operationId:model.newId(),...command});if(ticket!==epoch)return;if(approved)onApproved();else if(command.kind==='PROFILE')onProfileSaved();await refresh();}
    catch{if(ticket===epoch){uncertain=true;save.disabled=true;text(feedback,'No se confirmó el guardado. Vuelve a consultar el estado antes de intentarlo de nuevo.');detail.append(button('Consultar estado',refresh));}}
    finally{saving=false;if(ticket===epoch)detail.inert=false;}
   }
   form.addEventListener('submit',event=>{
    event.preventDefault();if(form.reportValidity&&!form.reportValidity())return;
    const profile=Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,v.read?v.read():['sexo','goal'].includes(k)?v.value:v.value===''?null:Number(v.value)]));
    void act({kind:'PROFILE',baseRevision:state.profile?.revision??0,profile});
   });
   const save=node('button',role==='CLIENT'?'Guardar perfil':'Guardar perfil sin prescribir');save.type='submit';save.className='np-wide';form.append(save);detail.append(form,feedback);
   if(state.profile){
    const saved=node('p');text(saved,'Perfil guardado · revisión {revision}. El peso de referencia pertenece a este diagnóstico; el registro diario no lo cambia automáticamente.',{revision:state.profile.revision});detail.append(saved);
    const generate=button(role==='CLIENT'?'Calcular con Nutrika':'Generar propuesta para revisión',()=>act({kind:'PROPOSE',profileRevision:state.profile.revision}));detail.append(generate);
    form.addEventListener('input',()=>{generate.disabled=true;text(info,'Guarda los cambios del perfil antes de generar otra propuesta.');});
    form.addEventListener('change',()=>{generate.disabled=true;});
   }
   if(role==='CLIENT'){
    const proposal=state.proposals[0],data=proposal?.data;
    const fresh=proposal?.status==='PENDING'&&state.profile&&data?.profile&&Object.keys(state.profile.data).every(key=>data.profile[key]===state.profile.data[key]);
    if(data?.candidate){
     const m=data.candidate,calculated=node('article');calculated.className='np-phase';calculated.append(node('h3','Cálculo de Nutrika'));
     const values=node('p');text(values,'Proteínas: {p} g · Carbohidratos: {c} g · Grasas: {f} g · {kcal} kcal',{p:m.proteinG,c:m.carbsG,f:m.fatG,kcal:m.kcal});calculated.append(values);detail.append(calculated);
     if(!state.current&&fresh&&data.blockers?.length===0){
      const checks=[];let required;
      try{const {kcal,...macros}=m;required=domain.reviewManualMacros(macros).requiredConfirmations.zeroMacros;}catch{required=null;}
      if(required){
       for(const key of required){const wrap=node('label'),label=node('span'),input=node('input');text(label,'Confirmo {macro} en cero',{macro:t({proteinG:'Proteína',carbsG:'Carbohidratos',fatG:'Grasa'}[key])});input.type='checkbox';wrap.append(label,input);calculated.append(wrap);checks.push([key,input]);}
       const use=button('Guardar y usar mis objetivos iniciales',()=>{
        if(use.disabled)return;
        const confirmations={zeroMacros:checks.filter(([,input])=>input.checked).map(([key])=>key),energyChange:false};
        try{const {kcal,...macros}=m;domain.validateManualMacros(macros,confirmations);}catch{text(feedback,'Revisa los valores y completa las confirmaciones necesarias.');return;}
        return act({kind:'INITIAL',profileRevision:state.profile.revision,confirmations},true);
       });calculated.append(node('p','Puedes utilizarlos inmediatamente después de guardarlos, sin aprobación del coach.'),use);
       for(const event of ['input','change'])form.addEventListener(event,()=>{use.disabled=true;});
      }
     }else calculated.append(node('p',state.current?'Este cálculo no sustituye tus objetivos vigentes. Los cambios posteriores corresponden al coach.':'El cálculo necesita actualizarse o corregirse. Revisa tu perfil y vuelve a calcular antes de guardar objetivos.'));
    }else if(proposal)detail.append(node('p','El cálculo necesita actualizarse o corregirse. Revisa tu perfil y vuelve a calcular antes de guardar objetivos.'));
    clientOverview(detail,state);return;
   }
   detail.append(node('h3','Cálculo y estado de prescripción'));
   if(!state.current){const pending=node('p','Sin prescripción aprobada. Las estimaciones y propuestas todavía no son tus objetivos asignados.');pending.className='np-note';detail.append(pending);}
   else{const m=state.current.macros,current=node('p');text(current,'Prescripción vigente: P {p}, C {c}, G {f} g; {kcal} kcal. Se mantiene hasta una nueva aprobación explícita del coach.',{p:m.proteinG,c:m.carbsG,f:m.fatG,kcal:m.kcal});current.className='np-current';detail.append(current);}
   const proposal=state.proposals[0];if(!proposal){detail.append(node('p','Sin propuesta calculada.'));return;}
   const data=proposal.data;
   const linked=Boolean(state.current?.targetId&&proposal.targetId===state.current.targetId);
   const approvedCurrent=proposal.status==='APPROVED'&&linked;
   const initialCurrent=proposal.status==='INITIAL'&&linked;
   const activeLabel=initialCurrent?'Objetivos iniciales activos de Nutrika':approvedCurrent?'Prescripción inicial aprobada':null;
   const statusLabel=activeLabel??({PENDING:'pendiente de revisión',STALE:'requiere recalcular',APPROVED:'Prescripción anterior del coach',INITIAL:'Cálculo inicial anterior de Nutrika'}[proposal.status]??'No se pudo verificar el estado de la propuesta.');
   detail.append(node('h3',approvedCurrent?'aprobada':statusLabel));
   const estimate=node('p');text(estimate,'Estimación original de Nutrika: {kcal} kcal. Gasto estimado: {tdee} kcal.',data.original);detail.append(estimate,node('p','Agua: el seguimiento no está conectado aquí (L).'));
   const candidateSummary=node('p'),projection=node('p'),plan=node('section');
   candidateSummary.className='np-proposal';candidateSummary.setAttribute('aria-live','polite');projection.className='np-help';
   detail.append(candidateSummary,projection,plan,node('p','Menús futuros: el generador original de Nutrika todavía no está conectado a este módulo. No se generan ni actualizan menús aquí.'));
   if(activeLabel)candidateSummary.className='np-current';
   const initialMacros=activeLabel?state.current.macros:data.candidate;
   if(proposal.status==='APPROVED'&&!approvedCurrent)detail.append(node('p','Archivo de la propuesta original: esta planificación no representa una asignación histórica ajustada por el coach.'));
   function redrawPlanning(macros){
    const result=planning.recalculate(data.profile,macros),m=result.candidate;
    forget(plan);
    text(candidateSummary,'{status}: proteína {p} g, carbohidratos {c} g, grasa {f} g. Energía derivada: {kcal} kcal.',{status:t(initialCurrent?'Macros iniciales vigentes':approvedCurrent?'Macros aprobados vigentes':'Macros candidatos'),p:m.proteinG,c:m.carbsG,f:m.fatG,kcal:m.kcal});
    if(result.timeline)text(projection,'Referencia del objetivo original: {low}–{high} semanas. Esta fórmula depende del objetivo y los pesos; no estima un plazo nuevo según los macros editados.',{low:result.timeline.weeksLow,high:result.timeline.weeksHigh});
    else text(projection,'Sin peso objetivo para estimar un plazo. La proyección de peso según calorías no está integrada.');
    plan.replaceChildren(node('h3','Planificación recalculada, sin cambios automáticos de prescripción'));
    const path=node('ol');path.className='np-path';path.setAttribute('aria-label',t('Ruta de fases, no avance por calendario'));
    for(const [i,phase] of result.plan.phases.entries()){
     const name=phase.name.split(' · ')[1]??phase.name,item=node('li',name);
     if(i===0&&approvedCurrent)item.setAttribute('aria-current','step');path.append(item);
    }
    plan.append(path,node('p','La duración es orientativa; no se calcula un porcentaje de avance sin una fase aprobada y seguimiento conectado.'));
    const future=node('details');future.append(node('summary','Fases futuras · requieren aprobación'));
    for(const [i,phase] of result.plan.phases.entries()){
     const card=node('article');card.className='np-phase';
     card.append(node('h4',phase.name.split(' · ')[1]??phase.name),node('p',i===0?(proposal.status==='PENDING'?'Propuesta pendiente':statusLabel):'Futura · sin aprobar'));
     const duration=node('p');text(duration,'Duración estimada: {weeks} semanas',{weeks:phase.weeks??t('Por revisar')});card.append(duration);
     const start=i===0?result.plan.phase1Timeline[0]:result.plan.weeklyTimeline?.[0];
     if(start){const values=node('p');text(values,'Macros iniciales: P {p}, C {c}, G {f} g · {kcal} kcal',start);card.append(values);}
     else card.append(node('p','Macros futuros pendientes de revisión'));
     if(i>0){const reference=node('p');text(reference,'Referencia de fase: {kcal} kcal; inicio propuesto: {start} kcal',{kcal:phase.kcal,start:start?.kcal??t('Por revisar')});card.append(reference);future.append(card);}else plan.append(card);
    }
    if(result.plan.phases.length>1)plan.append(future);
    plan.append(node('p','La primera semana conserva exactamente los macros indicados. Las semanas posteriores son propuestas de Nutrika y requieren nueva revisión y aprobación del coach. Las pausas de dieta, reverse y mantenimiento no se activan por calendario; la prescripción vigente se mantiene hasta nueva aprobación.'));
    const weekly=node('details');weekly.className='np-weekly';weekly.open=role==='COACH';weekly.append(node('summary','Detalle semanal'));plan.append(weekly);
    for(const [label,rows] of [['Primera fase',result.plan.phase1Timeline],['Transición posterior',result.plan.weeklyTimeline]])if(rows){weekly.append(node('h4',label));for(const row of rows){
     const initial=label==='Primera fase'&&row.week===1;
     const status=initial?(proposal.status==='PENDING'?'Propuesta inicial sin activar':statusLabel):'Propuesta posterior: requiere nueva aprobación';
     const line=node('p');text(line,'{status} · Semana {week}: {kcal} kcal; P {p}, C {c}, G {f} g{pause}.',{...row,status:t(status),pause:row.isBreak?t(' · pausa de mantenimiento propuesta'):''});line.className='np-week';weekly.append(line);
    }}
    return result;
   }
   function clearPlanning(){forget(plan);text(candidateSummary,'Macros candidatos pendientes de valores válidos.');text(projection,'Planificación pendiente de valores válidos.');plan.replaceChildren(node('h3','Planificación no disponible'));
   }
   let lastMacros=initialMacros;
   redrawLanguage=()=>{if(lastMacros){const {proteinG,carbsG,fatG}=lastMacros;try{redrawPlanning({proteinG,carbsG,fatG});}catch{clearPlanning();}}};
   if(initialMacros){const {proteinG,carbsG,fatG}=initialMacros;try{redrawPlanning({proteinG,carbsG,fatG});}catch{clearPlanning();}}else clearPlanning();
   if(data.blockers.length){detail.append(node('p','La propuesta no puede aprobarse. Revisa la coherencia del objetivo, los límites de macros y el presupuesto energético; corrige el perfil y vuelve a calcular.'));return;}
   if(proposal.status!=='PENDING')return;
   if(role!=='COACH'||!state.canApprove){detail.append(node('p','Solo el coach asignado puede aprobar una propuesta pendiente. La prescripción vigente se conserva.'));return;}
   const reviewBox=node('section');detail.append(node('h3','Revisión del coach'),node('p','Edita los gramos para recalcular la propuesta. Después revisa los valores y aprueba para asignarlos.'),reviewBox);const inputs={};let prepared=null;
   const macroFields=node('div');macroFields.className='np-macros';reviewBox.append(macroFields);
   const confirmationBox=node('div'),output=node('p'),reviewFeedback=node('p');
   const approve=button('Aprobar y asignar estos macros',()=>{if(prepared)void act(prepared,true);});approve.disabled=true;
   for(const [key,label] of [['proteinG','Proteína'],['carbsG','Carbohidratos'],['fatG','Grasa']]){
    const wrap=node('label',label),input=node('input');wrap.append(node('span',' (g)'));input.type='number';input.name=key;input.step='1';input.min='0';input.max=String(domain.LIMITS[key].max);input.value=String(data.candidate[key]);wrap.append(input);macroFields.append(wrap);inputs[key]=input;input.addEventListener('input',update);
   }
   let checks=[],energy=null;
   function values(){return Object.fromEntries(Object.entries(inputs).map(([k,v])=>[k,/^\d+$/.test(v.value)?Number(v.value):NaN]));}
   function invalidateReview(){prepared=null;approve.disabled=true;text(reviewFeedback,'');}
   function update(){
    invalidateReview();forget(confirmationBox);confirmationBox.replaceChildren();checks=[];energy=null;
    try{
     lastMacros=values();const r=domain.reviewManualMacros(lastMacros,state.current?.macros.kcal??null);redrawPlanning(lastMacros);text(output,'Energía a asignar: {kcal} kcal (4P + 4C + 9G).',{kcal:r.macros.kcal});
     for(const key of r.requiredConfirmations.zeroMacros){const l=node('label'),label=node('span'),i=node('input');text(label,'Confirmo {macro} en cero',{macro:t({proteinG:'Proteína',carbsG:'Carbohidratos',fatG:'Grasa'}[key])});i.type='checkbox';i.addEventListener('change',invalidateReview);l.append(label,i);confirmationBox.append(l);checks.push([key,i]);}
     if(r.requiredConfirmations.energyChange){const l=node('label','Confirmo el cambio energético superior al 25 %');energy=node('input');energy.type='checkbox';energy.addEventListener('change',invalidateReview);l.append(energy);confirmationBox.append(l);}
    }catch{clearPlanning();text(output,'Valores fuera de los límites actuales. No se pueden aprobar.');}
   }
   const review=button('Revisar valores para aprobación',()=>{
    invalidateReview();try{
     const confirmations={zeroMacros:checks.filter(([,i])=>i.checked).map(([k])=>k),energyChange:energy?.checked===true};
     const result=domain.validateManualMacros(values(),confirmations,state.current?.macros.kcal??null);
     prepared={kind:'APPROVE',proposalId:proposal.id,macros:values(),confirmations,reviewed:true};
     text(reviewFeedback,'Revisado: {kcal} kcal. La asignación se realizará únicamente al aprobar.',{kcal:result.macros.kcal});approve.disabled=false;
    }catch{text(reviewFeedback,'Revisa los valores y completa las confirmaciones necesarias.');}
   });
   reviewBox.append(output,confirmationBox,review,reviewFeedback,approve);update();
   redrawLanguage=update;
   // Unsaved profile edits must not approve an older diagnostic from this form.
   for(const event of ['input','change'])form.addEventListener(event,()=>{invalidateReview();review.disabled=true;});
  }
  async function revalidate(){
   const prior=visible,ticket=epoch,validation=++validationEpoch;if(!prior)return refresh();
   try{const state=await model.read(prior.target);if(ticket!==epoch||validation!==validationEpoch||visible!==prior)return;if(!prior.dirty&&JSON.stringify(state)!==JSON.stringify(prior.state))await refresh();else container.inert=false;}
   catch{if(ticket===epoch&&validation===validationEpoch){clear();container.append(node('p','El acceso al perfil ya no pudo verificarse.'),button('Reintentar',refresh));}}
  }
  return {clear,suspend,refresh,revalidate,changeLanguage};
 }
 const api={mount};if(typeof module==='object'&&module.exports)module.exports=api;else root.PilotProfileUI=api;
})(typeof globalThis==='object'?globalThis:this);
