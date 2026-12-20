import {createLegacyDriver} from '../runtime.mjs';
import {createView} from './view.mjs';
import {createEngine} from './engine.js';
import {factoryModel} from '../factory-model.mjs';
import {stageBank} from '../stage-bank.mjs';
import {ORDER,stageOf} from './stages.mjs';
// FINAL100: one unchanged single-level engine per stage; stageBank keeps them in one save (mindlab6:pz_xreef).
// The original level is stage 1 and an old save of it (the engine's own bare state) upgrades into it unchanged.
const models=new Map(ORDER.map(id=>{const level=stageOf(id).level;return [id,factoryModel({createEngine(){
  const e=createEngine(level);
  return {...e,snapshot:()=>({state:e.snapshot(),won:e.isSolved(),failed:e.failed()}),
    dispatch:action=>({ok:e.dispatch(action),error:'هذه الحركة غير ممكنة الآن.'})};
}})]}));
export const model=stageBank({version:'XREEF_BANK_F100',order:ORDER,model:id=>models.get(id),legacyId:'pz_xreef',
 isLegacy:x=>x?.schemaVersion===1&&x?.puzzleId==='pz_xreef'&&x?.levelId==='01'});

export const createDriver=options=>createLegacyDriver(options,{E:model,createView,number:'072',base:new URL('./',import.meta.url)});
