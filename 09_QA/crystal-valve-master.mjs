import assert from 'node:assert/strict';
import * as E from '../04_PUZZLES/dragonwar1/005/abyss-engine.mjs';
import {masterStages} from '../04_PUZZLES/dragonwar1/005/master-stages.mjs';
const all=[];for(let a=0;a<7;a++)for(let b=0;b<7;b++)for(let c=0;c<7;c++)for(let d=0;d<7;d++)all.push([a,b,c,d]);
let s=E.initial();for(const def of masterStages){s=E.step(s,{type:'select',id:def.id});const w=all.filter(r=>E.solved(def,r));assert.equal(w.length,1);for(let i=0;i<4;i++)for(let j=0;j<Math.min(w[0][i],7-w[0][i]);j++)s=E.step(s,{type:'turn',i,delta:w[0][i]<=3?1:-1});assert.equal(s.stages[def.id].submitted,false);s=E.step(s,{type:'submit'});assert.ok(s.stages[def.id].submitted);assert.ok(E.decode(E.encode(s)));}assert.ok(E.won(s));console.log('Valve Master verified');
