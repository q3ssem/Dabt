import definition from './definition.mjs';
import {createEngine} from './engine.js';
import {appliedModel} from '../level-model.mjs';
const E=appliedModel(createEngine(definition));
const offlineAssets=['assets/leader.png','assets/travel_journal.webp'];
import {createView} from './view.mjs';
import {createLegacyDriver} from '../runtime.mjs';
export const createDriver=options=>createLegacyDriver(options,{E,createView,offlineAssets,number:'013',base:new URL('./',import.meta.url)});
