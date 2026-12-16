import level from './definition.mjs';
import {createLegacyDriver} from '../runtime.mjs';
import {createView} from './view.mjs';
import {createEngine} from './engine.js';
import {replayModel} from '../replay-model.mjs';
const rules=createEngine(level);
const replay=replayModel({
  create:rules.initial,
  hint:rules.hint,
  act(state,action){
    if(action.type!=='source')return {accepted:false,message:'الحركة غير متاحة.'};
    const result=rules.act(state,action.index);
    return {accepted:result.ok,state:result.state,message:result.msg,error:result.msg};
  }
},level);
const model={...replay,rules,won:raw=>rules.won(replay.snapshot(raw))};

// W02 P32: UXE's approved A files own accepted-step playback.
const offlineAssets=["assets/w02-r18c/L02_flag.webp", "assets/w02-r18c/L02_shore.webp", "assets/w02-r18c/L03_dry.webp", "assets/w02-r18c/L04_fixed.webp", "assets/w02-r18c/L04_flooded.webp", "assets/w02-r18c/L05_ripple.webp", "assets/w02-r18c/explorer_top.webp"];
export function createDriver(options){
  const opts={...options,services:{...options.services,audio:undefined}};
  const driver=createLegacyDriver(opts,{E:model,createView,number:'077',base:new URL('./',import.meta.url),offlineAssets});
  const dispatch=driver.dispatch;
  driver.dispatch=action=>{
    const result=dispatch(action);
    return result?.error?{...result,accepted:false}:result;
  };
  return driver;
}
