(function(root){
 'use strict';
 // Presentation aliases for verified USDA profiles; snapshots remain unchanged.
 function foodLabel(food,lang='es'){
  const labels={
   "usda:fdc:175177":["Tilapia cocida con calor seco","Tilapia, cooked with dry heat"],
   "usda:fdc:173424":["Huevo entero duro","Whole egg, hard-boiled"],
   "usda:fdc:172476":["Tofu regular","Regular tofu"],
   "usda:fdc:167703":["Cottage 1% grasa, sin lactosa","Lactose-free cottage cheese, 1% fat"],
   "usda:fdc:173904":["Avena regular o rápida, no fortificada","Regular or quick oats, unfortified"],
   "usda:fdc:173241":["Tortilla de maíz mediana, 6 pulgadas","Medium corn tortilla, 6 inches"],
   "usda:fdc:172688":["Pan integral comercial","Commercial whole wheat bread"],
   "usda:fdc:169097":["Naranja cruda, variedades comerciales","Orange, raw"],
   "usda:fdc:168201":["Manzana Red Delicious con piel","Red Delicious apple with skin"],
   "usda:fdc:168877":["Arroz blanco de grano largo, enriquecido","Enriched long-grain white rice"],
   "usda:fdc:169703":["Arroz integral de grano largo","Long-grain brown rice"],
   "usda:fdc:171986":["Atún en agua, escurrido","Tuna in water, drained"],
   "usda:fdc:170894":["Yogur griego natural 0%","Plain nonfat Greek yogurt"],
   "usda:fdc:173735":["Frijoles negros cocidos","Cooked black beans"],
   "usda:fdc:172421":["Lentejas cocidas","Cooked lentils"],
   "usda:fdc:173757":["Garbanzos cocidos","Cooked chickpeas"],
   "usda:fdc:168917":["Quinoa cocida","Cooked quinoa"],
   "usda:fdc:168482":["Camote crudo","Raw sweet potato"],
   "usda:fdc:170379":["Brócoli simple","Broccoli"],
   "usda:fdc:168462":["Espinaca simple","Spinach"],
   "usda:fdc:170393":["Zanahoria simple","Carrot"],
   "usda:fdc:169291":["Calabacín simple","Zucchini"],
   "usda:fdc:170457":["Tomate simple","Tomato"],
   "usda:fdc:173944":["Plátano crudo","Raw banana"],
   "usda:fdc:167762":["Fresas crudas","Raw strawberries"],
   "usda:fdc:171705":["Aguacate crudo","Raw avocado"],
   "usda:fdc:169910":["Mango crudo","Raw mango"],
   "usda:fdc:171413":["Aceite de oliva","Olive oil"],
"usda:fdc:172388":["Muslo de pollo sin piel — asado · pesar cocido","Skinless chicken thigh — roasted · weigh cooked"],
"usda:fdc:171209":["Ribeye sin hueso — solo parte magra, a la parrilla","Boneless ribeye — separable lean only, grilled"],
"usda:fdc:174693":["Filete de top sirloin sin hueso — solo parte magra, a la parrilla","Boneless top sirloin filet — separable lean only, grilled"],
"usda:fdc:175168":["Salmón del Atlántico de cultivo — cocido con calor seco","Farmed Atlantic salmon — cooked, dry heat"],
"usda:fdc:170567":["Almendras naturales","Almonds, plain"],
"usda:fdc:170187":["Nuez de Castilla — sin cáscara","English walnuts — shelled"],
"usda:fdc:173806":["Cacahuates tostados en seco — sin sal","Peanuts, dry roasted — without salt"],
"usda:fdc:169736":["Pasta enriquecida — pesar seca","Enriched pasta — weigh dry"],
"usda:fdc:172205":["Leche 2% grasa — sin vitaminas A y D añadidas, pesar en gramos","Milk, 2% fat — no added vitamins A or D, weigh in grams"],
"usda:fdc:171711":["Arándanos azules crudos","Blueberries, raw"],
   'usda:fdc:171477':['Pechuga de pollo sin piel — asada · pesar cocida','Skinless chicken breast — roasted · weigh cooked'],
   'usda:fdc:171496':['Pechuga de pavo sin piel — asada · pesar cocida','Skinless turkey breast — roasted · weigh cooked']
  };
  const label=(food.revision??1)===1?labels[food.foodId]:null;
  return label?label[lang==='en'?1:0]:(food.displayName??food.name??'').replace(' (USDA FDC)','');
 }
 function createModel(client,fetchImpl=root.fetch.bind(root)){
  let epoch=0;
  async function request(path,command){
   const ticket=epoch,before=await client.auth.getSession(),s=before.data?.session;
   if(before.error||!s?.user?.id||!s.access_token||ticket!==epoch)throw Error('INVENTORY_UNAVAILABLE');
   const response=await fetchImpl(path,{method:command?'POST':'GET',credentials:'omit',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(15000),headers:{Authorization:'Bearer '+s.access_token,...(command?{'Content-Type':'application/json'}:{})},...(command?{body:JSON.stringify(command)}:{})});
   const result=await response.json(),after=await client.auth.getSession();
   if(!response.ok||after.error||after.data?.session?.user?.id!==s.user.id||ticket!==epoch||!Object.hasOwn(result,'data'))throw Error('INVENTORY_UNAVAILABLE');
   return result.data;
  }
  return {searchLabels:(target,q)=>request('/api/diary/label-search?'+new URLSearchParams({...target,q})),lookupBarcode:(target,code)=>request('/api/diary/barcode?'+new URLSearchParams({...target,code})),invalidate(){epoch++;},read:t=>request('/api/inventory?'+new URLSearchParams(t)),save:c=>request('/api/inventory',structuredClone(c)),createFood:c=>request('/api/inventory/personal-foods',structuredClone(c))};
 }
 function mount(container,{model,measures,document:doc=root.document,i18n=root.PilotClientI18n,onChanged=()=>{},confirmRemoval=message=>root.confirm(message)}){
  let epoch=0,target=null,state=null,busy=false,query='',view=null,searchFrom=null,category='all';
  const pending=new Map(),removals=new Map();
  let updateBatch=()=>{},updateView=null,language=null,suspended=false,interrupted=false;
  const t=(es,en)=>i18n?.getLang()==='en'?en:es;
  const node=(tag,text,cls)=>{const n=doc.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
  const button=(label,fn)=>{const b=node('button',label,'tg-btn');b.type='button';b.addEventListener('click',fn);return b;};
  const key=f=>f.foodId+'@'+f.revision;
  let restoreFocus=null,checkAfterWrite=false,confirmedRemoval=null;
  function suspend(){
   root.PilotBarcode?.pause();
   if(!suspended&&container.contains?.(doc.activeElement))restoreFocus=doc.activeElement;
   epoch++;model.invalidate();suspended=true;container.inert=true;
   if(busy){interrupted=true;checkAfterWrite=true;}
   busy=false;
  }
  function clear(){
   suspend();target=null;state=null;updateView=null;interrupted=false;restoreFocus=null;checkAfterWrite=false;
   confirmedRemoval=null;pending.clear();removals.clear();query='';view=null;searchFrom=null;category='all';
   container.replaceChildren();container.inert=false;
  }
  async function show(next){
   if(target?.gymId!==next.gymId||target?.clientId!==next.clientId)clear();
   target={gymId:next.gymId,clientId:next.clientId};return refresh();
  }
  function error(){
   confirmedRemoval=null;
   state=null;updateView=null;container.inert=false;
   container.replaceChildren(node('h1',t('Mis alimentos','My foods')),node('p',t('No se pudo confirmar el acceso o el guardado. Consulta el estado antes de repetir la operación.','Access or saving could not be confirmed. Check the state before repeating the operation.')),button(t('Consultar estado','Check state'),refresh));
  }
  function display(){
   reconcile();
   if(!updateView||language!==i18n?.getLang()){language=i18n?.getLang();draw();}
   else updateView();
  }
  async function refresh(){
   if(!target||busy)return;
   const ticket=++epoch;model.invalidate();
   if(!state)container.replaceChildren(node('p',t('Consultando inventario…','Loading inventory…')));
   try{
    // Read after the outstanding POST settles, even if its response was invalidated.
    if(confirmedRemoval?.settled){await confirmedRemoval.settled;if(ticket!==epoch)return;}
    const data=await model.read({...target});if(ticket!==epoch)return;
    if(checkAfterWrite){checkAfterWrite=false;onChanged();}
    state=data;suspended=false;
    if(confirmedRemoval){
     await applyChanges('REMOVE',confirmedRemoval.foods,undefined,confirmedRemoval);
     if(!state||suspended)return;
    }else{container.inert=false;display();}
    if(restoreFocus&&doc.activeElement===doc.body&&container.contains(restoreFocus))restoreFocus.focus({preventScroll:true});
    restoreFocus=null;
   }catch{if(ticket===epoch){pending.clear();removals.clear();error();}}
  }
  function reconcile(){
   for(const [id,food] of pending)if(state.items.some(x=>x.selected&&x.food.foodId===id)||!state.foods.some(f=>key(f)===key(food)))pending.delete(id);
   for(const id of removals.keys())if(!state.items.some(x=>x.selected&&key(x.food)===id))removals.delete(id);
  }
  async function applyChanges(kind,foods,favorite,resuming=null){
   if(busy||suspended||!state||!foods.length)return;
   if(kind==='REMOVE'&&!resuming){
    const scope=target;
    const revisions=new Map(state.items.filter(x=>x.selected).map(x=>[key(x.food),x.revision]));
    const names=foods.map(f=>foodLabel(f,i18n?.getLang())).join('\n');
    if(!confirmRemoval(t('¿Retirar del inventario los siguientes alimentos?','Remove these foods from your inventory?')+'\n'+names))return;
    if(target!==scope||!state)return;
    confirmedRemoval={foods,revisions,inFlight:null};
    if(suspended)return;
   }
   const ticket=++epoch,scope={...target};busy=true;container.inert=true;interrupted=false;
   let changed=false;
   try{
    // A same-scope refresh already supplied a fresh authorized inventory.
    const current=resuming?state:await model.read(scope);if(ticket!==epoch)return;
    state=current;reconcile();
    for(const food of foods){
     const prior=state.items.find(x=>key(x.food)===key(food));
     if(kind==='ADD'?!pending.has(food.foodId):!prior?.selected)continue;
     if(kind==='REMOVE'){
      // Never replay an uncertain write or withdraw an item re-added after confirmation.
      const id=key(food);
      if(confirmedRemoval.inFlight===id||confirmedRemoval.revisions.get(id)!==prior.revision){
       interrupted=true;break;
      }
      confirmedRemoval.inFlight=id;
     }
     const saving=model.save({...scope,kind,foodId:food.foodId,foodRevision:food.revision,baseRevision:prior?.revision??0,...(kind==='FAVORITE'?{favorite}:{})});
     if(kind==='REMOVE')confirmedRemoval.settled=Promise.resolve(saving).then(()=>{},()=>{});
     const items=await saving;
     if(ticket!==epoch)return;
     if(kind==='REMOVE'){
      if(!items.some(x=>key(x.food)===key(food)&&x.selected===false))throw Error('REMOVE_NOT_CONFIRMED');
      confirmedRemoval.inFlight=null;
     }
     state.items=items;changed=true;
     if(kind==='ADD')pending.delete(food.foodId);
     if(kind==='REMOVE')removals.delete(key(food));
    }
    if(kind==='REMOVE')confirmedRemoval=null;
    if(changed)onChanged();
    busy=false;display();
   }catch{if(ticket===epoch){if(changed)onChanged();error();}}
   finally{if(ticket===epoch){busy=false;container.inert=false;}}
  }
  function foodDetails(food){
   const detail=node('details'),source=food.source?.provenance??{};
   detail.append(node('summary',t('Información nutricional y fuente','Nutrition and source')));
   detail.append(node('p',foodLabel(food,i18n?.getLang())));
   const missing=t('No disponible','Not available'),value=k=>food[k]==null?missing:Number(food[k].toFixed(k==='kcal'?0:1));
   detail.append(node('p',`${value('kcal')} kcal · ${t('Proteínas','Protein')}: ${value('proteinG')} g · ${t('Carbohidratos','Carbs')}: ${value('carbsG')} g · ${t('Grasas','Fat')}: ${value('fatG')} g`));
   detail.append(node('p',`${t('Referencia','Reference')}: ${food.referenceQuantity??missing} ${food.referenceUnit??''} · ${t('Versión','Version')}: ${food.revision}`));
   const preparation={COOKED:t('Cocido','Cooked'),DRY:t('Seco','Dry'),RAW:t('Crudo','Raw'),AS_SOLD:t('Tal como se vende','As sold')};
   detail.append(node('p',preparation[food.preparationState]??food.preparationState));
   const provenance=[source.provider,source.dataset,source.release,source.fdcId,source.url,source.kind==='LABEL'?t('Etiqueta','Label'):source.kind==='MANUAL'?t('Captura manual','Manual entry'):null,source.reference].filter(v=>v!==null&&v!==undefined&&v!=='');
   detail.append(node('p',t('Fuente: ','Source: ')+(provenance.join(' · ')||missing)));
   if(food.accountingPolicy?.id==='VEGETABLE_ZERO')detail.append(node('p',t('Verdura sin pesar: se conserva la política de contabilización existente; no implica nutrientes reales en cero.','Unweighed vegetable: the existing accounting policy is preserved; this does not mean actual nutrients are zero.')));
   return detail;
  }
  function card(food,entry){
   const row=node('article',undefined,'inv-row'),main=node('div',undefined,'inv-main'),label=foodLabel(food,i18n?.getLang()).replace(/ \(USDA FDC\)$/,'');
   const title=food.source?.provenance?.provider==='USDA FoodData Central'?label.split(' — ')[0]:label;
   main.append(node('h3',title));
   const reference=()=>food.referenceQuantity==null?t('Sin referencia','No reference'):(measures?.display(food.referenceQuantity,food.referenceUnit)??portion(food.referenceQuantity,food.referenceUnit,i18n?.getLang()));
   const description=()=>reference()+' · '+(food.validationStatus==='VALIDATED'?t('Validado','Validated'):t('Personal · sin validar','Personal · unvalidated'));
   const meta=node('p',description(),'inv-meta');main.append(meta);
   measures?.watch(meta,el=>{el.textContent=description();});
   const fmt=k=>food[k]==null?'—':Number(food[k].toFixed(k==='kcal'?0:1)).toLocaleString(i18n?.getLang()==='en'?'en-US':'es-MX');
   const macros=node('div',undefined,'inv-macros');for(const [key,es,en,cls]of [['proteinG','Proteína','Protein','protein'],['carbsG','Carbs','Carbs','carbs'],['fatG','Grasa','Fat','fat']])macros.append(node('span',t(es,en)+' '+fmt(key)+' g','inv-'+cls));main.append(macros);
   const energy=node('div',undefined,'inv-energy');energy.append(node('strong',fmt('kcal')),node('small','kcal'));
   const actions=node('div',undefined,'inv-actions');
   if(entry){const fav=button(entry.favorite?'★':'☆',()=>applyChanges('FAVORITE',[food],!entry.favorite));fav.setAttribute('aria-label',(entry.favorite?t('Quitar favorito: ','Unfavorite: '):t('Marcar favorito: ','Favorite: '))+title);fav.setAttribute('aria-pressed',String(entry.favorite));const remove=button('−',()=>applyChanges('REMOVE',[food]));remove.setAttribute('aria-label',t('Retirar del inventario: ','Remove from inventory: ')+title);const check=node('input');check.type='checkbox';check.checked=removals.has(key(food));
    check.setAttribute('aria-label',t('Seleccionar para retirar: ','Select for removal: ')+title);
    check.addEventListener('change',()=>{
     if(busy||suspended)return;
     if(check.checked)removals.set(key(food),food);else removals.delete(key(food));
     updateBatch();
    });actions.append(check,fav,remove);}
   else{const selected=state.items.some(x=>x.selected&&x.food.foodId===food.foodId),check=node('input');check.type='checkbox';check.checked=selected||pending.has(food.foodId);check.disabled=selected;check.setAttribute('aria-label',(selected?t('Ya seleccionado: ','Already selected: '):t('Seleccionar: ','Select: '))+title);check.addEventListener('change',()=>{if(busy||suspended||check.disabled)return;if(check.checked)pending.set(food.foodId,food);else pending.delete(food.foodId);updateBatch();});actions.append(check);}
   const detail=foodDetails(food);detail.className='inv-details';row.append(main,energy,actions,detail);return {element:row,check:actions.children[0]};
  }
  function personalForm(){
   let importedBarcode;const details=node('details'),form=node('form'),fields={};details.append(node('summary',t('Agregar alimento personal','Add personal food')));
   const field=(key,label,type,options)=>{const wrap=node('label',label),input=node(options?'select':'input');input.name=key;input.required=!['sourceReference'].includes(key);input.style.display='block';input.style.maxWidth='100%';
    if(options)for(const [value,text] of options){const o=node('option',text);o.value=value;input.append(o);}else{input.type=type;if(type==='number'){input.min='0';input.step='any';}else input.maxLength=key==='displayName'?100:300;}
    wrap.append(input);form.append(wrap);fields[key]=input;return input;};
   field('displayName',t('Nombre','Name'),'text');
   field('sourceKind',t('Procedencia','Origin'),null,[['LABEL',t('Etiqueta','Label')],['MANUAL',t('Captura manual','Manual entry')]]);
   field('sourceReference',t('Referencia de la fuente (obligatoria para captura manual)','Source reference (required for manual entry)'),'text');
   field('profile',t('Estado del alimento','Food preparation'),null,[['AS_SOLD',t('Tal como se vende','As sold')],['COOKED_PROTEIN',t('Proteína cocida','Cooked protein')],['DRY',t('Seco','Dry')],['VEGETABLE_ZERO',t('Verdura sin pesar','Unweighed vegetable')]]);
   const qty=field('referenceQuantity',t('Cantidad de referencia','Reference quantity'),'number');qty.value='100';qty.min='0.01';
   field('referenceUnit',t('Unidad de referencia','Reference unit'),null,[['g','g'],['ml','ml'],['pieza',t('Pieza','Piece')],['porcion',t('Porción','Serving')],['taza',t('Taza','Cup')],['cucharada',t('Cucharada','Tablespoon')],['cucharadita',t('Cucharadita','Teaspoon')],['scoop','Scoop']]);
   const reference=measures?.reference(qty,fields.referenceUnit);
   for(const [k,label] of [['kcal','kcal'],['proteinG',t('Proteínas (g)','Protein (g)')],['carbsG',t('Carbohidratos (g)','Carbs (g)')],['fatG',t('Grasas (g)','Fat (g)')]])field(k,label,'number');
   const update=()=>{const unweighed=fields.profile.value==='VEGETABLE_ZERO';qty.disabled=fields.referenceUnit.disabled=unweighed;for(const k of ['referenceQuantity','referenceUnit','kcal','proteinG','carbsG','fatG'])fields[k].required=!unweighed;fields.sourceReference.required=fields.sourceKind.value==='MANUAL';};
   fields.profile.addEventListener('change',update);fields.sourceKind.addEventListener('change',update);
   form.append(node('p',t('Copia los valores para la cantidad de referencia. Comprueba que coincidan con la etiqueta o fuente. Crear el alimento no registra consumo.','Copy values for the reference quantity. Check that they match the label or source. Creating a food does not log consumption.')));
   const barcodeHost=node('section'),labelHost=node('section'),scope={...target};
   const labelFields=root.PilotBarcode?.labelFields(labelHost,{document:doc,lang:()=>i18n?.getLang()??'es'});form.append(labelHost);
   const importDraft=draft=>{if(suspended||target?.gymId!==scope.gymId||target?.clientId!==scope.clientId)return;importedBarcode=draft.barcode;labelFields?.load(draft);details.open=true;for(const [k,input] of Object.entries(fields))if(Object.hasOwn(draft,k))input.value=draft[k]??'';if(draft.referenceUnit)reference?.load(draft.referenceQuantity,draft.referenceUnit);update();};
   if(root.PilotBarcode&&model.lookupBarcode)root.PilotBarcode.mount(barcodeHost,{document:doc,lang:()=>i18n?.getLang()??'es',lookup:code=>model.lookupBarcode(scope,code),isCurrent:()=>!suspended&&target?.gymId===scope.gymId&&target?.clientId===scope.clientId,
    onExisting:food=>{query=food.displayName;view='catalog';draw();},onDraft:importDraft});
   details.addEventListener('toggle',()=>{if(!details.open)root.PilotBarcode?.cancel();});
   details.append(barcodeHost);
   const save=node('button',t('Crear alimento personal','Create personal food'));save.type='submit';form.append(save);
   form.addEventListener('submit',async event=>{event.preventDefault();if(busy||suspended||!state||form.reportValidity&&!form.reportValidity())return;const ticket=++epoch;busy=true;container.inert=true;
    const food=Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,v.value]));
    if(importedBarcode)Object.assign(food,{barcode:importedBarcode},labelFields?.read());
    if(reference)Object.assign(food,food.profile==='VEGETABLE_ZERO'?{referenceQuantity:'',referenceUnit:''}:reference());
    try{await model.createFood({...target,food});if(ticket===epoch){onChanged();busy=false;form.reset?.();reference?.reset();update();await refresh();}}catch{if(ticket===epoch)error();}finally{if(ticket===epoch){busy=false;container.inert=false;}}
   });details.append(form);return {details,importDraft};
  }
  function draw(){
   container.classList?.add('inv-layout');
   const styles=node('style',`.inv-layout{--inv-line:#e6ebf2}.inv-layout .inv-heading{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}.inv-layout .inv-heading h1{margin:0;font-size:27px}.inv-layout .inv-intro{margin:8px 0 20px;color:#64748b;font-size:14px}.inv-layout .inv-search{width:100%;box-sizing:border-box;background:#f5f7fb;border:1px solid #e2e8f0;border-radius:12px;padding:14px 16px;font-size:15px}.inv-layout .inv-tabs{display:flex;gap:20px;border-bottom:1px solid var(--inv-line);margin:16px 0 0;overflow-x:auto}.inv-layout .inv-tabs button{border:0;border-bottom:3px solid transparent;border-radius:0;background:none;color:#64748b;padding:12px 0;white-space:nowrap;font-size:14px;font-weight:600;cursor:pointer}.inv-layout .inv-tabs button[aria-pressed=true]{color:#2563eb;border-bottom-color:#2563eb}.inv-layout .inv-count{font-size:12px;color:#64748b;margin:14px 0 0}.inv-layout .inv-row{display:grid;grid-template-columns:minmax(0,1fr) 65px 88px;gap:4px 16px;padding:17px 0;border-bottom:1px solid var(--inv-line);align-items:center}.inv-layout .inv-main{min-width:0}.inv-layout .inv-main h3{font-size:15px;line-height:1.4;margin:0;font-weight:600;overflow-wrap:anywhere}.inv-layout .inv-meta{font-size:12px;color:#64748b;margin:4px 0}.inv-layout .inv-macros{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:12px}.inv-layout .inv-protein{color:#2563eb}.inv-layout .inv-carbs{color:#b83a49}.inv-layout .inv-fat{color:#16804a}.inv-layout .inv-energy{text-align:right}.inv-layout .inv-energy strong{display:block;font-size:20px;font-weight:600}.inv-layout .inv-energy small{color:#64748b;font-size:11px}.inv-layout .inv-actions{display:flex;justify-content:flex-end;gap:6px}.inv-layout .inv-actions .tg-btn{display:flex;align-items:center;justify-content:center;padding:0;margin:0;width:40px;min-width:40px;height:40px;border-radius:50%;font-size:22px;background:#eff4ff;color:#2563eb;border:0;box-shadow:none}.inv-layout .inv-actions .tg-btn[aria-pressed=true]{background:#fff6dc;color:#9a6700}.inv-layout .inv-actions .tg-btn:disabled{background:#f1f5f9;color:#64748b}.inv-layout .inv-details{grid-column:1/-1;font-size:12px;overflow-wrap:anywhere;margin:0}.inv-layout .inv-details summary{color:#64748b;font-size:11px;font-weight:400;cursor:pointer}.inv-layout .inv-heading .tg-btn{background:#eff4ff;color:#2563eb;font-size:13px;padding:10px 14px;box-shadow:none}.inv-layout .inv-personal{margin-top:20px;padding:16px;background:#f8fafc;border-radius:12px}.inv-layout button:focus-visible{outline:2px solid #2563eb;outline-offset:3px}@media(max-width:520px){.inv-layout .inv-row{grid-template-columns:minmax(0,1fr) 52px;gap:6px 10px;padding:14px 0}.inv-layout .inv-actions{grid-column:2;grid-row:2/4}.inv-layout .inv-details{grid-column:1;grid-row:2}.inv-layout .inv-macros{gap:3px 8px;font-size:11px}.inv-layout .inv-main h3{font-size:14px}.inv-layout .inv-actions{flex-wrap:wrap}.inv-layout .inv-actions .tg-btn{width:36px;min-width:36px;height:36px}.inv-layout .inv-tabs{gap:16px}.inv-layout .inv-heading h1{font-size:24px}}`);
   const heading=node('div',undefined,'inv-heading');heading.append(node('h1',t('Mis alimentos','My foods')),button(t('Registrar comida en Diario','Log food in Diary'),()=>root.PilotClientShell?.showTab('food')));
   const search=node('input',undefined,'inv-search');search.type='search';search.value=query;search.placeholder=t('Buscar un alimento…','Search foods…');search.setAttribute('aria-label',t('Buscar alimentos','Search foods'));
   container.replaceChildren(styles,heading,node('p',t('Tu selección para los menús. Lo que comas, dentro o fuera del menú, regístralo en Diario.','Your selection for menus. Log what you eat in Diary, whether or not it is on your menu.'),'inv-intro'),search);
   if(view===null)view=state.items.some(x=>x.selected)?'selected':'catalog';
   const groups=[['COOKING_PROTEIN','Proteínas','Proteins'],['DAIRY','Lácteos','Dairy'],['DRY_STARCH','Cereales y almidones','Grains and starches'],['BREAD','Panes','Breads'],['FRUIT','Frutas','Fruits'],['VEGETABLE','Verduras','Vegetables'],['FAT','Grasas','Fats'],['OTHER','Otros y personales','Other and personal foods']];
   const groupId=f=>groups.some(([id])=>id===f.category)?f.category:'OTHER';
   const filter=node('select');filter.setAttribute('aria-label',t('Categoría nutricional','Nutrition category'));filter.className='inv-search';
   for(const [id,es,en] of [['all','Todas las categorías','All categories'],...groups]){const option=node('option',t(es,en));option.value=id;filter.append(option);}filter.value=category;
   const batch=button('',()=>view==='catalog'?applyChanges('ADD',[...pending.values()]):applyChanges('REMOVE',[...removals.values()]));
   batch.className='tg-btn inv-batch';
   const batchNote=node('p','','inv-count'),tabs=node('div',undefined,'inv-tabs'),count=node('p',undefined,'inv-count'),results=node('div');
   const toggle=button('',()=>{
    const map=view==='catalog'?pending:removals;
    const unmark=visible.every(([id])=>map.has(id));
    for(const [id,food] of visible)if(unmark)map.delete(id);else map.set(id,food);
    updateView();
   });
   toggle.className='tg-btn inv-toggle';
   const tabButtons=new Map(),sections=new Map(),cache=new Map();
   const empty=node('p',t('No hay alimentos aquí. Busca en Catálogo o agrega un alimento personal.','No foods here. Search Catalog or add a personal food.'));
   let visible=[];
   const setText=(el,value)=>{if(el.textContent!==value)el.textContent=value;};
   updateBatch=()=>{
    const adding=view==='catalog',map=adding?pending:removals,n=map.size;
    setText(batch,adding?t('Agregar '+n+' alimentos al inventario','Add '+n+' foods to inventory'):t('Retirar seleccionados ('+n+')','Remove selected ('+n+')'));
    batch.disabled=busy||!n;
    toggle.disabled=!visible.length;
    setText(toggle,visible.length&&visible.every(([id])=>map.has(id))?t('Desmarcar visibles','Uncheck visible'):t('Seleccionar visibles','Select visible'));
    setText(batchNote,interrupted?t('Se interrumpió el guardado. Revisa los pendientes antes de continuar.','Saving was interrupted. Review pending selections before continuing.'):
     adding?t('La selección se conserva entre búsquedas y categorías.','Selections carry over across searches and categories.'):t('Marca los alimentos que quieras retirar. Podrás revisarlos antes de confirmar.','Check foods to remove. You can review them before confirming.'));
   };
   // Keep unchanged rows mounted, including their open details and focused controls.
   function sync(parent,nodes){
    const wanted=new Set(nodes);
    if(parent.children.length===nodes.length&&nodes.every((n,i)=>parent.children[i]===n))return;
    if(!parent.insertBefore){parent.replaceChildren(...nodes);return;}
    for(const child of Array.from(parent.children))if(!wanted.has(child))child.remove();
    nodes.forEach((child,i)=>{if(parent.children[i]!==child)parent.insertBefore(child,parent.children[i]??null);});
   }
   const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
   const matches=f=>root.PilotProductSearch?root.PilotProductSearch.matches(f,query,foodLabel(f,i18n?.getLang())):normalize(foodLabel(f,i18n?.getLang())+' '+f.displayName).includes(normalize(query));
   let sharedSearch=null;
   for(const id of ['selected','catalog','favorites']){
    const btn=button('',()=>{view=id;query='';search.value='';searchFrom=id;updateView();});
    tabButtons.set(id,btn);tabs.append(btn);
   }
   updateView=()=>{
    const selected=state.items.filter(x=>x.selected),favorites=selected.filter(x=>x.favorite);
    const owned=new Set(selected.map(x=>x.food.foodId)),adding=view==='catalog';
    setText(tabButtons.get('selected'),t('Mi inventario','My inventory')+' ('+selected.length+')');
    setText(tabButtons.get('catalog'),t('Catálogo','Catalog'));
    setText(tabButtons.get('favorites'),t('Favoritos','Favorites')+' ('+favorites.length+')');
    for(const [id,b] of tabButtons)b.setAttribute('aria-pressed',String(id===view));
    const source=adding?state.foods.map(food=>({food})):view==='favorites'?favorites:selected;
    const rows=[...new Map(source.map(x=>[key(x.food),x])).values()].filter(x=>(category==='all'||groupId(x.food)===category)&&matches(x.food));
    setText(count,rows.length+' '+t('alimentos','foods'));
    const blocks=[],used=new Set();visible=[];
    for(const [id,es,en] of groups){
     const entries=rows.filter(x=>groupId(x.food)===id);if(!entries.length)continue;
     if(!sections.has(id))sections.set(id,{section:node('section'),heading:node('h2',t(es,en))});
     const {section,heading}=sections.get(id),nodes=[heading];
     for(const entry of entries){
      const food=entry.food,k=key(food),disabled=adding&&owned.has(food.foodId);
      if(!disabled)visible.push([adding?food.foodId:k,food]);
      const signature=JSON.stringify([view,disabled,entry.favorite,food]);
      let row=cache.get(k);
      if(row?.signature!==signature){
       row={signature,...card(food,adding?null:entry)};cache.set(k,row);
      }
      row.check.checked=adding?disabled||pending.has(food.foodId):removals.has(k);
      used.add(k);nodes.push(row.element);
     }
     sync(section,nodes);blocks.push(section);
    }
    for(const k of cache.keys())if(!used.has(k))cache.delete(k);
    sync(results,blocks.length?blocks:[empty]);updateBatch();void sharedSearch?.refresh();
   };
   filter.addEventListener('change',()=>{category=filter.value;updateView();});
   search.addEventListener('input',()=>{
    if(!query.trim())searchFrom=view;
    query=search.value;view=searchFrom;
    if(query.trim()&&!removals.size&&!state.items.some(x=>x.selected&&(view!=='favorites'||x.favorite)&&matches(x.food)))view='catalog';
    updateView();
   });updateView();
   const compact=node('style',`.inv-layout .inv-actions input[type=checkbox]{width:24px;height:24px;accent-color:#2563eb;cursor:pointer;margin:10px}.inv-layout .inv-actions input:focus-visible{outline:2px solid #2563eb;outline-offset:3px}.inv-layout .inv-batch{position:sticky;top:76px;z-index:2;width:100%;min-height:44px;margin:12px 0}.inv-layout .inv-row{padding:10px 0}.inv-layout section>h2{font-size:15px;margin:18px 0 4px}.inv-layout select.inv-search{margin-top:10px;padding:10px}.inv-layout .inv-actions .tg-btn{min-width:44px;width:44px;height:44px}.inv-layout .inv-actions{gap:0}.inv-layout .inv-toggle{margin-top:10px;background:#eff4ff;color:#2455bc}.inv-layout .inv-row{grid-template-columns:minmax(0,1fr) 65px 132px}@media(max-width:520px){.inv-layout .inv-row{grid-template-columns:minmax(0,1fr) 52px}.inv-layout .inv-actions{grid-column:1/-1;grid-row:3}}`);
   if(measures){
    const controls=node('div',undefined,'inv-heading');
    for(const [base,title]of [['g',t('Peso de alimentos','Food weight')],['ml',t('Volumen','Volume')]]){
     const label=node('label',title+' ');
     label.append(measures.selector(base));controls.append(label);
    }
    container.append(controls);
   }
   const personal=personalForm(),sharedResults=node('section'),scope={...target};personal.details.className='inv-personal';container.append(compact,filter,tabs,toggle,batch,batchNote,count,results,sharedResults,personal.details);
   if(root.PilotProductSearch&&model.searchLabels)sharedSearch=root.PilotProductSearch.mount(sharedResults,search,{document:doc,lang:()=>i18n?.getLang()??'es',search:q=>model.searchLabels(scope,q),
    isCurrent:()=>!suspended&&target?.gymId===scope.gymId&&target?.clientId===scope.clientId,enabled:()=>view==='catalog'&&(category==='all'||category==='OTHER'),ownedFoods:()=>state?.foods??[],
    onDraft:personal.importDraft,onExisting:food=>{query=food.displayName;search.value=query;view='catalog';updateView();}});
   void sharedSearch?.refresh();
  }
  root.PilotClientShell?.onLanguageChange(()=>{void refresh();});
  return {show,refresh,clear,suspend};
 }
 function portion(quantity,unit,lang='es'){
  const whole=Math.floor(quantity),fraction=quantity-whole;
  const part=[[.25,'¼'],[.5,'½'],[.75,'¾'],[1/3,'⅓'],[2/3,'⅔'],[.125,'⅛'],[.375,'⅜'],[.625,'⅝'],[.875,'⅞']].find(([v])=>Math.abs(fraction-v)<1e-12);
  const amount=part?(whole?whole+' ':'')+part[1]:quantity.toLocaleString(lang==='en'?'en-US':'es-MX',{maximumSignificantDigits:16});
  const names={pieza:['pieza','piezas','piece','pieces'],porcion:['porción','porciones','serving','servings'],taza:['taza','tazas','cup','cups'],cucharada:['cucharada','cucharadas','tbsp','tbsp'],cucharadita:['cucharadita','cucharaditas','tsp','tsp']};
  return amount+' '+(names[unit]?.[(lang==='en'?2:0)+(quantity===1?0:1)]??unit);
 }
 // Preferences contain only display units. No food, quantity or measurement is stored here.
 function createMeasures(doc,lang=()=>root.PilotClientI18n.getLang()){
  const units=root.PilotClientI18n?.units??require('./pilot-client-i18n.js').units;
  const choices={g:'oz',ml:'fl oz'};
  let key=null,preferences={},revision=0;
  const views=new WeakMap();
  function watch(el,update){
   el.setAttribute('data-food-measure','');
   const ticket=revision;
   views.set(el,()=>{if(ticket===revision)update(el);});
   return el;
  }
  function scope(actor,target){
   revision++;preferences={};key=actor&&target?'twogramms.units.'+JSON.stringify([actor,target.gymId,target.clientId]):null;
   if(key)try{preferences=JSON.parse(root.localStorage?.getItem(key)??'{}')??{};}catch{}
  }
  const selected=base=>choices[base]&&preferences[base]===choices[base]?choices[base]:base;
  function remember(base,unit){
   if(!choices[base]||![base,choices[base]].includes(unit))return;
   preferences={...preferences,[base]:unit};
   for(const el of doc.querySelectorAll?.('[data-food-measure]')??[])views.get(el)?.();
   if(key)try{root.localStorage?.setItem(key,JSON.stringify(preferences));}catch{}
  }
  function display(value,base){
   const unit=selected(base);
   if(unit===base)return portion(value,base,lang());
   const amount=value/units.factor(unit);
   return amount.toLocaleString(lang()==='en'?'en-US':'es-MX',{maximumFractionDigits:amount<0.01?6:3})+' '+unit;
  }
  function selector(base,change=()=>{}){
   const select=doc.createElement('select'),ticket=revision;
   select.setAttribute('aria-label',lang()==='en'?'Food unit ('+base+')':'Unidad de alimento ('+base+')');
   for(const name of [base,choices[base]]){const opt=doc.createElement('option');opt.textContent=opt.value=name;select.append(opt);}
   select.value=selected(base);
   select.addEventListener('change',()=>{if(ticket!==revision)return;remember(base,select.value);change(select.value);});
   return watch(select,el=>{if(el.value!==selected(base)){el.value=selected(base);change(el.value);}});
  }
  function bind(input,holder,base,value){
   if(!choices[base])return ()=>Number(input.value);
   const binding=units.bind(input,value,base,selected(base));
   const update=unit=>{input.min=String(0.01/units.factor(unit));};
   update(selected(base));
   holder.replaceChildren(selector(base,unit=>{binding.show(unit);update(unit);}));
   return binding.read;
  }
  function reference(input,select){
   const metric=u=>u==='oz'?'g':u==='fl oz'?'ml':u;
   const ticket=revision;
   for(const name of Object.values(choices)){const opt=doc.createElement('option');opt.value=opt.textContent=name;select.append(opt);}
   let base=metric(select.value||'g');
   select.value=selected(base);
   let binding=units.bind(input,Number(input.value),base,select.value);
   input.min=String(0.01/units.factor(select.value));
   watch(select,el=>{
    if(choices[base]&&el.value!==selected(base)){
     el.value=selected(base);binding.show(el.value);input.min=String(0.01/units.factor(el.value));
    }
   });

   select.addEventListener('change',()=>{
    if(ticket!==revision)return;
    const unit=select.value;
    if(metric(unit)===base)binding.show(unit);
    else{
     // A different dimension defines a new reference, never a guessed density.
     base=metric(unit);
     binding=units.bind(input,null,base,unit);
    }
    input.min=String(0.01/units.factor(unit));remember(base,unit);
   });
   const read=()=>({referenceQuantity:String(binding.read()??''),referenceUnit:base});
   read.load=(quantity,unit)=>{base=unit;select.value=unit;binding=units.bind(input,quantity,base,unit);input.min='0.01';};
   read.reset=()=>{base='g';select.value=selected(base);binding=units.bind(input,100,base,select.value);input.min=String(0.01/units.factor(select.value));};
   return read;
  }
  return {scope,selected,display,selector,bind,reference,watch};
 }
 const api={createModel,mount,foodLabel,portion,createMeasures};if(typeof module==='object'&&module.exports)module.exports=api;else root.PilotInventory=api;
})(globalThis);
