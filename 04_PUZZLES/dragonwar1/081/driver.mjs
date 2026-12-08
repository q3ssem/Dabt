import {frequencySequence} from '../../../02_CORE/tone.js';
export const HARP_FREQUENCIES=Object.freeze([261.63,293.66,329.63,392,440]);
export function harpActionAudio(action){
 if(action.type==='pluck'&&Number.isInteger(action.note)&&action.note>=1&&action.note<=5)return frequencySequence([HARP_FREQUENCIES[action.note-1]]);
}
import level from './definition.mjs';
import {factoryModel} from '../factory-model.mjs';
import {createView} from './view.mjs';
import {createLegacyDriver} from '../runtime.mjs';
import {createEngine,rules} from './engine.js';
const model=factoryModel({createEngine(){
  const engine=createEngine(level,rules);
  return {...engine,dispatch:action=>{
    const result=engine.dispatch(action);
    return {ok:result.ok,error:result.ok?undefined:result.message||'هذه الحركة غير متاحة.'};
  }};
}});

export const createDriver=options=>createLegacyDriver(options,{E:model,createView,actionAudio:harpActionAudio,number:'081',base:new URL('./',import.meta.url)});
