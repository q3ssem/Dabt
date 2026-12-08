import definition from './definition.mjs';
import {create,act,hint} from './engine.js';
import {replayModel} from '../replay-model.mjs';
import {createView} from './view.mjs';
import {createLegacyDriver} from '../runtime.mjs';
const fresh=mode=>({...create(mode==='expert'?{...definition,...definition.expert}:definition),mode});
export const model=replayModel({
 create:()=>fresh('classic'),
 hint,
 act(s,a){
  if(a?.type==='challenge'){
   const mode=a.args?.[0];
   if(s.turn!==0||s.won||!['classic','expert'].includes(mode))return {accepted:false,message:'اختر التحدي قبل أول خطوة.'};
   return {accepted:true,state:fresh(mode)};
  }
  return act(s,a);
 }
},definition);
export const createDriver=options=>createLegacyDriver(options,{E:model,createView,number:'019',base:new URL('./',import.meta.url)});
