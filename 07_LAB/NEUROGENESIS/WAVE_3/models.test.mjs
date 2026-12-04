import test from 'node:test';
import {verify} from './models.mjs';
test('Wave 3: 1000 seeds x 3 levels x five models',()=>{for(let seed=0;seed<1000;seed++)for(let l=1;l<=3;l++)verify(seed,l)});
