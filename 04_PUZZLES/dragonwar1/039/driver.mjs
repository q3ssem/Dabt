import level from './definition.mjs';
import {createView} from './view.mjs';
import {createLegacyDriver} from '../runtime.mjs';
import {createEngine} from './engine.js';
const initial=()=>({schema:1,actions:[]});
function load(raw) {
  if (raw?.schema!==1 || !Array.isArray(raw.actions) || raw.actions.length>20000) return null;
  const engine=createEngine(level);
  return engine.restore(raw.actions)?engine:null;
}
const model={
  initial,
  restore:raw=>load(raw)?{schema:1,actions:structuredClone(raw.actions)}:initial(),
  snapshot:raw=>load(raw).snapshot(),
  won:raw=>load(raw)?.snapshot().solved===true,
  hint:raw=>load(raw).hint(),
  transition(raw, action) {
    const engine=load(raw);
    if (action.type==='hint') return {state:raw};
    if (!engine || raw.actions.length>=20000 || !engine.dispatch(action)) return {state:raw,error:'الحركة غير متاحة.'};
    return {state:{...raw,actions:[...raw.actions,action]}};
  }
};
const base = new URL('./',import.meta.url);
// Only UXE's approved A sounds. Non-winning checks and denied input are
// intentionally silent; the journal and checkpoint still update normally.
const offlineAssets=["assets/w02-r18c/L02_basin.webp", "assets/w02-r18c/L02_channel.webp", "assets/w02-r18c/L02_fountain.webp", "assets/w02-r18c/L02_golden.webp", "assets/w02-r18c/L02_pink.webp", "assets/w02-r18c/L02_red.webp", "assets/w02-r18c/L02_violet.webp", "assets/w02-r18c/L02_white.webp", "assets/w02-r18c/L03_closed.webp", "assets/w02-r18c/L04_open.webp", "assets/w02-r18c/L06_wet.webp", "assets/w02-r18c/L07_butterfly.webp"];
export function createDriver(options){
  const opts={...options,services:{...options.services,audio:undefined}};
  const driver=createLegacyDriver(opts,{E:model,createView,number:'039',base,offlineAssets});
  const dispatch=driver.dispatch;
  driver.dispatch=action=>{
    const result=dispatch(action);
    if(!result)return result;
    if(result.error||action.type==='check')return {...result,accepted:!result.error&&model.won(result.state)};
    return result;
  };
  return driver;
}
