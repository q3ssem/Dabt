import test from 'node:test';
import {verify} from './models.mjs';
test('six research models: 1000 seeds x 3 levels',()=>{for(let seed=0;seed<1000;seed++)for(let level=1;level<=3;level++)verify(seed,level)});
