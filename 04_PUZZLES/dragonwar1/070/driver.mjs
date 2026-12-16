import level from './definition.mjs';
import {createLegacyDriver} from '../runtime.mjs';
import {createView} from './authored-view.js';
import {createEngine} from './engine.js';
import {factoryModel} from '../factory-model.mjs';
const model=factoryModel({createEngine(){
  const engine=createEngine(level);
  return {...engine,isSolved:()=>engine.snapshot().won,
    dispatch:action=>({ok:engine.dispatch(action),error:'راجع الخانات أو عدد مرات الاختيار.'})};
}});

// W02 P31: UXE's approved A files own accepted-seat playback.
const offlineAssets=["assets/w02-r18c/L02_chest.webp", "assets/w02-r18c/L02_socket.webp", "assets/w02-r18c/L03_anchor.webp", "assets/w02-r18c/L03_coin.webp", "assets/w02-r18c/L03_crescent.webp", "assets/w02-r18c/L03_skull.webp", "assets/w02-r18c/L03_sun.webp", "assets/w02-r18c/L04_gold.webp", "assets/w02-r18c/L04_silver.webp", "assets/w02-r18c/L05_latch.webp", "assets/w02-r18c/L06_flash.webp", "assets/w02-r18c/L07_opened.webp"];
export function createDriver(options){
  const opts={...options,services:{...options.services,audio:undefined}};
  const driver=createLegacyDriver(opts,{E:model,createView,number:'070',base:new URL('./',import.meta.url),offlineAssets});
  const dispatch=driver.dispatch;
  driver.dispatch=action=>{
    const result=dispatch(action);
    return result?.error?{...result,accepted:false}:result;
  };
  return driver;
}
