// CRYSTAL II R02.3.1d — independent old/new Rush difficulty benchmark.
// Run: node 09_QA/crystal-rush-difficulty-comparison.mjs
// Uses a separate coordinate-based BFS; one legal slide or explicit exit = one move.
// No winning journals are emitted; this QA script is not a playable-bank migration.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {STAGES} from '../04_PUZZLES/dragonwar1/004/stages.mjs';
const bank=JSON.parse(readFileSync(new URL('./RUSH_MASTER_CANDIDATE.json',import.meta.url),'utf8'));
function solve(s){
 const cars=s.cars,n=cars.length,init=cars.map(c=>c[c[3]?0:1]),k=x=>x.join(''),seen=new Set([k(init)]),q=[init],ds=[0];
 const pos=(i,p,j)=>cars[i][3]?(p+j)*6+cars[i][1]:cars[i][0]*6+p+j;
 assert.equal(s.boardSize,6);
 for(let t=0;t<q.length&&t<300000;t++){
  const p=q[t],d=ds[t],occ=new Int8Array(36).fill(-1);
  for(let i=0;i<n;i++)for(let j=0;j<cars[i][2];j++){
   const cell=pos(i,p[i],j);assert.ok(cell>=0&&cell<36&&occ[cell]<0,'invalid occupancy '+s.id);occ[cell]=i;
  }
  let clear=true;for(let x=p[0]+cars[0][2];x<6;x++)if(occ[12+x]>=0)clear=false;
  if(clear&&s.gates.every(g=>p[g.car]===g.offset))return {id:s.id,moves:d+1,visited:t+1};
  for(let i=0;i<n;i++)for(const sign of [-1,1])for(let v=p[i]+sign;v>=0&&v+cars[i][2]<=6;v+=sign){
   const cell=pos(i,v,sign===-1?0:cars[i][2]-1);
   if(occ[cell]>=0&&occ[cell]!==i)break;
   const np=p.slice();np[i]=v;const key=k(np);
   if(!seen.has(key)){seen.add(key);q.push(np);ds.push(d+1);}
  }
 }
 throw Error('No proven solution within search limit: '+s.id);
}
assert.equal(STAGES.length,20);assert.equal(bank.stages.length,20);
const before=STAGES.map(solve),after=bank.stages.map(solve);
const oldIds=new Set(before.map(x=>x.id));assert.equal(new Set(after.map(x=>x.id)).size,20);
for(let i=0;i<20;i++){
 assert.ok(!oldIds.has(after[i].id),'layout IDs must not alias legacy IDs');
 assert.equal(after[i].moves,bank.proofs.find(p=>p.id===after[i].id)?.minimumMoves);
 assert.ok(after[i].moves>before[i].moves,'new stage not harder at position '+(i+1));
 if(i)assert.ok(after[i].moves>=after[i-1].moves,'difficulty regression');
}
const average=a=>a.reduce((n,p)=>n+p.moves,0)/a.length;
console.log(JSON.stringify({before,after,avgBefore:average(before),avgAfter:average(after),harder:20,proofMatches:20},null,2));
// Migration guard: do not replace STAGES or map new IDs onto old journals.
// state.mjs validates v2 journals and completionProofs against the bank, including RUSH-20 legacyBackup.
// Any playable integration must keep the original proof validator and distinguish bank identity,
// preserve original rewards/progress, explicitly choose a new-bank entry policy, and test reload/rollback.
// This comparison does not certify browser visuals, touch, hint quality, or migration.
