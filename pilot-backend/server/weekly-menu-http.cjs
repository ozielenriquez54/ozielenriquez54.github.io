'use strict';
const fs=require('node:fs/promises'),path=require('node:path'),{createHash,randomUUID}=require('node:crypto');
const {buildWeeklyMenu,chooseWeekly,weekOf}=require('../../nutrika/domain/weekly-menu.cjs');
const {readJsonBody}=require('./manual-macros-http.cjs');
const {canonical}=require('../../nutrika/persistence/contracts.cjs');
// Only append distinct alternatives. Keep the exact selected servings and totals.
function expandOptions(saved,fresh){
 if(fresh.status!=='READY')return saved;
 const menu=structuredClone(saved);
 for(const meal of menu.meals){
  const next=fresh.meals.find(m=>m.meal===meal.meal);
  const known=new Set(meal.options.map(o=>o.recipeId));
  const pending=[...next.pendingRecipes];
  for(const option of next.options){
   if(known.has(option.recipeId)||known.size>=3)continue;
   meal.options.push(option);
   if(chooseWeekly(menu,{[meal.meal]:option.id}).status==='READY')known.add(option.recipeId);
   else{
    meal.options.pop();
    pending.push({recipeId:option.recipeId,name:option.name,reason:'WEEKLY_VALIDATION_REQUIRED'});
   }
  }
  meal.missing=next.missing;
  meal.pendingRecipes=known.size>=3?[]:pending.filter(o=>!known.has(o.recipeId));
 }
 return menu;
}
// Opt-in local prototype. Independent files, never the recovered database.
function weeklyMenuHandler({inventoryService,profileService,verifySession,directory,store=null,now=()=>new Date()}){
 if(!store&&!directory)throw Error('MENU_STORAGE_REQUIRED');
 const queues=new Map();
 const date=()=>{const d=now();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
 async function locked(key,fn){const previous=queues.get(key)??Promise.resolve();const next=previous.catch(()=>{}).then(fn);queues.set(key,next);try{return await next;}finally{if(queues.get(key)===next)queues.delete(key);}}
 return async(req,res,origin)=>{
  const send=(status,body)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(body));};
  try{
   const url=new URL(req.url,origin),token=/^Bearer ([A-Za-z0-9._-]{1,8192})$/.exec(req.headers.authorization??'')?.[1];
   if(req.method!=='POST'||url.search||req.headers.origin!==origin||req.headers['sec-fetch-site']==='cross-site'||!token)throw Error();
   const input=await readJsonBody(req);const readOnly=input?.readOnly===true&&Object.keys(input).sort().join(',')==='clientId,gymId,readOnly';
   const regenerate=!!store&&input?.regenerate===true&&Object.keys(input).sort().join(',')==='baseRevision,clientId,gymId,regenerate,weekStart';
   const expand=!!store&&input?.expandOptions===true&&Object.keys(input).sort().join(',')==='baseRevision,clientId,expandOptions,gymId,weekStart';
   if(!input||!readOnly&&!expand&&!regenerate&&!['choices,clientId,gymId','baseRevision,choices,clientId,gymId'].includes(Object.keys(input).sort().join(',')))throw Error();
   if(!readOnly&&!expand&&!regenerate&&(!input.choices||typeof input.choices!=='object'||Array.isArray(input.choices)||(!store&&Object.hasOwn(input,'baseRevision'))))throw Error();
   const actorId=await verifySession(token);if(!actorId)throw Error();
   const target={gymId:input.gymId,clientId:input.clientId},day=date(),week=weekOf(day);
   const key=createHash('sha256').update(JSON.stringify([actorId,target.gymId,target.clientId,week.start])).digest('hex');
   const data=await locked(key,async()=>{
    const inventory=await inventoryService.read(token,target),profile=await profileService.read(token,target);
    const file=store?null:path.join(directory,key+'.json');let saved,loaded;
    if(store){loaded=await store.load(token,target,week.start);saved=loaded?.snapshot;}
    else try{saved=JSON.parse(await fs.readFile(file,'utf8'));}catch(e){if(e.code!=='ENOENT')throw e;}
    if(regenerate&&(!saved||input.weekStart!==week.start))throw Error('MENU_REVISION_CONFLICT');
    if(expand&&(input.weekStart!==week.start||saved?.status!=='READY'))throw Error('MENU_REFRESH_UNAVAILABLE');
    if(!readOnly&&store&&(expand||regenerate||Object.keys(input.choices).length)&&(!Number.isSafeInteger(input.baseRevision)||input.baseRevision!==(loaded?.revision??0)))throw Error('MENU_REVISION_CONFLICT');
    let menu=saved;
    if(saved&&!regenerate){
     const compatible=saved.week?.start===week.start&&saved.week.end===week.end&&canonical(saved.current)===canonical(profile.current)&&saved.meals.every(m=>m.options.every(o=>o.ingredients.every(i=>inventory.items.some(x=>x.selected&&canonical(x.food)===canonical(i.food))&&inventory.foods.some(f=>f.foodId===i.food.foodId&&f.revision===i.food.revision))));
     if(!compatible){
      if(await verifySession(token)!==actorId)throw Error();
      return {weekly:true,week,status:'WEEK_INPUT_CHANGED',storageRevision:loaded?.revision,
       reason:canonical(saved.current)!==canonical(profile.current)?'PRESCRIPTION':'INVENTORY',current:profile.current,meals:[],totals:null};
     }
    }
    if(regenerate){
     menu=buildWeeklyMenu({...inventory,current:profile.current,actorId},day);
    }else if(expand){
     menu=expandOptions(saved,buildWeeklyMenu({...inventory,current:profile.current,actorId},day));
    }else if(!readOnly){
     menu??=buildWeeklyMenu({...inventory,current:profile.current,actorId},day);
     if(['READY','SELECTION_UNRESOLVED'].includes(menu.status))menu=chooseWeekly(menu,input.choices);
    }
    const again=await inventoryService.read(token,target),next=await profileService.read(token,target);
    if(canonical(again)!==canonical(inventory)||canonical(next.current)!==canonical(profile.current)||await verifySession(token)!==actorId)throw Error();
    let storageRevision=loaded?.revision??0;
    if(regenerate&&menu.status!=='READY')return {...menu,storageRevision,retryRegeneration:true};
    if(readOnly)return saved?{...saved,storageRevision}:{weekly:true,week,status:'NO_SAVED_MENU'};
    if(['READY','SELECTION_UNRESOLVED'].includes(menu.status)){
     if(store){if(!saved||canonical(saved)!==canonical(menu))storageRevision=(await store.save(token,target,week.start,{baseRevision:loaded?.revision??0,operationId:randomUUID(),snapshot:menu})).revision;}
     else{await fs.mkdir(directory,{recursive:true});const tmp=file+'.'+randomUUID()+'.tmp';await fs.writeFile(tmp,JSON.stringify(menu),{flag:'wx'});await fs.rename(tmp,file);}
    }
    return store?{...menu,storageRevision}:menu;
   });send(200,{data});
  }catch{send(400,{error:'WEEKLY_MENU_ACCESS_OR_INPUT_CHANGED'});}
 };
}
module.exports={weeklyMenuHandler};
