import assert from 'node:assert/strict';
import lamps from '../04_PUZZLES/dragonwar1/031/definition.mjs';
import {model as lights} from '../04_PUZZLES/dragonwar1/031/driver.mjs';
import sudoku from '../04_PUZZLES/dragonwar1/057/definition.mjs';
import {model as shapes} from '../04_PUZZLES/dragonwar1/057/driver.mjs';
import {makeEngine} from '../04_PUZZLES/dragonwar1/057/engine.js';
const run=(model,raw,a)=>{const x=model.transition(raw,a);assert.equal(x.error,undefined);return x.state};
const active=Array.from({length:36},(_,i)=>i).filter(i=>!lamps.blocks.includes(i));
const effects=active.map(i=>active.reduce((m,j,k)=>Math.abs(Math.floor(i/6)-Math.floor(j/6))+Math.abs(i%6-j%6)<=1?m^(1<<k):m,0));
function half(a){const map=new Map();for(let m=0;m<2**a.length;m++){let v=0,w=0;for(let j=0;j<a.length;j++)if(m>>j&1){v^=a[j];w++}if(!map.has(v)||map.get(v).w>w)map.set(v,{w,m});}return map}
const left=half(effects.slice(0,16)),right=half(effects.slice(16));
function minimum(initial){const goal=initial.reduce((m,i)=>m^(1<<active.indexOf(i)),0);let best=Infinity,solution;for(const [v,x] of right){const y=left.get(goal^v);if(y&&x.w+y.w<best){best=x.w+y.w;solution=[y.m,x.m]}}return {best,presses:active.filter((_,i)=>solution[i>=16?1:0]>>(i%16)&1)}}
for(const [model,oldAction] of [[lights,{type:'toggle',i:0}],[shapes,{type:'source',command:{i:0,x:-1}}]]){
 const historical=run(model,model.initial(),oldAction);assert.deepEqual(model.restore(historical),historical);assert.equal(model.snapshot(historical).mode,'classic');assert.ok(model.transition(historical,{type:'challenge',mode:'expert'}).error);
 let trial=run(model,model.initial(),{type:'challenge',mode:'expert'});assert.equal(model.snapshot(trial).mode,'expert');assert.deepEqual(model.restore(trial),trial);
 trial=run(model,trial,{type:'challenge',mode:'classic'});assert.equal(model.snapshot(trial).mode,'classic');
}
const original=minimum(lamps.initial),expert=minimum(lamps.expert.initial);
assert.equal(original.best,12);assert.equal(expert.best,20);
let l=run(lights,lights.initial(),{type:'challenge',mode:'expert'});for(const i of expert.presses)l=run(lights,l,{type:'toggle',i});assert.ok(lights.won(l));assert.deepEqual(lights.restore(l),l);
const hard={...sudoku,...sudoku.expert};
assert.equal(sudoku.givens.filter(x=>x>=0).length,13);assert.equal(hard.givens.filter(x=>x>=0).length,8);
assert.equal(makeEngine(sudoku).count(),1);assert.equal(makeEngine(hard).count(),1);
function solve(input){const a=input.slice();function go(){let p=-1,opts;for(let i=0;i<36;i++)if(a[i]<0){let cs=[0,1,2,3,4,5].filter(x=>!a.some((v,j)=>i!==j&&v===x&&(Math.floor(i/6)===Math.floor(j/6)||i%6===j%6||Math.floor(i/12)===Math.floor(j/12)&&Math.floor(i%6/3)===Math.floor(j%6/3))));if(!cs.length)return false;if(p<0||cs.length<opts.length){p=i;opts=cs}}if(p<0)return true;for(const x of opts){a[p]=x;if(go())return true;a[p]=-1}return false}assert.ok(go());return a}
let s=run(shapes,shapes.initial(),{type:'challenge',mode:'expert'});const solution=solve(hard.givens);for(let i=0;i<36;i++)if(hard.givens[i]<0)s=run(shapes,s,{type:'source',command:{i,x:solution[i]}});assert.ok(shapes.won(s));assert.deepEqual(shapes.restore(s),s);
console.log(JSON.stringify({lights:{classicMinimum:12,expertMinimum:20},sudoku:{classicGivens:13,expertGivens:8,unique:true},legacyReplay:'PASS'}));
