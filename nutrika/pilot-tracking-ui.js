(function(root){
  'use strict';
  const ACTIVITIES=[['STRENGTH','Fuerza'],['CARDIO','Cardio'],['HIIT_FUNCTIONAL','HIIT/funcional'],['SPORTS','Deportes'],['MOBILITY_RECOVERY','Movilidad/recuperación'],['OTHER','Otro'],['NONE','No entrené']];
  function trainingText(values){
    if(Array.isArray(values?.trainingActivities))return values.trainingActivities.map(v=>ACTIVITIES.find(([key])=>key===v)?.[1]??v).join(', ')||'Sin registro';
    return values?.training==='STRENGTH'?'Fuerza':values?.training==='NO_STRENGTH'?'Sin entrenamiento de fuerza (registro histórico; otras actividades no especificadas)':'Sin registro';
  }
  function mount(container,{model,profiles=null,document:doc=root.document,newId=()=>root.crypto.randomUUID(),role='CLIENT',onSaved=null}){
    let epoch=0;
    const node=(tag,text)=>{const n=doc.createElement(tag);if(text!==undefined)n.textContent=String(text);return n;};
    function clear(){epoch++;container.replaceChildren();}
    async function show(target,date,macroModel=null){
      clear();const ticket=epoch;
      const loading=node('p','Cargando peso y hábitos…');loading.setAttribute('role','status');container.append(loading);
      try{
        // Macros only enrich the nutrition comparison; they do not gate this form.
        const goalPromise=Promise.resolve().then(()=>profiles?profiles.read(target):macroModel?macroModel.read(target):null).catch(()=>null);
        const history=await model.history(target,date,date);if(ticket!==epoch)return;
        container.replaceChildren();
        const dateControl=node('input');dateControl.type='date';dateControl.value=date;dateControl.setAttribute('aria-label','Fecha del seguimiento');dateControl.addEventListener('change',()=>show(target,dateControl.value,macroModel));container.append(dateControl);
        const day=history.days[0];container.append(node('h3','Seguimiento diario · '+date));
        const form=node('form'),status=node('p');status.setAttribute('role','status');
        const previous=day.habits,values=previous?.values??{},completion=previous?.completion??{};
        const fields=[['weightKg','Peso (kg)',day.weight?.weightKg,'WEIGHT_DAY'],['waterLiters','Agua (L)',values.waterLiters,'HABITS_DAY'],['steps','Pasos',values.steps,'HABITS_DAY'],['sleepHours','Sueño (h)',values.sleepHours,'HABITS_DAY'],['sleepQuality','Calidad del sueño (1–5)',values.sleepQuality,'HABITS_DAY'],['stress','Estrés (1–5)',values.stress,'HABITS_DAY']];
        const inputs={};
        for(const [key,label,value] of fields){
          const scaled=key==='sleepQuality'||key==='stress',en=root.PilotClientI18n?.getLang()==='en';
          const title=scaled?(key==='sleepQuality'?(en?'Sleep quality':'Calidad del sueño'):(en?'Stress level':'Nivel de estrés')):label;
          const wrap=node('label',title+' '),input=node(scaled?'select':'input');
          if(scaled){
            const texts=key==='sleepQuality'?(en?['Very poor','Poor','Fair','Good','Excellent']:['Muy mala','Mala','Regular','Buena','Excelente']):(en?['Very low','Low','Moderate','High','Very high']:['Muy bajo','Bajo','Moderado','Alto','Muy alto']);
            const blank=node('option',en?'Not recorded':'Sin registrar');blank.value='';input.append(blank);
            texts.forEach((text,index)=>{const option=node('option',(index+1)+' · '+text);option.value=String(index+1);input.append(option);});
            input.style.width='100%';input.style.minWidth='0';input.style.fontSize='14px';
          }else{input.type='number';input.step=key==='steps'?'1':'any';input.min=key==='weightKg'?'0.01':'0';}
          input.value=value===null||value===undefined?'':String(value);input.setAttribute('aria-label',title);wrap.append(input);form.append(wrap);inputs[key]=input;
        }
        const habits=doc.createElement('fieldset'),legend=node('legend','Hábitos (registro del cliente)');habits.append(legend);const checks={};
        for(const key of ['waterLiters','steps','sleepHours','sleepQuality','stress','training']){const label=node('label'),check=node('input');check.type='checkbox';check.checked=completion[key]===true;check.indeterminate=completion[key]===null||completion[key]===undefined;check.setAttribute('aria-label','Cumplí '+key);check.addEventListener('change',()=>{check.indeterminate=false;});label.append(check,node('span',' Cumplí: '+({waterLiters:'agua',steps:'pasos',sleepHours:'sueño',sleepQuality:'calidad de sueño',stress:'manejo de estrés',training:'entrenamiento'}[key])));habits.append(label);checks[key]=check;}
        const training=node('fieldset');training.append(node('legend','Entrenamiento (puedes elegir varias actividades)'));
        const selected=Array.isArray(values.trainingActivities)?values.trainingActivities:values.training==='STRENGTH'?['STRENGTH']:[];
        let trainingChanged=false;const activityChecks={};
        for(const [key,label] of ACTIVITIES){
          const wrap=node('label'),input=node('input');input.type='checkbox';input.checked=selected.includes(key);input.setAttribute('aria-label',label);
          input.addEventListener('change',()=>{trainingChanged=true;if(input.checked){for(const [other,check] of Object.entries(activityChecks))if(other!==key&&(key==='NONE'||other==='NONE'))check.checked=false;}});
          activityChecks[key]=input;wrap.append(input,node('span',label));training.append(wrap);
        }
        if(values.training==='NO_STRENGTH'&&!Array.isArray(values.trainingActivities))training.append(node('p',trainingText(values)+'. Se conserva si no cambias la selección.'));
        form.append(habits,node('label','Entrenamiento '),training);const save=node('button','Guardar seguimiento'),message=node('p');save.type='submit';form.append(save,message);
        if(role==='CLIENT'){
          let busy=false;form.addEventListener('submit',async e=>{e.preventDefault();if(busy||ticket!==epoch)return;
            const weight=inputs.weightKg.value,patch={};for(const key of ['waterLiters','steps','sleepHours','sleepQuality','stress'])patch[key]=inputs[key].value===''?null:Number(inputs[key].value);
            if(trainingChanged)patch.trainingActivities=ACTIVITIES.map(([key])=>key).filter(key=>activityChecks[key].checked);
            if(inputs.steps.value!==''&&!Number.isSafeInteger(Number(inputs.steps.value))){message.textContent='Los pasos deben ser un número entero.';return;}
            busy=true;save.disabled=true;
            try{
              if(weight!=='')await model.save({...target,nutritionDate:date,kind:'WEIGHT_DAY',operationId:newId(),baseRevision:day.weight?.revision??0,weightKg:Number(weight)});
              if(ticket!==epoch)return;
              if(trainingChanged||fields.slice(1).some(([, ,v])=>v!==undefined)||Object.values(inputs).slice(1).some(x=>x.value!=='' )||Object.values(checks).some(x=>!x.indeterminate)){
                const current=await model.history(target,date,date),rev=current.days[0].habits;
                if(ticket!==epoch)return;
                await model.save({...target,nutritionDate:date,kind:'HABITS_DAY',operationId:newId(),baseRevision:rev?.revision??0,values:patch,completion:Object.fromEntries(Object.entries(checks).map(([k,v])=>[k,v.indeterminate?null:v.checked]))});
              }
              // Conserva el objetivo vigente al volver a mostrar el día y avisa
              // (opcional) a la pantalla de inicio del cliente para que se actualice.
              if(ticket===epoch){await show(target,date,macroModel);if(typeof onSaved==='function')onSaved(target,date);}
            }catch{if(ticket===epoch)message.textContent='No se confirmó el registro; vuelve a consultar la fecha antes de reintentar.';}
            finally{busy=false;}
          });
        }else{save.disabled=true;message.textContent='Solo lectura: el coach asignado no puede modificar los registros.';}
        if(day.weight)container.append(node('p','Peso guardado: '+day.weight.weightKg+' kg'));else container.append(node('p','Peso: sin registro'));
        if(day.habits){container.append(node('p','Agua: '+(values.waterLiters===null||values.waterLiters===undefined?'sin registro':values.waterLiters+' L')+' · Pasos: '+(values.steps===null||values.steps===undefined?'sin registro':values.steps)));}
        else container.append(node('p','Agua, pasos y hábitos: sin registros'));
        container.append(form);if(!day.intake)container.append(node('p','Alimentación: sin registro'));else{
          const totals=day.intake.totals;container.append(node('p','Alimentación: '+day.intake.status+' · '+(totals?totals.kcal+' kcal · P/C/G '+totals.proteinG+'/'+totals.carbsG+'/'+totals.fatG:'sin total')));
          void goalPromise.then(value=>{const resolve=root.PilotDiaryUI?.targetForRecord??(typeof require==='function'?require('./pilot-diary-ui.js').targetForRecord:null);const goal=profiles?resolve?.(value,day.intake,date,null):value;if(ticket===epoch&&goal?.macros&&totals)container.append(node('p',(root.PilotClientI18n?.getLang()==='en'?'Consumption / goal':'Consumo / objetivo')+' · v'+goal.revision+' · kcal '+totals.kcal+'/'+goal.macros.kcal+' · P '+totals.proteinG+'/'+goal.macros.proteinG+' g · C '+totals.carbsG+'/'+goal.macros.carbsG+' g · G '+totals.fatG+'/'+goal.macros.fatG+' g'));});
        }
        if(day.habits)container.append(node('p','Entrenamiento: '+trainingText(values)));
      }catch{if(ticket===epoch){clear();container.append(node('p','No se pudo verificar el historial o el acceso.'));}}
    }
    function historicalWeek(history,profile,from){
      const home=root.PilotClientHomeUI??(typeof require==='function'?require('./pilot-client-home-ui.js'):null);
      const domain=root.PilotTrackingDomain??(typeof require==='function'?require('./domain/tracking/adherence.cjs'):null);
      const tr=(es,en)=>root.PilotClientI18n?.getLang()==='en'?en:es;
      const days=home.bindTargets(history.days,profile,null),sum=home.summarize(days,null,domain),section=node('section');
      section.append(node('h3',tr('Resumen semanal','Weekly summary')+' · '+from));
      section.append(node('p',tr('Días cerrados','Closed days')+': '+sum.complete+'/7 · '+tr('Evaluables con objetivo histórico','Evaluable with historical goal')+': '+sum.evaluable+'/7'));
      section.append(node('p',tr('Dentro de las tolerancias existentes','Within existing tolerances')+': '+(sum.evaluable?sum.adherent+'/'+sum.evaluable:tr('No evaluable','Not evaluable'))+' · '+tr('Sin datos u objetivo no se considera incumplimiento.','Missing data or goals are not failures.')));
      for(const [key,es,en,read,unit] of [['weight','Peso','Weight',d=>d.weight?.weightKg,' kg'],['water','Agua','Water',d=>d.habits?.values?.waterLiters,' L'],['steps','Pasos','Steps',d=>d.habits?.values?.steps,'']]){
        const values=days.map(read).filter(v=>v!=null);section.append(node('p',tr(es,en)+': '+(values.length?(values.reduce((a,b)=>a+b,0)/values.length).toFixed(1)+unit:tr('Sin datos','No data'))+' · '+values.length+'/7'));
      }
      for(const key of ['kcal','proteinG','carbsG','fatG']){const values=days.filter(d=>d.intake?.status==='COMPLETE'&&d.intake.totals).map(d=>d.intake.totals[key]);if(values.length)section.append(node('p',tr('Promedio consumido por día cerrado','Average consumed per closed day')+' · '+key+': '+(values.reduce((a,b)=>a+b,0)/values.length).toFixed(1)));}
      for(const d of days){const c=node('article');c.className='tg-card';const goal=d.targetVersion,m=goal?.macros,intake=d.intake;
        const result=intake?.status==='COMPLETE'&&m?domain.dailyAdherence(intake,m).status:null;
        c.append(node('h4',d.date),node('p',intake?.status==='COMPLETE'?tr('Día cerrado','Closed day'):intake?tr('Registro parcial','Partial record'):tr('Sin registro','No record')));
        if(intake?.totals)c.append(node('p',tr('Consumo','Consumption')+': '+intake.totals.kcal+' kcal · P '+intake.totals.proteinG+' · C '+intake.totals.carbsG+' · G '+intake.totals.fatG+' g'));
        c.append(node('p',m?tr('Objetivo versión ','Goal version ')+goal.revision+': '+m.kcal+' kcal · P '+m.proteinG+' · C '+m.carbsG+' · G '+m.fatG+' g':tr('Sin objetivo vinculado','No linked goal')));
        c.append(node('p',result==='ADHERENT'?tr('Dentro de tolerancia','Within tolerance'):result==='NOT_ADHERENT'?tr('Fuera de tolerancia','Outside tolerance'):tr('No evaluable','Not evaluable')));
        const labels={waterLiters:['Agua','Water'],steps:['Pasos','Steps'],sleepHours:['Horas de sueño','Sleep hours'],sleepQuality:['Calidad del sueño (1–5)','Sleep quality (1–5)'],stress:['Estrés (1–5)','Stress (1–5)'],training:['Entrenamiento','Training']};
        for(const [key,label] of Object.entries(labels)){const mark=d.habits?.completion?.[key];let value=d.habits?.values?.[key];if(key==='training'){const activities=d.habits?.values?.trainingActivities;const names={STRENGTH:['Fuerza','Strength'],CARDIO:['Cardio','Cardio'],HIIT_FUNCTIONAL:['HIIT/funcional','HIIT/functional'],SPORTS:['Deportes','Sports'],MOBILITY_RECOVERY:['Movilidad/recuperación','Mobility/recovery'],OTHER:['Otro','Other'],NONE:['No entrené','Did not train'],NO_STRENGTH:['Sin entrenamiento de fuerza','No strength training']};value=Array.isArray(activities)?activities.map(k=>names[k]?tr(...names[k]):k).join(', '):names[value]?tr(...names[value]):null;}c.append(node('p',tr(...label)+': '+(value??tr('Sin dato','No data'))+' · '+(mark===true?tr('Cumplido','Met'):mark===false?tr('No cumplido','Not met'):tr('Sin respuesta','Not answered'))));}
        section.append(c);
      }
      container.append(section);
    }
    async function weekly(target,from,macroModel){
      clear();const ticket=epoch;
      try{const [h,goal]=await Promise.all([model.history(target,from,addDays(from,6)),profiles?profiles.read(target):macroModel.read(target)]);if(ticket!==epoch)return;
        if(profiles){historicalWeek(h,goal,from);return;}
        const section=node('section');section.append(node('h3','Resumen semanal · '+from));const totals={kcal:0,proteinG:0,carbsG:0,fatG:0},coverage={food:0,weight:0,water:0,steps:0,habits:0},weights=[],water=[],steps=[],adherent=[],habitStatus=Object.fromEntries(['waterLiters','steps','sleepHours','sleepQuality','stress','training'].map(k=>[k,{yes:0,no:0,unknown:0}]));
        for(const d of h.days){const intake=d.intake;if(intake?.status==='COMPLETE'&&intake.totals){coverage.food++;for(const k of Object.keys(totals))totals[k]+=intake.totals[k];const result=root.PilotTrackingDomain.dailyAdherence(intake,goal?.macros);d.nutritionAdherence=result;if(result.status==='ADHERENT')adherent.push(d.date);}
          if(d.weight){coverage.weight++;weights.push(d.weight.weightKg);}if(d.habits){coverage.habits++;const v=d.habits.values;if(v.waterLiters!==null&&v.waterLiters!==undefined){coverage.water++;water.push(v.waterLiters);}if(v.steps!==null&&v.steps!==undefined){coverage.steps++;steps.push(v.steps);}for(const k of Object.keys(habitStatus)){const mark=d.habits.completion?.[k];if(mark===true)habitStatus[k].yes++;else if(mark===false)habitStatus[k].no++;else habitStatus[k].unknown++;}}else for(const v of Object.values(habitStatus))v.unknown++;}
        const avg=a=>a.length?(a.reduce((x,y)=>x+y,0)/a.length).toFixed(1):'sin datos';
        section.append(node('p','Días completos: '+coverage.food+'/7; '+(goal?(coverage.food?['kcal','proteinG','carbsG','fatG'].map(k=>k+': '+(totals[k]/coverage.food).toFixed(1)+' promedio/día / '+goal.macros[k]+' objetivo/día').join(' · '):'sin días completos para comparar'):'objetivo: sin registro')+'.'));
        section.append(node('p','Promedios: peso '+avg(weights)+' kg ('+coverage.weight+'/7); agua '+avg(water)+' L ('+coverage.water+'/7); pasos '+avg(steps)+' ('+coverage.steps+'/7); días con registro de hábitos '+coverage.habits+'/7.'));
        section.append(node('p','Días dentro de las tolerancias existentes: '+(goal?adherent.length+'/7; sin registro/incompleto no se cuenta como incumplimiento.':'no evaluable: sin objetivo vigente.')));
        section.append(node('p','Cumplimiento declarado, cumplido/no cumplido/sin dato · '+Object.entries(habitStatus).map(([k,v])=>k+' '+v.yes+'/'+v.no+'/'+v.unknown).join(' · ')));
        for(const d of h.days)if(d.habits)section.append(node('p',d.date+' · Entrenamiento: '+trainingText(d.habits.values)));
        for(const d of h.days){const intake=d.intake,food=intake?.status==='COMPLETE'?'Completo · '+intake.totals.kcal+' kcal · '+(d.nutritionAdherence?.status??'sin objetivo')+' · P/C/G '+intake.totals.proteinG+'/'+intake.totals.carbsG+'/'+intake.totals.fatG:intake?'Parcial · no evaluable':'Sin registro · no evaluable';const habit=d.habits?['waterLiters','steps','sleepHours','sleepQuality','stress','training'].map(k=>k+': '+(d.habits.completion?.[k]===true?'cumplido':d.habits.completion?.[k]===false?'no cumplido':'sin dato')).join(' · '):'hábitos: sin registro';section.append(node('p',d.date+' · alimentación '+food+' · agua '+(d.habits?.values.waterLiters??'sin registro')+' · pasos '+(d.habits?.values.steps??'sin registro')+' · peso '+(d.weight?.weightKg??'sin registro')+' · '+habit));}
        container.append(section);
      }catch{if(ticket===epoch){clear();container.append(node('p','No se pudo cargar el resumen semanal.'));}}
    }
    return {show,weekly,clear};
  }
  function addDays(date,days){const d=new Date(date+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+days);return d.toISOString().slice(0,10);}
  const api={mount};if(typeof module==='object'&&module.exports)module.exports=api;else root.PilotTrackingUI=api;
})(typeof globalThis==='object'?globalThis:this);
