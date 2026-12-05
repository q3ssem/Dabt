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
function actionAudio(action, raw) {
  const snapshot=model.snapshot(raw);
  const filename=action.type==='hint'?'hint':snapshot.solved?'success':action.type==='check'?'water':'gate';
  return new Audio(new URL('assets/' + filename + '.wav', base));
}
export const createDriver = options => createLegacyDriver(options, {E:model,createView,number:'039',base, actionAudio});
