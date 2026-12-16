import level from './definition.mjs';
import {createLegacyDriver} from '../runtime.mjs';
import {createView} from './view.mjs';
import {createEngine} from './engine.js';
import {actionLogModel} from '../action-log-model.mjs';
const model=actionLogModel(()=>createEngine(level));

export const createDriver=options=>createLegacyDriver({...options,services:{...options.services,audio:undefined}},{E:model,createView,number:'061',base:new URL('./',import.meta.url)});
