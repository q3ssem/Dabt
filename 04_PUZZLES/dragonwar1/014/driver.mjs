import definition from './definition.mjs';
import {makeGame} from './engine.js';
import {journalModel} from '../level-model.mjs';
const E=journalModel(makeGame,definition);
import {createView} from './view.mjs';
import {createLegacyDriver} from '../runtime.mjs';
export const createDriver=options=>createLegacyDriver(options,{E,createView,number:'014',offlineAssets:definition.icons.flatMap((icon,i)=>['assets/runtime-'+icon.replace('.png','.webp'),'assets/state-'+i+'-lit.webp','assets/state-'+i+'-dark.webp']),base:new URL('./',import.meta.url)});
