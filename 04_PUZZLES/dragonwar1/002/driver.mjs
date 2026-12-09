import E from './engine.module.mjs';
import {createView} from './view.mjs';
import {createLegacyDriver} from '../runtime.mjs';
export const createDriver=options=>createLegacyDriver(options,{E,createView,number:'002',base:new URL('./',import.meta.url),offlineAssets:['welcome','thinking','concerned','success'].map(p=>'assets/leader_'+p+'.png')});
