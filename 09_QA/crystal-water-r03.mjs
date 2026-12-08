import assert from 'node:assert/strict';
import level from '../04_PUZZLES/dragonwar1/080/definition.mjs';
import {trace,proof} from '../04_PUZZLES/dragonwar1/080/engine.js';
import {coralTravel} from '../04_PUZZLES/dragonwar1/080/view.mjs';
import flow from '../04_PUZZLES/dragonwar1/008/engine.module.mjs';
const failed=trace(level,level.initial),solutions=proof(level);
assert.equal(failed.ok,false);assert.equal(failed.path.length,2);assert.equal(solutions.length,1);
for(const path of [failed.path,solutions[0].path]){
 const {duration,frames}=coralTravel(path,level.cols,level.rows);
 assert.ok(duration>=460&&duration<=2800);assert.equal(frames.length,path.length);assert.equal(frames[0].offset,0);assert.equal(frames.at(-1).offset,1);
 for(let i=0;i<path.length;i++){const [r,c]=path[i];assert.ok(Math.abs(parseFloat(frames[i].left)-(c+.5)*100/level.cols)<1e-9);assert.ok(Math.abs(parseFloat(frames[i].top)-(r+.5)*100/level.rows)<1e-9);if(i)assert.equal(Math.abs(r-path[i-1][0])+Math.abs(c-path[i-1][1]),1)}
}
let count=0;for(let k=0;k<729;k++){const g=Array.from({length:6},(_,i)=>1+Math.floor(k/3**i)%3),v=flow.evaluate(g);assert.equal(v.values[5]+v.values[6]+v.values[7],64);if(v.won)count++}assert.equal(count,1);
console.log(JSON.stringify({flowConservation:'PASS',configurations:729,coralTrace:'PASS',paths:2,engineChanged:false}));
