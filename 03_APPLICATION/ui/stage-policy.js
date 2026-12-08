// R02.3 — ordered stage IDs from the actual verified engine sources; no solution data.
export const STAGE_CONFIG=Object.freeze({"pz_laser":{"action":"stage","active":"active","proof":"objectCompleted","order":["pz_laser-01","pz_laser-04","pz_laser-05","pz_laser-06","pz_laser-02","pz_laser-03","pz_laser-07","pz_laser-08","pz_laser-09","pz_laser-10","pz_laser-12","pz_laser-13","pz_laser-11","pz_laser-14","pz_laser-15","pz_laser-18","pz_laser-16","pz_laser-17","pz_laser-19","pz_laser-20"],"wrapped":false},"pz_rush":{"action":"selectStage","active":"currentStageId","proof":"completedStages","order":["RUSH-01","RUSH-02","RUSH-03","RUSH-04","RUSH-05","RUSH-06","RUSH-07","RUSH-08","RUSH-09","RUSH-10","RUSH-11","RUSH-12","RUSH-13","RUSH-14","RUSH-15","RUSH-18","RUSH-16","RUSH-17","RUSH-19","RUSH-20"],"wrapped":false},"pz_pvalve":{"action":"select","active":"active","proof":"proofs","order":["VALVE-01","VALVE-R02-01","VALVE-R02-03","VALVE-R02-02","VALVE-10"],"wrapped":true},"pz_binary":{"action":"stage","active":"stageId","proof":"checked","order":["pz_binary-01","pz_binary-02","pz_binary-03","pz_binary-04","pz_binary-05","pz_binary-09","pz_binary-07","pz_binary-08","pz_binary-10","pz_binary-06","pz_binary-13","pz_binary-11","pz_binary-14","pz_binary-16","pz_binary-17","pz_binary-19","pz_binary-18","pz_binary-15","pz_binary-12"],"wrapped":false},"pz_door":{"action":"stage","active":"stageId","proof":"proof","order":["pz_door-01","pz_door-02","pz_door-06","pz_door-11","pz_door:R02:12","pz_door:R02:13","pz_door-20"],"wrapped":false},"pz_flow":{"action":"stage","active":"selected","proof":"completion","order":["pz_flow:SO3:01","pz_flow:SO3:02","pz_flow:SO3:03","pz_flow:SO3:08","pz_flow:R02:01","pz_flow:R02:02","pz_flow:R02:03","pz_flow:R02:04","pz_flow:SO3:20"],"wrapped":false},"pz_ice":{"action":"stage","active":"active","proof":"completed","order":["pz_ice-01","pz_ice-02","pz_ice-03","pz_ice-04","pz_ice-05","pz_ice-06","pz_ice-07","pz_ice-08","pz_ice-09","pz_ice-10","pz_ice-11","pz_ice-12","pz_ice-13","pz_ice-14","pz_ice-15","pz_ice-16","pz_ice-17","pz_ice-20","pz_ice-18","pz_ice-19"],"wrapped":false},"pz_lock":{"action":"stage","active":"selected","proof":"completion","order":["pz_lock-01","pz_lock-02","pz_lock-03","pz_lock-05","pz_lock-06","pz_lock-07","pz_lock-08","pz_lock-09","pz_lock-10","pz_lock-11","pz_lock-12","pz_lock-13","pz_lock-14","pz_lock-15","pz_lock-16","pz_lock-17","pz_lock-18","pz_lock-19","pz_lock-20"],"wrapped":false},"pz_pipe":{"action":"selectStage","active":"active","proof":"proofs","order":["PIPE-01","PIPE-02","PIPE-03","PIPE-04","PIPE-05","PIPE-06","PIPE-07","PIPE-08","PIPE-09","PIPE-10","PIPE-11","PIPE-12","PIPE-13","PIPE-14","PIPE-15","PIPE-20","PIPE-16","PIPE-17","PIPE-18","PIPE-19"],"wrapped":true},"pz_river":{"action":"selectStage","active":"currentStageId","proof":"completionProofs","order":["RIVER-01","RIVER-02","RIVER-03","RIVER-04","RIVER-05","RIVER-06","RIVER-07","RIVER-08","RIVER-09","RIVER-10","RIVER-11","RIVER-12","RIVER-13","RIVER-14","RIVER-15","RIVER-16","RIVER-17","RIVER-18","RIVER-19","RIVER-20"],"wrapped":false},"pz_stroke":{"action":"stage","active":"selected","proof":"completion","order":["pz_stroke:SO3:01","pz_stroke:SO3:02","pz_stroke:SO3:04","pz_stroke:SO3:05","pz_stroke:SO3:07","pz_stroke:SO3:08","pz_stroke:SO3:09","pz_stroke:SO3:14","pz_stroke:SO3:15","pz_stroke:SO3:16","pz_stroke:SO3:18","pz_stroke:SO3:19","pz_stroke:SO3:20"],"wrapped":false},"pz_tan":{"action":"stage","active":"selected","proof":"completion","order":["pz_tan:R02:01","pz_tan:R02:02","pz_tan:R02:03","pz_tan:R02:04","pz_tan:SO3:07","pz_tan:SO3:20"],"wrapped":false},"pz_untangle":{"action":"stage","active":"selected","proof":"completion","order":["pz_untangle:SO3:01","pz_untangle:SO3:02","pz_untangle:SO3:03","pz_untangle:SO3:04","pz_untangle:SO3:05","pz_untangle:SO3:06","pz_untangle:SO3:07","pz_untangle:SO3:08","pz_untangle:SO3:09","pz_untangle:SO3:10","pz_untangle:SO3:11","pz_untangle:SO3:12","pz_untangle:SO3:13","pz_untangle:SO3:14","pz_untangle:SO3:15","pz_untangle:SO3:16","pz_untangle:SO3:17","pz_untangle:SO3:18","pz_untangle:SO3:19","pz_untangle:SO3:20"],"wrapped":false}});
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const keys=o=>o&&typeof o==='object'&&!Array.isArray(o)?Object.keys(o):[];
export function projectStage(id,serialized){
 const c=STAGE_CONFIG[id];if(!c)return null;
 const s=c.wrapped?serialized?.state:serialized,active=s?.[c.active];
 if(!c.order.includes(active))throw Error('stage state mismatch: '+id);
 let completed;
 switch(c.proof){
 case 'objectCompleted':completed=keys(s.completed);break;
 case 'completed':case 'completedStages':completed=s[c.proof];break;
 case 'proofs':case 'completionProofs':completed=keys(s[c.proof]);break;
 case 'checked':completed=c.order.filter(k=>s.records?.[k]?.checked===true);break;
 case 'proof':completed=c.order.filter(k=>own(s.records,k)&&s.records[k].proof!=null);break;
 case 'completion':completed=c.order.filter(k=>own(s.records,k)&&s.records[k].completion!=null);break;
 }
 if(!Array.isArray(completed)||completed.some(k=>!c.order.includes(k)))throw Error('completion state mismatch: '+id);
 // Only existing validated attempts are grandfathered, not preallocated empty records.
 const visited=c.order.filter(k=>{const r=s.records?.[k]??s.stageStates?.[k]??s.stages?.[k];if(!r)return false;
 if(c.proof==='completion'||['pz_rush','pz_river'].includes(id))return true;
 return !!(r.undo?.length||r.redo?.length||r.actions?.length||r.turns>0||r.moves>0||r.hints>0||r.rates?.some(n=>n>0));});
 return {active,completed:c.order.filter(k=>completed.includes(k)),visited};
}
export function createStagePolicy(id,serialized){
 const c=STAGE_CONFIG[id];if(!c)return null;
 let live=projectStage(id,serialized),durable=live.completed.slice(),savedActive=live.active;
 const retained=new Set([c.order[0],live.active,...live.visited,...durable]);
 const admit=()=>{for(const k of durable){retained.add(k);const i=c.order.indexOf(k);if(i+1<c.order.length)retained.add(c.order[i+1]);}};
 admit();
 const actionFor=k=>c.action==='select'?{type:'select',id:k}:{type:c.action,stageId:k};
 const info=()=>{const next=c.order[c.order.indexOf(live.active)+1];return {id,order:c.order.slice(),active:live.active,completed:durable.slice(),available:c.order.filter(k=>retained.has(k)),next:next&&retained.has(next)?actionFor(next):null,all:durable.length===c.order.length};};
 return {info,completes(state){return projectStage(id,state).completed.length===c.order.length},allow(action){if(action?.type!==c.action)return true;const k=c.action==='select'?action.id:action.stageId;return c.order.includes(k)&&retained.has(k);},
 capture(state,saved){const old=new Set(durable);live=projectStage(id,state);if(!saved)return {earned:[],changed:false};const changed=savedActive!==live.active;savedActive=live.active;durable=live.completed.slice();admit();retained.add(live.active);return {earned:durable.filter(k=>!old.has(k)),changed};}};
}
