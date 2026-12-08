'use strict';
const {requireValue}=require('../../nutrika/domain/values.cjs');
const {calendarDate}=require('../../nutrika/domain/dates.cjs');
const UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
function summarize(records=[]){
 const weight=records.filter(x=>x.kind==='WEIGHT_DAY'),habits=records.filter(x=>x.kind==='HABITS_DAY'),food=records.filter(x=>x.kind==='INTAKE_DAY'),complete=food.filter(x=>x.record.status==='COMPLETE');
 const average=(rows,get)=>rows.length?rows.reduce((s,r)=>s+get(r),0)/rows.length:null;
 return {periodDays:14,weightDays:weight.length,habitsDays:habits.length,intakeDays:food.length,completeIntakeDays:complete.length,
  averageWeight:average(weight,x=>x.record.weightKg),firstWeight:weight[0]?.record.weightKg??null,lastWeight:weight.at(-1)?.record.weightKg??null,
  averageKcalComplete:average(complete,x=>x.record.totals.kcal),daysWithHistoricalTarget:complete.filter(x=>x.targetMacros).length};
}
function createReviewService({transaction,verifySession}){
 const exact=(o,keys)=>requireValue(o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k)),'INVALID_REVIEW_FIELDS');
 async function run(token,t,fn){const actor=await verifySession(token);requireValue(UUID.test(actor??'')&&UUID.test(t.gymId??'')&&UUID.test(t.clientId??''),'AUTH_OR_TARGET_REJECTED');return transaction(tx=>fn(tx,actor));}
 const decorate=s=>({...s,history:s.history.map(e=>({...e,summary:summarize(e.records)}))});
 return {
  read(token,t){exact(t,['gymId','clientId']);return run(token,t,async(tx,a)=>decorate((await tx.query('select pilot_private.review_state($1,$2,$3) value',[a,t.gymId,t.clientId])).rows[0].value));},
  preview(token,t,date){exact(t,['gymId','clientId']);calendarDate(date);return run(token,t,async(tx,a)=>{const e=(await tx.query('select pilot_private.review_evidence($1,$2,$3,$4) value',[a,t.gymId,t.clientId,date])).rows[0].value;return {...e,summary:summarize(e.records)};});},
  async save(token,c){
   const common=['gymId','clientId','operationId','kind','baseRevision','expectedTargetId','reviewed'];
   exact(c,[...common,...(c?.kind==='START'?['phaseKind','startedOn']:['decision','periodTo','evidenceToken','note'])]);
   requireValue(['START','REVIEW'].includes(c.kind)&&Number.isSafeInteger(c.baseRevision)&&c.baseRevision>=0&&c.reviewed===true&&UUID.test(c.expectedTargetId??''),'INVALID_REVIEW_COMMAND');
   calendarDate(c.kind==='START'?c.startedOn:c.periodTo);
   return run(token,c,async(tx,a)=>decorate((await tx.query('select pilot_private.review_save($1,$2,$3,$4::jsonb) value',[a,c.gymId,c.clientId,JSON.stringify(c)])).rows[0].value));
  }
 };
}
module.exports={createReviewService,summarize};
