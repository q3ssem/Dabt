import definition,{levels} from './definition.mjs';
import {createEngine} from './engine.js';
import {replayModel} from '../replay-model.mjs';
import {createView} from './view.mjs';
import {createLegacyDriver} from '../runtime.mjs';

// Historical action logs without a challenge command replay the original board.
const engines=Object.fromEntries(Object.entries(levels).map(([k,l])=>[k,createEngine(l)]));
const engine=s=>engines[s.mode??'classic'];
const fresh=mode=>({...engines[mode].start(),mode,started:false});
const replay=replayModel({
 create:()=>fresh('classic'),
 hint:s=>levels[s.mode??'classic'].blocks.length?engine(s).hint(s):'اللمسة مرتين تلغي نفسها. ابدأ من الحواف، وتذكّر أن اللمسة تعكس المصباح وجيرانه الأربعة فقط.',
 act(s,a){
  if(a?.type==='challenge'){
   if(s.started||typeof a.mode!=='string'||!Object.hasOwn(engines,a.mode))return {accepted:false,message:'اختر التحدي قبل أول حركة'};
   return {accepted:true,state:fresh(a.mode)};
  }
  const result=engine(s).step(s,a);
  return result.ok?{accepted:true,state:{...result.state,mode:s.mode,started:true}}:{accepted:false,message:result.reason};
 }
},definition);
export const model={...replay,snapshot(raw){const s=replay.snapshot(raw);return s&&{...s,won:engine(s).win(s),message:engine(s).feedback(s)};},won:raw=>{const s=replay.snapshot(raw);return !!s&&engine(s).win(s)}};
export const createDriver=options=>createLegacyDriver(options,{E:model,createView,number:'031',base:new URL('./',import.meta.url),offlineAssets:['assets/w02-r03/L03_lit.webp','assets/w02-r03/L04_dark.webp','assets/w02-r03/L02_stone.webp']});
