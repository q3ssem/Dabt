import definition from './definition.mjs';
import {createEngine} from './engine.js';
import {appliedModel} from '../level-model.mjs';
import {createView} from './view.mjs';
import {createLegacyDriver} from '../runtime.mjs';
const models={classic:appliedModel(createEngine(definition)),expert:appliedModel(createEngine({...definition,...definition.expert}))};
const modeOf=r=>r?.mode==='expert'?'expert':'classic';
const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
const started=r=>r.started===true||r.checked===true||!same(r.bits,models[modeOf(r)].initial().bits);
const pack=(raw,mode,played=false)=>({...raw,...(mode==='expert'?{mode}:{}),...(played?{started:true}:{})});
const initial=()=>models.classic.initial();
export const model={
 initial,
 restore(raw){if(raw?.mode!==undefined&&raw.mode!=='expert'||raw?.started!==undefined&&raw.started!==true)return initial();const mode=modeOf(raw);const r=models[mode].restore(raw);return pack(r,mode,raw?.started===true)},
 snapshot(raw){const mode=modeOf(raw),s=models[mode].snapshot(raw);return s&&{...s,mode,started:started(raw)}},
 won:raw=>models[modeOf(raw)].won(raw),
 hint:raw=>models[modeOf(raw)].hint(raw),
 transition(raw,a){const mode=modeOf(raw),m=models[mode];
  if(a.type==='reset')return {state:initial()};
  if(a.type==='challenge'){if(started(raw)||!['classic','expert'].includes(a.mode))return {state:raw,error:'اختر التحدي قبل أول حركة.'};return {state:pack(models[a.mode].initial(),a.mode)}}
  const r=m.transition(raw,a);return {...r,state:pack(r.state,mode,raw.started===true||a.type==='toggle'&&r.kind==='interact'||a.type==='check')};
 }
};
export const createDriver=options=>createLegacyDriver(options,{E:model,createView,number:'012',base:new URL('./',import.meta.url)});
