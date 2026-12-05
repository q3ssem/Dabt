import * as engine from './engine.js';
import * as view from './view.js';
import manifest from './manifest.js';
import {makeDriver} from '../../shared/driver.js';
export const coreManifest={id:manifest.coreId,version:manifest.version};
export function createDriver(ctx){return makeDriver(engine,view,manifest,ctx);}
