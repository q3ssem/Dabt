import level from './definition.mjs';
import {createLegacyDriver} from '../runtime.mjs';
import {createView} from './view.mjs';
import {create} from './engine.js';
import {factoryModel} from '../factory-model.mjs';
const model=factoryModel({createEngine(){
  const engine=create(level);
  return {...engine,isSolved:engine.solved,dispatch:action=>({ok:engine.dispatch(action),error:'هذه الحركة غير متاحة.'})};
}});

export const createDriver=options=>createLegacyDriver(options,{E:model,createView,number:'065',base:new URL('./',import.meta.url)});
