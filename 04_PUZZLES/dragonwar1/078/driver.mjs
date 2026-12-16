import level from './definition.mjs';
import * as rules from './engine.js';
import {createView} from './view.mjs';
import {replayModel} from '../replay-model.mjs';
import {createLegacyDriver} from '../runtime.mjs';
const variant=s=>s.mode==='expert'?{...level,...level.expert}:level;
const fresh=mode=>({...rules.initial(mode==='expert'?{...level,...level.expert}:level),mode,started:false});
const replay=replayModel({
 create:()=>fresh('classic'),hint:s=>rules.hint(variant(s),s),
 act(s,a){
  if(a?.type==='challenge'){if(s.started||!['classic','expert'].includes(a.mode))return {accepted:false,message:'اختر التحدي قبل أول حركة'};return {accepted:true,state:fresh(a.mode)}}
  const next=rules.reduce(variant(s),s,a);
  return {accepted:Boolean(next),state:next&&{...next,started:true},message:'هذه الحركة غير متاحة.'};
 }
},level);
export const model={...replay,won:raw=>{const s=replay.snapshot(raw);return !!s&&rules.solved(variant(s),s)}};
const offlineAssets=['welcome','success','thinking','concerned'].map(pose=>`assets/${level.character}_${pose}.png`);
export const createDriver=options=>createLegacyDriver({...options,services:{...options.services,audio:undefined}},{E:model,createView,offlineAssets,number:'078',base:new URL('./',import.meta.url)});
