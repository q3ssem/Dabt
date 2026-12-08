import assert from 'node:assert/strict';
import {reefGlideDuration} from '../04_PUZZLES/dragonwar1/072/view.mjs';
import reef from '../04_PUZZLES/dragonwar1/072/definition.mjs';
import {createEngine as reefGame} from '../04_PUZZLES/dragonwar1/072/engine.js';
import hold from '../04_PUZZLES/dragonwar1/075/definition.mjs';
import {createEngine as holdGame} from '../04_PUZZLES/dragonwar1/075/engine.js';
import tide from '../04_PUZZLES/dragonwar1/077/definition.mjs';
import {createEngine as tideGame} from '../04_PUZZLES/dragonwar1/077/engine.js';
assert.equal(reefGlideDuration(1),325);assert.equal(reefGlideDuration(2),410);assert.equal(reefGlideDuration(6),680);
const r=reefGame(reef);assert.equal(r.shortest().length,10);assert.ok(r.dispatch({type:'move',value:1}));assert.deepEqual(r.snapshot(),{pos:23,moves:1});
const h=holdGame(hold);let s=h.initial();for(const p of [33,28,23,18]){const n=h.act(s,p);assert.ok(n.ok);s=n.state}
assert.equal(s.t,4);assert.equal(Array.from({length:35},(_,i)=>i).filter(i=>h.flooded(i,s.t)).length,5);
const t=tideGame(tide);assert.equal(t.rock(26,0).safe,true);const wait=t.act(t.initial(),34);assert.ok(wait.ok);assert.equal(wait.state.t,1);assert.equal(t.rock(26,1).safe,false);
console.log(JSON.stringify({reef:'PASS',hold:'PASS',tide:'PASS',rulesUnchanged:true}));
