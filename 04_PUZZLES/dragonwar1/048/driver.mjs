import level from './definition.mjs';
import {createLegacyDriver} from '../runtime.mjs';
import * as rules from './engine.js';
import {createView} from './view.mjs';
import {replayModel} from '../replay-model.mjs';
const replay=replayModel({
  create:rules.initial,
  hint:state=>rules.hint(level,state),
  act(state,action){
    if(action?.type!=='source') return {accepted:false,message:'هذه الحركة غير ممكنة في الوضع الحالي.'};
    const next=rules.act(level,state,action.command);
    return {accepted:next!==null,state:next,message:'هذه الحركة غير ممكنة في الوضع الحالي.'};
  }
},level);
const model={
  ...replay,
  snapshot(raw){
    const value=replay.snapshot(raw);
    return {value,won:rules.won(level,value)};
  },
  won:raw=>rules.won(level,replay.snapshot(raw))
};

export const createDriver=options=>createLegacyDriver(options,{
  E:model,number:'048',base:new URL('./',import.meta.url),createView
});
