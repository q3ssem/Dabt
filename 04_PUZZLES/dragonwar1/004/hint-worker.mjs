import {boundedHint} from './hint.mjs';
self.onmessage=({data})=>{const {cars,gates}=data;const r=boundedHint(cars,gates,{maxNodes:18000,maxMs:1000});self.postMessage(r);};
