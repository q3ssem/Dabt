import level from './definition.mjs';
import * as rules from './engine.js';
import {createView} from './view.mjs';
import {replayModel} from '../replay-model.mjs';
import {createLegacyDriver} from '../runtime.mjs';

const replay = replayModel({
  create: rules.initial,
  hint: state => rules.hint(state, level),
  act(state, action) {
    const next = rules.step(state, action, level);
    return {accepted:Boolean(next), state:next, message:'أكمل الاختيارات المطلوبة أو اختر حركة صالحة.'};
  }
}, level);

const model = {
  ...replay,
  snapshot(raw) {
    const state = replay.snapshot(raw);
    return {state, won:rules.solved(state, level), error:rules.error(state, level)};
  },
  won:raw => rules.solved(replay.snapshot(raw), level)
};
const base = new URL('./', import.meta.url);

function actionAudio(action, raw) {
  const state = model.snapshot(raw);
  const name = action.type === 'hint' ? 'hint' : action.type === 'reset' ? 'reset' :
    state.won ? 'success' : state.error ? 'error' : action.type === 'digit' ? 'digit_' + action.value : 'digit_0';
  return new Audio(new URL('assets/' + name + '.wav', base));
}

export const createDriver = options => createLegacyDriver(options, {E:model, createView, number:'032', base, actionAudio});
