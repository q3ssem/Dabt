import assert from 'node:assert/strict';
import level from '../04_PUZZLES/dragonwar1/082/definition.mjs';
import {createEngine,rules,moves,after,xor,optimal} from '../04_PUZZLES/dragonwar1/082/engine.js';
const winners=d=>moves(d.piles,d.limits).filter(m=>xor(after(d.piles,m),d.limits)===0);
assert.deepEqual(level.piles,[8,7,7]);assert.deepEqual(level.limits,[2,3,4]);
assert.equal(winners(level).length,3);assert.equal(moves(level.piles,level.limits).length,9);
assert.equal(winners(level.expert).length,1);assert.equal(moves(level.expert.piles,level.expert.limits).length,12);
const oldLog={schema:1,actions:[{type:'take',pile:0,count:1}]};
const legacy=createEngine(level,rules);assert.ok(legacy.restore(oldLog));assert.deepEqual(legacy.serialize(),oldLog);
assert.equal(legacy.snapshot().mode,undefined);assert.equal(legacy.dispatch({type:'challenge',mode:'expert'}).ok,false);
const fresh=()=>createEngine(level,rules);
const e=fresh();assert.ok(e.dispatch({type:'challenge',mode:'expert'}).ok);assert.ok(e.dispatch({type:'challenge',mode:'classic'}).ok);assert.deepEqual(e.snapshot(),fresh().snapshot());
e.dispatch({type:'challenge',mode:'expert'});
let rounds=0;
while(e.snapshot().status==='playing'){
 const s=e.snapshot(),m=optimal(s.piles,level.expert.limits);
 assert.ok(e.dispatch({type:'take',...m}).ok);rounds++;assert.ok(rounds<30);
}
assert.ok(e.isSolved());const recovered=fresh();assert.ok(recovered.restore(e.serialize()));assert.deepEqual(recovered.snapshot(),e.snapshot());
const failures=[];
for(const m of moves(level.expert.piles,level.expert.limits)){
 if(winners(level.expert).some(w=>w.pile===m.pile&&w.count===m.count))continue;
 const game=fresh();game.dispatch({type:'challenge',mode:'expert'});game.dispatch({type:'take',...m});let n=0;
 while(game.snapshot().status==='playing'){const s=game.snapshot();game.dispatch({type:'take',...optimal(s.piles,level.expert.limits)});assert.ok(++n<30);}
 assert.equal(game.snapshot().status,'lost');failures.push(m);
}
assert.equal(failures.length,11);
console.log(JSON.stringify({classic:{moves:9,winning:3},expert:{moves:12,winning:1,losingOpenings:11},rounds,legacyReplay:'PASS'}));
