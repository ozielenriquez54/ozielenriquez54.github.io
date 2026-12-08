'use strict';
const {canonical}=require('../../nutrika/persistence/contracts.cjs');
const {weekOf}=require('../../nutrika/domain/weekly-menu.cjs');
const UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
function createWeeklyMenuStore({transaction,verifySession}){
 async function run(token,target,week,fn){
  if(!target||Object.keys(target).sort().join(',')!=='clientId,gymId'||!UUID.test(target.gymId)||!UUID.test(target.clientId)||weekOf(week).start!==week)throw Error('INVALID_MENU_SCOPE');
  const actor=await verifySession(token);if(!UUID.test(actor??''))throw Error('AUTH_REQUIRED');
  return transaction(tx=>fn(tx,actor));
 }
 return {
  load(token,target,week){return run(token,target,week,async(tx,a)=>(await tx.query('select pilot_private.weekly_menu_load($1,$2,$3,$4) value',[a,target.gymId,target.clientId,week])).rows[0].value);},
  save(token,target,week,{baseRevision,operationId,snapshot}){
   const payload=canonical(snapshot);
   if(!Number.isSafeInteger(baseRevision)||baseRevision<0||typeof operationId!=='string'||operationId.length<1||operationId.length>200||!snapshot.weekly||snapshot.week?.start!==week||!['READY','SELECTION_UNRESOLVED'].includes(snapshot.status)||snapshot.current?.origin!=='COACH'||!UUID.test(snapshot.current?.targetId??'')||Buffer.byteLength(payload)>1048576)throw Error('INVALID_MENU_SNAPSHOT');
   return run(token,target,week,async(tx,a)=>(await tx.query('select pilot_private.weekly_menu_save($1,$2,$3,$4,$5,$6,$7,$8::jsonb) value',[a,target.gymId,target.clientId,week,baseRevision,operationId,snapshot.current.targetId,payload])).rows[0].value);
  }
 };
}
module.exports={createWeeklyMenuStore};
