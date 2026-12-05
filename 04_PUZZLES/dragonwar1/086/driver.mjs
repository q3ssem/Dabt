import level from './definition.mjs';
import {factoryModel} from '../factory-model.mjs';
import {createView} from './view.mjs';
import {createLegacyDriver} from '../runtime.mjs';
import {createEngine} from './engine.js';
const model=factoryModel({createEngine(){
  const engine=createEngine(level);
  return {...engine,isSolved:()=>engine.snapshot().won,
    snapshot:()=>({...engine.snapshot(),checkMessage:engine.check()}),
    dispatch:action=>{
      if(action.type==='check')return {ok:true};
      const result=engine.dispatch(action);
      return {ok:result.accepted,error:result.accepted?undefined:result.reason||'هذه الحركة غير متاحة.'};
    }
  };
}});

export const createDriver=options=>createLegacyDriver(options,{E:model,createView,number:'086',base:new URL('./',import.meta.url)});
