import E from './engine.module.mjs';
import {createView} from './view.mjs';
import {createLegacyDriver} from '../runtime.mjs';
export const createDriver=options=>createLegacyDriver(options,{E,createView,number:'003',base:new URL('./',import.meta.url)});
