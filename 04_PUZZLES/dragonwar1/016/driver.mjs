import definition from './definition.mjs';
import {makeGame} from './engine.js';
import {journalModel} from '../level-model.mjs';
const engine = journalModel(makeGame, definition);
import {echoTone} from '../../../02_CORE/tone.js';
function actionAudio(action, raw) {
  if (action.kind !== 'watch') return;
  const state = engine.snapshot(raw);
  const listener = state.definition.listeners[action.index];
  if (listener) return echoTone(390 + action.index * 110, listener.delay * .06);
}
import {createView} from './view.mjs';
import {createLegacyDriver} from '../runtime.mjs';

export const createDriver = options => createLegacyDriver(options, { E: engine, createView, actionAudio, number: '016', offlineAssets:['assets/w03-echo/rock.webp','assets/w03-echo/horn.webp'], base: new URL('./', import.meta.url) });
