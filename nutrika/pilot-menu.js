(function(root){
 'use strict';
 function createDiaryRecorder(diary){
  let busy=false,epoch=0;
  const recordMeal=async function(target,date,meal,ingredients){
   if(busy)throw Error('MENU_RECORD_BUSY');busy=true;const ticket=epoch,check=()=>{if(ticket!==epoch)throw Error('MENU_RECORD_CANCELLED');};
   try{
    if(!['BREAKFAST','LUNCH','DINNER','SNACK'].includes(meal)||!ingredients?.length)throw Error('INVALID_MEAL');
    const signature=JSON.stringify(ingredients.map(i=>[i.food.foodId,i.food.revision,i.amount]));
    const bytes=await root.crypto.subtle.digest('SHA-256',new TextEncoder().encode(signature));
    const hash=Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
    const prefix='menu:'+meal+':',mealId=prefix+hash;
    const foods=await diary.foods(target);check();
    for(const i of ingredients){
     const f=foods.find(f=>f.foodId===i.food.foodId);
     if(!f||['revision','kcal','proteinG','carbsG','fatG','referenceQuantity','referenceUnit','preparationState','weighingBasis'].some(k=>f[k]!==i.food[k]))throw Error('MENU_FOOD_CHANGED');
     if(i.amount.kind!=='UNWEIGHED'&&(!Number.isFinite(i.amount.quantity)||i.amount.quantity<=0))throw Error('INVALID_AMOUNT');
    }
    let day=await diary.read(target,date),added=0;check();
    for(const [index,i]of ingredients.entries()){
     if(index)day=await diary.read(target,date);check();
     const entries=day.entries.filter(e=>e.mealId.startsWith(prefix));
     if(entries.some(e=>e.mealId!==mealId))throw Error('MENU_MEAL_ALREADY_RECORDED');
     const previous=entries.find(e=>e.foodId===i.food.foodId);
     if(previous){if(previous.quantity!==i.amount.quantity||previous.unit!==i.amount.unit||previous.foodRevision!==i.food.revision)throw Error('MENU_ENTRY_EDITED');continue;}
     day=await diary.save({...target,type:'ADD',nutritionDate:date,mealId,mealType:meal,foodId:i.food.foodId,operationId:'menu:'+date+':'+meal+':'+hash+':'+index,baseRevision:day.revision??0,amount:{...i.amount,preparationState:i.food.preparationState,weighingBasis:i.food.weighingBasis}});check();added++;
    }
    return {day,added};
   }finally{busy=false;}
  };
  recordMeal.invalidate=()=>{epoch++;diary.invalidate?.();};return recordMeal;
 }
 function createModel(client,fetchImpl=root.fetch.bind(root),inventory=root.PilotInventory?.createModel(client,fetchImpl)){
  let epoch=0;
  const recorder=root.PilotDiaryService?createDiaryRecorder(root.PilotDiaryService.createModel(client,fetchImpl)):null;
  return {recordMeal:(...args)=>{if(!recorder)throw Error('DIARY_UNAVAILABLE');return recorder(...args);},invalidate(){epoch++;inventory?.invalidate();recorder?.invalidate();},async addFoods(target,ids){
   if(!inventory)throw Error('INVENTORY_UNAVAILABLE');const ticket=epoch;
   for(const id of [...new Set(ids)]){
    const state=await inventory.read(target);if(ticket!==epoch)throw Error('MENU_UNAVAILABLE');
    const food=state.foods.find(f=>f.foodId===id);if(!food)throw Error('FOOD_UNAVAILABLE');
    const item=state.items.find(i=>i.food.foodId===id&&i.food.revision===food.revision);if(item?.selected)continue;
    await inventory.save({...target,kind:'ADD',foodId:id,foodRevision:food.revision,baseRevision:item?.revision??0});
    if(ticket!==epoch)throw Error('MENU_UNAVAILABLE');
   }
  },read:target=>request(target,{readOnly:true}),
  regenerate:(target,baseRevision,weekStart)=>request(target,{regenerate:true,baseRevision,weekStart}),
  expand:(target,baseRevision,weekStart)=>request(target,{expandOptions:true,baseRevision,weekStart}),
  generate:(target,choices={},baseRevision)=>request(target,{choices,...(Number.isSafeInteger(baseRevision)?{baseRevision}:{})})};
  async function request(target,payload){
   const ticket=epoch,before=await client.auth.getSession(),s=before.data?.session;
   if(before.error||!s?.user?.id||!s.access_token)throw Error('MENU_UNAVAILABLE');
   const res=await fetchImpl('/api/menu',{method:'POST',credentials:'omit',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(15000),headers:{Authorization:'Bearer '+s.access_token,'Content-Type':'application/json'},body:JSON.stringify({gymId:target.gymId,clientId:target.clientId,...payload})});
   const body=await res.json(),after=await client.auth.getSession();
   if(!res.ok||ticket!==epoch||after.error||after.data?.session?.user?.id!==s.user.id||after.data?.session?.access_token!==s.access_token||!body.data)throw Error('MENU_UNAVAILABLE');
   return body.data;
  }
 }
 function mount(container,{model,measures,document:doc=root.document,i18n=root.PilotClientI18n,onInventoryChanged=()=>{},onRecorded=()=>{},navigate=tab=>root.PilotClientShell?.showTab(tab)}){
  let target=null,data=null,epoch=0,busy=false,updates=[],selectionMessage=null;
  const lang=()=>i18n?.getLang()==='en'?1:0,t=(es,en)=>lang()?en:es;
  const n=(tag,text,cls)=>{const e=doc.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;};
  const button=(text,fn)=>{const b=n('button',text,'tg-btn');b.type='button';b.addEventListener('click',fn);return b;};
  const number=v=>Number(v.toFixed(1)).toLocaleString(lang()?'en-US':'es-MX');
  const macros=m=>`${number(Math.round(m.kcal))} kcal · ${t('Proteínas','Protein')} ${number(m.proteinG)} g · ${t('Carbohidratos','Carbs')} ${number(m.carbsG)} g · ${t('Grasas','Fat')} ${number(m.fatG)} g`;
  const selectable=()=>!data.weekly||['READY','SELECTION_UNRESOLVED'].includes(data.status);
  const selectionText=()=>data.status==='SELECTION_UNRESOLVED'?t('No se encontró un ajuste dentro del ±10 % con las porciones permitidas. Esta combinación no está aprobada; elige otra opción. Tu elección queda guardada para revisarla.','No adjustment within ±10% was found using the allowed portions. This combination is not approved; choose another option. Your choice is saved for review.'):t('Combinación dentro del ±10 % en calorías, proteínas, carbohidratos y grasas. Las cantidades pueden ajustarse en las cuatro comidas.','Combination within ±10% for calories, protein, carbs and fat. Amounts may be adjusted across all four meals.');
  const ingredientText=ingredient=>{const f=ingredient.food,state={COOKED:t('pesar cocido','weigh cooked'),DRY:t('pesar seco','weigh dry'),RAW:t('pesar crudo','weigh raw'),READY_TO_EAT:t('listo para comer','ready to eat'),AS_SOLD:t('tal como se vende','as sold')};return (root.PilotInventory?.foodLabel(f,lang()?'en':'es')??f.displayName)+' — '+(ingredient.amount.kind==='UNWEIGHED'?t('sin pesar · política de verduras existente','unweighed · existing vegetable policy'):(measures?.display(ingredient.amount.quantity,ingredient.amount.unit)??root.PilotInventory?.portion?.(ingredient.amount.quantity,ingredient.amount.unit,i18n?.getLang())??(ingredient.amount.quantity+' '+ingredient.amount.unit))+' · '+(state[f.preparationState]??f.preparationState));};
  let reading=false,needsRead=true,failedRead=false,notice;
  function loading(){
   notice.textContent=reading?t('Consultando menú…','Loading menu…'):'';
   notice.hidden=!reading;
  }
  function pauseRead(){
   if(!reading)return;
   epoch++;busy=reading=false;needsRead=true;
  }
  async function open(){
   if(!target||busy)return;
   const ticket=++epoch;
   busy=reading=true;needsRead=false;
   container.inert=true;container.setAttribute('aria-busy','true');loading();
   const render=()=>{
    const view=doc.defaultView??root,x=view.scrollX,y=view.scrollY;
    draw();
    if(Number.isFinite(y))view.scrollTo?.({left:x,top:y,behavior:'instant'});
   };
   try{
    const saved=await model.read(target);
    if(ticket!==epoch)return;
    if(!saved?.status)throw Error('MENU_UNAVAILABLE');
    const changed=failedRead||JSON.stringify(saved)!==JSON.stringify(data);
    failedRead=false;data=saved;
    if(changed)render();
   }catch{
    if(ticket===epoch){data=null;failedRead=true;render();}
   }finally{
    if(ticket===epoch){busy=reading=false;container.inert=false;container.setAttribute('aria-busy','false');loading();}
   }
  }
  function clear(){reading=failedRead=false;needsRead=true;epoch++;model.invalidate();data=null;busy=false;container.inert=false;container.setAttribute('aria-busy','false');draw();}
  async function generate(choices={},replace=false){
   const previous=data;
   if(!target||busy)return;busy=true;const ticket=++epoch,incremental=data?.weekly&&selectable()&&Object.keys(choices).length>0;
   container.setAttribute('aria-busy','true');
   if(!incremental){data=null;container.replaceChildren(n('p',t('Preparando opciones con tus alimentos…','Preparing options with your foods…')));}
   try{const next=replace?await model.regenerate(target,previous.storageRevision,previous.week.start):await model.generate(target,choices,incremental?data.storageRevision:undefined);if(ticket!==epoch)return;
    const same=incremental&&next.weekly&&['READY','SELECTION_UNRESOLVED'].includes(next.status)&&JSON.stringify(next.meals.map(m=>[m.meal,m.options.map(o=>o.id)]))===JSON.stringify(data.meals.map(m=>[m.meal,m.options.map(o=>o.id)]));
    data=next;
    if(same){const view=doc.defaultView??root,x=view.scrollX,y=view.scrollY;for(const update of updates)update();if(Number.isFinite(y))view.scrollTo?.({left:x,top:y,behavior:'instant'});}
    else draw();
   }
   catch{if(ticket===epoch){const message=t('No se pudo confirmar el cambio. Consulta el menú antes de reintentar.','The change could not be confirmed. Reload the menu before retrying.');if(incremental&&selectionMessage)selectionMessage.textContent=message;else{draw();container.append(n('p',message));}}}
   finally{if(ticket===epoch){busy=false;container.setAttribute('aria-busy','false');}}
  }
  async function expand(){
   if(!target||busy||data?.status!=='READY')return;
   const ticket=++epoch,previous=data;
   busy=true;container.inert=true;container.setAttribute('aria-busy','true');
   notice.hidden=false;notice.textContent=t('Buscando recetas con tus alimentos…','Looking for recipes with your foods…');
   try{
    const next=await model.expand(target,previous.storageRevision,previous.week.start);
    if(ticket!==epoch)return;
    if(next.status!=='READY'&&next.status!=='WEEK_INPUT_CHANGED')throw Error('MENU_UNAVAILABLE');
    data=next;draw();
    if(next.status==='READY'){
     const added=next.meals.some((m,i)=>m.options.length>previous.meals[i].options.length);
     notice.hidden=false;
     notice.textContent=added?t('Se agregaron opciones. Tus elecciones y cantidades siguen iguales.','Options added. Your choices and amounts are unchanged.'):
      t('No se encontraron más opciones compatibles. Conservamos tu selección.','No more compatible options found. Your selection is unchanged.');
    }
   }catch{
    if(ticket===epoch){data=null;failedRead=true;draw();}
   }finally{
    if(ticket===epoch){busy=false;container.inert=false;container.setAttribute('aria-busy','false');}
   }
  }
  async function addMissing(missing){
   if(busy||!target)return;busy=true;const ticket=epoch;container.inert=true;
   let failed=false;
   try{await model.addFoods({...target},missing.foods.map(f=>f.foodId));}
   catch{failed=true;}
   finally{if(ticket===epoch){busy=false;container.inert=false;}}
   if(ticket!==epoch)return;
   await onInventoryChanged();if(ticket!==epoch)return;await open();
   if(failed)container.append(n('p',t('No se agregaron todos los ingredientes. Revisa tu inventario antes de intentarlo de nuevo.','Not all ingredients were added. Check your inventory before trying again.')));
  }
  function consumptionForm(meal,option,card){
   const form=n('form'),date=n('input'),dateLabel=n('label',t('Fecha del consumo','Date eaten')),fields=[];
   const now=new Date();date.type='date';date.required=true;date.value=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0');dateLabel.append(date);form.append(dateLabel,n('p',t('Confirma lo que realmente comiste. Puedes ajustar las cantidades.','Confirm what you actually ate. You can adjust quantities.')));
   for(const ingredient of option.ingredients){const f=ingredient.food,label=n('label',root.PilotInventory?.foodLabel(f,lang()?'en':'es')??f.displayName);
    if(ingredient.amount.kind==='UNWEIGHED'){label.append(n('span',t(' · sin pesar',' · unweighed')));fields.push(null);}
    else{const input=n('input');input.type='number';input.required=true;input.min='0.01';input.step='any';input.value=String(ingredient.amount.quantity);input.setAttribute('aria-label',label.textContent);
     const unit=n('span',' '+ingredient.amount.unit);label.append(input,unit);
     fields.push(measures?.bind(input,unit,ingredient.amount.unit,ingredient.amount.quantity)??(()=>Number(input.value)));}form.append(label);
   }
   const save=n('button',t('Confirmar consumo','Confirm eaten'),'tg-btn');save.type='submit';form.append(save);
   form.append(button(t('Cancelar','Cancel'),()=>form.remove()));
   form.addEventListener('submit',async event=>{
    event.preventDefault();if(busy||form.reportValidity&&!form.reportValidity())return;
    const ticket=epoch,ingredients=option.ingredients.map((i,index)=>({...i,amount:{...i.amount,...(fields[index]?{quantity:fields[index]()}:{})}}));busy=true;container.inert=true;
    let result;
    try{result=await model.recordMeal({...target},date.value,meal,ingredients);}
    catch{if(ticket===epoch){draw();container.append(n('p',t('No se pudo completar o confirmar el registro. Puede haber ingredientes guardados o una comida ya registrada. Revisa el Diario; al reintentar las mismas cantidades no se duplican.','The entry could not be completed or confirmed. Some ingredients or a meal may already be saved. Check Diary; retrying the same quantities does not duplicate entries.')),button(t('Ver Diario','View Diary'),()=>navigate('food')));}}
    finally{if(ticket===epoch)busy=false;container.inert=false;}
    if(ticket!==epoch)return;
    await onRecorded();
    if(result){draw();container.append(n('p',result.added?t('Comida registrada en Diario.','Meal logged in Diary.'):t('Esta comida ya estaba registrada; no se duplicó.','This meal was already logged; no duplicate was added.')));navigate('food');}
   });card.append(form);
  }
  function draw(){
   updates=[];selectionMessage=null;
   container.replaceChildren(n('h1',t('Mi menú','My menu')),n('p',t('Opciones con alimentos de tu inventario y tus objetivos vigentes. Preparar un menú no registra consumo.','Options using your inventory and current targets. Preparing a menu does not log consumption.')),button(t('Elegir alimentos','Choose foods'),()=>navigate('foods')));
   notice=n('span');notice.setAttribute('role','status');container.append(notice);loading();
   if(!data){
    if(failedRead)container.append(n('p',t('No se pudo consultar el menú.','Could not load the menu.')));
    if(failedRead||!reading&&!needsRead)container.append(button(t('Volver a consultar','Retry'),open));
    return;
   }
   if(data.status==='NO_SAVED_MENU'){
    container.append(button(t('Generar menú','Generate menu'),()=>generate()));return;
   }
   if(data.weekly&&selectable()||data.status==='WEEK_INPUT_CHANGED')container.append(button(t('Consultar menú','Reload menu'),open));
   else if(!data.retryRegeneration)container.append(button(t('Generar menú','Generate menu'),()=>generate()));
   if(data.weekly&&data.status==='READY'&&Number.isSafeInteger(data.storageRevision)&&model.expand){
    container.append(button(t('Actualizar opciones','Update options'),expand),
     n('p',t('¿Agregaste alimentos? Actualiza las opciones sin cambiar tus elecciones ni cantidades.','Added foods? Update options without changing your choices or amounts.')));
   }
   if(data.weekly){
    container.append(n('h2',t('Menú de la semana','Weekly menu')),n('p',data.week.start+' — '+data.week.end));
    if(data.status==='COACH_TARGET_REQUIRED'){container.append(n('p',t('Faltan objetivos vigentes prescritos por el coach para generar este menú semanal.','Current coach-prescribed targets are required for this weekly menu.')));return;}
    if(data.status==='WEEK_INPUT_CHANGED'||data.retryRegeneration){
     if(!data.retryRegeneration)container.append(n('p',data.reason==='PRESCRIPTION'
      ?t('Cambió tu prescripción.','Your prescription changed.')
      :t('Un ingrediente del menú se retiró o cambió de versión.','A menu ingredient was removed or updated.')));
     if(data.current?.origin!=='COACH'){container.append(n('p',t('Pide al coach que apruebe tus objetivos.','Ask your coach to approve your targets.')));return;}
     container.append(n('p',macros(data.current.macros)),n('p',t('Se usará tu inventario actual. La versión anterior se conserva en el historial.','Your current inventory will be used. The previous version stays in the history.')),
      button(t('Generar nuevo menú','Generate new menu'),()=>generate({},true)));
     if(!data.retryRegeneration)return;
    }
    container.append(n('p',t('Cada día de esta semana utiliza la misma selección de cuatro comidas. Las opciones y tu selección se guardan para toda la semana. Tolerancia diaria: ±10 % en calorías y cada macro.','Each day this week uses the same four-meal selection. Options and your selection are saved for the week. Daily tolerance: ±10% for calories and each macro.')));
    if(!selectable())container.append(n('p',t('No se pudo construir un menú semanal válido con al menos una opción por cada una de las cuatro comidas dentro de la tolerancia. Revisa los ingredientes faltantes y la variedad del inventario; las porciones y recetas disponibles pueden ser insuficientes. No se ha guardado un menú válido.','A valid weekly menu with at least one option for each of the four meals within tolerance could not be built. Review missing ingredients and inventory variety; available portions and recipes may be insufficient. No valid menu has been saved.')));
    if(selectable()&&data.meals.some(m=>m.options.length<3))container.append(n('p',t('Variedad limitada: se muestran las opciones válidas disponibles. El objetivo sigue siendo tres alternativas por comida.','Limited variety: the available valid options are shown. We aim for up to three alternatives per meal.'),'menu-variety-warning'));
    if(selectable()){selectionMessage=n('p',selectionText());selectionMessage.setAttribute('role','status');container.append(selectionMessage);updates.push(()=>{selectionMessage.textContent=selectionText();});}
   }
   if(data.status==='TARGET_REQUIRED'){container.append(n('p',t('Primero calcula y guarda tus objetivos en Mi plan.','First calculate and save your targets in My plan.')),button(t('Ir a Mi plan','Go to My plan'),()=>navigate('plan')));return;}
   container.append(n('h2',t('Objetivos vigentes','Current targets')),n('p',macros(data.current.macros)),n('p',t('Versión ','Version ')+data.current.revision));
   if(data.status==='INCOMPLETE')container.append(n('p',t('Faltan alimentos para completar las cuatro comidas. Aquí ves lo que sí podemos preparar.','More foods are needed for all four meals. Here is what we can prepare.')));
   const styles=n('style',`.menu-options{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:14px 0 24px}.menu-option{border:1px solid #e2e8f0;border-radius:14px;padding:16px;min-width:0;background:#fff}.menu-option.is-selected{border:2px solid #2563eb;background:#f8faff;padding:15px}.menu-option h3{font-size:16px;line-height:1.4;margin:8px 0}.menu-option p,.menu-option li,.menu-option details{font-size:13px;line-height:1.6}.menu-option ul,.menu-option ol{padding-left:20px}.menu-option .tg-btn{font-size:13px;width:100%;margin:8px 0;white-space:normal}.menu-option select{width:100%;font-size:13px}.menu-option label{font-size:12px}.menu-option form{border-top:1px solid #dce4ef;margin-top:12px;padding-top:12px}.menu-option form label{display:block;margin:10px 0}.menu-option form input{display:block;width:100%;max-width:100%;box-sizing:border-box;margin-top:4px}.menu-option.is-missing{background:#f8fafc}.menu-option details{margin:10px 0}.menu-option summary{cursor:pointer;color:#2563eb}.menu-option-count{font-size:13px;color:#64748b}@media(max-width:850px){.menu-options{grid-template-columns:1fr}}`);container.append(styles,n('p',t('Elige una opción por tiempo. El total suma únicamente las opciones seleccionadas.','Choose one option per meal. The total includes only selected options.')));
   for(const meal of data.meals){
    const titles={BREAKFAST:['Desayuno','Breakfast'],LUNCH:['Comida','Lunch'],DINNER:['Cena','Dinner'],SNACK:['Postre o colación','Dessert or snack']},section=n('section'),limit=data.weekly?3:meal.meal==='SNACK'?2:3;
    section.append(n('h2',titles[meal.meal][lang()]));
    const unique=new Map();if(meal.selected&&(!data.weekly||meal.options.some(o=>o.id===meal.selected.id)))unique.set(meal.selected.recipeId,meal.selected);
    for(const option of meal.options){const previous=unique.get(option.recipeId);if(!previous||(option.recipeId!==meal.selected?.recipeId&&Math.abs(option.factor-(meal.selected?.factor??1))<Math.abs(previous.factor-(meal.selected?.factor??1))))unique.set(option.recipeId,option);}
    const options=(data.weekly?meal.options:[...unique.values()]).slice(0,limit),grid=n('div',undefined,'menu-options');
    section.append(n('p',options.length+'/'+limit+' '+(data.weekly?(selectable()?t('opciones seleccionables del menú semanal','selectable weekly menu options'):t('opciones candidatas (menú semanal aún no habilitado)','candidate options (weekly menu not yet enabled)')):t('opciones disponibles con tus alimentos','options available with your foods')),'menu-option-count'));
    const choose=id=>{const choices=Object.fromEntries(data.meals.filter(m=>m.selected).map(m=>[m.meal,m.selected.id]));choices[meal.meal]=id;return generate(choices);};
    for(const [index,baseOption]of options.entries()){
     let option=meal.selected?.id===baseOption.id?meal.selected:baseOption;
     const selected=meal.selected?.id===option.id,card=n('article',undefined,'menu-option'+(selected?' is-selected':''));card.setAttribute('data-recipe',option.recipeId);
     const optionTotals=n('p',macros(option.totals));card.append(n('small',t('Opción ','Option ')+(index+1)),n('h3',option.name[lang()]),optionTotals);
     const pick=button(selected?t('✓ Seleccionada','✓ Selected'):t('Elegir esta opción','Choose this option'),()=>choose(option.id));pick.setAttribute('aria-pressed',String(selected));pick.disabled=selected||!selectable();card.append(pick);
     const details=n('details');details.append(n('summary',t('Ingredientes y receta','Ingredients and recipe')));
     const list=n('ul');option.ingredients.forEach((ingredient,index)=>{
      const item=n('li',ingredientText(ingredient));list.append(item);
      measures?.watch(item,el=>{el.textContent=ingredientText(option.ingredients[index]);});
     });details.append(list);
     const steps=n('ol');for(const step of option.steps)steps.append(n('li',step[lang()]));details.append(steps);card.append(details);
     const label=n('label',data.weekly?t('Cantidades de esta opción','Amounts for this option'):t('Porción de esta receta','Serving for this recipe')),select=n('select');select.style.maxWidth='100%';select.style.display='block';select.setAttribute('aria-label',label.textContent+': '+option.name[lang()]);
     for(const portion of meal.options.filter(o=>o.recipeId===option.recipeId)){const opt=n('option',(data.weekly?'':number(portion.factor)+'× · ')+number(Math.round((data.weekly?option:portion).totals.kcal))+' kcal');opt.value=portion.id;select.append(opt);}select.value=option.id;
     select.disabled=!selectable();select.addEventListener('change',()=>choose(select.value));label.append(select);card.append(label);grid.append(card);
     const eaten=button(t('Ya lo comí · Registrar en Diario','I ate this · Log in Diary'),()=>{if(!busy&&!card.querySelector?.('form'))consumptionForm(meal.meal,option,card);});eaten.hidden=!selected||(data.weekly&&data.status!=='READY');card.append(eaten);
     if(data.weekly)updates.push(()=>{
      const current=data.meals.find(m=>m.meal===meal.meal),chosen=current.selected?.id===baseOption.id;
      const next=chosen?current.selected:current.options.find(o=>o.id===baseOption.id);
      if(JSON.stringify(option)!==JSON.stringify(next))card.querySelector?.('form')?.remove();
      option=next;card.className='menu-option'+(chosen?' is-selected':'');pick.textContent=chosen?t('✓ Seleccionada','✓ Selected'):t('Elegir esta opción','Choose this option');pick.setAttribute('aria-pressed',String(chosen));pick.disabled=chosen||!selectable();
      optionTotals.textContent=macros(option.totals);option.ingredients.forEach((i,index)=>{list.children[index].textContent=ingredientText(i);});select.children[0].textContent=number(Math.round(option.totals.kcal))+' kcal';select.disabled=!selectable();eaten.hidden=!chosen||data.status!=='READY';
     });
    }
    section.append(grid);
    if(data.weekly&&meal.pendingRecipes?.length){
     section.append(n('h3',t('Recetas con ingredientes completos, aún no seleccionables','Recipes with complete ingredients, not yet selectable')));
     const pendingGrid=n('div',undefined,'menu-options');
     for(const recipe of meal.pendingRecipes){const card=n('article',undefined,'menu-option is-pending');
      card.append(n('small',t('Ingredientes completos','Ingredients complete')),n('h3',recipe.name[lang()]),n('p',recipe.reason==='INCOMPLETE_DAY'?
       t('Falta completar las cuatro comidas para validar la tolerancia diaria del menú. Esta receta aún no es una opción semanal aprobada.','All four meals must be completed to validate the menu’s daily tolerance. This recipe is not yet an approved weekly option.'):
       t('Esta receta tiene sus ingredientes, pero no se ha validado como opción del menú semanal dentro de la tolerancia diaria.','This recipe has its ingredients, but has not been validated as a weekly menu option within daily tolerance.')));pendingGrid.append(card);
     }section.append(pendingGrid);
    }
    if(options.length<limit&&meal.missing.length){const missingGrid=n('div',undefined,'menu-options');section.append(n('h3',t('Sugerencias con ingredientes faltantes (no seleccionables)','Suggestions with missing ingredients (not selectable)')));for(const missing of meal.missing.slice(0,limit-options.length)){const card=n('article',undefined,'menu-option is-missing');card.append(n('small',t('Faltan ingredientes','Ingredients needed')),n('h3',missing.name[lang()]),n('p',missing.foods.map(f=>root.PilotInventory?.foodLabel?.(f,i18n?.getLang())??f.name.replace(' (USDA FDC)','')).join(', ')),button(t('Agregar faltantes para: ','Add missing foods for: ')+missing.name[lang()],()=>addMissing(missing)));missingGrid.append(card);}section.append(missingGrid,n('p',t('Agregar ingredientes amplía las recetas posibles; no garantiza tres opciones dentro de la tolerancia diaria.','Adding ingredients expands possible recipes; it does not guarantee three options within daily tolerance.')));}
    container.append(section);
   }
   const count=data.meals.filter(m=>m.selected).length;
   if(!count){container.append(n('p',t('Todavía no hay un menú generado. Agrega los ingredientes de una opción para comenzar.','No menu has been generated yet. Add ingredients for an option to get started.')));return;}
   const total=n('p',macros(data.totals));container.append(n('h2',count===data.meals.length?t('Total propuesto','Proposed total'):t('Subtotal del menú incompleto','Incomplete menu subtotal')),total);updates.push(()=>{total.textContent=macros(data.totals);});
   if(count===data.meals.length){const difference=n('p');const update=()=>{difference.textContent=t('Diferencia respecto al objetivo (propuesta − objetivo): ','Difference from target (proposal − target): ')+macros(data.difference);};update();updates.push(update);container.append(difference);}
   container.append(n('p',t('Son porciones orientativas: no se garantiza coincidencia exacta con tus macros. Las verduras conservan la política de contabilización existente; sus nutrientes reales no son cero. Registra en Diario únicamente lo que consumas.','Serving suggestions do not guarantee an exact macro match. Vegetables retain the existing accounting policy; their actual nutrients are not zero. Log only what you consume in Diary.')));
   if(data.excludedPersonal)container.append(n('p',t('Los alimentos personales siguen en tu inventario; vincularlos a estas recetas está pendiente.','Personal foods remain in your inventory; linking them to these recipes is pending.')));
  }
  root.PilotClientShell?.onLanguageChange(()=>draw());
  return {show(next){target={gymId:next.gymId,clientId:next.clientId};clear();},clear,open,pauseRead,deferRead(){needsRead=true;},resumeRead(){if(needsRead)void open();},refresh:open,generate};
 }
 const api={createModel,mount,createDiaryRecorder};if(typeof module==='object'&&module.exports)module.exports=api;else root.PilotMenu=api;
})(globalThis);
