import definition from './definition.mjs';
import {create, act, hint} from './engine.js';
import {mount, render} from './authored-view.js';
import {replayModel} from '../replay-model.mjs';
import {createReplayView} from '../replay-view.mjs';
import {createLegacyDriver} from '../runtime.mjs';

const model = replayModel({create, act, hint}, definition);

export const createDriver = options => createLegacyDriver(options, {
  E: model,
  number: '028',
  base: new URL('./', import.meta.url),
  createView: context => createReplayView(context, {mount, render, model})
});
