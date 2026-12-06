import {driverFor} from './driver.mjs';
import {createEngine as balance} from '../RC5/ATHRAN_STATIONS/ml10_04/engine.mjs';
import {createEngine as testimony} from '../RC5/ATHRAN_STATIONS/ml10_05/engine.mjs';
import {createEngine as mirrors} from '../RC5/ATHRAN_STATIONS/ml10_06/engine.mjs';

const engines = Object.freeze({ml10_04:balance, ml10_05:testimony, ml10_06:mirrors});
export function rc5DriverFor(stationId) {
  if (!Object.hasOwn(engines, stationId)) throw new Error('Unknown RC5 B02 station');
  return driverFor(stationId, engines[stationId]);
}
