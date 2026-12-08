'use strict';
const {validateProfile}=require('./client-profile.cjs');
const {calcTargets,calcPlan,calcGoalTimeline}=require('./nutrika-calculator.cjs');
const {reviewManualMacros}=require('./manual-macros.cjs');
const VERSION='nutrika-original-v1';
function propose(input){
  const profile=validateProfile(input),original=calcTargets(profile);
  const macros={proteinG:original.p,carbsG:original.c,fatG:original.f};
  const blockers=[];let candidate=null;
  try{candidate=reviewManualMacros(macros).macros;}catch{blockers.push('MACROS_OUT_OF_RANGE');}
  if(profile.pesoObjetivo!==null&&((profile.goal==='bajar_grasa'&&profile.pesoObjetivo>profile.peso)||(profile.goal==='ganar_musculo'&&profile.pesoObjetivo<profile.peso)||(profile.goal==='mantenimiento'&&Math.abs(profile.pesoObjetivo-profile.peso)>=0.1)))blockers.push('GOAL_WEIGHT_CONFLICT');
  if(original.p*4+original.f*9>original.kcal)blockers.push('ENERGY_BUDGET_EXCEEDED');
  return {engineVersion:VERSION,profile,original,candidate,blockers,
    plan:calcPlan(original,profile.weeksGoal,profile.peso),
    timeline:calcGoalTimeline(profile.goal,profile.peso,profile.pesoObjetivo,null,null)};
}
module.exports={VERSION,propose};
