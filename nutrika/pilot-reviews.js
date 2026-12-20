(function(root){
 'use strict';
 function createModel(client,fetchImpl=root.fetch.bind(root)){
  let epoch=0;
  async function request(target,command,date){
   const ticket=epoch,before=await client.auth.getSession(),s=before.data?.session;
   if(before.error||!s?.user?.id||!s.access_token)throw Error('REVIEW_AUTH_REQUIRED');
   const url='/api/nutrition-reviews'+(command?'':'?'+new URLSearchParams({...target,...(date?{periodTo:date}:{})}));
   const response=await fetchImpl(url,{method:command?'POST':'GET',credentials:'omit',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(15000),headers:{Authorization:'Bearer '+s.access_token,...(command?{'Content-Type':'application/json'}:{})},...(command?{body:JSON.stringify(command)}:{})});
   const result=await response.json(),after=await client.auth.getSession();
   if(!response.ok||ticket!==epoch||after.error||after.data?.session?.user?.id!==s.user.id||after.data?.session?.access_token!==s.access_token||!result.data)throw Error('REVIEW_UNAVAILABLE');return result.data;
  }
  return {invalidate(){epoch++;},read:t=>request(t),preview:(t,d)=>request(t,null,d),save:c=>request(null,c)};
 }
 function mount(container,{model,role,onProposal,document:doc=root.document,i18n=root.PilotClientI18n,newId=()=>root.crypto.randomUUID(),today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}}){
  let target=null,state=null,evidence=null,epoch=0,busy=false,periodEnd=null,historyOpen=false;
  const t=(es,en)=>i18n?.getLang()==='en'?en:es;
  const n=(tag,text)=>{const e=doc.createElement(tag);if(text!==undefined)e.textContent=text;return e;};
  const btn=(text,fn)=>{const e=n('button',text);e.className='tg-btn';e.type='button';e.addEventListener('click',fn);return e;};
  const phaseName=p=>({REVERSE:'Reverse dieting',MAINTENANCE:t('Mantenimiento','Maintenance'),DEFICIT:t('Déficit','Deficit'),SURPLUS:t('Superávit','Surplus')}[p]??p);
  const decisionName=d=>({KEEP:t('Mantener objetivos','Keep targets'),CONTINUE:t('Continuar fase','Continue phase'),CLOSE:t('Cerrar fase','Close phase'),ADJUST:t('Registrar ajuste aprobado','Record approved adjustment')}[d]??d);
  function clear(){epoch++;model.invalidate();state=null;evidence=null;busy=false;periodEnd=null;historyOpen=false;container.replaceChildren();container.inert=false;}
  async function refresh(){if(!target)return;clear();const ticket=epoch;container.append(n('p',t('Consultando fase y evaluaciones…','Loading phase and reviews…')));try{const s=await model.read(target);if(ticket===epoch){state=s;draw();}}catch{if(ticket===epoch)container.replaceChildren(n('p',t('No se pudo verificar la fase o el acceso.','Phase or access could not be verified.')),btn(t('Reintentar','Retry'),refresh));}}
  const field=(form,title,type,value)=>{const label=n('label',title),input=n('input');input.type=type;input.value=value??'';input.style.display='block';input.style.maxWidth='100%';label.append(input);form.append(label);return input;};
  function summary(parent,summary){const s=summary;parent.append(n('p',t('Cobertura del periodo: ','Period coverage: ')+s.weightDays+'/14 '+t('días con peso','days with weight')+' · '+s.habitsDays+'/14 '+t('con hábitos','with habits')+' · '+s.completeIntakeDays+'/14 '+t('con Diario cerrado','with completed Diary')));
   parent.append(n('p',t('Peso promedio: ','Average weight: ')+(s.averageWeight===null?t('sin datos','no data'):i18n.units.format(s.averageWeight,'kg',i18n.getLang()))+' · '+t('Consumo promedio de días cerrados: ','Average intake on completed days: ')+(s.averageKcalComplete===null?t('sin datos','no data'):s.averageKcalComplete.toFixed(0)+' kcal')));
   if(s.evaluable!==undefined)parent.append(n('p',t('Cumplimiento nutricional: ','Nutrition adherence: ')+s.adherent+'/'+s.evaluable+t(' días evaluables',' evaluable days')));
   if(s.firstWeek!=null&&s.secondWeek!=null)parent.append(n('p',t('Peso promedio por semana: ','Weekly average weight: ')+[s.firstWeek,s.secondWeek].map(v=>i18n.units.format(v,'kg',i18n.getLang())).join(' → ')));
   parent.append(n('p',t('Los días faltantes o incompletos no cuentan como incumplimiento. La cobertura no determina por sí sola si procede un ajuste.','Missing or incomplete days are not treated as non-adherence. Coverage alone does not determine whether an adjustment is appropriate.')));
  }
  async function save(command){
   if(busy)return;busy=true;container.inert=true;const ticket=epoch;
   try{const s=await model.save({...target,...command,operationId:newId(),reviewed:true});if(ticket!==epoch)return;state=s;evidence=null;periodEnd=null;draw();}
   catch{if(ticket===epoch){evidence=null;draw();container.append(n('p',t('No se pudo confirmar el guardado. Consulta el estado: pueden haber cambiado los registros, objetivos o permisos.','Saving could not be confirmed. Reload state: records, targets or permissions may have changed.')),btn(t('Consultar estado','Reload state'),refresh));}}
   finally{if(ticket===epoch)busy=false;container.inert=false;}
  }
  function draw(){
   const styles=n('style','#review-root label{display:block;margin:14px 0;font-size:14px}#review-root input,#review-root select{max-width:100%;box-sizing:border-box}#review-root form{border-top:1px solid #e2e8f0;padding:16px 0}#review-root details{margin:16px 0}#review-root article{padding:12px 0;border-bottom:1px solid #e2e8f0}#review-root h3{font-size:16px}#review-root p{overflow-wrap:anywhere}');container.replaceChildren(styles,n('h2',t('Fase y evaluaciones del coach','Phase and coach reviews')));
   if(!state)return;const h=state.head;
   if(role==='CLIENT'||!state.canReview){
    if(!h||h.status!=='ACTIVE'){container.append(n('p',t('Tu coach confirmará la fase y la próxima evaluación.','Your coach will confirm the phase and next review.')));return;}
    const hint={
     REVERSE:t('Mantén tus cantidades hasta que el coach apruebe un ajuste.','Keep your portions until your coach approves a change.'),
     MAINTENANCE:t('Sigue tus objetivos de mantenimiento.','Follow your maintenance targets.'),
     DEFICIT:t('Sigue tus objetivos de déficit.','Follow your deficit targets.'),
     SURPLUS:t('Sigue tus objetivos de superávit.','Follow your surplus targets.')
    };
    container.append(n('p',phaseName(h.phaseKind)+' · '+(hint[h.phaseKind]??'')),n('p',t('Próxima evaluación: ','Next review: ')+h.nextReviewOn));return;
   }
   if(h){container.append(n('p',phaseName(h.phaseKind)+' · '+(h.status==='ACTIVE'?t('Activa','Active'):t('Cerrada','Closed'))),n('p',t('Inicio confirmado: ','Confirmed start: ')+h.startedOn));
    container.append(n('p',h.nextReviewOn?t('Siguiente revisión de 14 días: ','Next 14-day review: ')+h.nextReviewOn:t('Fase cerrada. Los objetivos vigentes se conservan; no se inicia otra fase automáticamente.','Phase closed. Current targets remain; another phase does not start automatically.')));
   }else container.append(n('p',t('Confirma la fase y su fecha de inicio para programar la evaluación.','Confirm the phase and its start date to schedule the review.')));
   if(state.canReview){
    if(!state.currentTargetId)container.append(n('p',t('Primero deben existir objetivos nutricionales vigentes.','Current nutrition targets are required first.')));
    else if(!h||h.status==='CLOSED'){
     const form=n('form'),label=n('label',t('Fase que confirmas','Phase you confirm')),phase=n('select');phase.name='phaseKind';for(const key of ['REVERSE','MAINTENANCE','DEFICIT','SURPLUS']){const o=n('option',phaseName(key));o.value=key;phase.append(o);}phase.value='REVERSE';label.append(phase);form.append(label);
     const start=field(form,t('Fecha real de inicio','Actual start date'),'date',today());start.name='startedOn';start.required=true;start.max=today();
     const confirm=field(form,t('Confirmo la fase y su fecha real de inicio','I confirm the phase and its actual start date'),'checkbox');confirm.required=true;
     const saveButton=n('button',t('Confirmar inicio','Confirm start'));saveButton.type='submit';saveButton.className='tg-btn';form.append(saveButton);
     form.addEventListener('submit',e=>{e.preventDefault();if(!confirm.checked||form.reportValidity&&!form.reportValidity())return;return save({kind:'START',baseRevision:h?.revision??0,expectedTargetId:state.currentTargetId,phaseKind:phase.value,startedOn:start.value});});container.append(form);
    }else{
     const controls=n('div'),end=field(controls,t('Evaluar los 14 días que terminan en','Review the 14 days ending on'),'date',periodEnd??h.nextReviewOn??today());end.max=today();
     const feedback=n('p');feedback.setAttribute('role','status');feedback.setAttribute('aria-live','polite');
     const reason=()=>{
      const value=end.value,parsed=new Date(value+'T00:00:00Z');
      if(!/^\d{4}-\d{2}-\d{2}$/.test(value)||!Number.isFinite(parsed.getTime())||parsed.toISOString().slice(0,10)!==value)return t('Elige una fecha válida para consultar el periodo.','Choose a valid date to load the period.');
      if(value>today())return t('Todavía no se puede evaluar: el periodo termina el ','This review is not available yet: the period ends on ')+value+t('. Incluye días futuros. Podrás consultarlo a partir de esa fecha. El historial está disponible abajo.','. It includes future days. You can load it from that date. History is available below.');
      if(h.nextReviewOn&&value<h.nextReviewOn)return t('La primera fecha disponible para este periodo de 14 días es ','The earliest available end date for this 14-day period is ')+h.nextReviewOn+t('. No cambies el inicio de la fase para adelantar la evaluación.','. Do not change the phase start to bring the review forward.');
      return '';
     };
     feedback.textContent=reason();
     end.addEventListener('change',()=>{if(busy)return;periodEnd=end.value;evidence=null;draw();});
     const load=btn(t('Consultar registros del periodo','Load period records'),async()=>{
      if(busy)return;
      const unavailable=reason();if(unavailable){feedback.textContent=unavailable;return;}
      busy=true;load.disabled=true;end.disabled=true;const ticket=epoch;evidence=null;periodEnd=end.value;
      feedback.textContent=t('Consultando los registros del periodo…','Loading period records…');
      try{const e=await model.preview(target,periodEnd);if(ticket===epoch){evidence=e;draw();}}
      catch{if(ticket===epoch)feedback.textContent=t('No se pudo consultar el periodo. Reintenta; si continúa, vuelve a consultar la fase para verificar el acceso y las evaluaciones previas. El historial permanece disponible abajo.','The period could not be loaded. Retry; if it continues, reload the phase to check access and previous reviews. History remains available below.');}
      finally{if(ticket===epoch){busy=false;load.disabled=false;end.disabled=false;}}
     });controls.append(load,feedback);container.append(controls);
     if(evidence){
      const review=n('form');review.append(n('h3',evidence.periodFrom+' — '+evidence.periodTo));summary(review,evidence.summary);
      const details=n('details');details.append(n('summary',t('Ver registros revisados','View reviewed records')));
      for(const item of evidence.records){const type={WEIGHT_DAY:t('Peso','Weight'),HABITS_DAY:t('Hábitos','Habits'),INTAKE_DAY:t('Diario','Diary')}[item.kind];let value=item.kind==='WEIGHT_DAY'?i18n.units.format(item.record.weightKg,'kg',i18n.getLang()):item.kind==='INTAKE_DAY'?(item.record.status==='COMPLETE'?t('Cerrado','Complete'):t('Parcial','Partial'))+' · '+(item.record.totals?.kcal==null?'—':Math.round(item.record.totals.kcal))+' kcal':Object.entries(item.record.values??{}).filter(([k])=>k!=='training'&&k!=='trainingActivities').map(([k,v])=>({steps:t('Pasos','Steps'),waterLiters:t('Agua','Water'),sleepHours:t('Sueño (h)','Sleep (h)'),sleepQuality:t('Calidad del sueño','Sleep quality'),stress:t('Estrés','Stress')}[k]??k)+': '+(k==='waterLiters'&&v!=null?i18n.units.format(v,'L',i18n.getLang()):v??'—')).join(' · ');details.append(n('p',item.date+' · '+type+' · '+value+' · '+t('versión ','version ')+item.revision));}review.append(details);
      if(h.phaseKind==='REVERSE'&&onProposal&&evidence.periodTo===h.nextReviewOn&&h.targetId===evidence.expectedTargetId){
       const reviewed=evidence,feedback=n('p');
       const prepare=btn(t('Preparar propuesta de 14 días','Prepare 14-day proposal'),async()=>{
        if(busy||reviewed!==evidence||prepare.disabled)return;
        prepare.disabled=true;
        const ok=await onProposal(target,reviewed);
        if(reviewed!==evidence)return;
        prepare.disabled=!!ok;
        feedback.textContent=ok?t('Revisa la propuesta en Mi plan. Aún no se asignó.','Review the proposal in My plan. It has not been assigned.'):
         t('Verifica el peso objetivo, guarda ediciones pendientes y consulta el periodo de nuevo.','Check goal weight, save pending edits and reload the period.');
       });
       review.append(prepare,feedback);
      }
      const decision=n('select');decision.name='decision';decision.setAttribute('aria-label',t('Decisión del coach','Coach decision'));for(const d of ['KEEP','CONTINUE','CLOSE','ADJUST']){const o=n('option',decisionName(d));o.value=d;decision.append(o);}decision.value='KEEP';review.append(decision);
      review.append(n('p',t('Para registrar un ajuste, aprueba primero los nuevos macros en el editor existente de Mi plan. Esta evaluación vincula esa versión; no modifica macros.','To record an adjustment, first approve new macros in the existing My plan editor. This review links that version; it does not edit macros.')));
      const note=field(review,t('Observaciones y motivo de la decisión','Observations and decision rationale'),'text');note.name='note';note.required=true;note.maxLength=1200;
      const checked=field(review,t('Revisé los registros y reconozco los datos faltantes','I reviewed the records and acknowledge missing data'),'checkbox');checked.required=true;
      const submit=n('button',t('Guardar evaluación','Save review'));submit.type='submit';submit.className='tg-btn';review.append(submit);
      review.addEventListener('submit',e=>{e.preventDefault();if(!checked.checked||!note.value.trim()||review.reportValidity&&!review.reportValidity())return;return save({kind:'REVIEW',baseRevision:evidence.baseRevision,expectedTargetId:evidence.expectedTargetId,periodTo:evidence.periodTo,evidenceToken:evidence.evidenceToken,decision:decision.value,note:note.value.trim()});});container.append(review);
     }
    }
   }
   const history=n('details');history.open=historyOpen;history.addEventListener('toggle',()=>{historyOpen=history.open;});history.append(n('summary',t('Historial de fase y decisiones','Phase and decision history')));
   const events=state.history??[];
   if(!events.length)history.append(n('p',t('Todavía no hay eventos de fase ni evaluaciones guardadas.','No phase events or reviews have been saved yet.')));
   for(const event of events){const item=n('article');item.append(n('h3',t('Versión ','Version ')+event.revision+' · '+(event.kind==='START'?phaseName(event.phaseKind):decisionName(event.decision))));if(event.kind==='START'&&event.startedOn)item.append(n('p',t('Inicio confirmado: ','Confirmed start: ')+event.startedOn));if(event.periodFrom){item.append(n('p',event.periodFrom+' — '+event.periodTo),n('p',event.note));summary(item,event.summary);}item.append(n('p',t('Guardado: ','Recorded: ')+event.recordedAt));history.append(item);}container.append(history);
  }
  root.PilotClientShell?.onLanguageChange(()=>{evidence=null;draw();});
  return {show(t){target={gymId:t.gymId,clientId:t.clientId};return refresh();},refresh,clear};
 }
 const api={createModel,mount};if(typeof module==='object'&&module.exports)module.exports=api;else root.PilotReviews=api;
})(globalThis);
