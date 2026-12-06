import level from './definition.mjs';
import {createLegacyDriver} from '../runtime.mjs';
import {createView} from './view.mjs';
import {createEngine} from './engine.js';
import {replayModel} from '../replay-model.mjs';
const rules=createEngine(level);
const replay=replayModel({
  create:rules.initial,
  hint:rules.hint,
  act(state,action){
    if(action.type!=='source')return {accepted:false,message:'الحركة غير متاحة.'};
    const result=rules.act(state,action.index);
    return {accepted:result.ok,state:result.state,message:result.msg,error:result.msg};
  }
},level);
const model={...replay,rules,won:raw=>rules.won(replay.snapshot(raw))};

export const createDriver=options=>createLegacyDriver(options,{E:model,createView,number:'077',base:new URL('./',import.meta.url)});
