import * as model from './engine.js';
import {createView} from './view.mjs';
import {createLegacyDriver} from '../runtime.mjs';
// ساعي الريح (pz_wind): five R02 stages + the 20 FINAL100 stages (f100-art.mjs), no timer. Engine `plan` delivered with the review package;
// saves through the host's approved store (mindlab6:pz_wind), stages through STAGE_CONFIG.
// FINAL100: a save written before the 20 new stages existed holds records for the five R02 stages only.
// engine.restore fills the missing records with fresh ones; upgrade accepts that only when every stored
// record, the active stage and the completed list come back unchanged (engine.js itself is untouched).
const upgrade=x=>{if(!x||x.v!=='WIND_R02'||!x.stages||typeof x.stages!=='object')return null;const u=model.restore(x);
 if(u.active!==x.active||JSON.stringify(u.completed)!==JSON.stringify(x.completed))return null;
 for(const id of Object.keys(x.stages))if(JSON.stringify(u.stages[id])!==JSON.stringify(x.stages[id]))return null;return u};
const E={initial:model.initial,restore:model.restore,transition:model.transition,won:model.won,upgrade};
export const createDriver=options=>createLegacyDriver(options,{E,createView,number:'087',base:new URL('./',import.meta.url),
 offlineAssets:['assets/background.webp','assets/paper_plane.webp','assets/wind_base.webp','assets/wind_rotor.webp','assets/window_open.webp','assets/stamp_sun.webp','assets/stamp_moon.webp','assets/chimney_teal.webp','assets/chimney_terracotta.webp']});
