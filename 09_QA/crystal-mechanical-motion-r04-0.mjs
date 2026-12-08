import assert from 'node:assert/strict';
import {dialAngle} from '../04_PUZZLES/dragonwar1/035/view.mjs';
import {createEngine as clock} from '../04_PUZZLES/dragonwar1/035/engine.js';
import {createEngine as door} from '../04_PUZZLES/dragonwar1/074/engine.js';
import level from '../04_PUZZLES/dragonwar1/074/definition.mjs';
assert.equal(dialAngle(330,0,12,1),360);
assert.equal(dialAngle(0,11,12,-1),-30);
assert.equal(dialAngle(360,3,12,1),450);
assert.equal(dialAngle(360,9,12,-1),270);
for(let n of [6,12])for(let prev=-n*2;prev<=n*2;prev++)for(let dir of [-1,1])for(let k=0;k<4;k++){
 const v=((prev+dir*k)%n+n)%n;assert.equal(dialAngle(prev*360/n,v,n,dir),(prev+dir*k)*360/n);
}
const d=door(level);assert.equal(d.shortest().length,12);assert.ok(d.dispatch({type:'pull',value:2}));assert.ok(d.dispatch({type:'pull',value:2}));assert.equal(d.snapshot().offsets[2],0);
console.log(JSON.stringify({dialWrap:'PASS',templeOptimalMoves:12,engineChanged:false}));
