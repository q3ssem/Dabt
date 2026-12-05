import * as E from './engine.js';import * as V from './view.js';import {makeDriver} from '../../../driver.js';
export function createDriver(options){return makeDriver(E,V,1,options);}
