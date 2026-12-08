'use strict';
const {calculatePortion}=require('./catalog/portions.cjs');
const {sumNutrition}=require('./catalog/nutrition.cjs');
const {foodUseFor}=require('./catalog/usage.cjs');
const {requireValue}=require('./values.cjs');
const KEYS=['kcal','proteinG','carbsG','fatG'];
// Culinary templates, not nutritional prescriptions. Quantities are editable
// serving suggestions; all totals come from versioned foods and calculatePortion.
const recipes=[
 {id:'oats-yogurt-banana',meals:['BREAKFAST'],name:['Avena con yogur y plátano','Oats with yogurt and banana'],ingredients:[[173904,45],[170894,200],[173944,100]],steps:[['Pesa la avena seca. Cuécela con agua hasta que esté suave y deja enfriar un poco.','Weigh the oats dry. Cook with water until soft and let cool slightly.'],['Añade el yogur y el plátano pelado en rodajas.','Add the yogurt and sliced peeled banana.']]},
 {id:'yogurt-berries-almonds',meals:['BREAKFAST','SNACK'],name:['Yogur con fresas y almendras','Yogurt with strawberries and almonds'],ingredients:[[170894,200],[167762,150],[170567,20]],steps:[['Lava las fresas, retira los tallos y pesa la parte comestible.','Wash and hull the strawberries; weigh the edible portion.'],['Sirve sobre el yogur y añade las almendras troceadas.','Serve over the yogurt and add chopped almonds.']]},
 {id:'eggs-toast-avocado',meals:['BREAKFAST'],name:['Tostada con huevo duro y aguacate','Toast with hard-boiled egg and avocado'],ingredients:[[173424,100],[172688,70],[171705,50]],steps:[['Tuesta el pan sin añadir grasa. Pesa el huevo ya cocido y sin cáscara.','Toast the bread without adding fat. Weigh the cooked, peeled egg.'],['Reparte el aguacate y el huevo en rodajas sobre el pan.','Spread avocado and sliced egg over the bread.']]},
 {id:'yogurt-blueberries-walnuts',meals:['BREAKFAST','SNACK'],name:['Yogur con arándanos y nueces','Yogurt with blueberries and walnuts'],ingredients:[[170894,200],[171711,120],[170187,15]],steps:[['Lava los arándanos y pesa las nueces sin cáscara.','Wash the blueberries and weigh the shelled walnuts.'],['Combina con el yogur.','Combine with yogurt.']]},
 {id:'chicken-rice-broccoli',meals:['LUNCH','DINNER'],name:['Pechuga de pollo con arroz y brócoli','Chicken breast with rice and broccoli'],ingredients:[[171477,160],[168877,70],[170379,null],[171413,10]],steps:[['Pesa el arroz seco y cuécelo en agua. Prepara el brócoli al vapor.','Weigh the rice dry and cook it in water. Steam the broccoli.'],['Usa pechuga sin piel ya asada y pesa la cantidad cocida indicada.','Use already roasted skinless breast and weigh the indicated cooked amount.'],['Sirve junto al arroz y el brócoli; reparte únicamente el aceite indicado.','Serve with rice and broccoli; use only the specified oil.']]},
 {id:'thigh-rice-broccoli',meals:['LUNCH','DINNER'],name:['Muslo de pollo con arroz y brócoli','Chicken thigh with rice and broccoli'],ingredients:[[172388,160],[168877,70],[170379,null],[171413,5]],steps:[['Pesa el arroz seco y cuécelo en agua; cocina el brócoli al vapor.','Weigh the rice dry and cook in water; steam the broccoli.'],['Usa muslo asado sin piel ni hueso, pesado después de cocinar. Sirve con el arroz y el aceite indicado.','Use roasted skinless, boneless thigh, weighed after cooking. Serve with rice and the indicated oil.']]},
 {id:'tilapia-rice-avocado',meals:['LUNCH','DINNER'],name:['Tilapia con arroz y aguacate','Tilapia with rice and avocado'],ingredients:[[175177,180],[168877,70],[171705,60]],steps:[['Pesa el arroz seco y cuécelo en agua.','Weigh the rice dry and cook it in water.'],['Usa tilapia cocida con calor seco, sin aceite adicional; pesa la porción cocida. Sirve con arroz y aguacate sin piel ni hueso.','Use tilapia cooked with dry heat without added oil; weigh the cooked portion. Serve with rice and peeled, pitted avocado.']]},
 {id:'salmon-pasta-tomato',meals:['LUNCH','DINNER'],name:['Salmón con pasta y tomate','Salmon with pasta and tomato'],ingredients:[[175168,150],[169736,75],[170457,null],[171413,5]],steps:[['Pesa la pasta seca y cuécela en agua. Trocea el tomate.','Weigh the pasta dry and cook in water. Chop the tomato.'],['Usa salmón del Atlántico de cultivo cocido con calor seco y pesa la porción cocida. Mezcla con pasta, tomate y el aceite indicado.','Use farmed Atlantic salmon cooked with dry heat and weigh the cooked portion. Combine with pasta, tomato and the specified oil.']]},
 {id:'sirloin-rice-spinach',meals:['LUNCH','DINNER'],name:['Filete de top sirloin con arroz y espinaca','Top sirloin filet with rice and spinach'],ingredients:[[174693,160],[169703,70],[168462,null],[171413,10]],steps:[['Pesa el arroz integral seco y cuécelo en agua. Cocina la espinaca sin grasa adicional.','Weigh brown rice dry and cook in water. Cook spinach without extra fat.'],['Usa el filete indicado, a la parrilla, sin hueso ni grasa separable. Pesa solo la parte magra cocida y sirve con el aceite medido.','Use the specified grilled filet, without bone or separable fat. Weigh only the cooked lean portion and serve with the measured oil.']]},
 {id:'ribeye-sweetpotato',meals:['LUNCH','DINNER'],name:['Ribeye magro con camote','Lean ribeye with sweet potato'],ingredients:[[171209,160],[168482,250],[170379,null]],steps:[['Pesa el camote crudo y hornéalo sin grasa añadida. Cocina el brócoli al vapor.','Weigh the sweet potato raw and bake without added fat. Steam the broccoli.'],['Usa ribeye sin hueso a la parrilla: pesa solo la parte magra cocida, excluyendo grasa separable. Sirve con camote y brócoli.','Use grilled boneless ribeye: weigh only the cooked lean portion, excluding separable fat. Serve with sweet potato and broccoli.']]},
 {id:'tuna-tortillas',meals:['LUNCH','DINNER'],name:['Tortillas con atún y aguacate','Tortillas with tuna and avocado'],ingredients:[[171986,150],[173241,3,'pieza'],[171705,60],[170457,null]],steps:[['Escurre el atún y pesa la porción escurrida. Calienta las tortillas sin grasa.','Drain the tuna and weigh the drained portion. Warm tortillas without fat.'],['Rellena con atún, aguacate y tomate.','Fill with tuna, avocado and tomato.']]},
 {id:'lentils-quinoa',meals:['LUNCH','DINNER'],name:['Lentejas con quinoa y tomate','Lentils with quinoa and tomato'],ingredients:[[172421,200],[168917,150],[170457,null],[171413,10]],steps:[['Usa lentejas y quinoa ya cocidas; pésalas cocidas y caliéntalas con un poco de agua.','Use already cooked lentils and quinoa; weigh them cooked and warm with a little water.'],['Añade tomate picado y el aceite medido.','Add chopped tomato and the measured oil.']]},
 {id:'yogurt-banana-peanuts',meals:['SNACK'],name:['Yogur con plátano y cacahuates','Yogurt with banana and peanuts'],ingredients:[[170894,170],[173944,100],[173806,15]],steps:[['Pesa el plátano sin piel. Mezcla con yogur y cacahuates sin sal.','Weigh the peeled banana. Mix with yogurt and unsalted peanuts.']]}
];
const MEALS=['BREAKFAST','LUNCH','DINNER','SNACK'];
function generateDailyMenu({items,foods,current,actorId,choices={}}){
 requireValue(Array.isArray(items)&&Array.isArray(foods),'INVALID_MENU_INPUT');
 if(!current)return {status:'TARGET_REQUIRED',meals:[],totals:null,current:null};
 requireValue(KEYS.every(k=>Number.isFinite(current.macros[k])&&current.macros[k]>=0),'INVALID_MENU_TARGET');
 const available=new Map(foods.map(f=>[f.foodId,f])),chosen=new Map();
 for(const item of items){const f=item.food,latest=available.get(f.foodId);
  if(item.selected&&latest&&latest.revision===f.revision&&foodUseFor(f,{actorUserId:actorId,ownerUserId:actorId,purpose:'AUTO_GENERATION'}).allowed&&f.source?.provenance?.provider==='USDA FoodData Central')chosen.set(f.foodId,item);
 }
 const candidates=[],missing=[];
 for(const recipe of recipes){
  const absent=recipe.ingredients.filter(([id])=>!chosen.has('usda:fdc:'+id)).map(([id])=>({foodId:'usda:fdc:'+id,name:available.get('usda:fdc:'+id)?.displayName??'USDA FDC '+id}));
  if(absent.length){missing.push({recipeId:recipe.id,name:recipe.name,meals:recipe.meals,foods:absent});continue;}
  for(const factor of [0.75,1,1.25,1.5]){
   const ingredients=recipe.ingredients.map(([id,grams,unit='g'])=>{
    const item=chosen.get('usda:fdc:'+id),food=item.food;
    const amount=grams===null?{kind:'UNWEIGHED',quantity:null,unit:null}:{kind:'MEASURED',quantity:unit==='g'?Math.round(grams*factor):Math.round(grams*factor*4)/4,unit};
    const portion=calculatePortion(food,{...amount,preparationState:food.preparationState,weighingBasis:food.weighingBasis});
    requireValue(portion.status==='CALCULATED','MENU_PORTION_UNAVAILABLE');
    return {food,amount,totals:portion.nutritionSnapshot,favorite:item.favorite};
   });
   const totals=sumNutrition(ingredients.map(i=>i.totals));
   candidates.push({id:recipe.id+'@'+factor,recipeId:recipe.id,name:recipe.name,meals:recipe.meals,steps:recipe.steps,factor,ingredients,totals});
  }
 }
 const options=Object.fromEntries(MEALS.map(meal=>[meal,candidates.filter(c=>c.meals.includes(meal))]));
 const chosenOptions={};
 requireValue(Object.keys(choices).every(k=>MEALS.includes(k)),'INVALID_MENU_CHOICE');
 for(const meal of MEALS){if(choices[meal]){const selected=options[meal].find(o=>o.id===choices[meal]);requireValue(selected,'MENU_CHOICE_NO_LONGER_AVAILABLE');chosenOptions[meal]=selected;}}
 // Rank bounded serving proposals against existing targets; never change targets
 // or claim exact agreement. A short beam keeps runtime bounded as options grow.
 const score=totals=>KEYS.reduce((s,k)=>s+Math.abs(totals[k]-current.macros[k])/Math.max(current.macros[k],1),0);
 let beam=[{selected:[],totals:{kcal:0,proteinG:0,carbsG:0,fatG:0}}];
 for(const meal of MEALS){const opts=chosenOptions[meal]?[chosenOptions[meal]]:options[meal];if(!opts.length)continue;
  const next=[];for(const state of beam)for(const option of opts){const totals=sumNutrition([state.totals,option.totals]);next.push({selected:[...state.selected,{meal,option}],totals});}
  // During construction, compare against a proportional intermediate target only
  // for ranking; it is not a prescribed meal split or a new nutritional rule.
  const fraction=(MEALS.indexOf(meal)+1)/MEALS.length;
  const rank=s=>KEYS.reduce((v,k)=>v+Math.abs(s.totals[k]-current.macros[k]*fraction)/Math.max(current.macros[k],1),0);
  next.sort((a,b)=>rank(a)-rank(b)||b.selected.reduce((n,x)=>n+x.option.ingredients.filter(i=>i.favorite).length,0)-a.selected.reduce((n,x)=>n+x.option.ingredients.filter(i=>i.favorite).length,0));beam=next.slice(0,60);
 }
 beam.sort((a,b)=>score(a.totals)-score(b.totals));const best=beam[0];
 const meals=MEALS.map(meal=>({meal,selected:best.selected.find(x=>x.meal===meal)?.option??null,options:options[meal],missing:missing.filter(m=>m.meals.includes(meal)).sort((a,b)=>a.foods.length-b.foods.length).slice(0,2)}));
 return {status:meals.every(m=>m.selected)?'READY':'INCOMPLETE',current,meals,totals:best.totals,difference:Object.fromEntries(KEYS.map(k=>[k,best.totals[k]-current.macros[k]])),excludedPersonal:items.filter(i=>i.selected&&i.food.source?.provenance?.provider!=='USDA FoodData Central').length};
}
module.exports={generateDailyMenu,recipes,MEALS};
