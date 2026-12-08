import assert from 'node:assert/strict';
import {seaMotionPlan} from '../SEVEN_SEAS/07_LAB/seven-seas-host/adapter.js';
import {createRound} from '../NEUROGENESIS/WAVE_3/session.mjs';
import * as ice from '../SEVEN_SEAS/07_LAB/seven-seas-host/workshop/B04/03_PUZZLE_PACKAGES/B04/sea7_9/engine.js';
import * as boats from '../SEVEN_SEAS/07_LAB/seven-seas-host/workshop/B06/03_PUZZLE_PACKAGES/B06/sea7_15/engine.js';
import * as reels from '../SEVEN_SEAS/07_LAB/seven-seas-host/workshop/B07/03_PUZZLE_PACKAGES/B07/sea7_19/engine.js';
import {readFileSync} from 'node:fs';
const load=(p)=>JSON.parse(readFileSync(new URL('../SEVEN_SEAS/07_LAB/seven-seas-host/workshop/'+p,import.meta.url),'utf8'));
let b=ice.initial(),l=load('B04/03_PUZZLE_PACKAGES/B04/sea7_9/level.json'),a={to:1},n=ice.act(b,a,l).state;assert.deepEqual(seaMotionPlan(a,b,n),{kind:'ice',from:0,to:1});
b=boats.initial();a={boat:0,cell:22};n=boats.act(b,a).state;assert.deepEqual(seaMotionPlan(a,b,n),{kind:'route',cell:22});assert.equal(seaMotionPlan({boat:0,cell:21},n,b),null);
l=load('B07/03_PUZZLE_PACKAGES/B07/sea7_19/level.json');b=reels.initial(l);a={i:0};n=reels.step(b,a,l);assert.deepEqual(seaMotionPlan(a,b,n),{kind:'reels',indices:[0,1,5]});assert.equal(seaMotionPlan({type:'hint'},b,n),null);
for(const mode of ['practice','timed']){const g=createRound('NG15',17,1,mode);assert.ok(g.dispatch({type:'begin'}));const v=g.view(),choice=(v.lane+1)%3;assert.ok(g.dispatch({type:'steer',choice}));assert.equal(g.view().lane,choice);assert.equal(g.view().index,v.index);assert.equal(g.view().stepMs,v.stepMs);}
console.log(JSON.stringify({ice:'PASS',route:'PASS',reels:'PASS',steering:'PASS',timingUnchanged:true}));
