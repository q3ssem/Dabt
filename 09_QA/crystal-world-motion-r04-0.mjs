import assert from 'node:assert/strict';
import {swarmTrajectory,SWARM_SWAP_MS} from '../NEUROGENESIS/R04/swarm-motion.mjs';
import {createRound} from '../NEUROGENESIS/R04/session.mjs';
assert.equal(SWARM_SWAP_MS,600);
const pos=f=>f.transform.match(/translate\((-?[\d.]+)px,(-?[\d.]+)px\)$/).slice(1).map(Number);
for(const [x,y] of [[120,0],[-120,0],[0,105],[0,-105]]){
 const a=swarmTrajectory(x,y,35,y===0,1),b=swarmTrajectory(-x,-y,35,y===0,-1);
 assert.equal(a.length,25);assert.deepEqual(pos(a[0]).map(v=>v+0),[0,0]);assert.deepEqual(pos(a.at(-1)).map(v=>v+0),[x,y]);
 for(let i=0;i<25;i++){const p=pos(a[i]),q=pos(b[i]);assert.ok(Math.abs(p[0]+q[0])<.001&&Math.abs(p[1]+q[1])<.001);assert.equal(a[i].offset,b[i].offset)}
}
for(const level of [1,2,3]){const r=createRound('NG21',17,level);assert.equal(r.view().phase,'study');assert.ok(r.dispatch({type:'begin'}));assert.ok(r.view().moves.length);assert.equal(r.view().marked.length,0);assert.ok(r.dispatch({type:'motionComplete'}));assert.equal(r.view().phase,'play');assert.equal(r.view().moves.length,0)}
console.log(JSON.stringify({swarmSymmetric:'PASS',fixedSwapMs:600,levels:3,engineChanges:false}));
