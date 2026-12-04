import level from './definition.mjs';
import {createLegacyDriver} from '../runtime.mjs';
import {render} from './authored-view.js';
import {createView} from '../statement-view.mjs';
import {create} from './engine.js';
import {factoryModel} from '../factory-model.mjs';
const model=factoryModel({createEngine(){
  const engine=create(level);
  return {...engine, snapshot:()=>({...engine.snapshot(),solved:engine.isSolved(),verification:engine.verify()}),
    dispatch:action=>({ok:action.type==='check'||engine.dispatch(action),error:'الحركة غير متاحة.'})};
}});

export const createDriver=options=>createLegacyDriver(options,{
  E:model,number:'046',base:new URL('./',import.meta.url),createView:context=>createView(context,{render,level})
});
