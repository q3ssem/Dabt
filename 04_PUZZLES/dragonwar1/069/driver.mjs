import level from './definition.mjs';
import {createLegacyDriver} from '../runtime.mjs';
import {render} from './authored-view.js';
import {createEngine} from './engine.js';
import {factoryModel} from '../factory-model.mjs';
import {createView} from '../choice-board-view.mjs';
const model=factoryModel({createEngine(){
  const engine=createEngine(level);
  return {...engine,isSolved:()=>engine.snapshot().won,
    dispatch:action=>({ok:engine.dispatch(action),error:'راجع الخانات أو عدد مرات الاختيار.'})};
}});

export const createDriver=options=>createLegacyDriver(options,{
  E:model,number:'069',base:new URL('./',import.meta.url),
  createView:context=>createView(context,{render,level})
});
