import definition from './definition.mjs';
import {makeGame} from './engine.js';
import {journalModel} from '../level-model.mjs';
const E=journalModel(makeGame,definition);
import {createView} from './view.mjs';
import {createLegacyDriver} from '../runtime.mjs';

// Only signed A audio via UXE. No generic fallback tone or cue on stale/denied choices.
const assets=["assets/w02-r18c/L02_anchor_trace.webp", "assets/w02-r18c/L02_bell_trace.webp", "assets/w02-r18c/L02_current.webp", "assets/w02-r18c/L02_jar_trace.webp", "assets/w02-r18c/L02_mooring.webp", "assets/w02-r18c/L02_trunk_trace.webp", "assets/w02-r18c/L03_anchor.webp", "assets/w02-r18c/L03_bell.webp", "assets/w02-r18c/L03_jar.webp", "assets/w02-r18c/L03_trunk.webp", "assets/w02-r18c/L03_whirlpool.webp", "assets/w02-r18c/L04_selection.webp", "assets/w02-r18c/L05_splash.webp", "assets/w02-r18c/L06_bubbles.webp", "assets/w02-r18c/L07_reward.webp", "assets/w02-r18c/sand.webp"];
export function createDriver(options){
 const driver=createLegacyDriver({...options,services:{...options.services,audio:undefined}},{
  E,createView,number:'015',base:new URL('./',import.meta.url),offlineAssets:assets
 });
 const dispatch=driver.dispatch;
 driver.dispatch=action=>{
  const old=E.snapshot(driver.snapshot());
  const result=dispatch(action);
  if(!result)return result;
  const now=E.snapshot(result.state);
  const accepted=!result.error&&(
   (action.kind==='ship'&&old.selected!==now.selected)||
   (action.kind==='object'&&old.assignments.some((v,i)=>v!==now.assignments[i]))
  );
  return {...result,accepted};
 };
 return driver;
}

