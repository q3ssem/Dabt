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

export const createDriver=options=>createLegacyDriver(options,{E:model,createView,number:'083',base:new URL('./',import.meta.url)});
