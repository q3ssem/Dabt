import {PIPE_STAGES} from './stages/stages.mjs';
import {createEngine,MASK_INFO,rotateMaskCW,evaluateFlow} from './engine/core.mjs';
const byId=new Map(PIPE_STAGES.map(s=>[s.id,s]));const original=byId.get('PIPE-20');
const copy=x=>JSON.parse(JSON.stringify(x));const exact=(x,k)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===k.length&&k.every(v=>Object.hasOwn(x,v));
const fresh=d=>({masks:d.initial.slice(),moves:0,hints:0});
export const initial=()=>({v:'LIVING_PIPE_R01',active:PIPE_STAGES[0].id,legacyCompletion:false,proofs:{},stages:Object.fromEntries(PIPE_STAGES.map(d=>[d.id,fresh(d)]))});
const validStage=(d,s)=>exact(s,['masks','moves','hints'])&&Number.isSafeInteger(s.moves)&&s.moves>=0&&Number.isInteger(s.hints)&&s.hints>=0&&s.hints<=3&&Array.isArray(s.masks)&&s.masks.length===d.initial.length&&s.masks.every((m,i)=>Number.isInteger(m)&&MASK_INFO[m]?.base===MASK_INFO[d.initial[i]].base);
export const currentSolved=(s,d)=>evaluateFlow(d,s.stages[d.id].masks).isSolved;
export const completed=(s,d)=>Object.hasOwn(s.proofs,d.id);
const valid=s=>exact(s,['v','active','legacyCompletion','stages','proofs'])&&s.v==='LIVING_PIPE_R01'&&byId.has(s.active)&&typeof s.legacyCompletion==='boolean'&&exact(s.stages,PIPE_STAGES.map(d=>d.id))&&PIPE_STAGES.every(d=>validStage(d,s.stages[d.id]))&&s.proofs&&typeof s.proofs==='object'&&!Array.isArray(s.proofs)&&Object.entries(s.proofs).every(([id,masks])=>byId.has(id)&&validStage(byId.get(id),{masks,moves:0,hints:0})&&evaluateFlow(byId.get(id),masks).isSolved)&&(!s.legacyCompletion||completed(s,original))&&PIPE_STAGES.every(d=>!currentSolved(s,d)||completed(s,d));
export const won=s=>valid(s)&&(s.legacyCompletion||PIPE_STAGES.every(d=>completed(s,d)));
export const encode=s=>({schema:1,state:copy(s),hints:s.stages[s.active].hints});
export function decode(x){if(!exact(x,['schema','state','hints'])||x.schema!==1||!Number.isInteger(x.hints)||x.hints<0||x.hints>3)return null;const c=copy(x.state??null);if(exact(c,['v','active','legacyCompletion','stages'])&&c.stages&&typeof c.stages==='object'){c.proofs={};for(const d of PIPE_STAGES)if(validStage(d,c.stages[d.id])&&currentSolved(c,d))c.proofs[d.id]=c.stages[d.id].masks.slice();}if(valid(c)&&x.hints===c.stages[c.active].hints)return c;
 // Legacy CORE VI action-log envelope. Replays once only, rejects invalid or no-op actions as original did.
 const l=x.state;if(!exact(l,['schema','actions'])||l.schema!==1||!Array.isArray(l.actions)||l.actions.length>10000)return null;const e=createEngine(original);for(const a of l.actions){if(!a||a.type!=='rotate'||!Number.isInteger(a.i)||a.i<0||a.i>=original.initial.length||e.isSolved())return null;const m=e.snapshot().masks[a.i];if(rotateMaskCW(m)===m||!e.rotateTile(a.i).changed)return null;}
 const s=initial();s.active=original.id;const snap=e.snapshot();s.stages[original.id]={masks:snap.masks,moves:snap.moves,hints:x.hints};s.legacyCompletion=snap.isSolved;if(snap.isSolved)s.proofs[original.id]=snap.masks.slice();return s;}
export function engineFor(s){const d=byId.get(s.active),e=createEngine(d),x=s.stages[d.id];e.setMasks(x.masks,x.moves);return e;}
export {byId,PIPE_STAGES,copy,fresh};
