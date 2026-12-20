import {factoryModel} from '../factory-model.mjs';
import {createView} from './view.mjs';
import {createLegacyDriver} from '../runtime.mjs';
import {stageBank} from '../stage-bank.mjs';
import {createEngine,rules} from './engine.js';
import {ORDER,stageOf} from './stages.mjs';
// FINAL100: one unchanged engine (with its unchanged rules) per stage; stageBank keeps them in one save
// (mindlab6:pz_zroute). An old save of the original level (the engine's bare {schema,actions}) upgrades into stage 1.
const models=new Map(ORDER.map(id=>{const level=stageOf(id).level;return [id,factoryModel({createEngine(){
  const engine=createEngine(level,rules);
  return {...engine,dispatch:action=>{
    const result=engine.dispatch(action);
    return {ok:result.ok,error:result.ok?undefined:result.message||'هذه الحركة غير متاحة.'};
  }};
}})]}));
export const model=stageBank({version:'ZROUTE_BANK_F100',order:ORDER,model:id=>models.get(id),legacyId:'pz_zroute',
 isLegacy:x=>x?.schema===1&&Array.isArray(x?.actions)});
export const createDriver=options=>createLegacyDriver(options,{E:model,createView,number:'083',base:new URL('./',import.meta.url)});
