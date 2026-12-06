// ml10_04 engine — DRAGON WAR III B02 logic ported into an independent station package.
// Rules and instance unchanged from the source (see manifest.json). Added for production: versioned
// save schema, state-linked hint tiers (never the solution), lifecycle destroy, early-win guard.
import {level} from './level.mjs';
import {validPlacements,checks,present,CLUE_PIECES,mechanism} from './rules.mjs';
export const ENGINE_ID='athran.ml10_04';export const ENGINE_VERSION='1.0.0-rc5';
const copy=x=>JSON.parse(JSON.stringify(x));
const solved=p=>validPlacements(p)&&present(p)&&checks(p).every(v=>v===true);
export function createEngine(){
 let positions=Array(6).fill(null),hintTier=0,event='START',alive=true;
 const validateState=s=>!!s&&typeof s==='object'&&s.schema===1&&s.engine===ENGINE_ID&&(s.version===undefined||s.version===ENGINE_VERSION)&&validPlacements(s.positions)&&Number.isInteger(s.hintTier)&&s.hintTier>=0&&s.hintTier<=3;
 function hint(){
  if(!hintTier)return null;
  const c=checks(positions),bad=c.findIndex(v=>v===false),open=c.findIndex(v=>v===null),focus=bad>=0?bad:open;
  const h={tier:hintTier,text:level.hints[hintTier-1]};
  if(hintTier>=2&&focus>=0)h.clue=focus;                    // tier 2: which record to look at now
  if(hintTier>=3&&focus>=0)h.pieces=CLUE_PIECES[focus];     // tier 3: which pieces that record reads
  return h;
 }
 function snapshot(){return copy({engine:ENGINE_ID,positions,clues:checks(positions),event,solved:solved(positions),hint:hint(),mechanism:mechanism(positions)})}
 function dispatch(a){
  if(!alive)return {accepted:false,reason:'destroyed'};
  if(!a||typeof a!=='object')return {accepted:false,reason:'invalid action'};
  if(a.type==='reset'){positions=Array(6).fill(null);hintTier=0;event='RESET';return {accepted:true}}
  if(a.type==='hint'){hintTier=Math.min(hintTier+1,3);event='HINT';return {accepted:true}}
  if(solved(positions))return {accepted:false,reason:'solved; reset required'};
  if(!['place','remove'].includes(a.type)||!Number.isInteger(a.index)||a.index<0||a.index>5)return {accepted:false,reason:'invalid action'};
  const next=copy(positions);next[a.index]=a.type==='remove'?null:copy(a.value??null);
  if(a.type==='place'&&next[a.index]===null||!validPlacements(next)){event='ERROR';return {accepted:false,reason:'illegal placement'}}
  positions=next;event=solved(positions)?'SUCCESS':checks(positions).includes(false)?'ERROR':'INTERACT';return {accepted:true};
 }
 return {dispatch,snapshot,isSolved:()=>solved(positions),
  serialize:()=>copy({schema:1,engine:ENGINE_ID,version:ENGINE_VERSION,positions,hintTier}),validateState,
  restore(s){if(!validateState(s))throw Error('invalid save');positions=copy(s.positions);hintTier=s.hintTier;event='RESTORE'},
  destroy(){alive=false}};
}
