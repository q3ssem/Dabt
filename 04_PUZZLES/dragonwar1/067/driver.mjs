import level from './definition.mjs';
import {createLegacyDriver} from '../runtime.mjs';
import {render} from './authored-view.js';
import {createEngine} from './engine.js';
import {replayModel} from '../replay-model.mjs';
import {createView} from '../notice-board-view.mjs';
const replay=replayModel({
  create:()=>createEngine(level),
  hint:engine=>engine.hint(),
  act(engine,action){
    const result=engine.dispatch(action.type==='source-undo'?{type:'undo'}:action);
    const problem=level.number===66?'الترتيب غير صحيح؛ راجع العلاقات الزمنية.':
      level.number===67?'النمط غير مطابق أو عدد البذور غير صحيح.':'لا يوجد عمود ارتكاز في الموضع.';
    return {accepted:result.ok,state:engine,error:result.error?problem:undefined,message:problem};
  }
},level);
const model={...replay,snapshot:raw=>replay.snapshot(raw)?.snapshot(),won:raw=>replay.snapshot(raw)?.snapshot().won===true};

export const createDriver=options=>createLegacyDriver(options,{
  E:model,number:'067',base:new URL('./',import.meta.url),
  createView:context=>createView(context,{render,level})
});
