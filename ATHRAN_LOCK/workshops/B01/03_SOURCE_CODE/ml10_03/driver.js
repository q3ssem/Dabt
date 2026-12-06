import * as logic from './logic.js';
import {view} from './view.js';
import {makeDriver} from '../shared/driver.js';
export const stationId='ml10_03';
export function createDriver(opts){return makeDriver(stationId,logic,view,opts);}
