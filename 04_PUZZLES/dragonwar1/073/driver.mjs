import level from './definition.mjs';
import {createLegacyDriver} from '../runtime.mjs';
import {createView} from './view.mjs';
import {createEngine} from './engine.js';
import {factoryModel} from '../factory-model.mjs';
const model=factoryModel({createEngine(){
  const e=createEngine(level);
  return {...e,snapshot:()=>({state:e.snapshot(),won:e.isSolved(),failed:e.failed()}),
    dispatch:action=>({ok:e.dispatch(action),error:'هذه الحركة غير ممكنة الآن.'})};
}});

export const createDriver=options=>createLegacyDriver(options,{E:model,createView,number:'073',base:new URL('./',import.meta.url)});
