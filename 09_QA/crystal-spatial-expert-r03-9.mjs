import assert from 'node:assert/strict';
import mirror from '../04_PUZZLES/dragonwar1/049/definition.mjs';
import * as B from '../04_PUZZLES/dragonwar1/049/engine.js';
import {model as bm} from '../04_PUZZLES/dragonwar1/049/driver.mjs';
import maps from '../04_PUZZLES/dragonwar1/050/definition.mjs';
import * as M from '../04_PUZZLES/dragonwar1/050/engine.js';
import {model as mm} from '../04_PUZZLES/dragonwar1/050/driver.mjs';
const ch={type:'challenge',mode:'expert'};
const act=(m,s,a)=>{const r=m.transition(s,a);assert.equal(r.error,undefined);return r.state};
const source=command=>({type:'source',command});
const hardB={...mirror,...mirror.expert},bp=B.solve(mirror);
assert.equal(bp.count,1);assert.equal(B.solve(hardB).count,1);
assert.equal(bp.witness.filter((x,i)=>x!==mirror.s0[i]).length,5);
assert.equal(bp.witness.filter((x,i)=>x!==hardB.s0[i]).length,6);
let b=act(bm,bm.initial(),ch);for(let i=0;i<6;i++)if(bm.snapshot(b).value[i]!==bp.witness[i])b=act(bm,b,source(i));assert.ok(bm.won(b));assert.deepEqual(bm.restore(b),b);
function shortest(l){const actions=[{dy:1,dx:0},{dy:-1,dx:0},{dy:0,dx:1},{dy:0,dx:-1},{rotate:true}],q=[[M.initial(l),[]]],seen=new Set([M.initial(l).join(',')]);for(let i=0;i<q.length;i++){const [s,path]=q[i];if(M.won(l,s))return path;for(const a of actions){const n=M.act(l,s,a);if(n&&!seen.has(n.join(','))){seen.add(n.join(','));q.push([n,[...path,a]])}}}return null}
const hardM={...maps,...maps.expert},mp=shortest(hardM),orig=shortest(maps);
assert.equal(M.solve(maps).count,1);assert.equal(orig.length,5);assert.equal(mp.length,7);
let m=act(mm,mm.initial(),ch);for(const a of mp)m=act(mm,m,source(a));assert.ok(mm.won(m));assert.deepEqual(mm.restore(m),m);
for(const [model,command] of [[bm,0],[mm,orig[0]]]){
 const historical=act(model,model.initial(),source(command));assert.deepEqual(model.restore(historical),historical);assert.equal(model.snapshot(historical).mode,'classic');assert.ok(model.transition(historical,ch).error);
 let v=act(model,model.initial(),ch);assert.equal(model.snapshot(v).mode,'expert');v=act(model,v,{type:'challenge',mode:'classic'});assert.equal(model.snapshot(v).mode,'classic');
}
console.log(JSON.stringify({mirrors:{minimum:[5,6],solutions:1},maps:{minimum:[5,7],solutions:1},legacyReplay:'PASS'}));
