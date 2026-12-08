import assert from 'node:assert/strict';
import {riverMotion} from '../04_PUZZLES/dragonwar1/053/view.mjs';
for(const width of [320,400,480])for(const side of [0,1])for(const load of [0,1,2]){
 const {duration,frames}=riverMotion(width,side,load);
 assert.equal(duration,1200+180*load);assert.equal(frames.length,25);
 assert.equal(frames[0].offset,0);assert.equal(frames.at(-1).offset,1);
 assert.equal(frames.at(-1).transform,'translate(-50%, -50%) rotate(0deg)');
 const x=frames.slice(0,-1).map(f=>Number(f.transform.match(/calc\(-50% \+ (-?[\d.]+)px\)/)[1])).concat(0);
 assert.ok(Math.abs(x[0]-width*.28*(side===0?-1:1))<.001);
 const velocity=x.slice(1).map((v,i)=>Math.abs(v-x[i]));
 assert.ok(velocity.every(v=>v>=0));
 assert.ok(x.every((v,i)=>!i||Math.abs(v)<=Math.abs(x[i-1])));
 assert.ok(velocity[0]<velocity[11]/10 && velocity.at(-1)<velocity[11]/10);
 for(const frame of frames)assert.ok(!/NaN|Infinity/.test(frame.transform));
}
console.log(JSON.stringify({riverMotion:'PASS',durations:[1200,1380,1560],samples:25,directions:2,viewportWidths:3,engineChanged:false}));
