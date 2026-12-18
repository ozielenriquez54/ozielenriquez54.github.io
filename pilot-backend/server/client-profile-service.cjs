'use strict';
const {exact,validateProfile}=require('../../nutrika/domain/client-profile.cjs');
const {reviewCandidate}=require('./nutrition-review-service.cjs');
const {propose}=require('../../nutrika/domain/nutrition-proposal.cjs');
const {validateManualMacros}=require('../../nutrika/domain/manual-macros.cjs');
const {canonical}=require('../../nutrika/persistence/contracts.cjs');
const {requireValue}=require('../../nutrika/domain/values.cjs');
const UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
function createProfileService({transaction,verifySession}){
  async function run(token,t,fn){
    requireValue(UUID.test(t.gymId??'')&&UUID.test(t.clientId??''),'INVALID_TARGET');
    const actor=await verifySession(token);requireValue(UUID.test(actor??''),'AUTH_REQUIRED');
    return transaction(tx=>fn(tx,actor));
  }
  const state=async(tx,a,c,op)=>(await tx.query('select pilot_private.nutrition_state($1,$2,$3,$4) value',[a,c.gymId,c.clientId,op])).rows[0].value;
  return {
    read(token,target){exact(target,['gymId','clientId']);return run(token,target,async(tx,a)=>{const {receipt,...safe}=await state(tx,a,target,null);return safe.canApprove?safe:{...safe,proposals:[]};});},
    async save(token,input){
      const c=structuredClone(input),extra={PROFILE:['baseRevision','profile'],PROPOSE:c?.review?['profileRevision','review']:['profileRevision'],APPROVE:['proposalId','macros','confirmations','reviewed']}[c?.kind];
      requireValue(extra,'INVALID_KIND');exact(c,['gymId','clientId','operationId','kind',...extra]);
      requireValue(typeof c.operationId==='string'&&c.operationId.length>0&&c.operationId.length<=180,'INVALID_OPERATION');
      if(c.kind==='PROFILE'){validateProfile(c.profile);requireValue(Number.isSafeInteger(c.baseRevision)&&c.baseRevision>=0,'INVALID_REVISION');}
      if(c.kind==='PROPOSE')requireValue(Number.isSafeInteger(c.profileRevision)&&c.profileRevision>0,'INVALID_REVISION');
      if(c.kind==='APPROVE')requireValue(UUID.test(c.proposalId??'')&&c.reviewed===true,'REVIEW_REQUIRED');
      return run(token,c,async(tx,a)=>{
        const s=await state(tx,a,c,c.operationId);
        if(s.receipt){requireValue(canonical(s.receipt.command)===canonical(c),'OPERATION_REUSED');return s.receipt.result;}
        let payload=null;
        if(c.kind==='PROFILE')payload=validateProfile(c.profile);
        if(c.kind==='PROPOSE'){
          requireValue(s.canApprove===true,'COACH_REQUIRED');
          requireValue(s.profile?.revision===c.profileRevision,'PROFILE_REVISION_CONFLICT');payload=propose(s.profile.data);
          if(c.review){
            exact(c.review,['periodTo','baseRevision','evidenceToken','expectedTargetId']);
            Object.assign(payload,await reviewCandidate(tx,a,c,s));
          }
        }
        if(c.kind==='APPROVE'){
          requireValue(s.canApprove===true,'COACH_REQUIRED');
          validateManualMacros(c.macros,c.confirmations,s.current?.macros.kcal??null);
        }
        return (await tx.query('select pilot_private.nutrition_commit($1,$2,$3,$4::jsonb,$5::jsonb) value',[a,c.gymId,c.clientId,JSON.stringify(c),JSON.stringify(payload)])).rows[0].value;
      });
    }
  };
}
module.exports={createProfileService};
