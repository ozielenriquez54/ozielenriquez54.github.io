'use strict';
// Adapted from Nutrika index.html's Open Food Facts lookup. Only a product
// code leaves this server; no session, gym, client or diary data is forwarded.
const validCode=c=>typeof c==='string'&&/^(?:\d{8}|\d{12,14})$/.test(c);
function productDraft(product,code){
 const n=product.nutriments??{},number=v=>{if(!(typeof v==='number'||typeof v==='string'&&/^\d+(?:\.\d+)?$/.test(v)))return null;const value=Number(v);return Number.isFinite(value)&&value>=0?value:null;};
 const kcal=number(n['energy-kcal_100g'])??(number(n['energy-kj_100g'])===null?null:number(n['energy-kj_100g'])/4.184);
 const text=v=>typeof v==='string'?v.trim():'';
 return {barcode:code,displayName:[text(product.product_name_es)||text(product.product_name)||text(product.product_name_en),text(product.brands)].filter(Boolean).join(' — ').slice(0,100),
  brand:text(product.brands).slice(0,100),profile:'AS_SOLD',referenceQuantity:100,referenceUnit:null,kcal,proteinG:number(n.proteins_100g),carbsG:number(n.carbohydrates_100g),fatG:number(n.fat_100g),
  sourceKind:'MANUAL',sourceReference:'Open Food Facts https://world.openfoodfacts.org/product/'+code,
  sourceUrl:'https://world.openfoodfacts.org/product/'+code};
}
function createLookup({fetchImpl=globalThis.fetch,now=Date.now}={}){
 const cache=new Map(),pending=new Map();let requests=[];
 return async function lookup(code){
  if(!validCode(code))throw Error('INVALID_BARCODE');
  const cached=cache.get(code);if(cached&&cached.until>now())return structuredClone(cached.value);
  if(pending.has(code))return structuredClone(await pending.get(code));
  requests=requests.filter(t=>now()-t<60000);if(requests.length>=12)return {status:'UNAVAILABLE'};requests.push(now());
  const task=(async()=>{try{
   const fields='code,product_name,product_name_es,product_name_en,brands,nutriments';
   const response=await fetchImpl('https://world.openfoodfacts.org/api/v2/product/'+code+'.json?fields='+fields,{headers:{'User-Agent':'TwogrammsPilot/1.0 (https://twogramms-preprod-test.onrender.com)'},redirect:'error',signal:AbortSignal.timeout(7000)});
   if(response.status===404)return {status:'NOT_FOUND',barcode:code};
   if(!response.ok)return {status:'UNAVAILABLE'};
   const data=await response.json();
   if(!data.product)return {status:'NOT_FOUND',barcode:code};
   if(data.product.code&&String(data.product.code).replace(/^0+/,'')!==code.replace(/^0+/,''))return {status:'UNAVAILABLE'};
   return {status:'FOUND',draft:productDraft(data.product,code)};
  }catch{return {status:'UNAVAILABLE'};}})();
  pending.set(code,task);try{const value=await task;if(value.status!=='UNAVAILABLE'){if(cache.size>=200)cache.delete(cache.keys().next().value);cache.set(code,{until:now()+600000,value});}return structuredClone(value);}finally{pending.delete(code);}
 };
}
module.exports={validCode,productDraft,createLookup,lookup:createLookup()};
