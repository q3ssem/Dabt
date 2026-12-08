import {PIPE_STAGES} from './stages/stages.mjs';
import {MASTER_STAGES} from './stages/master-stages.mjs';
import {createEngine,MASK_INFO,rotateMaskCW,evaluateFlow} from './engine/core.mjs';
const byId=new Map(PIPE_STAGES.map(s=>[s.id,s])),masterById=new Map(MASTER_STAGES.map(s=>[s.id,s])),original=byId.get('PIPE-20');
const copy=x=>JSON.parse(JSON.stringify(x));const exact=(x,k)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===k.length&&k.every(v=>Object.hasOwn(x,v));
const fresh=d=>({masks:d.initial.slice(),moves:0,hints:0});
export const definition=(s,id)=>s.v==='LIVING_PIPE_MASTER_R01'&&!s.classicIds.includes(id)?masterById.get(id):byId.get(id);
const initialClassic=()=>({v:'LIVING_PIPE_R01',active:PIPE_STAGES[0].id,legacyCompletion:false,proofs:{},stages:Object.fromEntries(PIPE_STAGES.map(d=>[d.id,fresh(d)]))});
export const initial=()=>({v:'LIVING_PIPE_MASTER_R01',classicIds:[],active:PIPE_STAGES[0].id,legacyCompletion:false,proofs:{},stages:Object.fromEntries(MASTER_STAGES.map(d=>[d.id,fresh(d)]))});
const validStage=(d,s)=>!!d&&exact(s,['masks','moves','hints'])&&Number.isSafeInteger(s.moves)&&s.moves>=0&&Number.isInteger(s.hints)&&s.hints>=0&&s.hints<=3&&Array.isArray(s.masks)&&s.masks.length===d.initial.length&&s.masks.every((m,i)=>Number.isInteger(m)&&MASK_INFO[m]?.base===MASK_INFO[d.initial[i]].base);
export const currentSolved=(s,d)=>evaluateFlow(definition(s,d.id),s.stages[d.id].masks).isSolved;
export const completed=(s,d)=>Object.hasOwn(s.proofs,d.id);
function valid(s){const master=s?.v==='LIVING_PIPE_MASTER_R01';if(!exact(s,['v','active','legacyCompletion','stages','proofs',...(master?['classicIds']:[])])||(!master&&s.v!=='LIVING_PIPE_R01')||!byId.has(s.active)||typeof s.legacyCompletion!=='boolean')return false;
 if(master&&(!Array.isArray(s.classicIds)||new Set(s.classicIds).size!==s.classicIds.length||s.classicIds.some(id=>!byId.has(id))||(s.legacyCompletion&&!s.classicIds.includes(original.id))))return false;
 return exact(s.stages,PIPE_STAGES.map(d=>d.id))&&PIPE_STAGES.every(d=>validStage(definition(s,d.id),s.stages[d.id]))&&s.proofs&&typeof s.proofs==='object'&&!Array.isArray(s.proofs)&&Object.entries(s.proofs).every(([id,masks])=>byId.has(id)&&validStage(definition(s,id),{masks,moves:0,hints:0})&&evaluateFlow(definition(s,id),masks).isSolved)&&(!s.legacyCompletion||completed(s,original))&&PIPE_STAGES.every(d=>!currentSolved(s,d)||completed(s,d));}
export const won=s=>valid(s)&&(s.legacyCompletion||PIPE_STAGES.every(d=>completed(s,d)));
export const encode=s=>({schema:1,state:copy(s),hints:s.stages[s.active].hints});
function migrate(s){if(s.v==='LIVING_PIPE_MASTER_R01')return s;const out=initial();out.active=s.active;out.legacyCompletion=s.legacyCompletion;out.proofs=copy(s.proofs);out.classicIds=PIPE_STAGES.filter(d=>{const r=s.stages[d.id];return d.id===s.active||completed(s,d)||r.moves||r.hints||r.masks.some((m,i)=>m!==d.initial[i]);}).map(d=>d.id);for(const id of out.classicIds)out.stages[id]=copy(s.stages[id]);return valid(out)?out:null;}
export function decode(x){try{if(!exact(x,['schema','state','hints'])||x.schema!==1||!Number.isInteger(x.hints)||x.hints<0||x.hints>3)return null;const c=copy(x.state??null);if(exact(c,['v','active','legacyCompletion','stages'])&&c.v==='LIVING_PIPE_R01'&&c.stages&&typeof c.stages==='object'){c.proofs={};for(const d of PIPE_STAGES)if(validStage(d,c.stages[d.id])&&currentSolved(c,d))c.proofs[d.id]=c.stages[d.id].masks.slice();}if(valid(c)&&x.hints===c.stages[c.active].hints)return migrate(c);
 const l=x.state;if(!exact(l,['schema','actions'])||l.schema!==1||!Array.isArray(l.actions)||l.actions.length>10000)return null;const e=createEngine(original);for(const a of l.actions){if(!a||a.type!=='rotate'||!Number.isInteger(a.i)||a.i<0||a.i>=original.initial.length||e.isSolved())return null;const m=e.snapshot().masks[a.i];if(rotateMaskCW(m)===m||!e.rotateTile(a.i).changed)return null;}
 const s=initialClassic();s.active=original.id;const snap=e.snapshot();s.stages[original.id]={masks:snap.masks,moves:snap.moves,hints:x.hints};s.legacyCompletion=snap.isSolved;if(snap.isSolved)s.proofs[original.id]=snap.masks.slice();return migrate(s);}catch{return null;}}
export function engineFor(s){const d=definition(s,s.active),e=createEngine(d),x=s.stages[d.id];if(!e.setMasks(x.masks,x.moves))throw Error('invalid restored pipe masks');return e;}
export {byId,PIPE_STAGES,copy,fresh};
