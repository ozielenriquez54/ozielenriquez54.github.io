'use strict';
const {requireValue}=require('./values.cjs');
const FIELDS=['sexo','edad','peso','estatura','actividad','goal','weeksGoal','pesoObjetivo'];
function exact(value,fields){requireValue(value&&Object.getPrototypeOf(value)===Object.prototype&&Object.keys(value).length===fields.length&&fields.every(k=>Object.hasOwn(value,k)),'INVALID_PROFILE_FIELDS');}
function validateProfile(value){
  exact(value,FIELDS);const p=structuredClone(value);
  requireValue(['m','f'].includes(p.sexo),'INVALID_SEX');
  for(const [key,min,max] of [['edad',14,90],['peso',30,250],['estatura',120,230],['weeksGoal',2,52]])requireValue(typeof p[key]==='number'&&Number.isFinite(p[key])&&p[key]>=min&&p[key]<=max,'INVALID_PROFILE_RANGE');
  requireValue(Number.isInteger(p.edad)&&Number.isInteger(p.weeksGoal),'INVALID_PROFILE_INTEGER');
  requireValue([1.2,1.375,1.55,1.725,1.9].includes(p.actividad),'INVALID_ACTIVITY');
  requireValue(['bajar_grasa','ganar_musculo','mantenimiento'].includes(p.goal),'INVALID_GOAL');
  requireValue(p.pesoObjetivo===null||typeof p.pesoObjetivo==='number'&&Number.isFinite(p.pesoObjetivo)&&p.pesoObjetivo>=20&&p.pesoObjetivo<=300,'INVALID_GOAL_WEIGHT');
  return p;
}
module.exports={FIELDS,exact,validateProfile};
