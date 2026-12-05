import * as source from './engine.mjs';
import {factoryModel} from '../factory-model.mjs';
const E=factoryModel(source);
import {createView} from './view.mjs';
import {createLegacyDriver} from '../runtime.mjs';
export const createDriver=options=>createLegacyDriver(options,{E,createView,number:'010',base:new URL('./',import.meta.url)});
