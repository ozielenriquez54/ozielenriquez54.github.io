'use strict';
const {generateDailyMenu,recipes}=require('./daily-menu.cjs');
const {sumNutrition}=require('./catalog/nutrition.cjs');
const {calculatePortion}=require('./catalog/portions.cjs');
const KEYS=['kcal','proteinG','carbsG','fatG'];
const valid=(totals,goal)=>KEYS.every(k=>Number.isFinite(totals?.[k])&&Math.abs(totals[k]-goal[k])<=goal[k]*0.10+1e-8);
const covered=menu=>['BREAKFAST','LUNCH','DINNER','SNACK'].every(key=>menu.meals.some(m=>m.meal===key&&m.options.length>0&&m.options.some(o=>o.id===m.selected?.id)));
function fitRecipe(option,reference,rank){
 const template=recipes.find(r=>r.id===option.recipeId);
 const alternatives=option.ingredients.map(i=>i.amount.kind==='UNWEIGHED'?[i]:[0.5,0.75,1,1.25,1.5,1.75,2].map(scale=>{
  const base=template?.ingredients.find(([id])=>i.food.foodId==='usda:fdc:'+id)?.[1]??i.amount.quantity/option.factor;
  const quantity=i.amount.unit==='g'?Math.round(base*scale):Math.round(base*scale*4)/4;
  const amount={...i.amount,quantity};const portion=calculatePortion(i.food,{...amount,preparationState:i.food.preparationState,weighingBasis:i.food.weighingBasis});
  if(portion.status!=='CALCULATED')throw Error('MENU_PORTION_UNAVAILABLE');return {...i,amount,totals:portion.nutritionSnapshot};
 }));
 let best=null,bestScore=Infinity;
 function visit(index,ingredients){if(index<alternatives.length){for(const i of alternatives[index])visit(index+1,[...ingredients,i]);return;}
  const totals=sumNutrition(ingredients.map(i=>i.totals)),score=rank?rank(totals):KEYS.reduce((n,k)=>n+((totals[k]-reference[k])/Math.max(reference[k],1))**2,0);
  if(score<bestScore){bestScore=score;best={...option,id:option.recipeId+'@weekly:'+ingredients.map(i=>i.amount.quantity??'u').join('-'),factor:1,ingredients,totals};}
 }visit(0,[]);return best;
}
function weekOf(date){const d=new Date(date+'T12:00:00Z');if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==date)throw Error('INVALID_MENU_DATE');d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);const start=d.toISOString().slice(0,10);d.setUTCDate(d.getUTCDate()+6);return {start,end:d.toISOString().slice(0,10)};}
function buildWeeklyMenu(input,date){
 const week=weekOf(date),empty={weekly:true,week,tolerance:0.10,meals:[],totals:null,current:input.current};
 if(!input.current||input.current.origin!=='COACH')return {...empty,status:'COACH_TARGET_REQUIRED'};
 const goal=input.current.macros;
 function assess(daily){
 const totalsFor=(meal,option)=>sumNutrition(daily.meals.map(m=>m.meal===meal?option.totals:m.selected?.totals??Object.fromEntries(KEYS.map(k=>[k,0]))));
 const favorite=o=>o.ingredients.filter(i=>i.favorite).length;
 const meals=daily.meals.map(m=>{
  const fitted=m.selected?[...new Map(m.options.map(o=>[o.recipeId,o])).values()].map(o=>fitRecipe(o,m.selected.totals)):[];
  const candidates=[...m.options,...fitted].filter(o=>daily.meals.every(x=>x.selected)&&valid(totalsFor(m.meal,o),goal));
  candidates.sort((a,b)=>favorite(b)-favorite(a)||a.id.localeCompare(b.id));
  const unique=new Map();if(m.selected&&valid(daily.totals,goal))unique.set(m.selected.recipeId,m.selected);
  for(const o of candidates)if(!unique.has(o.recipeId))unique.set(o.recipeId,o);
  const options=[...unique.values()].slice(0,3);
  // Ingredient coverage is not weekly nutritional approval. Preserve that
  // distinction so a complete recipe does not silently disappear from the UI.
  const pendingRecipes=options.length<3?[...new Map(m.options.filter(o=>!options.some(x=>x.recipeId===o.recipeId))
   .map(o=>[o.recipeId,{recipeId:o.recipeId,name:o.name,reason:daily.meals.every(x=>x.selected)?'WEEKLY_VALIDATION_REQUIRED':'INCOMPLETE_DAY'}])).values()]:[];
  return {...m,options,pendingRecipes};
 });
 // Before excluding an available recipe, reuse the daily portion adjustment.
 // The quick replacement check above keeps the other meals fixed.
 if(daily.status==='READY'&&valid(daily.totals,goal)&&covered({meals})){
  for(const meal of meals){
   const source=daily.meals.find(m=>m.meal===meal.meal);
   const tried=new Set(meal.options.map(o=>o.recipeId));
   for(const option of source.options){
    if(meal.options.length>=3)break;
    if(tried.has(option.recipeId))continue;
    tried.add(option.recipeId);meal.options.push(option);
    const adjusted=chooseWeekly({...empty,meals,totals:daily.totals},{[meal.meal]:option.id});
    if(adjusted.status!=='READY')meal.options.pop();
   }
   meal.pendingRecipes=meal.pendingRecipes.filter(p=>!meal.options.some(o=>o.recipeId===p.recipeId));
  }
 }
 const status=daily.status!=='READY'?'INCOMPLETE':!valid(daily.totals,goal)?'OUTSIDE_TOLERANCE':meals.some(m=>m.options.length<3)?'INSUFFICIENT_OPTIONS':'READY';
 return {...daily,...empty,meals,totals:daily.totals,difference:daily.difference,excludedPersonal:daily.excludedPersonal,status};
 }
 const initial=generateDailyMenu({...input,choices:{}});let best=assess(initial);
 // Reuse the bounded existing solver with alternate starting choices. No new
 // nutrient formula or portion conversion; report limited coverage if none fits.
 if(best.status==='READY'||initial.status!=='READY')return best;
 const score=m=>(covered(m)&&valid(m.totals,goal)?100:0)+m.meals.reduce((n,x)=>n+x.options.length,0);
 const weakest=[...best.meals].sort((a,b)=>a.options.length-b.options.length)[0];
 for(const option of initial.meals.find(m=>m.meal===weakest.meal).options.slice(0,8)){
  const candidate=assess(generateDailyMenu({...input,choices:{[weakest.meal]:option.id}}));
  if(candidate.status==='READY')return candidate;if(score(candidate)>score(best))best=candidate;
 }
 // Three alternatives remain the search goal, not a nutritional validity gate.
 if(best.status==='INSUFFICIENT_OPTIONS'&&covered(best)&&valid(best.totals,goal))best={...best,status:'READY'};
 return best;
}
function chooseWeekly(menu,choices){
 if(!choices||typeof choices!=='object'||Array.isArray(choices)||Object.keys(choices).some(k=>!menu.meals.some(m=>m.meal===k)))throw Error('INVALID_MENU_CHOICE');
 const result=structuredClone(menu);
 if(!covered(result))throw Error('MENU_CHOICE_UNAVAILABLE');
 // Always start from the stored alternatives, not previously adjusted amounts.
 // Stable option IDs/order remain independent of the calculated serving.
 for(const m of result.meals){const id=choices[m.meal]??m.selected.id;const option=m.options.find(o=>o.id===id);if(!option)throw Error('MENU_CHOICE_UNAVAILABLE');m.selected=structuredClone(option);
  const template=recipes.find(r=>r.id===option.recipeId);
  if(template&&option.ingredients.some(i=>{const q=template.ingredients.find(([id])=>i.food.foodId==='usda:fdc:'+id)?.[1];return q!=null&&(i.amount.quantity<Math.round(q*0.5)||i.amount.quantity>q*2);}))m.selected={...fitRecipe(option,option.totals),id};
 }
 result.totals=sumNutrition(result.meals.map(m=>m.selected.totals));
 const goal=result.current.macros;
 const score=totals=>KEYS.reduce((s,k)=>{const error=Math.abs(totals[k]-goal[k])/Math.max(goal[k],1);return s+Math.max(0,error-0.10)**2+error**2*1e-6;},0);
 // Reuse the recipe fitter with the original culinary quantities (0.5–2x).
 // A bounded coordinate search changes amounts only, never recipes or foods.
 for(let pass=0;pass<8&&!valid(result.totals,goal);pass++){
  let best=null,bestScore=score(result.totals);
  for(const meal of result.meals){
   const template=recipes.find(r=>r.id===meal.selected.recipeId);if(!template)continue;
   const reference={...meal.selected,factor:1,ingredients:meal.selected.ingredients.map(i=>{
    const spec=template.ingredients.find(([id])=>i.food.foodId==='usda:fdc:'+id);
    if(!spec)throw Error('MENU_RECIPE_CHANGED');
    return {...i,amount:{...i.amount,quantity:spec[1]}};
   })};
   const others=result.meals.filter(m=>m!==meal).map(m=>m.selected.totals);
   const candidate=fitRecipe(reference,goal,t=>score(sumNutrition([...others,t])));
   const totals=sumNutrition([...others,candidate.totals]),value=score(totals);
   if(value<bestScore-1e-12){bestScore=value;best={meal,candidate,totals};}
  }
  if(!best)break;
  best.meal.selected={...best.candidate,id:best.meal.selected.id};result.totals=best.totals;
 }
 result.totals=sumNutrition(result.meals.map(m=>m.selected.totals));
 result.difference=Object.fromEntries(KEYS.map(k=>[k,result.totals[k]-result.current.macros[k]]));
 result.status=valid(result.totals,goal)?'READY':'SELECTION_UNRESOLVED';
 if(result.status!=='READY')result.notice='NO_FEASIBLE_PORTIONS';else delete result.notice;
 return result;
}
module.exports={buildWeeklyMenu,chooseWeekly,valid,weekOf};
