(function(root){
 'use strict';
 // Read-only projection of authorized tracking history. Never calls diary writes
 // or compares historical consumption with today's prescription.
 function mount({diary,progress},{model,measures,document:doc=root.document,i18n=root.PilotClientI18n,navigate=()=>{}}){
  let target,date,epoch=0;
  const tr=(es,en)=>i18n?.getLang()==='en'?en:es;
  const node=(tag,text)=>{const n=doc.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
  const card=(parent,title)=>{const n=node('section');n.className='tg-card';n.style.marginBottom='12px';n.append(node('h2',title));parent.append(n);return n;};
  const one=n=>Number(n.toFixed(1));
  const measure=(value,kind)=>(i18n?.units??root.PilotClientI18n?.units??require('./pilot-client-i18n.js').units).format(value,kind,i18n?.getLang());
  const macros=m=>m?`${Math.round(m.kcal)} kcal · ${tr('Proteínas','Protein')} ${one(m.proteinG)} g · ${tr('Carbohidratos','Carbohydrates')} ${one(m.carbsG)} g · ${tr('Grasas','Fat')} ${one(m.fatG)} g`:tr('Sin registro','No record');
  const missing=()=>tr('Sin registro','No record');
  function header(parent,title){parent.append(node('h1',title),node('p',tr('Consulta del alumno · solo lectura','Student overview · read only')));const label=node('label',tr('Fecha de consulta','Review date'));const input=node('input');input.type='date';input.value=date;input.addEventListener('change',()=>show(target,input.value));label.append(input);parent.append(label);}
  function render(history){
   diary.replaceChildren();progress.replaceChildren();header(diary,tr('Diario del alumno','Student diary'));header(progress,tr('Progreso del alumno','Student progress'));
   const day=history.days.find(d=>d.date===date),intake=day?.intake;
   if(measures){
    const controls=node('div',tr('Unidades de alimentos ','Food units '));
    for(const base of ['g','ml'])controls.append(measures.selector(base,()=>render(history)));
    diary.append(controls);
   }
   const summary=card(diary,date);summary.append(node('p',intake?tr(intake.status==='COMPLETE'?'Día cerrado':'Día abierto · registro parcial',intake.status==='COMPLETE'?'Closed day':'Open day · partial record'):missing()));
   if(intake){summary.append(node('p',macros(intake.totals)));const groups=[['BREAKFAST','Desayuno','Breakfast'],['LUNCH','Comida','Lunch'],['DINNER','Cena','Dinner'],['SNACK','Colación','Snack'],['OTHER','Otros registros','Other entries']];
    for(const [type,es,en] of groups){const entries=(intake.entries??[]).filter(e=>type==='OTHER'?!groups.slice(0,4).some(([key])=>key===e.mealType):e.mealType===type);if(!entries.length)continue;const meal=card(diary,tr(es,en));for(const e of entries){const row=node('article');row.style.borderBottom='1px solid #e0e6ef';row.style.padding='10px 0';row.append(node('strong',root.PilotInventory?.foodLabel?.({...e.foodSnapshot?.definitionSnapshot,foodId:e.foodId??e.foodSnapshot?.definitionSnapshot?.foodId,revision:e.foodRevision},i18n?.getLang())||e.foodSnapshot?.definitionSnapshot?.displayName?.replace(' (USDA FDC)','')||tr('Alimento registrado','Recorded food')),node('p',e.quantity==null?tr('Sin pesar','Unweighed'):measures?.display(e.quantity,e.unit)??root.PilotInventory?.portion?.(e.quantity,e.unit,i18n?.getLang())??(e.quantity+' '+e.unit)),node('p',macros(e.nutritionSnapshot)));meal.append(row);}}
   }
   summary.append(node('p',tr('Consumo registrado en esa fecha. Los objetivos y sus versiones se consultan en Mi plan.','Consumption recorded on this date. Goals and their versions are available in My plan.')));
   const overview=card(progress,tr('Últimos 14 días hasta la fecha seleccionada','Last 14 days through selected date'));
   const weights=history.days.filter(d=>d.weight),closed=history.days.filter(d=>d.intake?.status==='COMPLETE');overview.append(node('p',tr(`${weights.length}/14 días con peso · ${closed.length}/14 diarios cerrados`,`${weights.length}/14 days with weight · ${closed.length}/14 closed diaries`)));
   for(const d of [...history.days].reverse()){
    if(!d.weight&&!d.habits&&!d.intake)continue;
    const c=card(progress,d.date);c.append(node('p',tr('Peso: ','Weight: ')+(d.weight?measure(d.weight.weightKg,'kg'):missing())));
    const v=d.habits?.values??{};
    for(const [key,es,en,unit] of [['waterLiters','Agua','Water',' L'],['steps','Pasos','Steps',''],['sleepHours','Sueño','Sleep',' h'],['sleepQuality','Calidad del sueño','Sleep quality',''],['stress','Estrés','Stress','']]){
     let value=v[key]??missing();if(v[key]!=null){if(key==='sleepQuality')value+=tr(' / 5 (1 muy mala; 5 excelente)',' / 5 (1 very poor; 5 excellent)');else if(key==='stress')value+=tr(' / 5 (1 muy bajo; 5 muy alto)',' / 5 (1 very low; 5 very high)');else if(key==='waterLiters')value=measure(value,'L');else value+=unit;}c.append(node('p',tr(es,en)+': '+value));
    }
    c.append(node('p',tr('Consumo: ','Consumption: ')+macros(d.intake?.totals)));
    const button=node('button',tr('Ver Diario de este día','View diary for this day'));button.type='button';button.addEventListener('click',async()=>{await show(target,d.date);navigate({tab:'food'});});c.append(button);
   }
   if(!history.days.some(d=>d.weight||d.habits||d.intake))overview.append(node('p',tr('No hay registros en este periodo.','No records in this period.')));
  }
  async function show(next,selected){const ticket=++epoch;model.invalidate();target={...next};date=selected;for(const p of [diary,progress])p.replaceChildren(node('p',tr('Cargando…','Loading…')));
   try{if(!/^\d{4}-\d{2}-\d{2}$/.test(date))throw Error();const from=new Date(Date.parse(date+'T00:00:00Z')-13*86400000).toISOString().slice(0,10);const h=await model.history(target,from,date);if(ticket===epoch)render(h);}catch{if(ticket===epoch)for(const p of [diary,progress])p.replaceChildren(node('p',tr('No se pudo consultar. Vuelve a seleccionar la pestaña o recarga.','Unable to load. Reload to retry.')));}
  }
  function clear(){epoch++;model.invalidate();target=null;for(const p of [diary,progress])p.replaceChildren();}
  return {show,clear,refresh:()=>target?show(target,date):Promise.resolve()};
 }
 const api={mount};if(typeof module==='object'&&module.exports)module.exports=api;else root.PilotCoachObserver=api;
})(globalThis);
