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
   const hero=node('article');hero.className='np-phase np-current';
   if(state.current?.origin==='COACH'){
    const m=state.current.macros,values=node('p');
    text(values,'P {p} g · C {c} g · G {f} g · {kcal} kcal',{p:m.proteinG,c:m.carbsG,f:m.fatG,kcal:m.kcal});
    hero.append(node('h3','Macros vigentes'),values,node('p','Hoy registra tus comidas en Diario y tu peso y hábitos en Progreso.'));
   }else hero.append(node('p',state.profile?'Espera la aprobación de tu coach. Ya puedes registrar alimentos en Diario.':'Completa tu perfil para que tu coach revise tus objetivos.'));
   detail.append(hero);
  }
  function render(detail,state,target,ticket){
   if(role==='CLIENT')clientOverview(detail,state);
   const info=node('p',role==='CLIENT'?'Registra tu peso diario en Progreso.':'Guardar el perfil conserva la prescripción. Solo el coach asignado puede aprobar cambios.');info.className='np-note';detail.append(info);
   const form=node('form'),fields={};
   form.className='np-form';
   const descriptors=[['sexo','Sexo utilizado por la fórmula',[['m','Hombre'],['f','Mujer']]],['edad','Edad (años)',14,90,1],['peso','Peso de referencia (kg)',30,250,0.1],['estatura','Estatura (cm)',120,230,0.1],['actividad','Actividad habitual',[[1.2,'Sedentario'],[1.375,'Ligero'],[1.55,'Moderado'],[1.725,'Activo'],[1.9,'Muy activo']]],['goal','Objetivo',[['bajar_grasa','Bajar grasa'],['ganar_musculo','Ganar músculo'],['mantenimiento','Mantenimiento']]],['weeksGoal','Plazo deseado (semanas)',2,52,1],['pesoObjetivo','Peso objetivo (kg)',20,300,0.1]];
   for(const [key,label,min,max,step] of descriptors){
    if(key==='sexo'||key==='goal'){const heading=node('h3',key==='sexo'?'Tu perfil nutricional':'Tus objetivos físicos');heading.className='np-wide';form.append(heading);}
    const wrap=node('label',label+' '),input=node(Array.isArray(min)?'select':'input');input.name=key;
    if(Array.isArray(min)){const blank=node('option','Seleccionar');blank.value='';input.append(blank);for(const [v,label] of min){const o=node('option',label);o.value=String(v);input.append(o);}}
    else{input.type='number';input.min=String(min);input.max=String(max);input.step=String(step);}
    input.required=true;input.value=String(state.profile?.data[key]??'');fields[key]=input;wrap.append(input);form.append(wrap);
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
    const saved=node('p');text(saved,'Perfil guardado · revisión {revision}.',{revision:state.profile.revision});detail.append(saved);
    if(role==='CLIENT')return;
    if(state.canApprove&&state.profile.data.pesoObjetivo)visible.review=async(t,e)=>{
     if(ticket!==epoch||visible.dirty||saving||container.inert||t.clientId!==target.clientId||t.gymId!==target.gymId||state.current?.targetId!==e.expectedTargetId)return false;
     const {periodTo,baseRevision,expectedTargetId,evidenceToken}=e;
     await act({kind:'PROPOSE',profileRevision:state.profile.revision,review:{periodTo,baseRevision,expectedTargetId,evidenceToken}});
     return visible?.target.clientId===t.clientId&&visible.target.gymId===t.gymId&&visible.state.proposals[0]?.data.review?.periodTo===periodTo&&!uncertain;
    };
    if(!state.profile.data.pesoObjetivo)detail.append(node('p','Guarda el peso objetivo antes de calcular.'));
    else if(state.canApprove){
     const generate=button('Generar propuesta para revisión',()=>act({kind:'PROPOSE',profileRevision:state.profile.revision}));detail.append(generate);
     for(const event of ['input','change'])form.addEventListener(event,()=>{generate.disabled=true;text(info,'Guarda los cambios del perfil antes de generar otra propuesta.');});
    }
   }
   if(role==='CLIENT')return;
   detail.append(node('h3','Cálculo y estado de prescripción'));
   if(!state.current){const pending=node('p','Sin prescripción aprobada. Las estimaciones y propuestas todavía no son tus objetivos asignados.');pending.className='np-note';detail.append(pending);}
   else{const m=state.current.macros,current=node('p');text(current,'Prescripción vigente: P {p}, C {c}, G {f} g; {kcal} kcal. Se mantiene hasta una nueva aprobación explícita del coach.',{p:m.proteinG,c:m.carbsG,f:m.fatG,kcal:m.kcal});current.className='np-current';detail.append(current);}
   const proposal=state.proposals[0];if(!proposal){detail.append(node('p','Sin propuesta calculada.'));return;}
   const data=proposal.data;
   if(data.review&&proposal.status==='PENDING'){
    const reason={STEP:'Propuesta de transición para revisar.',COVERAGE:'Mantener por falta de datos comparables.',WEIGHT:'Mantener porque subió el promedio de peso.',ADHERENCE:'Mantener y revisar la adherencia.',MAINTAIN:'Mantener los macros vigentes.'};
    detail.append(node('p',reason[data.review.reason]));
   }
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
   macroFields.addEventListener('input',()=>{if(visible)visible.dirty=true;});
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
   if(data.review)reviewBox.scrollIntoView?.({block:'center'});
   redrawLanguage=update;
   // Unsaved profile edits must not approve an older diagnostic from this form.
   for(const event of ['input','change'])form.addEventListener(event,()=>{invalidateReview();review.disabled=true;});
  }
  async function revalidate(){
   const prior=visible,ticket=epoch,validation=++validationEpoch;if(!prior)return refresh();
   try{const state=await model.read(prior.target);if(ticket!==epoch||validation!==validationEpoch||visible!==prior)return;if(!prior.dirty&&JSON.stringify(state)!==JSON.stringify(prior.state))await refresh();else container.inert=false;}
   catch{if(ticket===epoch&&validation===validationEpoch){clear();container.append(node('p','El acceso al perfil ya no pudo verificarse.'),button('Reintentar',refresh));}}
  }
  return {clear,suspend,refresh,revalidate,changeLanguage,review:(t,e)=>visible?.review?.(t,e)??false};
 }
 const api={mount};if(typeof module==='object'&&module.exports)module.exports=api;else root.PilotProfileUI=api;
})(typeof globalThis==='object'?globalThis:this);
