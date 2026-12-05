// R04.26 — graduated hints (TITAN). Tiers: general → directed → state-specific.
// The engine supplies hintFor(state,tier) computed from the CURRENT state (never a fixed move
// list). Every hint is checked: it must not name the solution, must be produced for the state
// it is shown on, and the per-puzzle budget/cooldown is respected. Usage is reported for stats.
import {safeLabel} from './a11y.js';
export const TIERS=Object.freeze(['general','directed','state']);
export function createHintLadder({engine,maxHints=3,cooldownMs=4000,secrets=()=>[],now=()=>Date.now()}){
 if(typeof engine?.hintFor!=='function')throw Error('engine.hintFor(state,tier) required');
 let used=0,last=-Infinity,tier=0;const log=[];
 return Object.freeze({
  get used(){return used},get remaining(){return Math.max(0,maxHints-used)},
  request(state,{signature}={}){
   if(used>=maxHints)return {status:'exhausted'};
   if(now()-last<cooldownMs)return {status:'cooldown',waitMs:cooldownMs-(now()-last)};
   const t=TIERS[Math.min(tier,TIERS.length-1)];
   let h;try{h=engine.hintFor(structuredClone(state),t)}catch{return {status:'unavailable'}}
   if(!h||typeof h.text!=='string'||!h.text.trim())return {status:'unavailable'};
   if(h.forState!==undefined&&signature!==undefined&&h.forState!==signature)return {status:'stale',reason:'hint computed for another state'};
   const check=safeLabel(h.text,secrets(state));if(!check.ok)return {status:'rejected',reason:'hint would reveal the solution'};
   used++;last=now();tier++;log.push({tier:t,at:last});
   return {status:'ok',tier:t,text:h.text,focus:h.focus??null,remaining:maxHints-used};
  },
  reset(){used=0;tier=0;last=-Infinity;},
  usage:()=>log.slice()
 });
}
