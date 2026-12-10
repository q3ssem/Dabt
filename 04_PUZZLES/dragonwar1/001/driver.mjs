import E from './engine.module.mjs';
import {createView} from './view.mjs';
import {createLegacyDriver} from '../runtime.mjs';
const offlineAssets=[
 ...['welcome','thinking','concerned','success'].map(pose=>'assets/nuha_'+pose+'.png'),
 ...['stone_well.png','skull_rock.png','moss_cave.png','treasure_chest.png','coastal-lighthouse-r03.png'].map(file=>'assets/'+file)
];
export const createDriver=options=>createLegacyDriver(options,{E,createView,offlineAssets,number:'001',base:new URL('./',import.meta.url)});
