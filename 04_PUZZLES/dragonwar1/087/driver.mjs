import * as model from './engine.js';
import {createView} from './view.mjs';
import {createLegacyDriver} from '../runtime.mjs';
// ساعي الريح (pz_wind): five R02 stages, no timer. Engine `plan` delivered with the review package;
// saves through the host's approved store (mindlab6:pz_wind), stages through STAGE_CONFIG.
const E={initial:model.initial,restore:model.restore,transition:model.transition,won:model.won};
export const createDriver=options=>createLegacyDriver(options,{E,createView,number:'087',base:new URL('./',import.meta.url),
 offlineAssets:['assets/background.webp','assets/paper_plane.webp','assets/wind_base.webp','assets/wind_rotor.webp','assets/window_open.webp','assets/stamp_sun.webp','assets/stamp_moon.webp','assets/chimney_teal.webp','assets/chimney_terracotta.webp']});
