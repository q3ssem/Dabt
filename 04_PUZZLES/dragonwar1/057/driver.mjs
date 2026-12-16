import level from './definition.mjs';
import {createLegacyDriver} from '../runtime.mjs';
import {createView} from './view.mjs';
import {makeEngine} from './engine.js';
import {replayModel} from '../replay-model.mjs';
const fresh=mode=>({mode,started:false,engine:makeEngine(mode==='expert'?{...level,...level.expert}:level)});
const replay=replayModel({
 create:()=>fresh('classic'),
 hint:s=>s.engine.hint(),
 act(s,action){
  if(action?.type==='challenge'){
   if(s.started||!['classic','expert'].includes(action.mode))return {accepted:false,message:'اختر التحدي قبل أول حركة'};
   return {accepted:true,state:fresh(action.mode)};
  }
  if(action?.type!=='source')return {accepted:false,message:'هذه الحركة غير متاحة.'};
  const result=s.engine.act(action.command);
  if(result.ok)s.started=true;
  return {accepted:result.ok,state:s,message:result.message};
 }
},level);
export const model={...replay,snapshot(raw){const s=replay.snapshot(raw);return s&&{...s.engine.snapshot(),mode:s.mode,started:s.started};},won:raw=>replay.snapshot(raw)?.engine.solved()===true};
export const createDriver=options=>createLegacyDriver(options,{E:model,createView,number:'057',offlineAssets:['assets/nuha-runtime.webp',...level.symbols.map(f=>'assets/'+f)],base:new URL('./',import.meta.url)});
