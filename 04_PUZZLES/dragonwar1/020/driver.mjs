import definition from './definition.mjs';
import {create, act, hint} from './engine.js';
import {replayModel} from '../replay-model.mjs';
const engine = replayModel({create, act, hint}, definition);
import {createView} from './view.mjs';
import {createLegacyDriver} from '../runtime.mjs';

export const createDriver = options => createLegacyDriver(options, { E: engine, createView, number: '020', base: new URL('./', import.meta.url) });
