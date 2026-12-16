import level from './definition.mjs';
import {createView} from './view.mjs';
import {createLegacyDriver} from '../runtime.mjs';
import {createEngine} from './engine.js';
import {factoryModel} from '../factory-model.mjs';
const model = factoryModel({
  createEngine(){
    const engine = createEngine(level);
    return {...engine, isSolved:()=>engine.snapshot().won,
      dispatch:action=>({ok:engine.dispatch(action),error:'أكمل المدخلات المطلوبة أولًا.'})};
  }
});
const base = new URL('./',import.meta.url);
function actionAudio(action, raw) {
  const snapshot=model.snapshot(raw);
  const key = action.type==='hint' ? 'hint' : snapshot.won ? 'success' : snapshot.submitted ? 'error' : 'press';
  const filename = level.sounds[key];
  if (filename) return new Audio(new URL('assets/audio/' + filename + '.wav', base));
}
export const createDriver = options => createLegacyDriver(options, {E:model,createView,number:'036',base, actionAudio});
