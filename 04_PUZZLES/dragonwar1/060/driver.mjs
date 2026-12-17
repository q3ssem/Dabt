import level from './definition.mjs';
import {createLegacyDriver} from '../runtime.mjs';
import {createView} from './view.mjs';
import {createEngine} from './engine.js';
// V02 R12: W01 R03 grass annotations, same historical tent engine and schema-1 log.
function createP18Candidate({definition,createEngine}){
 const trees=new Set(definition.trees),limit=definition.n**2,clone=x=>JSON.parse(JSON.stringify(x));
 const initial=()=>({schema:1,actions:[]});
 function apply(engine,grass,a){
  if(!a||typeof a!=='object'||engine.isSolved())return false;
  if(a.type==='toggle'){
   if(!engine.dispatch(a))return false;
   grass.delete(a.cell);return true;
  }
  if(a.type!=='grass'||typeof a.add!=='boolean'||!Array.isArray(a.cells)||!a.cells.length||a.cells.length>limit||new Set(a.cells).size!==a.cells.length)return false;
  const tents=new Set(engine.snapshot().tents);
  if(a.cells.some(i=>!Number.isInteger(i)||i<0||i>=limit||trees.has(i)||tents.has(i)))return false;
  if(!a.cells.some(i=>grass.has(i)!==a.add))return false;
  for(const i of a.cells)a.add?grass.add(i):grass.delete(i);
  return true;
 }
 function load(raw){
  if(raw?.schema!==1||!Array.isArray(raw.actions)||raw.actions.length>10000)return null;
  const engine=createEngine(definition),grass=new Set();
  for(const a of raw.actions)if(!apply(engine,grass,a))return null;
  return {engine,grass};
 }
 return {initial,restore:raw=>load(raw)?clone(raw):initial(),
 snapshot(raw){const s=load(raw);return s&&{...s.engine.snapshot(),grass:[...s.grass]}},
 won:raw=>load(raw)?.engine.isSolved()===true,hint:raw=>load(raw)?.engine.hint(),
 transition(raw,a){
  const s=load(raw),bad=()=>({state:raw,error:'هذا الاختيار لا يغيّر الحالة.'});
  if(!s||!a||typeof a!=='object')return bad();
  if(a.type==='hint'||a.type==='check')return {state:raw};
  if(a.type==='undo')return {state:{schema:1,actions:raw.actions.slice(0,-1)}};
  if(raw.actions.length>=10000||!apply(s.engine,s.grass,a))return bad();
  return {state:{schema:1,actions:[...raw.actions,clone(a)]}};
 }};
}

export const model=createP18Candidate({definition:level,createEngine});

export const createDriver=options=>createLegacyDriver(options,{E:model,createView,number:'060',base:new URL('./',import.meta.url),offlineAssets:['assets/ward_display.webp','assets/w01-r03/tree.webp','assets/w01-r03/tent.webp']});
