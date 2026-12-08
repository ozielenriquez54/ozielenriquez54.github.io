(function(root){
 'use strict';
 // Presentation aliases for verified USDA profiles; snapshots remain unchanged.
 function foodLabel(food,lang='es'){
  const labels={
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
  const label=food.revision===1&&food.source?.provenance?.provider==='USDA FoodData Central'?labels[food.foodId]:null;
  return label?label[lang==='en'?1:0]+' (USDA FDC)':food.displayName;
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
  return {invalidate(){epoch++;},read:t=>request('/api/inventory?'+new URLSearchParams(t)),save:c=>request('/api/inventory',structuredClone(c)),createFood:c=>request('/api/inventory/personal-foods',structuredClone(c))};
 }
 function mount(container,{model,document:doc=root.document,i18n=root.PilotClientI18n,onChanged=()=>{}}){
  let epoch=0,target=null,state=null,busy=false,query='',view=null,searchFrom=null,category='all';
  const pending=new Map();let updateBatch=()=>{};
  const t=(es,en)=>i18n?.getLang()==='en'?en:es;
  const node=(tag,text,cls)=>{const n=doc.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
  const button=(label,fn)=>{const b=node('button',label,'tg-btn');b.type='button';b.addEventListener('click',fn);return b;};
  const key=f=>f.foodId+'@'+f.revision;
  function clear(){epoch++;model.invalidate();state=null;busy=false;pending.clear();container.inert=false;container.replaceChildren();}
  async function show(next){if(target?.gymId!==next.gymId||target?.clientId!==next.clientId){clear();query='';view=null;searchFrom=null;category='all';}target={gymId:next.gymId,clientId:next.clientId};return refresh();}
  function error(){state=null;container.replaceChildren(node('h1',t('Mis alimentos','My foods')),node('p',t('No se pudo confirmar el acceso o el guardado. Consulta el estado antes de repetir la operación.','Access or saving could not be confirmed. Check the state before repeating the operation.')),button(t('Consultar estado','Check state'),refresh));}
  async function refresh(){
   if(!target)return;epoch++;model.invalidate();state=null;busy=false;container.inert=false;const ticket=epoch,scope={...target};container.replaceChildren(node('p',t('Consultando inventario…','Loading inventory…')));
   try{const data=await model.read(scope);if(ticket!==epoch)return;state=data;reconcile();draw();}catch{if(ticket===epoch){pending.clear();error();}}
  }
  function reconcile(){for(const [id,food] of pending)if(state.items.some(x=>x.selected&&x.food.foodId===id)||!state.foods.some(f=>key(f)===key(food)))pending.delete(id);}
  async function addPending(){
   if(busy||!state||!pending.size)return;const ticket=epoch,scope={...target};busy=true;container.inert=true;let changed=false;
   try{
    // Recheck the inventory before the batch; each existing ADD remains versioned.
    const current=await model.read(scope);if(ticket!==epoch)return;state=current;reconcile();
    for(const food of [...pending.values()]){
     if(ticket!==epoch)return;
     const prior=state.items.find(x=>key(x.food)===key(food));
     const items=await model.save({...scope,kind:'ADD',foodId:food.foodId,foodRevision:food.revision,baseRevision:prior?.revision??0});
     if(ticket!==epoch)return;state.items=items;pending.delete(food.foodId);changed=true;
    }
    if(ticket===epoch){if(changed)onChanged();await refresh();}
   }catch{if(ticket===epoch){if(changed)onChanged();error();}}
   finally{if(ticket===epoch){busy=false;container.inert=false;}}
  }
  async function change(kind,food,favorite){
   if(busy||!state)return;const ticket=epoch;busy=true;container.inert=true;
   const entry=state.items.find(x=>key(x.food)===key(food));
   try{await model.save({...target,kind,foodId:food.foodId,foodRevision:food.revision,baseRevision:entry?.revision??0,...(kind==='FAVORITE'?{favorite}:{})});if(ticket===epoch){onChanged();await refresh();}}
   catch{if(ticket===epoch)error();}finally{if(ticket===epoch)busy=false;container.inert=false;}
  }
  function foodDetails(food){
   const detail=node('details'),source=food.source?.provenance??{};
   detail.append(node('summary',t('Información nutricional y fuente','Nutrition and source')));
   detail.append(node('p',foodLabel(food,i18n?.getLang())),node('p',food.displayName));
   const missing=t('No disponible','Not available'),value=k=>food[k]??missing;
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
   const units={pieza:t('pieza','piece'),porcion:t('porción','serving'),taza:t('taza','cup')};
   const reference=food.referenceQuantity==null?t('Sin referencia','No reference'):food.referenceQuantity+' '+(units[food.referenceUnit]??food.referenceUnit);
   main.append(node('p',reference+' · '+(food.validationStatus==='VALIDATED'?t('Validado','Validated'):t('Personal · sin validar','Personal · unvalidated')),'inv-meta'));
   const fmt=k=>food[k]==null?'—':Number(food[k].toFixed(1)).toLocaleString(i18n?.getLang()==='en'?'en-US':'es-MX');
   const macros=node('div',undefined,'inv-macros');for(const [key,es,en,cls]of [['proteinG','Proteína','Protein','protein'],['carbsG','Carbs','Carbs','carbs'],['fatG','Grasa','Fat','fat']])macros.append(node('span',t(es,en)+' '+fmt(key)+' g','inv-'+cls));main.append(macros);
   const energy=node('div',undefined,'inv-energy');energy.append(node('strong',fmt('kcal')),node('small','kcal'));
   const actions=node('div',undefined,'inv-actions');
   if(entry){const fav=button(entry.favorite?'★':'☆',()=>change('FAVORITE',food,!entry.favorite));fav.setAttribute('aria-label',(entry.favorite?t('Quitar favorito: ','Unfavorite: '):t('Marcar favorito: ','Favorite: '))+title);fav.setAttribute('aria-pressed',String(entry.favorite));const remove=button('−',()=>change('REMOVE',food));remove.setAttribute('aria-label',t('Retirar del inventario: ','Remove from inventory: ')+title);actions.append(fav,remove);}
   else{const selected=state.items.some(x=>x.selected&&x.food.foodId===food.foodId),check=node('input');check.type='checkbox';check.checked=selected||pending.has(food.foodId);check.disabled=selected;check.setAttribute('aria-label',(selected?t('Ya seleccionado: ','Already selected: '):t('Seleccionar: ','Select: '))+title);check.addEventListener('change',()=>{if(busy||check.disabled)return;if(check.checked)pending.set(food.foodId,food);else pending.delete(food.foodId);updateBatch();});actions.append(check);}
   const detail=foodDetails(food);detail.className='inv-details';row.append(main,energy,actions,detail);return row;
  }
  function personalForm(){
   const details=node('details'),form=node('form'),fields={};details.append(node('summary',t('Agregar alimento personal','Add personal food')));
   const field=(key,label,type,options)=>{const wrap=node('label',label),input=node(options?'select':'input');input.name=key;input.required=!['sourceReference'].includes(key);input.style.display='block';input.style.maxWidth='100%';
    if(options)for(const [value,text] of options){const o=node('option',text);o.value=value;input.append(o);}else{input.type=type;if(type==='number'){input.min='0';input.step='any';}else input.maxLength=key==='displayName'?100:300;}
    wrap.append(input);form.append(wrap);fields[key]=input;return input;};
   field('displayName',t('Nombre','Name'),'text');
   field('sourceKind',t('Procedencia','Origin'),null,[['LABEL',t('Etiqueta','Label')],['MANUAL',t('Captura manual','Manual entry')]]);
   field('sourceReference',t('Referencia de la fuente (obligatoria para captura manual)','Source reference (required for manual entry)'),'text');
   field('profile',t('Estado del alimento','Food preparation'),null,[['AS_SOLD',t('Tal como se vende','As sold')],['COOKED_PROTEIN',t('Proteína cocida','Cooked protein')],['DRY',t('Seco','Dry')],['VEGETABLE_ZERO',t('Verdura sin pesar','Unweighed vegetable')]]);
   const qty=field('referenceQuantity',t('Cantidad de referencia','Reference quantity'),'number');qty.value='100';qty.min='0.01';
   field('referenceUnit',t('Unidad de referencia','Reference unit'),null,[['g','g'],['ml','ml'],['pieza',t('Pieza','Piece')],['porcion',t('Porción','Serving')],['taza',t('Taza','Cup')],['cucharada',t('Cucharada','Tablespoon')],['cucharadita',t('Cucharadita','Teaspoon')],['scoop','Scoop']]);
   for(const [k,label] of [['kcal','kcal'],['proteinG',t('Proteínas (g)','Protein (g)')],['carbsG',t('Carbohidratos (g)','Carbs (g)')],['fatG',t('Grasas (g)','Fat (g)')]])field(k,label,'number');
   const update=()=>{const unweighed=fields.profile.value==='VEGETABLE_ZERO';for(const k of ['referenceQuantity','referenceUnit','kcal','proteinG','carbsG','fatG'])fields[k].required=!unweighed;fields.sourceReference.required=fields.sourceKind.value==='MANUAL';};
   fields.profile.addEventListener('change',update);fields.sourceKind.addEventListener('change',update);
   form.append(node('p',t('Copia los valores para la cantidad de referencia. No inventes datos: se guardarán como pendientes de validar. Crear el alimento no registra consumo.','Copy values for the reference quantity. Do not invent data: they remain pending validation. Creating a food does not log consumption.')));
   const save=node('button',t('Crear alimento personal','Create personal food'));save.type='submit';form.append(save);
   form.addEventListener('submit',async event=>{event.preventDefault();if(busy||!state||form.reportValidity&&!form.reportValidity())return;const ticket=epoch;busy=true;container.inert=true;
    const food=Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,v.value]));
    try{await model.createFood({...target,food});if(ticket===epoch){onChanged();await refresh();}}catch{if(ticket===epoch)error();}finally{if(ticket===epoch)busy=false;container.inert=false;}
   });details.append(form);return details;
  }
  function draw(){
   container.classList?.add('inv-layout');
   const styles=node('style',`.inv-layout{--inv-line:#e6ebf2}.inv-layout .inv-heading{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}.inv-layout .inv-heading h1{margin:0;font-size:27px}.inv-layout .inv-intro{margin:8px 0 20px;color:#64748b;font-size:14px}.inv-layout .inv-search{width:100%;box-sizing:border-box;background:#f5f7fb;border:1px solid #e2e8f0;border-radius:12px;padding:14px 16px;font-size:15px}.inv-layout .inv-tabs{display:flex;gap:20px;border-bottom:1px solid var(--inv-line);margin:16px 0 0;overflow-x:auto}.inv-layout .inv-tabs button{border:0;border-bottom:3px solid transparent;border-radius:0;background:none;color:#64748b;padding:12px 0;white-space:nowrap;font-size:14px;font-weight:600;cursor:pointer}.inv-layout .inv-tabs button[aria-pressed=true]{color:#2563eb;border-bottom-color:#2563eb}.inv-layout .inv-count{font-size:12px;color:#64748b;margin:14px 0 0}.inv-layout .inv-row{display:grid;grid-template-columns:minmax(0,1fr) 65px 88px;gap:4px 16px;padding:17px 0;border-bottom:1px solid var(--inv-line);align-items:center}.inv-layout .inv-main{min-width:0}.inv-layout .inv-main h3{font-size:15px;line-height:1.4;margin:0;font-weight:600;overflow-wrap:anywhere}.inv-layout .inv-meta{font-size:12px;color:#64748b;margin:4px 0}.inv-layout .inv-macros{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:12px}.inv-layout .inv-protein{color:#2563eb}.inv-layout .inv-carbs{color:#b83a49}.inv-layout .inv-fat{color:#16804a}.inv-layout .inv-energy{text-align:right}.inv-layout .inv-energy strong{display:block;font-size:20px;font-weight:600}.inv-layout .inv-energy small{color:#64748b;font-size:11px}.inv-layout .inv-actions{display:flex;justify-content:flex-end;gap:6px}.inv-layout .inv-actions .tg-btn{display:flex;align-items:center;justify-content:center;padding:0;margin:0;width:40px;min-width:40px;height:40px;border-radius:50%;font-size:22px;background:#eff4ff;color:#2563eb;border:0;box-shadow:none}.inv-layout .inv-actions .tg-btn[aria-pressed=true]{background:#fff6dc;color:#9a6700}.inv-layout .inv-actions .tg-btn:disabled{background:#f1f5f9;color:#64748b}.inv-layout .inv-details{grid-column:1/-1;font-size:12px;overflow-wrap:anywhere;margin:0}.inv-layout .inv-details summary{color:#64748b;font-size:11px;font-weight:400;cursor:pointer}.inv-layout .inv-heading .tg-btn{background:#eff4ff;color:#2563eb;font-size:13px;padding:10px 14px;box-shadow:none}.inv-layout .inv-personal{margin-top:20px;padding:16px;background:#f8fafc;border-radius:12px}.inv-layout button:focus-visible{outline:2px solid #2563eb;outline-offset:3px}@media(max-width:520px){.inv-layout .inv-row{grid-template-columns:minmax(0,1fr) 52px;gap:6px 10px;padding:14px 0}.inv-layout .inv-actions{grid-column:2;grid-row:2/4}.inv-layout .inv-details{grid-column:1;grid-row:2}.inv-layout .inv-macros{gap:3px 8px;font-size:11px}.inv-layout .inv-main h3{font-size:14px}.inv-layout .inv-actions{flex-wrap:wrap}.inv-layout .inv-actions .tg-btn{width:36px;min-width:36px;height:36px}.inv-layout .inv-tabs{gap:16px}.inv-layout .inv-heading h1{font-size:24px}}`);
   const heading=node('div',undefined,'inv-heading');heading.append(node('h1',t('Mis alimentos','My foods')),button(t('Registrar comida en Diario','Log food in Diary'),()=>root.PilotClientShell?.showTab('food')));
   const search=node('input',undefined,'inv-search');search.type='search';search.value=query;search.placeholder=t('Buscar un alimento…','Search foods…');search.setAttribute('aria-label',t('Buscar alimentos','Search foods'));
   container.replaceChildren(styles,heading,node('p',t('Tu selección para los menús. Lo que comas, dentro o fuera del menú, regístralo en Diario.','Your selection for menus. Log what you eat in Diary, whether or not it is on your menu.'),'inv-intro'),search);
   const selected=state.items.filter(x=>x.selected),favorites=selected.filter(x=>x.favorite);if(view===null)view=selected.length?'selected':'catalog';
   const groups=[['COOKING_PROTEIN','Proteínas','Proteins'],['DAIRY','Lácteos','Dairy'],['DRY_STARCH','Cereales y almidones','Grains and starches'],['BREAD','Panes','Breads'],['FRUIT','Frutas','Fruits'],['VEGETABLE','Verduras','Vegetables'],['FAT','Grasas','Fats'],['OTHER','Otros y personales','Other and personal foods']];
   const groupId=f=>groups.some(([id])=>id===f.category)?f.category:'OTHER';
   const filter=node('select');filter.setAttribute('aria-label',t('Categoría nutricional','Nutrition category'));filter.className='inv-search';
   for(const [id,es,en] of [['all','Todas las categorías','All categories'],...groups]){const option=node('option',t(es,en));option.value=id;filter.append(option);}filter.value=category;
   const batch=button('',addPending);batch.className='tg-btn inv-batch';
   updateBatch=()=>{batch.textContent=t('Agregar '+pending.size+' alimentos al inventario','Add '+pending.size+' foods to inventory');batch.disabled=busy||pending.size===0;};updateBatch();
   const batchNote=node('p',t('Las casillas se conservan entre búsquedas y categorías. Se guardan al agregar; si una operación falla, consulta el estado para continuar con los pendientes.','Checkbox selections stay across searches and categories. They are saved when added; if an operation fails, check the state to continue with pending items.'),'inv-count');
   const tabs=node('div',undefined,'inv-tabs'),count=node('p',undefined,'inv-count'),results=node('div');
   const renderResults=()=>{const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();const source=view==='catalog'?state.foods.map(food=>({food})):view==='favorites'?favorites:selected;const unique=new Map(source.map(x=>[key(x.food),x]));const rows=[...unique.values()].filter(x=>(category==='all'||groupId(x.food)===category)&&normalize(foodLabel(x.food,i18n?.getLang())+' '+x.food.displayName).includes(normalize(query)));count.textContent=rows.length+' '+t('alimentos','foods');results.replaceChildren();for(const [id,es,en] of groups){const matches=rows.filter(x=>groupId(x.food)===id);if(!matches.length)continue;const section=node('section');section.append(node('h2',t(es,en)));for(const x of matches)section.append(card(x.food,view==='catalog'?null:x));results.append(section);}if(!rows.length)results.append(node('p',t('No hay alimentos aquí. Busca en Catálogo o agrega un alimento personal.','No foods here. Search Catalog or add a personal food.')));};
   filter.addEventListener('change',()=>{category=filter.value;renderResults();});
   const tabButtons=[];for(const [id,label]of [['selected',t('Mi inventario','My inventory')+' ('+selected.length+')'],['catalog',t('Catálogo','Catalog')],['favorites',t('Favoritos','Favorites')+' ('+favorites.length+')']]){const btn=button(label,()=>{view=id;query='';search.value='';searchFrom=id;for(const [key,b]of tabButtons)b.setAttribute('aria-pressed',String(key===view));renderResults();});btn.setAttribute('aria-pressed',String(id===view));tabButtons.push([id,btn]);tabs.append(btn);}
   search.addEventListener('input',()=>{if(!query.trim())searchFrom=view;query=search.value;view=query.trim()?'catalog':searchFrom;for(const [key,b]of tabButtons)b.setAttribute('aria-pressed',String(key===view));renderResults();});renderResults();
   const compact=node('style',`.inv-layout .inv-actions input[type=checkbox]{width:24px;height:24px;accent-color:#2563eb;cursor:pointer;margin:10px}.inv-layout .inv-actions input:focus-visible{outline:2px solid #2563eb;outline-offset:3px}.inv-layout .inv-batch{position:sticky;bottom:76px;z-index:2;width:100%;min-height:44px;margin:12px 0}.inv-layout .inv-row{padding:10px 0}.inv-layout section>h2{font-size:15px;margin:18px 0 4px}.inv-layout select.inv-search{margin-top:10px;padding:10px}.inv-layout .inv-actions .tg-btn{min-width:44px;width:44px;height:44px}.inv-layout .inv-actions{gap:0}`);
   const personal=personalForm();personal.className='inv-personal';container.append(compact,filter,tabs,batch,batchNote,count,results,personal);
  }
  root.PilotClientShell?.onLanguageChange(()=>{void refresh();});
  return {show,refresh,clear};
 }
 const api={createModel,mount,foodLabel};if(typeof module==='object'&&module.exports)module.exports=api;else root.PilotInventory=api;
})(globalThis);
