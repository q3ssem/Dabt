import level from './definition.mjs';
import {createLegacyDriver} from '../runtime.mjs';
import * as rules from './engine.js';
import {createView} from './view.mjs';
import {replayModel} from '../replay-model.mjs';
const active=s=>s.mode==='expert'?{...level,...level.expert}:level;
const fresh=mode=>({...rules.initial(level),mode,started:false});
const replay=replayModel({
 create:()=>fresh('classic'),hint:s=>rules.hint(active(s),s),
 act(s,a){
  if(a?.type==='challenge'){if(s.started||!['classic','expert'].includes(a.mode))return {accepted:false,message:'اختر التحدي قبل أول حركة'};return {accepted:true,state:fresh(a.mode)}}
  if(a?.type!=='source')return {accepted:false,message:'هذه الحركة غير ممكنة في الوضع الحالي.'};
  const next=rules.act(active(s),s,a.command);
  return {accepted:next!==null,state:next&&{...next,mode:s.mode,started:true},message:'هذه الحركة غير ممكنة في الوضع الحالي.'};
 }
},level);
export const model={...replay,snapshot(raw){const value=replay.snapshot(raw);return {value,won:rules.won(active(value),value)}},won:raw=>{const s=replay.snapshot(raw);return !!s&&rules.won(active(s),s)}};
export const createDriver=options=>createLegacyDriver(options,{E:model,number:'048',offlineAssets:['assets/ward.webp','assets/omega/traveler.webp',...['L02_start','L03_exit','L05_trail','L06_dust','L07_laurels'].map(f=>'assets/w01-r10/'+f+'.webp')],base:new URL('./',import.meta.url),createView});
