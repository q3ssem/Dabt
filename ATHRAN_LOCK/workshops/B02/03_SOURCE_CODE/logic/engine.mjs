import {levels} from './levels.mjs';
import {validPlacements,checks,solved,balanceReadings,viewpoints} from './rules.mjs';
const copy=x=>JSON.parse(JSON.stringify(x));
const validIndex=i=>Number.isInteger(i)&&i>=0&&i<6;
export function createLogic(stationId){
 if(!Object.hasOwn(levels,stationId))throw Error('unknown station');
 let positions=Array(6).fill(null),hintIndex=0,event='START';
 const validateState=s=>!!s&&typeof s==='object'&&s.schema===1&&s.stationId===stationId&&validPlacements(stationId,s.positions)&&Number.isInteger(s.hintIndex)&&s.hintIndex>=0&&s.hintIndex<=levels[stationId].hints.length;
 function snapshot(){const clues=checks(stationId,positions);return copy({stationId,positions,clues,event,solved:solved(stationId,positions),hint:hintIndex?levels[stationId].hints[hintIndex-1]:null,mechanism:stationId==='ml10_04'?balanceReadings(positions):stationId==='ml10_06'?viewpoints(positions):null})}
 function dispatch(a){
  if(!a||typeof a!=='object')return {accepted:false,reason:'invalid action'};
  if(a.type==='reset'){positions=Array(6).fill(null);hintIndex=0;event='RESET';return {accepted:true}}
  if(a.type==='hint'){hintIndex=Math.min(hintIndex+1,levels[stationId].hints.length);event='HINT';return {accepted:true}}
  if(solved(stationId,positions))return {accepted:false,reason:'solved; reset required'};
  if(!['place','remove'].includes(a.type)||!validIndex(a.index))return {accepted:false,reason:'invalid action'};
  const candidate=copy(positions);candidate[a.index]=a.type==='remove'?null:copy(a.value??null);
  if(a.type==='place'&&candidate[a.index]===null||!validPlacements(stationId,candidate)){event='ERROR';return {accepted:false,reason:'illegal placement'}}
  positions=candidate;event=solved(stationId,positions)?'SUCCESS':checks(stationId,positions).includes(false)?'ERROR':'INTERACT';return {accepted:true};
 }
 return {dispatch,snapshot,isSolved:()=>solved(stationId,positions),serialize:()=>copy({schema:1,stationId,positions,hintIndex}),validateState,restore(s){if(!validateState(s))throw Error('invalid save');positions=copy(s.positions);hintIndex=s.hintIndex;event='RESTORE';}};
}
