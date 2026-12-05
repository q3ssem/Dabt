import level from './definition.mjs';
import {createLegacyDriver} from '../runtime.mjs';
import {createView} from './view.mjs';
import {makeEngine} from './engine.js';
import {replayModel} from '../replay-model.mjs';
const replay=replayModel({
  create:()=>makeEngine(level),
  hint:engine=>engine.hint(),
  act(engine,action){
    if(action.type!=='source')return {accepted:false,message:'هذه الحركة غير متاحة.'};
    const result=engine.act(action.command);
    return {accepted:result.ok,state:engine,message:result.message};
  }
},level);
const model={
  ...replay,
  snapshot:raw=>replay.snapshot(raw)?.snapshot(),
  won:raw=>replay.snapshot(raw)?.solved()===true
};

export const createDriver=options=>createLegacyDriver(options,{E:model,createView,number:'059',base:new URL('./',import.meta.url)});
