import level from './definition.mjs';
import {createLegacyDriver} from '../runtime.mjs';
import {createView} from './view.mjs';
import {makeEngine} from './engine.js';
import {replayModel} from '../replay-model.mjs';
const variant=mode=>mode==='expert'?{...level,...level.expert}:level;
const fresh=mode=>({mode,started:false,engine:makeEngine(variant(mode))});
const replay=replayModel({
 create:()=>fresh('classic'),hint:s=>s.engine.hint(),
 act(s,a){
  if(a?.type==='challenge'){
   if(s.started||!['classic','expert'].includes(a.mode))return {accepted:false,message:'اختر التحدي قبل أول حفرة'};
   return {accepted:true,state:fresh(a.mode)};
  }
  if(a?.type!=='source')return {accepted:false,message:'هذه الحركة غير متاحة.'};
  const r=s.engine.act(a.command);
  if(r.ok)s.started=true;
  return {accepted:r.ok,state:s,message:r.message};
 }
},level);
export const model={...replay,snapshot(raw){const s=replay.snapshot(raw);return s&&{...s.engine.snapshot(),mode:s.mode,started:s.started}},won:raw=>replay.snapshot(raw)?.engine.solved()===true};
export const createDriver=options=>createLegacyDriver(options,{E:model,createView,number:'059',base:new URL('./',import.meta.url)});
