import level from './definition.mjs';
import {render} from './authored-view.js';
import {createView} from '../board-view.mjs';
import {createLegacyDriver} from '../runtime.mjs';
import {createEngine} from './engine.js';
import {actionLogModel} from '../action-log-model.mjs';
const model=actionLogModel(()=>createEngine(level));

const base=new URL('./',import.meta.url);
function actionAudio(action, raw, error) {
  const state=model.snapshot(raw);
  const name=state.solved?'success':action.type==='hint'?'hint':action.type==='check'?'error':'place';
  return new Audio(new URL('assets/'+name+'.wav',base));
}

export const createDriver=options=>createLegacyDriver(options,{
  E:model,number:'043',base,actionAudio,
  createView: context=>createView(context,{render,level})
});
