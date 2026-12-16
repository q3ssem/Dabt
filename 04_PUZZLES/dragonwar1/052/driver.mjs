import level from './definition.mjs';
import {createLegacyDriver} from '../runtime.mjs';
import {createView} from './view.mjs';
import {makeEngine} from './engine.js';
import {factoryModel} from '../factory-model.mjs';
const model=factoryModel({createEngine(){
  const engine=makeEngine(level);
  return {...engine,snapshot:()=>({state:engine.snapshot(),won:engine.isSolved()}),
    dispatch:action=>{if(action.type==='check')return {ok:true};const result=engine.dispatch(action);return {...result,error:result.ok?undefined:result.message};}};
}});

export const createDriver=options=>createLegacyDriver(options,{E:model,createView,offlineAssets:['assets/optimized-wooden_crate_closed.webp'],number:'052',base:new URL('./',import.meta.url)});
