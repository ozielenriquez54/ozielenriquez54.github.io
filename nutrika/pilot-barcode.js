(function(root){
 'use strict';
 // Extracted/adapted from the scanner in Nutrika index.html (html5-qrcode 2.3.8).
 let active=null,sequence=0;
 function cancel(){active?.stop();active=null;}
 function pause(){active?.pause();}
 function mount(host,{lookup,onDraft,onExisting,isCurrent=()=>true,document:doc=root.document,lang=()=>root.PilotClientI18n?.getLang()??'es'}){
  const t=(es,en)=>lang()==='en'?en:es,n=(tag,text)=>{const e=doc.createElement(tag);if(text)e.textContent=text;return e;};
  const code=n('input'),status=n('p'),reader=n('div'),preview=n('div');
  code.type='text';code.inputMode='numeric';code.maxLength=14;code.autocomplete='off';code.setAttribute('aria-label',t('Código de barras','Barcode'));
  code.placeholder=t('Código de barras del empaque','Package barcode');status.setAttribute('role','status');reader.id='pilot-barcode-reader-'+(++sequence);reader.style.maxWidth='360px';
  const button=(label,fn)=>{const e=n('button',label);e.type='button';e.className='tg-btn';e.addEventListener('click',fn);return e;};
  let epoch=0,scanner=null,starting=null,observer=null,reviewedTicket=null;
  const current=ticket=>ticket===epoch&&isCurrent()&&host.isConnected!==false;
  function stopCamera(){const old=scanner,promise=starting;scanner=null;starting=null;if(old)void Promise.resolve(promise).catch(()=>{}).then(()=>old.stop()).catch(()=>{}).then(()=>old.clear()).catch(()=>{});}
  function pauseWork(){epoch++;stopCamera();scan.disabled=false;search.disabled=false;}
  function stop(){pauseWork();reviewedTicket=null;preview.replaceChildren();observer?.disconnect();observer=null;}
  function available(ticket){if(reviewedTicket===ticket&&isCurrent()&&host.isConnected!==false)return true;status.textContent=t('Verificando sesión o resultado vencido. Reintenta; si continúa, pulsa Buscar código.','Session verification or expired result. Retry; if it continues, press Find barcode.');return false;}
  function watch(){cancel();active={stop,pause:pauseWork};if(root.MutationObserver){observer=new root.MutationObserver(()=>{if(host.isConnected===false)stop();});observer.observe(doc.body,{childList:true,subtree:true});}}
  async function searchCode(value){
   if(!/^(?:\d{8}|\d{12,14})$/.test(value)){status.textContent=t('Escribe 8, 12, 13 o 14 dígitos del empaque.','Enter 8, 12, 13 or 14 package digits.');return;}
   watch();const ticket=++epoch;stopCamera();code.value=value;search.disabled=true;preview.replaceChildren();
   status.textContent=t('Consultando producto…','Looking up product…');
   try{const result=await lookup(value);if(!current(ticket))return;reviewedTicket=ticket;
    if(result.status==='SAVED'){
     status.textContent=t('Este código ya está guardado. Elige el alimento:','This code is already saved. Choose the food:');
     for(const food of result.foods)preview.append(button(food.displayName,()=>{if(available(ticket)){stop();onExisting(food);}}));return;
    }
    if(result.status==='LABEL_VARIANTS'){
     status.textContent=t('Hay etiquetas distintas para este código. Elige la que coincide con tu empaque.','There are different labels for this code. Choose the one matching your package.');
     result.drafts.forEach((draft,i)=>preview.append(button((i+1)+'. '+draft.displayName+' · '+draft.referenceQuantity+' '+draft.referenceUnit+' · '+draft.kcal+' kcal',()=>{if(available(ticket)){preview.replaceChildren();renderDraft(draft,ticket);}})));return;
    }
    if(result.status!=='FOUND'){
     status.textContent=result.status==='NOT_FOUND'?t('Producto no encontrado. Captura los datos de la etiqueta en el formulario.','Product not found. Enter the label data in the form.'):t('Consulta no disponible. Reintenta o captura la etiqueta manualmente.','Lookup unavailable. Retry or enter the label manually.');
     preview.append(button(t('Capturar etiqueta para este código','Enter label for this code'),()=>{if(available(ticket)){onDraft({barcode:value,sourceKind:'LABEL',sourceReference:'Barcode '+value});stop();}}));return;
    }
    renderDraft(result.draft,ticket);
   }catch{if(current(ticket))status.textContent=t('No se pudo consultar. Puedes capturar la etiqueta manualmente.','Lookup failed. You can enter the label manually.');}
   finally{if(current(ticket))search.disabled=false;}
  }
  function renderDraft(draft,ticket){
    const unit=n('select'),check=n('input'),label=n('label'),link=n('a');
    const qty=draft.referenceQuantity??100,known=typeof draft.referenceUnit==='string'&&draft.referenceUnit.length>0;
    const options=known?[[draft.referenceUnit,qty+' '+draft.referenceUnit]]:[['g','100 g'],['ml','100 ml']];
    for(const [value,text] of [['',t('Confirma la base de la etiqueta','Confirm the label basis')],...options]){const o=n('option',text);o.value=value;unit.append(o);}unit.value='';
    unit.setAttribute('aria-label',t('Base nutricional','Nutrition basis'));
    check.type='checkbox';label.append(check,n('span',t('Revisaré nombre, unidad y valores contra el empaque.','I will check the name, unit and values against the package.')));
    preview.append(n('strong',draft.displayName||t('Sin nombre','Unnamed product')));
    if(draft.brand)preview.append(n('p',t('Marca: ','Brand: ')+draft.brand));
    preview.append(n('p',t('Fuente: ','Source: ')+(draft.sourceReference||t('Etiqueta del empaque','Package label'))));
    const off=/https:\/\/world\.openfoodfacts\.org\/product\/\d{8,14}/.exec(draft.sourceUrl||draft.sourceReference||'')?.[0];
    if(off){link.href=off;link.target='_blank';link.rel='noopener noreferrer';link.textContent='Open Food Facts · ODbL';preview.append(link);}
    for(const [k,caption] of [['kcal','kcal'],['proteinG',t('Proteínas (g)','Protein (g)')],['carbsG',t('Carbohidratos (g)','Carbs (g)')],['fatG',t('Grasas (g)','Fat (g)')]])preview.append(n('p',caption+': '+(draft[k]??t('Falta en la fuente','Missing in source'))));
    preview.append(unit,label,button(t('Usar datos en el formulario','Use data in form'),()=>{if(!available(ticket))return;if(!check.checked||!options.some(([value])=>value===unit.value)){status.textContent=t('Confirma la unidad y la revisión del empaque.','Confirm the unit and package review.');return;}const {sourceUrl,...food}=draft;onDraft({...food,sourceKind:'LABEL',referenceQuantity:qty,referenceUnit:unit.value});stop();status.textContent=t('Completa o corrige los datos y guarda el alimento. Aún no se registró consumo.','Complete or correct the data and save the food. No intake has been logged.');}));
    status.textContent=known?t('Valores para la porción indicada; contrástalos con tu empaque.','Values for the stated serving; compare them with your package.'):t('Valores por 100 g o 100 ml: verifica cuál corresponde a la etiqueta. Los faltantes quedan vacíos.','Values per 100 g or 100 ml: check which matches the label. Missing values remain blank.');
  }
  const search=button(t('Buscar código','Find barcode'),()=>searchCode(code.value.trim()));
  const scan=button(t('Escanear código de barras','Scan barcode'),async()=>{
   watch();const ticket=++epoch;preview.replaceChildren();
   if(!root.Html5Qrcode){status.textContent=t('Lector no disponible. Escribe el código.','Scanner unavailable. Type the code.');return;}
   status.textContent=t('Apunta al código del empaque. Solo se consulta el código; no se envían imágenes.','Point at the package code. Only the code is looked up; no images are sent.');scan.disabled=true;
   const f=root.Html5QrcodeSupportedFormats;
   try{const instance=scanner=new root.Html5Qrcode(reader.id,{formatsToSupport:[f.EAN_13,f.EAN_8,f.UPC_A,f.UPC_E],verbose:false});
   starting=instance.start({facingMode:'environment'},{fps:10,qrbox:{width:250,height:140}},value=>{if(current(ticket)&&scanner===instance){void searchCode(value);}},()=>{});
   await starting;if(!current(ticket))stopCamera();}catch{if(current(ticket)){stopCamera();scan.disabled=false;status.textContent=t('No se pudo abrir la cámara. Revisa permisos o escribe el código.','Camera could not open. Check permissions or type the code.');}}
  });
  const close=button(t('Detener / cancelar','Stop / cancel'),()=>{stop();preview.replaceChildren();status.textContent='';});
  code.addEventListener('keydown',event=>{if(event.key==='Enter'){event.preventDefault();void searchCode(code.value.trim());}});
  host.append(code,search,scan,close,reader,status,preview);
  host.addEventListener('keydown',e=>{if(e.key==='Escape')stop();});
  return {stop,searchCode};
 }
 // Shared metadata controls, created only when a barcode is imported.
 function labelFields(host,{document:doc=root.document,lang=()=>root.PilotClientI18n?.getLang()??'es'}={}){
  let brand,share;
  return {load(draft){
   const t=(es,en)=>lang()==='en'?en:es;
   if(!brand){
    const brandLabel=doc.createElement('label'),shareLabel=doc.createElement('label');
    brand=doc.createElement('input');brand.type='text';brand.maxLength=100;brand.name='brand';
    brandLabel.textContent=t('Marca del producto','Product brand');brandLabel.append(brand);
    share=doc.createElement('input');share.type='checkbox';share.name='shareLabel';
    const caption=doc.createElement('span');caption.textContent=t('Reutilizar esta etiqueta por código entre clientes. Solo se comparten datos del producto; no mi inventario ni consumos. No requiere aprobación del coach.','Reuse this label by barcode across clients. Only product data is shared, not my inventory or intake. No coach approval is required.');
    shareLabel.append(share,caption);host.append(brandLabel,shareLabel);
    share.addEventListener('change',()=>{brand.required=share.checked;});
   }
   brand.value=draft.brand||'';share.checked=true;brand.required=true;
  },read(){return brand?{brand:brand.value,shareLabel:share.checked}:{};}};
 }
 root.addEventListener?.('pagehide',cancel);
 root.document?.addEventListener('visibilitychange',()=>{if(root.document.hidden)pause();});
 const api={mount,cancel,pause,labelFields};if(typeof module==='object'&&module.exports)module.exports=api;else root.PilotBarcode=api;
})(globalThis);
