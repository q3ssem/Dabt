import level from './definition.mjs';
import {createLegacyDriver} from '../runtime.mjs';
import * as rules from './engine.js';
import {createView} from './view.mjs';
import {replayModel} from '../replay-model.mjs';
const active=s=>s.mode==='expert'?{...level,...level.expert}:level;
const fresh=mode=>({value:rules.initial(mode==='expert'?{...level,...level.expert}:level),mode,started:false});
const replay=replayModel({
 create:()=>fresh('classic'),hint:s=>rules.hint(active(s),s.value),
 act(s,a){
  if(a?.type==='challenge'){if(s.started||!['classic','expert'].includes(a.mode))return {accepted:false,message:'اختر التحدي قبل أول حركة'};return {accepted:true,state:fresh(a.mode)}}
  if(a?.type!=='source')return {accepted:false,message:'هذه الحركة غير ممكنة في الوضع الحالي.'};
  const next=rules.act(active(s),s.value,a.command);
  return {accepted:next!==null,state:next!==null&&{value:next,mode:s.mode,started:true},message:'هذه الحركة غير ممكنة في الوضع الحالي.'};
 }
},level);
export const model={...replay,snapshot(raw){const s=replay.snapshot(raw);return s&&{...s,won:rules.won(active(s),s.value)}},won:raw=>{const s=replay.snapshot(raw);return !!s&&rules.won(active(s),s.value)}};
export const createDriver=options=>createLegacyDriver(options,{E:model,number:'050',base:new URL('./',import.meta.url),createView});
