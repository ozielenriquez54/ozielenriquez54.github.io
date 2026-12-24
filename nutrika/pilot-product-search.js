(function(root){
 'use strict';
 // Search aliases only: never translate or alter a product's saved nutrition.
 const aliases=[['maple syrup','miel de maple','jarabe de maple','jarabe de arce','sirope de arce'],['peanut butter','crema de cacahuate','crema de cacahuete','mantequilla de mani']];
 const normalize=value=>String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
 function terms(value){
  const q=normalize(value);if(q.length<2||q.length>80)return [];
  const out=new Set([q]);
  for(const group of aliases)for(const name of group){
   if((' '+q+' ').includes(' '+name+' '))for(const alternative of group)out.add((' '+q+' ').replace(' '+name+' ',' '+alternative+' ').trim());
   else if(name.includes(q))for(const alternative of group)out.add(alternative);
  }
  return [...out].filter(s=>s.length<=80).slice(0,12);
 }
 function matches(food,query,displayName=''){
  const q=normalize(query);if(!q)return true;
  const text=normalize([displayName,food.displayName,food.canonicalName,food.brand].filter(Boolean).join(' '));
  const alternatives=terms(query);if(!alternatives.length)alternatives.push(q);
  return alternatives.some(term=>term.split(' ').every(word=>text.includes(word)));
 }
 const sameLabel=(food,draft)=>normalize(food.brand)===normalize(draft.brand)&&(food.barcodes??[]).some(code=>String(code).replace(/^0+/,'')===draft.barcode.replace(/^0+/,''))&&
  ['referenceQuantity','referenceUnit','kcal','proteinG','carbsG','fatG'].every(k=>food[k]===draft[k]);
 function mount(host,input,{search,onDraft,onExisting,existingActionLabel,ownedFoods=()=>[],isCurrent=()=>true,enabled=()=>true,document:doc=root.document,lang=()=>root.PilotClientI18n?.getLang()??'es'}){
  let ticket=0,timer=null,last=null;
  const t=(es,en)=>lang()==='en'?en:es,node=(tag,text)=>{const e=doc.createElement(tag);if(text)e.textContent=text;return e;};
  const valid=n=>n===ticket&&isCurrent()&&enabled()&&host.isConnected!==false;
  const button=(text,fn)=>{const b=node('button',text);b.type='button';b.className='tg-btn';b.addEventListener('click',fn);return b;};
  function clear(){ticket++;if(timer!==null)root.clearTimeout?.(timer);timer=null;last=null;host.replaceChildren();}
  async function refresh(force=false){
   const q=input.value.trim();
   if(!isCurrent()||!enabled()||!terms(q).length){clear();return;}
   if(!force&&last===q)return;last=q;const n=++ticket;
   if(timer!==null)root.clearTimeout?.(timer);
   const status=node('p',t('Buscando productos compartidos…','Searching shared products…'));status.setAttribute('role','status');host.replaceChildren(status);
   const run=async()=>{
    if(!valid(n))return;
    try{
     const result=await search(q);if(!valid(n))return;
     host.replaceChildren(node('h3',t('Productos compartidos','Shared products')));
     if(!result.items.length){host.append(node('p',t('Sin productos compartidos para esta búsqueda.','No shared products match this search.')));return;}
     for(const draft of result.items){
      const row=node('div');row.className='tg-card';
      const fmt=(value,digits)=>Number(value).toLocaleString(lang()==='en'?'en-US':'es-MX',{maximumFractionDigits:digits});
      row.append(node('strong',draft.displayName),node('p',t('Marca: ','Brand: ')+draft.brand),node('p',draft.referenceQuantity+' '+draft.referenceUnit+' · '+fmt(draft.kcal,0)+' kcal · P '+fmt(draft.proteinG,1)+' g · C '+fmt(draft.carbsG,1)+' g · '+t('G','F')+' '+fmt(draft.fatG,1)+' g'),node('p',t('Fuente: ','Source: ')+draft.sourceReference));
      if(/Open Food Facts/i.test(draft.sourceReference))row.append(node('p','Open Food Facts · ODbL'));
      const own=ownedFoods().find(f=>sameLabel(f,draft));
      row.append(button(own?(existingActionLabel?.()??t('Usar mi alimento guardado','Use my saved food')):t('Usar esta etiqueta','Use this label'),()=>{
       if(!valid(n))return;
       if(own)onExisting(own);else onDraft({...draft});
      }));host.append(row);
     }
     host.append(node('p',t('Comprueba marca y porción contra tu empaque. Elegir una etiqueta no registra consumo.','Check brand and serving against your package. Choosing a label does not log intake.')));
     if(result.hasMore)host.append(node('p',t('Hay más resultados. Añade la marca o más palabras.','More results are available. Add the brand or more words.')));
    }catch{if(valid(n)){last=null;host.replaceChildren(node('p',t('No se pudo buscar productos compartidos. Tus alimentos guardados siguen disponibles.','Shared product search failed. Your saved foods remain available.')),button(t('Reintentar','Retry'),()=>refresh(true)));}}
   };
   if(root.setTimeout)timer=root.setTimeout(run,250);else await run();
  }
  input.addEventListener('input',()=>refresh());
  return {refresh,clear};
 }
 const api={normalize,terms,matches,mount};if(typeof module==='object'&&module.exports)module.exports=api;else root.PilotProductSearch=api;
})(globalThis);
