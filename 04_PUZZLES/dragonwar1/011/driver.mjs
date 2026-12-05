import definition from './definition.mjs';
import {createEngine} from './engine.js';
import {factoryModel} from '../factory-model.mjs';
const E=factoryModel({createEngine(){const e=createEngine(definition);return {...e,isSolved:()=>e.snapshot().solved,dispatch:a=>{if(a.type==='reset'){e.reset();return {ok:true}}return e.dispatch(a)}}}});
import {createView} from './view.mjs';
import {createLegacyDriver} from '../runtime.mjs';
export const createDriver=options=>createLegacyDriver(options,{E,createView,number:'011',base:new URL('./',import.meta.url)});
