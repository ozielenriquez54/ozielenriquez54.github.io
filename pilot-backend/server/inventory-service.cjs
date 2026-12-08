'use strict';
const {foodUseFor}=require('../../nutrika/domain/catalog/usage.cjs');
const {requireValue}=require('../../nutrika/domain/values.cjs');
const UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const exact=(o,keys)=>requireValue(o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k)),'INVALID_INVENTORY_FIELDS');
function createInventoryService({transaction,verifySession,catalog,personalFoods}){
 async function actor(token,target){exact(target,['gymId','clientId']);const a=await verifySession(token);requireValue(UUID.test(a??'')&&UUID.test(target.gymId??'')&&UUID.test(target.clientId??''),'AUTH_OR_TARGET_REJECTED');return a;}
 const list=(tx,a,t)=>tx.query('select pilot_private.inventory_list($1,$2,$3) value',[a,t.gymId,t.clientId]).then(r=>r.rows[0].value);
 async function read(token,target){
  const a=await actor(token,target),own=await personalFoods.list(token,target);
  const foods=[...catalog.list(),...own].filter(f=>foodUseFor(f,{actorUserId:a,ownerUserId:a,purpose:'PERSONAL_PANTRY'}).allowed);
  const items=await transaction(tx=>list(tx,a,target));return {items,foods};
 }
 async function save(token,input){
  const keys=['gymId','clientId','kind','foodId','foodRevision','baseRevision'];if(input?.kind==='FAVORITE')keys.push('favorite');exact(input,keys);
  const target={gymId:input.gymId,clientId:input.clientId},a=await actor(token,target);
  requireValue(['ADD','REMOVE','FAVORITE'].includes(input.kind)&&typeof input.foodId==='string'&&input.foodId.length<=180&&Number.isSafeInteger(input.foodRevision)&&input.foodRevision>0&&Number.isSafeInteger(input.baseRevision)&&input.baseRevision>=0,'INVALID_INVENTORY_COMMAND');
  if(input.kind==='FAVORITE')requireValue(typeof input.favorite==='boolean','INVALID_FAVORITE');
  let food=null;
  if(input.kind==='ADD'){
   // Authorize before exposing/resolving either catalog or personal definitions.
   await transaction(tx=>list(tx,a,target));
   food=catalog.list().find(f=>f.foodId===input.foodId)??await personalFoods.resolve(token,target,input.foodId);
   requireValue(food&&food.revision===input.foodRevision,'FOOD_VERSION_UNAVAILABLE');
   requireValue(foodUseFor(food,{actorUserId:a,ownerUserId:a,purpose:'PERSONAL_PANTRY'}).allowed,'FOOD_USE_REJECTED');
  }
  return transaction(async tx=>(await tx.query('select pilot_private.inventory_save($1,$2,$3,$4::jsonb,$5::jsonb) value',[a,target.gymId,target.clientId,JSON.stringify(input),food?JSON.stringify(food):null])).rows[0].value);
 }
 async function createFood(token,input){exact(input,['gymId','clientId','food']);const target={gymId:input.gymId,clientId:input.clientId};await actor(token,target);return personalFoods.create(token,target,input.food);}
 return {read,save,createFood};
}
module.exports={createInventoryService};
