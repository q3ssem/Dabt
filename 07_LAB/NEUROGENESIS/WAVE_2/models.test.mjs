import test from 'node:test';
import {verify} from './models.mjs';
test('wave 2 six rule models, 1000 seeds and three levels',()=>{for(let seed=0;seed<1000;seed++)for(let l=1;l<=3;l++)verify(seed,l)});
