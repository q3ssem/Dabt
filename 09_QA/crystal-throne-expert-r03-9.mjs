import assert from 'node:assert/strict';
import level from '../04_PUZZLES/dragonwar1/086/definition.mjs';
import {createEngine} from '../04_PUZZLES/dragonwar1/086/engine.js';
const all=[];for(let a=0;a<6;a++)for(let b=0;b<6;b++)for(let c=0;c<6;c++)if(new Set([a,b,c]).size===3)all.push([a,b,c]);
const truth=(c,p)=>c.type==='distance'?(p[c.b]-p[c.a]+6)%6===c.d:c.group.includes(p[c.a]);
function proof(cs){const f=all.map(p=>cs.map(c=>truth(c,p)));let conflicts=0;for(let i=0;i<cs.length;i++)for(let j=i+1;j<cs.length;j++)if(!f.some(a=>a[i]&&a[j]))conflicts++;return {solutions:f.filter(a=>a.filter(v=>!v).length===1).length,near:f.filter(a=>a.filter(v=>!v).length===2).length,conflicts}}
assert.deepEqual(proof(level.clues),{solutions:1,near:4,conflicts:2});
assert.deepEqual(proof(level.expert.clues),{solutions:1,near:25,conflicts:0});
const e=createEngine(level),normal=e.solutions();assert.equal(normal.length,1);
assert.ok(e.dispatch({type:'challenge',i:1}).accepted);assert.equal(e.snapshot().mode,'expert');const hard=e.solutions();assert.equal(hard.length,1);
const solve=(game,sol)=>{for(let i=0;i<3;i++){assert.ok(game.dispatch({type:'tool',i}).accepted);assert.ok(game.dispatch({type:'socket',i:sol.placement[i]}).accepted)}assert.ok(game.dispatch({type:'clue',i:sol.false}).accepted);assert.equal(game.snapshot().won,true)};
solve(e,hard[0]);const copy=createEngine(level);assert.ok(copy.restore(e.serialize()));assert.deepEqual(copy.snapshot(),e.snapshot());assert.deepEqual(copy.serialize(),e.serialize());
const classic=createEngine(level);assert.ok(classic.dispatch({type:'tool',i:0}).accepted);assert.equal(classic.dispatch({type:'challenge',i:1}).accepted,false);assert.ok(copy.restore(classic.serialize()));assert.equal(copy.snapshot().mode,'classic');assert.deepEqual(copy.serialize(),classic.serialize());classic.reset();solve(classic,normal[0]);
console.log(JSON.stringify({placements:all.length,classic:proof(level.clues),expert:proof(level.expert.clues),legacyReplay:true}));
