import engine from './model.mjs';
import {createView} from './view.mjs';
import {createLegacyDriver} from '../runtime.mjs';

export const createDriver = options => createLegacyDriver(options, { E: engine, createView, number: '018', base: new URL('./', import.meta.url) });
