'use strict';
const {validateProfile}=require('./client-profile.cjs');
const {calcTargets,calcPlan,calcGoalTimeline}=require('./nutrika-calculator.cjs');
const {reviewManualMacros}=require('./manual-macros.cjs');
// A pure projection of the edited candidate, never a write or a prescription.
// Keep Nutrika's phase allocation rules and goal-timeline inputs unchanged.
function recalculate(profile,macros){
  const p=validateProfile(profile),candidate=reviewManualMacros(macros).macros;
  const targets={...calcTargets(p),kcal:candidate.kcal,p:candidate.proteinG,c:candidate.carbsG,f:candidate.fatG};
  const plan=calcPlan(targets,p.weeksGoal,p.peso);
  // The starting prescription is authoritative. Nutrika only proposes later
  // adjustments; its redistribution must never replace the approved macros.
  const initial={week:1,kcal:candidate.kcal,p:candidate.proteinG,c:candidate.carbsG,f:candidate.fatG,isBreak:false};
  plan.phase1Timeline=[initial,...(plan.phase1Timeline??[]).slice(1)];
  return {candidate,targets,plan,
    timeline:calcGoalTimeline(p.goal,p.peso,p.pesoObjetivo,null,null)};
}
module.exports={recalculate};
