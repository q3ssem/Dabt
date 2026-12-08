import assert from 'node:assert/strict';
import {herdStride} from '../04_PUZZLES/dragonwar1/010/view.mjs';
import {createEngine,solve} from '../04_PUZZLES/dragonwar1/010/engine.mjs';
for(const [dx,dy] of [[100,0],[-100,0],[0,100],[0,-100]])for(const heavy of [true,false]){
 const m=herdStride(dx,dy,heavy);assert.equal(m.duration,heavy?360:245);
 assert.equal(m.frames[0].translate,dx+'% '+dy+'%');assert.equal(m.frames.at(-1).translate,'0% 0%');
}
const g=createEngine();const path=solve().path;assert.equal(path.length,25);
assert.ok(g.dispatch({type:'challenge',mode:'expert'}).ok);
for(const to of path)assert.ok(g.dispatch({type:'move',to}).ok);assert.ok(g.isSolved());
console.log(JSON.stringify({herdVisualProfile:'PASS',expertPath:25,ruleChanges:false}));
