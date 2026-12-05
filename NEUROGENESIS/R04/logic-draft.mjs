// Local draft only, never scores/achievements. Replay allowlisted non-timed actions.
const KEY='mindlab6:neurogenesis:r04:logic-draft:v1';
const safe=new Set(['NG22','NG23','NG25']);
const actions=new Set(['observe','task','wait']);
export function resumableLogic(id){return safe.has(id)}
export function createLogicDraft(storage,createRound){
 function clear(){try{storage?.removeItem(KEY)}catch{}}
 function write(round,log){try{const v=round.view();if(!safe.has(v.id)||v.phase!=='play'){clear();return false}if(log.length>512){clear();return false}storage?.setItem(KEY,JSON.stringify({schema:1,id:v.id,seed:v.seed,level:v.level,log}));return !!storage}catch{return false}}
 function restore(id,level){
  try{const raw=storage?.getItem(KEY);if(!raw||raw.length>65536)return null;const x=JSON.parse(raw);
   if(x.schema!==1||x.id!==id||x.level!==level||!safe.has(id)||!Array.isArray(x.log)||x.log.length>512)return null;
   const round=createRound(id,x.seed,level),log=[];
   for(const a of x.log){if(!a||!actions.has(a.type)||Object.keys(a).some(k=>!['type','index'].includes(k))||!round.dispatch(a)||round.view().phase!=='play')return null;log.push({...a})}
   return {round,log};
  }catch{return null}
 }
 return Object.freeze({clear,write,restore});
}
