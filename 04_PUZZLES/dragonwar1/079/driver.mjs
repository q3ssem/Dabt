import level from './definition.mjs';
import * as rules from './engine.js';
import {createView} from './view.mjs';
import {replayModel} from '../replay-model.mjs';
import {createLegacyDriver} from '../runtime.mjs';
const replay=replayModel({
  create:rules.initial,
  hint:state=>rules.hint(level,state),
  act(state,action){
    const next=rules.reduce(level,state,action);
    return {accepted:Boolean(next),state:next,message:'هذه الحركة غير متاحة.'};
  }
},level);
const model={...replay,won:raw=>rules.solved(level,replay.snapshot(raw))};
export const createDriver=options=>createLegacyDriver(options,{E:model,createView,number:'079',base:new URL('./',import.meta.url)});
