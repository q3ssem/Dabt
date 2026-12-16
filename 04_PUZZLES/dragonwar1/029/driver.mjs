import definition from './definition.mjs';
import {createEngine} from './engine.js';
import {replayModel} from '../replay-model.mjs';
import {createView} from './view.mjs';
import {createLegacyDriver} from '../runtime.mjs';

const engine = createEngine(definition);
const rules = {
  create: engine.start,
  hint: engine.hint,
  act(state, action) {
    const result = engine.step(state, action);
    if (!result.ok) return {accepted: false, message: result.reason};
    return {accepted: true, state: result.state};
  }
};
const replay = replayModel(rules, definition);
const model = {
  ...replay,
  snapshot(raw) {
    const state = replay.snapshot(raw);
    return {...state, won: engine.win(state), message: engine.feedback(state)};
  },
  won: raw => engine.win(replay.snapshot(raw))
};

const offlineAssets=definition.labels.flatMap((group,column)=>group.map((_,index)=>`assets/runtime-sprite-${column}-${index}.webp`));
export const createDriver = options => createLegacyDriver(options, {
  E: model, createView, offlineAssets, number: '029', base: new URL('./', import.meta.url)
});
