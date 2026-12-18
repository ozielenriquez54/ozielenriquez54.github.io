'use strict';
const {requireValue}=require('../../nutrika/domain/values.cjs');
const {calendarDate}=require('../../nutrika/domain/dates.cjs');
const UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const {dailyAdherence}=require('../../nutrika/domain/tracking/adherence.cjs');
const {recalculate}=require('../../nutrika/domain/nutrition-planning.cjs');
function summarize(records=[],periodFrom){
 const weight=records.filter(x=>x.kind==='WEIGHT_DAY'),habits=records.filter(x=>x.kind==='HABITS_DAY'),food=records.filter(x=>x.kind==='INTAKE_DAY'),complete=food.filter(x=>x.record.status==='COMPLETE');
 const average=(rows,get)=>rows.length?rows.reduce((s,r)=>s+get(r),0)/rows.length:null;
 const evaluated=complete.map(x=>dailyAdherence(x.record,x.targetMacros).adherent).filter(x=>x!==null);
 const split=Date.parse(periodFrom)+7*86400000;
 const firstWeek=average(weight.filter(x=>Date.parse(x.date)<split),x=>x.record.weightKg);
 const secondWeek=average(weight.filter(x=>Date.parse(x.date)>=split),x=>x.record.weightKg);
 return {firstWeek,secondWeek,evaluable:evaluated.length,adherent:evaluated.filter(Boolean).length,periodDays:14,weightDays:weight.length,habitsDays:habits.length,intakeDays:food.length,completeIntakeDays:complete.length,
  averageWeight:average(weight,x=>x.record.weightKg),firstWeight:weight[0]?.record.weightKg??null,lastWeight:weight.at(-1)?.record.weightKg??null,
  averageKcalComplete:average(complete,x=>x.record.totals.kcal),daysWithHistoricalTarget:complete.filter(x=>x.targetMacros).length};
}
// Use one step of the existing projection only on an explicit request.
async function reviewCandidate(tx,actor,c,state){
 const r=c.review,args=[actor,c.gymId,c.clientId];
 calendarDate(r.periodTo);
 const {head,canReview}=(await tx.query('select pilot_private.review_state($1,$2,$3) value',args)).rows[0].value;
 requireValue(canReview&&head?.status==='ACTIVE'&&head.phaseKind==='REVERSE'&&head.nextReviewOn===r.periodTo,'INVALID_REVIEW');
 const e=(await tx.query('select pilot_private.review_evidence($1,$2,$3,$4) value',[...args,r.periodTo])).rows[0].value;
 requireValue(e.baseRevision===r.baseRevision&&e.evidenceToken===r.evidenceToken&&e.expectedTargetId===r.expectedTargetId&&
  state.current?.targetId===r.expectedTargetId&&state.current.origin==='COACH','STALE_REVIEW');
 const stats=summarize(e.records,e.periodFrom);
 const {proteinG,carbsG,fatG}=state.current.macros;
 const base=recalculate(state.profile.data,{proteinG,carbsG,fatG});
 const step=base.plan.weeklyTimeline?.[0];
 let reason='MAINTAIN',result=base;
 if(stats.firstWeek===null||stats.secondWeek===null||!stats.evaluable)reason='COVERAGE';
 else if(stats.adherent<stats.evaluable)reason='ADHERENCE';
 else if(stats.secondWeek>stats.firstWeek)reason='WEIGHT';
 else if(step&&step.kcal>base.candidate.kcal){
  const next=recalculate(state.profile.data,{proteinG:step.p,carbsG:step.c,fatG:step.f});
  if(next.candidate.kcal>base.candidate.kcal){reason='STEP';result=next;}
 }
 return {candidate:result.candidate,plan:result.plan,review:{periodFrom:e.periodFrom,periodTo:e.periodTo,reason}};
}
function createReviewService({transaction,verifySession}){
 const exact=(o,keys)=>requireValue(o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k)),'INVALID_REVIEW_FIELDS');
 async function run(token,t,fn){const actor=await verifySession(token);requireValue(UUID.test(actor??'')&&UUID.test(t.gymId??'')&&UUID.test(t.clientId??''),'AUTH_OR_TARGET_REJECTED');return transaction(tx=>fn(tx,actor));}
 const decorate=s=>({...s,history:s.history.map(e=>({...e,summary:summarize(e.records,e.periodFrom)}))});
 return {
  read(token,t){exact(t,['gymId','clientId']);return run(token,t,async(tx,a)=>decorate((await tx.query('select pilot_private.review_state($1,$2,$3) value',[a,t.gymId,t.clientId])).rows[0].value));},
  preview(token,t,date){exact(t,['gymId','clientId']);calendarDate(date);return run(token,t,async(tx,a)=>{const e=(await tx.query('select pilot_private.review_evidence($1,$2,$3,$4) value',[a,t.gymId,t.clientId,date])).rows[0].value;return {...e,summary:summarize(e.records,e.periodFrom)};});},
  async save(token,c){
   const common=['gymId','clientId','operationId','kind','baseRevision','expectedTargetId','reviewed'];
   exact(c,[...common,...(c?.kind==='START'?['phaseKind','startedOn']:['decision','periodTo','evidenceToken','note'])]);
   requireValue(['START','REVIEW'].includes(c.kind)&&Number.isSafeInteger(c.baseRevision)&&c.baseRevision>=0&&c.reviewed===true&&UUID.test(c.expectedTargetId??''),'INVALID_REVIEW_COMMAND');
   calendarDate(c.kind==='START'?c.startedOn:c.periodTo);
   return run(token,c,async(tx,a)=>decorate((await tx.query('select pilot_private.review_save($1,$2,$3,$4::jsonb) value',[a,c.gymId,c.clientId,JSON.stringify(c)])).rows[0].value));
  }
 };
}
module.exports={createReviewService,summarize,reviewCandidate};
