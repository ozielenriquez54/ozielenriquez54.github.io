(function(root){
  'use strict';
  // Textos de la experiencia del cliente Twogramms (shell + pantalla de inicio).
  // Español completo. Inglés: estas piezas y el diario (Alimentación); el formulario
  // de seguimiento, el detalle de macros y la autenticación siguen solo en español.
  const STRINGS={
    es:{
      'progress.date':'Fecha de Progreso','progress.backToday':'Volver a hoy','progress.daySummary':'Resumen del día','progress.dayGoal':'Objetivo de este día','progress.noDayGoal':'No hay un objetivo vinculado a este día.','progress.noDayIntake':'No hay alimentos registrados en este día.','progress.dayTasks':'Registros de este día',
      'nav.today':'Hoy','nav.food':'Diario','nav.foods':'Mis alimentos','nav.menu':'Mi menú','nav.progress':'Progreso','nav.plan':'Mi plan',
      'foods.loading':'Verificando catálogo y acceso…','menu.pending':'Pendiente: el generador de menús todavía no está conectado. Puedes registrar tus alimentos libremente en Diario.',
      'shell.logout':'Cerrar sesión','shell.pilot':'Piloto','shell.preview':'Vista previa','shell.lang':'English',
      'shell.partial':'',
      'auth.title':'Entra a tu seguimiento','auth.email':'Correo','auth.password':'Contraseña','auth.login':'Iniciar sesión',
      'auth.magic':'Enviar Magic Link','auth.recover':'Recuperar contraseña','auth.newPassword':'Nueva contraseña','auth.savePassword':'Guardar contraseña',
      'log.title':'Peso y hábitos','log.close':'Cerrar',
      'greet.morning':'Buenos días','greet.afternoon':'Buenas tardes','greet.evening':'Buenas noches',
      'today.goalTitle':'Tu objetivo de hoy','today.prescribed':'Prescrito por tu coach','today.kcalLeft':'kcal restantes','today.kcalOver':'kcal por encima',
      'today.consumed':'consumidas','today.of':'de','today.noGoal':'Tu coach todavía no ha asignado tus calorías y macros.',
      'today.noIntake':'Aún no hay alimentos registrados hoy.','today.intakeUnavailable':'El registro de consumo todavía no está conectado para tu gimnasio.',
      'macro.protein':'Proteína','macro.carbs':'Carbohidratos','macro.fat':'Grasas','macro.kcal':'Calorías',
      'weight.title':'Peso','weight.current':'Actual','weight.first':'Hace 30 días','weight.firstRecord':'Primer registro (30 días)','weight.goal':'Meta',
      'weight.goalPending':'Pendiente','weight.goalNote':'La meta viene de Mi plan. El peso actual proviene del seguimiento diario.',
      'weight.empty':'Registra tu peso para empezar a ver tu tendencia.','weight.unavailable':'El registro de peso todavía no está conectado para tu gimnasio.',
      'actions.title':'Registro rápido','actions.food':'Registrar comida','actions.weight':'Registrar peso','actions.habits':'Registrar hábitos','actions.unavailable':'No disponible todavía',
      'tasks.title':'Registros de hoy','tasks.weight':'Peso','tasks.habits':'Hábitos','tasks.food':'Alimentación',
      'tasks.done':'Hecho','tasks.partial':'En progreso','tasks.pending':'Pendiente','tasks.unavailable':'No conectado',
      'tasks.allDone':'Registro completo. El cumplimiento nutricional se evalúa por separado.','tasks.count':'{n} de {total} registros completos',
      'tasks.weightDone':'{v} kg registrados','tasks.weightTodo':'Por la mañana, después de ir al baño, sin ropa.',
      'tasks.habitsDone':'{n} de {total} cumplidos','tasks.habitsTodo':'Agua, pasos, sueño, estrés y entrenamiento',
      'tasks.foodOpen':'Día abierto · ciérralo en Alimentación','tasks.foodClosed':'Día cerrado','tasks.foodTodo':'Agrega lo que comas en tu diario',
      'tasks.adherent':'Dentro de tu objetivo','tasks.notAdherent':'Fuera de tu objetivo',
      'food.heading':'Diario',
      'meal.breakfast':'Desayuno','meal.lunch':'Comida','meal.dinner':'Cena','meal.snacks':'Snacks','meal.other':'Sin comida asignada',
      'meal.otherNote':'Registros guardados antes de separar por comidas. Se conservan tal cual.',
      'diary.date':'Fecha del diario','diary.prevDay':'Día anterior','diary.nextDay':'Día siguiente','diary.open':'Día abierto','diary.closed':'Día cerrado',
      'diary.consumed':'Consumido','diary.kcalLeft':'Restan {n} kcal','diary.kcalOver':'{n} kcal por encima','diary.gLeft':'Restan {n} g','diary.gOver':'{n} g por encima',
      'diary.noGoal':'Tu coach todavía no ha asignado tus macros; se muestra solo lo consumido.',
      'diary.mealEmpty':'Sin alimentos registrados.','diary.add':'Agregar alimento','diary.editEntry':'Editar {name}',
      'diary.unweighed':'sin pesar','diary.unweighedFood':'Verdura sin pesar · no contabiliza','diary.perRef':'{ref} · {kcal} kcal',
      'diary.accessError':'No se pudo verificar el acceso al diario.','diary.notConfirmed':'No se confirmó el cambio; vuelve a consultar el día.','diary.reload':'Volver a consultar el día',
      'diary.closeTitle':'Cerrar el día','diary.closeNote':'Ciérralo cuando hayas registrado todo lo que comiste. Podrás reabrirlo para corregir.',
      'diary.confirmZero':'Confirmo explícitamente que el consumo de este día fue cero','diary.closeDay':'Cerrar día','diary.zeroRequired':'Confirma que el consumo fue realmente cero.',
      'diary.closedTitle':'Día cerrado','diary.closedNote':'Para agregar, editar o quitar alimentos, reabre el día.','diary.reopen':'Reabrir día para editar',
      'diary.addTo':'Agregar a {meal}','diary.meal':'Comida','diary.search':'Buscar alimento','diary.noMatches':'Sin coincidencias en el catálogo.','diary.moreResults':'{n} resultados más; afina la búsqueda.',
      'diary.personal':'Personal','diary.personalPending':'Alimento personal pendiente de validar; solo tu cuenta puede usarlo.',
      'diary.quantity':'Cantidad','diary.addButton':'Agregar','diary.checkAmount':'Revisa alimento y cantidad.','diary.addNotConfirmed':'No se confirmó el registro. Consulta el día antes de reintentar.',
      'diary.saveAmount':'Guardar cantidad','diary.newAmount':'Nueva cantidad de {name}','diary.positiveAmount':'Introduce una cantidad positiva.','diary.remove':'Eliminar alimento',
      'diary.unweighedEdit':'Este alimento se registra sin pesar; no tiene cantidad que editar.',
      'diary.personalAdd':'¿No está? Agregar alimento personal','diary.personalSave':'Guardar alimento personal','diary.personalName':'Nombre del alimento','diary.personalProfile':'Tipo de alimento',
      'diary.personalRefQty':'Cantidad de referencia de etiqueta','diary.personalRefUnit':'Unidad de referencia','diary.personalSource':'Origen de los datos','diary.personalReference':'Referencia o producto (requerida para datos manuales)',
      'diary.proteinG':'Proteína (g)','diary.carbsG':'Carbohidratos (g)','diary.fatG':'Grasa (g)',
      'diary.personalHelp':'Los macros son para la cantidad/unidad de referencia. Proteína animal: peso cocido; avena/arroz: peso seco. Aceites, salsas y aderezos se registran medidos, nunca como verdura.',
      'diary.personalVegetable':'VEGETABLE_ZERO: no pide cantidad y aporta cero al diario. No uses esta opción con aceite, salsa o aderezo.',
      'diary.personalError':'No se guardó. Revisa nombre, referencia y macros. Para compartir una etiqueta, indica marca y selecciona Etiqueta y Tal como se vende.',
      'profile.asSold':'Producto como se vende','profile.cookedProtein':'Proteína animal pesada cocida','profile.dry':'Alimento pesado seco/crudo','profile.vegetableZero':'Verdura simple sin añadidos (no contabiliza)',
      'source.label':'Datos de etiqueta nutricional','source.manual':'Datos manuales pendientes de validar',
      'unit.pieza':'pieza','unit.porcion':'porción','unit.taza':'taza','unit.cucharada':'cucharada','unit.cucharadita':'cucharadita',
      'food.title':'Alimentación de hoy','food.unavailable':'El diario alimenticio todavía no está habilitado para tu gimnasio. Desde aquí no se guarda nada.',
      'week.evaluatedOne':'{n} de 1 día evaluado','week.evaluated':'{n} de {total} días evaluados','week.title':'Tu semana','week.sub':'Últimos 7 días, incluido hoy.','week.adherence':'Días dentro de tu objetivo','week.adherenceNote':'{n} días con alimentación completa; los días sin registro no cuentan como incumplimiento',
      'week.noGoal':'Sin objetivo de macros vigente','week.avgWeight':'Peso promedio','week.vsPrev':'{d} kg vs. semana anterior','week.lastRecord':'Último registro: {v} kg','week.noWeight':'Sin registros esta semana',
      'week.habits':'Hábitos registrados','week.habitsNote':'{p}% de los hábitos marcados como cumplidos','week.noHabits':'Sin hábitos marcados','week.days':'{n}/7 días',
      'week.streak':'Racha de registro','week.streakNote':'Días seguidos con al menos un registro','week.day':'día','week.dayPlural':'días','week.detail':'Ver resumen semanal detallado',
      'progress.title':'Tendencia de peso','progress.sub':'Últimos 30 días.','progress.daily':'Peso diario','progress.avg':'Promedio móvil de 7 días (más confiable que un solo día)',
      'progress.needTwo':'Registra tu peso al menos dos días para ver tu tendencia.','progress.habits':'Hábitos cumplidos','progress.habitsSub':'% de los días registrados en que marcaste cada hábito como cumplido.',
      'progress.noHabits':'Aún no hay hábitos registrados en los últimos 30 días.','progress.unavailable':'Tu progreso aparecerá aquí cuando el seguimiento esté conectado para tu gimnasio.',
      'history.title':'Historial','history.sub':'Últimos 14 días. Toca «Ver» para revisar o corregir un día.','history.view':'Ver','history.none':'Sin registro','history.open':'Día abierto · no evaluable',
      'history.in':'dentro de objetivo','history.out':'fuera de objetivo','history.noGoal':'sin objetivo','history.habits':'{n}/{total} hábitos','history.noHabits':'Hábitos —',
      'habit.waterLiters':'Agua','habit.steps':'Pasos','habit.sleepHours':'Sueño','habit.sleepQuality':'Calidad de sueño','habit.stress':'Manejo de estrés','habit.training':'Entrenamiento',
      'plan.title':'Mi plan','plan.kcalDay':'kcal al día','plan.prescription':'Prescripción vigente','plan.since':'Vigente desde {d} · revisión {r}','plan.noPrescription':'Tu coach todavía no ha asignado una prescripción.',
      'plan.gym':'Gimnasio','plan.detail':'Detalle y vigencia','plan.pendingTitle':'Próximamente en tu plan','plan.pending':'Pendiente de conexión',
      'plan.goal':'Objetivo físico','plan.goalNote':'Peso meta, fecha objetivo y plan de fases.','plan.photos':'Fotos de progreso','plan.photosNote':'Frente, lado y espalda para comparar tu avance.',
      'plan.menus':'Menús y recetas','plan.menusNote':'Comidas sugeridas que cumplen tus macros.',
      'state.retry':'Reintentar','state.loading':'Cargando…','state.error':'No se pudo cargar esta información. Vuelve a intentarlo en unos momentos.'
    },
    en:{
      'progress.date':'Progress date','progress.backToday':'Back to today','progress.daySummary':'Day summary','progress.dayGoal':'Target for this day','progress.noDayGoal':'No target is linked to this day.','progress.noDayIntake':'No food logged on this day.','progress.dayTasks':'Logs for this day',
      'nav.today':'Today','nav.food':'Diary','nav.foods':'My foods','nav.menu':'My menu','foods.loading':'Checking catalog and access?','menu.pending':'Pending: the menu generator is not connected yet. You can freely log foods in Diary.','nav.progress':'Progress','nav.plan':'My plan',
      'shell.logout':'Sign out','shell.pilot':'Pilot','shell.preview':'Preview','shell.lang':'Español',
      'shell.partial':'English translation is partial: the tracking form, macros detail and sign-in remain in Spanish.',
      'auth.title':'Sign in to your tracking','auth.email':'Email','auth.password':'Password','auth.login':'Sign in',
      'auth.magic':'Send Magic Link','auth.recover':'Reset password','auth.newPassword':'New password','auth.savePassword':'Save password',
      'log.title':'Weight and habits','log.close':'Close',
      'greet.morning':'Good morning','greet.afternoon':'Good afternoon','greet.evening':'Good evening',
      'today.goalTitle':'Today’s target','today.prescribed':'Prescribed by your coach','today.kcalLeft':'kcal left','today.kcalOver':'kcal over',
      'today.consumed':'eaten','today.of':'of','today.noGoal':'Your coach has not assigned your calories and macros yet.',
      'today.noIntake':'No food logged today yet.','today.intakeUnavailable':'Intake logging is not connected for your gym yet.',
      'macro.protein':'Protein','macro.carbs':'Carbs','macro.fat':'Fat','macro.kcal':'Calories',
      'weight.title':'Weight','weight.current':'Current','weight.first':'30 days ago','weight.firstRecord':'First record (30 days)','weight.goal':'Goal',
      'weight.goalPending':'Pending','weight.goalNote':'Your goal comes from My plan. Current weight comes from daily logs.',
      'weight.empty':'Log your weight to start seeing your trend.','weight.unavailable':'Weight logging is not connected for your gym yet.',
      'actions.title':'Quick log','actions.food':'Log food','actions.weight':'Log weight','actions.habits':'Log habits','actions.unavailable':'Not available yet',
      'tasks.title':'Today’s check-in','tasks.weight':'Weight','tasks.habits':'Habits','tasks.food':'Food',
      'tasks.done':'Done','tasks.partial':'In progress','tasks.pending':'To do','tasks.unavailable':'Not connected',
      'tasks.allDone':'Logging complete. Nutrition goals are evaluated separately.','tasks.count':'{n} of {total} logged',
      'tasks.weightDone':'{v} lb logged','tasks.weightTodo':'In the morning, after the bathroom, without clothes.',
      'tasks.habitsDone':'{n} of {total} met','tasks.habitsTodo':'Water, steps, sleep, stress and training',
      'tasks.foodOpen':'Day open · close it in Food','tasks.foodClosed':'Day closed','tasks.foodTodo':'Add what you eat to your log',
      'tasks.adherent':'On target','tasks.notAdherent':'Off target',
      'food.heading':'Diary',
      'meal.breakfast':'Breakfast','meal.lunch':'Lunch','meal.dinner':'Dinner','meal.snacks':'Snacks','meal.other':'No meal assigned',
      'meal.otherNote':'Entries saved before meals were separated. They are kept as they are.',
      'diary.date':'Log date','diary.prevDay':'Previous day','diary.nextDay':'Next day','diary.open':'Day open','diary.closed':'Day closed',
      'diary.consumed':'Eaten','diary.kcalLeft':'{n} kcal left','diary.kcalOver':'{n} kcal over','diary.gLeft':'{n} g left','diary.gOver':'{n} g over',
      'diary.noGoal':'Your coach has not assigned your macros yet; only what you ate is shown.',
      'diary.mealEmpty':'No foods logged.','diary.add':'Add food','diary.editEntry':'Edit {name}',
      'diary.unweighed':'not weighed','diary.unweighedFood':'Unweighed vegetable · not counted','diary.perRef':'{ref} · {kcal} kcal',
      'diary.accessError':'Access to the food log could not be verified.','diary.notConfirmed':'The change was not confirmed; check the day again.','diary.reload':'Check the day again',
      'diary.closeTitle':'Close the day','diary.closeNote':'Close it once you have logged everything you ate. You can reopen it to fix things.',
      'diary.confirmZero':'I explicitly confirm that I ate nothing this day','diary.closeDay':'Close day','diary.zeroRequired':'Confirm that intake really was zero.',
      'diary.closedTitle':'Day closed','diary.closedNote':'To add, edit or remove foods, reopen the day.','diary.reopen':'Reopen day to edit',
      'diary.addTo':'Add to {meal}','diary.meal':'Meal','diary.search':'Search food','diary.noMatches':'No matches in the catalog.','diary.moreResults':'{n} more results; refine your search.',
      'diary.personal':'Personal','diary.personalPending':'Personal food pending validation; only your account can use it.',
      'diary.quantity':'Amount','diary.addButton':'Add','diary.checkAmount':'Check the food and amount.','diary.addNotConfirmed':'The entry was not confirmed. Check the day before retrying.',
      'diary.saveAmount':'Save amount','diary.newAmount':'New amount of {name}','diary.positiveAmount':'Enter a positive amount.','diary.remove':'Remove food',
      'diary.unweighedEdit':'This food is logged without weighing; there is no amount to edit.',
      'diary.personalAdd':'Not listed? Add a personal food','diary.personalSave':'Save personal food','diary.personalName':'Food name','diary.personalProfile':'Food type',
      'diary.personalRefQty':'Label reference amount','diary.personalRefUnit':'Reference unit','diary.personalSource':'Data source','diary.personalReference':'Reference or product (required for manual data)',
      'diary.proteinG':'Protein (g)','diary.carbsG':'Carbs (g)','diary.fatG':'Fat (g)',
      'diary.personalHelp':'Macros are for the reference amount/unit. Animal protein: cooked weight; oats/rice: dry weight. Oils, sauces and dressings are logged measured, never as vegetables.',
      'diary.personalVegetable':'VEGETABLE_ZERO: no amount needed and it adds zero to the log. Do not use it for oil, sauce or dressing.',
      'diary.personalError':'Not saved. Check name, reference and macros. To share a label, enter the brand and choose Label and As sold.',
      'profile.asSold':'Product as sold','profile.cookedProtein':'Animal protein weighed cooked','profile.dry':'Food weighed dry/raw','profile.vegetableZero':'Plain vegetable, nothing added (not counted)',
      'source.label':'Nutrition label data','source.manual':'Manual data pending validation',
      'unit.pieza':'piece','unit.porcion':'serving','unit.taza':'cup','unit.cucharada':'tablespoon','unit.cucharadita':'teaspoon',
      'food.title':'Today’s food','food.unavailable':'The food log is not enabled for your gym yet. Nothing is saved from here.',
      'week.evaluatedOne':'{n} of 1 day evaluated','week.evaluated':'{n} of {total} days evaluated','week.title':'Your week','week.sub':'Last 7 days, including today.','week.adherence':'Days on target','week.adherenceNote':'{n} complete food days; days without logs never count as misses',
      'week.noGoal':'No active macro target','week.avgWeight':'Average weight','week.vsPrev':'{d} lb vs. previous week','week.lastRecord':'Last record: {v} lb','week.noWeight':'No records this week',
      'week.habits':'Habits logged','week.habitsNote':'{p}% of marked habits met','week.noHabits':'No habits marked','week.days':'{n}/7 days',
      'week.streak':'Logging streak','week.streakNote':'Consecutive days with at least one log','week.day':'day','week.dayPlural':'days','week.detail':'Show detailed weekly summary',
      'progress.title':'Weight trend','progress.sub':'Last 30 days.','progress.daily':'Daily weight','progress.avg':'7-day moving average (more reliable than a single day)',
      'progress.needTwo':'Log your weight on at least two days to see your trend.','progress.habits':'Habits met','progress.habitsSub':'% of logged days you marked each habit as met.',
      'progress.noHabits':'No habits logged in the last 30 days.','progress.unavailable':'Your progress will show here once tracking is connected for your gym.',
      'history.title':'History','history.sub':'Last 14 days. Tap “View” to review or fix a day.','history.view':'View','history.none':'No log','history.open':'Day open · not evaluated',
      'history.in':'on target','history.out':'off target','history.noGoal':'no target','history.habits':'{n}/{total} habits','history.noHabits':'Habits —',
      'habit.waterLiters':'Water','habit.steps':'Steps','habit.sleepHours':'Sleep','habit.sleepQuality':'Sleep quality','habit.stress':'Stress management','habit.training':'Training',
      'plan.title':'My plan','plan.kcalDay':'kcal per day','plan.prescription':'Current prescription','plan.since':'Active since {d} · revision {r}','plan.noPrescription':'Your coach has not assigned a prescription yet.',
      'plan.gym':'Gym','plan.detail':'Details and validity','plan.pendingTitle':'Coming to your plan','plan.pending':'Pending connection',
      'plan.goal':'Physical goal','plan.goalNote':'Goal weight, target date and phase plan.','plan.photos':'Progress photos','plan.photosNote':'Front, side and back to compare your progress.',
      'plan.menus':'Menus and recipes','plan.menusNote':'Suggested meals that fit your macros.',
      'state.retry':'Retry','state.loading':'Loading…','state.error':'This information could not be loaded. Please try again shortly.'
    }
  };
  const KEY='twogramms-lang';
  function getLang(){try{const v=root.localStorage?.getItem(KEY);if(v==='en'||v==='es')return v;}catch{}return 'es';}
  function setLang(lang){try{root.localStorage?.setItem(KEY,lang==='en'?'en':'es');}catch{}}
  function t(key,vars={},lang=getLang()){
    const s=STRINGS[lang]?.[key]??STRINGS.es[key]??key;
    return s.replace(/\{(\w+)\}/g,(_,k)=>vars[k]===undefined?'{'+k+'}':String(vars[k]));
  }
  function locale(lang=getLang()){return lang==='en'?'en-US':'es-MX';}
 const units={kgToLb:v=>v/0.45359237,lbToKg:v=>v*0.45359237,litersToOz:v=>v/0.0295735295625,ozToLiters:v=>v*0.0295735295625,
  cmToFeet:v=>{const total=v/2.54,feet=Math.floor(total/12);return {feet,inches:total-feet*12};},feetToCm:(feet,inches)=>(feet*12+inches)*2.54};

  // Keep the original metric number until the displayed value is edited.
  units.body=(value,kind,lang=getLang())=>lang!=='en'?value:kind==='kg'?units.kgToLb(value):units.litersToOz(value);
  units.label=(kind,lang=getLang())=>lang!=='en'?kind:kind==='kg'?'lb':'fl oz';
  units.format=(value,kind,lang=getLang())=>units.body(value,kind,lang).toLocaleString(locale(lang),{maximumFractionDigits:1})+' '+units.label(kind,lang);
  units.factor=unit=>unit==='oz'?28.349523125:unit==='fl oz'?29.5735295625:unit==='lb'?0.45359237:1;
  units.bind=(input,initial,metric,unit)=>{
    let raw=initial,shown,scale;
    function read(){
      if(input.value===shown)return raw;
      if(input.value==='')return null;
      const n=Number(input.value);
      return metric==='L'&&scale==='fl oz'?units.ozToLiters(n):n*units.factor(scale);
    }
    function show(next){
      if(scale!==undefined)raw=read();
      scale=next;
      const value=metric==='L'&&next==='fl oz'?units.litersToOz(raw):raw/units.factor(next);
      input.value=raw==null?'':String(metric==='kg'||metric==='L'?Number(value.toFixed(1)):next===metric?raw:Number(value.toPrecision(8)));
      shown=input.value;
    }
    show(unit);
    return {read,show};
  };
  const api={STRINGS,t,getLang,setLang,locale,units};
  if(typeof module==='object'&&module.exports)module.exports=api;else root.PilotClientI18n=api;
})(typeof globalThis==='object'?globalThis:this);
