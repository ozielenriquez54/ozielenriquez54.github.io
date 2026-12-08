'use strict';
// Extracted from nutrika/index.html (source retained unchanged).
// Arithmetic, rounding and strategies preserved; DOM input moved to validated profile.
const round=Math.round;
const escapeHtml=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  var STRATEGIES = {
    bajar_grasa: {
      calFactor: 0.80,
      proteinPerKg: 2.2,
      fatPct: 0.25,
      text: 'Déficit calórico moderado (-20% de tu gasto energético total) para perder grasa de forma sostenible, con proteína alta (2.2 g/kg) para preservar tu masa muscular durante el déficit. Combínalo con entrenamiento de fuerza 3-4 veces por semana para proteger el músculo mientras bajas de peso.'
    },
    ganar_musculo: {
      calFactor: 1.10,
      proteinPerKg: 2.0,
      fatPct: 0.25,
      text: 'Superávit calórico moderado (+10% de tu gasto energético total) con proteína alta (2.0 g/kg) para maximizar la síntesis de proteína muscular minimizando la ganancia de grasa. Prioriza entrenamiento de fuerza progresivo (aumentar peso o repeticiones semana a semana) para que el excedente calórico se traduzca en músculo.'
    },
    mantenimiento: {
      calFactor: 1.0,
      proteinPerKg: 1.8,
      fatPct: 0.30,
      text: 'Calorías en mantenimiento (igual a tu gasto energético total estimado) con macros balanceados para sostener tu composición corporal actual. Ajusta cada 2-3 semanas según cómo evolucione tu peso.'
    }
  };

  function calcTargets(profile){
    var {sexo, edad, peso, estatura, actividad, goal, pesoObjetivo} = profile;
    var bmr = sexo === 'm'
      ? (10*peso + 6.25*estatura - 5*edad + 5)
      : (10*peso + 6.25*estatura - 5*edad - 161);
    var tdee = bmr * actividad;
    var strat = STRATEGIES[goal];
    var calories = tdee * strat.calFactor;

    // Si hay más de 10 kg de diferencia con el peso objetivo, calculamos la
    // proteína sobre el peso meta en vez del peso actual: pedirle a alguien
    // con exceso de grasa importante que coma proteína en función de su peso
    // total sobreestima la necesidad real (esa grasa de más no requiere
    // proteína), y el peso objetivo es una mejor referencia de su masa magra.
    var proteinBasisWeight = peso;
    var proteinNote = '';
    if(pesoObjetivo > 0 && (peso - pesoObjetivo) > 10){
      proteinBasisWeight = pesoObjetivo;
      proteinNote = ' Como tienes más de 10 kg de diferencia con tu peso objetivo ('+pesoObjetivo+' kg), tu proteína se calculó sobre ese peso meta en vez de tu peso actual — así evitamos pedirte una cantidad poco realista basada en exceso de grasa. El coach puede ajustarla manualmente si lo prefiere.';
    }

    var proteinG = strat.proteinPerKg * proteinBasisWeight;
    var fatG = (calories * strat.fatPct) / 9;
    var carbG = Math.max(0, (calories - proteinG*4 - fatG*9) / 4);

    return {
      goal: goal,
      kcal: round(calories),
      p: round(proteinG),
      c: round(carbG),
      f: round(fatG),
      tdee: round(tdee),
      text: strat.text + proteinNote
    };
  }

  /* ============ ACTION PLAN (reverse dieting + training) ============ */
  function distributeMacros(kcalTarget, proteinG, fatPct){
    var fatG = (kcalTarget * fatPct) / 9;
    var carbG = Math.max(0, (kcalTarget - proteinG*4 - fatG*9) / 4);
    return { kcal: round(kcalTarget), p: round(proteinG), c: round(carbG), f: round(fatG) };
  }

  function calcPlan(targets, weeksGoal, peso){
    var goal = targets.goal;
    var tdee = targets.tdee;
    var fatPct = STRATEGIES[goal].fatPct;
    var phases = [];
    var weeklyTimeline = null;
    var phase1Timeline = null;

    if(goal === 'bajar_grasa'){
      // Diet breaks: 3 semanas de déficit + 1 semana a mantenimiento (protege metabolismo y adherencia)
      var breakCycle = 4;
      var p1 = [];
      for(var w1=1; w1<=weeksGoal; w1++){
        var isBreak = (w1 % breakCycle === 0);
        var kcalWeek = isBreak ? tdee : targets.kcal;
        var m1 = distributeMacros(kcalWeek, targets.p, fatPct);
        p1.push({ week:w1, kcal:m1.kcal, p:m1.p, c:m1.c, f:m1.f, isBreak:isBreak });
      }
      phase1Timeline = p1;
      var breakCount = p1.filter(function(x){ return x.isBreak; }).length;

      phases.push({
        name: 'Fase 1 · Déficit con pausas de dieta',
        weeks: weeksGoal,
        kcal: targets.kcal,
        desc: 'Déficit del 20% sobre tu gasto energético total ('+tdee+' kcal de mantenimiento). Ritmo esperado de pérdida: 0.5–0.7% de tu peso corporal por semana (~'+(peso*0.005).toFixed(1)+'–'+(peso*0.007).toFixed(1)+' kg/semana) en semanas de déficit. Cada 3 semanas de déficit, 1 semana completa a mantenimiento ('+breakCount+' pausa'+(breakCount===1?'':'s')+' en tu plan) — protege tu tasa metabólica, tus hormonas y baja el riesgo de abandonar la dieta. La proteína se mantiene alta todo el tiempo, incluidas las pausas.'
      });

      var reverseWeeks = Math.max(4, Math.ceil(weeksGoal/2));
      var stepKcal = Math.max(25, Math.ceil((tdee - targets.kcal) / reverseWeeks));
      var timeline = [];
      var current = targets.kcal;
      for(var w=1; w<=reverseWeeks; w++){
        current = Math.min(tdee, current + stepKcal);
        var m2 = distributeMacros(current, targets.p, fatPct);
        timeline.push({week:w, kcal:m2.kcal, p:m2.p, c:m2.c, f:m2.f});
        if(current >= tdee) break;
      }
      phases.push({
        name: 'Fase 2 · Reverse diet',
        weeks: timeline.length,
        kcal: tdee,
        desc: 'Sube tus calorías poco a poco (sobre todo carbohidratos; la proteína no cambia) hasta volver a tu mantenimiento ('+tdee+' kcal). Esto protege tu metabolismo y tus hormonas después del déficit y evita el efecto rebote. Súbele solo si tu promedio semanal de peso se mantiene estable o baja; si sube, quédate una semana más antes de aumentar de nuevo — tu registro diario te lo indica automáticamente comparando tu promedio semanal real.'
      });
      weeklyTimeline = timeline;
    } else if(goal === 'ganar_musculo'){
      var breakEvery = 7;
      phases.push({
        name: 'Fase 1 · Superávit magro',
        weeks: weeksGoal,
        kcal: targets.kcal,
        desc: 'Superávit del 10% sobre tu gasto energético ('+tdee+' kcal de mantenimiento). Ritmo esperado de ganancia: 0.25–0.5% de tu peso corporal por semana. Si subes más rápido, probablemente sea sobre todo grasa — vale la pena bajar el superávit.'
      });
      phases.push({
        name: 'Fase 2 · Pausas de mantenimiento',
        weeks: null,
        kcal: tdee,
        desc: 'Cada '+breakEvery+' semanas de superávit, toma 1-2 semanas a mantenimiento ('+tdee+' kcal). Te da un respiro mental y hormonal, y evita acumular grasa innecesaria en bulks largos. Con tu meta de '+escapeHtml(weeksGoal)+' semanas, planea tu primera pausa alrededor de la semana '+Math.min(breakEvery, weeksGoal)+'.'
      });
    } else {
      phases.push({
        name: 'Fase única · Consolidación de hábitos',
        weeks: weeksGoal,
        kcal: targets.kcal,
        desc: 'Mantente en tus calorías de mantenimiento ('+tdee+' kcal) y enfócate en la consistencia: cumplir tus macros, entrenar tus días planeados y dormir bien. Revisa tu progreso cada 2 semanas y ajusta solo si tu peso se mueve de forma sostenida en una dirección.'
      });
    }

    return { phases: phases, weeklyTimeline: weeklyTimeline, phase1Timeline: phase1Timeline };
  }

  function calcGoalTimeline(goal, peso, pesoObjetivo, grasaActual, grasaObjetivo){
    var targetWeight = null;
    if(pesoObjetivo && pesoObjetivo > 0){
      targetWeight = pesoObjetivo;
    } else if(grasaActual > 0 && grasaObjetivo > 0 && grasaActual < 70 && grasaObjetivo < 70){
      var leanMass = peso * (1 - grasaActual/100);
      targetWeight = leanMass / (1 - grasaObjetivo/100);
    }
    if(!targetWeight) return null;

    var diff = targetWeight - peso;
    if(Math.abs(diff) < 0.1){
      return { targetWeight: Math.round(targetWeight*10)/10, diffKg: 0, weeksLow: 0, weeksHigh: 0, sameWeight: true };
    }

    var rateLow, rateHigh;
    if(goal === 'bajar_grasa'){ rateLow = 0.005; rateHigh = 0.007; }
    else if(goal === 'ganar_musculo'){ rateLow = 0.0025; rateHigh = 0.005; }
    else { rateLow = 0.003; rateHigh = 0.005; }

    var weeksFast = Math.abs(diff) / (peso * rateHigh);
    var weeksSlow = Math.abs(diff) / (peso * rateLow);

    // Con pausas de dieta (1 de cada 4 semanas a mantenimiento), el calendario real se alarga ~33%
    var includesBreaks = false;
    if(goal === 'bajar_grasa'){
      weeksFast = weeksFast * (4/3);
      weeksSlow = weeksSlow * (4/3);
      includesBreaks = true;
    }

    return {
      targetWeight: Math.round(targetWeight*10)/10,
      diffKg: Math.round(diff*10)/10,
      weeksLow: Math.ceil(weeksFast),
      weeksHigh: Math.ceil(weeksSlow),
      includesBreaks: includesBreaks
    };
  }


module.exports={calcTargets,distributeMacros,calcPlan,calcGoalTimeline};
