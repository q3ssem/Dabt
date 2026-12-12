import {swarmTrajectory} from '../../NEUROGENESIS/R04/swarm-motion.mjs';
import assert from 'node:assert/strict';
import {createRound} from '../../NEUROGENESIS/R04/session.mjs';
const point=i=>[.21+i%3*.29,.21+Math.floor(i/3)*.29];
let min=1,edge=1,tests=0;
for(const level of [1,2,3])for(let seed=1;seed<=100;seed++){
 const r=createRound('NG21',seed,level);r.dispatch({type:'begin'});
 for(const [a,b] of r.view().moves){
  const [x,y]=point(a),[X,Y]=point(b);
  const frames=swarmTrajectory(1000*(X-x),1000*(Y-y),107,y===Y,1);
  for(const frame of frames){
   const [u,v]=frame.transform.match(/translate\((-?[\d.]+)px,(-?[\d.]+)px\)$/).slice(1).map(n=>Number(n)/1000);
   const nodes=Array.from({length:9},(_,j)=>j===a?[x+u,y+v]:j===b?[X-u,Y-v]:point(j));
   for(const i of [a,b]){
    const [h,k]=nodes[i];edge=Math.min(edge,h,k,1-h,1-k);
    nodes.forEach(([l,m],j)=>{if(i!==j)min=Math.min(min,Math.hypot(h-l,k-m))});
   }
   tests++;
  }
 }
}
console.log({min,edge,tests});
assert.ok(edge>.088 && min>.176);
