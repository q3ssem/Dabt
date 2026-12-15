import {createEngine,stageIds} from '../../04_PUZZLES/dragonwar1/003/engine.mjs';
import {runtimeFit} from '../../03_APPLICATION/ui/runtime-fit.js';
import assert from 'node:assert/strict';
let dense=0,layouts=0;
for(const bank of ['classic','master'])for(const id of stageIds){
 const engine=createEngine(id,bank),b=engine.definition();
 for(const width of [375,390,430]){
  const {scale,touch}=runtimeFit(width,667,120);
  const pitch=414/(b.size+2.25),side=Math.max(.96*pitch,Math.min(touch,.99*pitch));
  assert(Math.max(48,touch)*scale>=44);
  if(side*scale<44)dense++;
  b.mirrors.forEach(([x,y],i)=>{
   for(const [a,c] of b.mirrors.slice(i+1))assert(Math.max(Math.abs(x-a),Math.abs(y-c))*pitch>side);
  });
  layouts++;
 }
}
console.log({layouts,dense,scope:'model only, 430px stage, 414px board; verify actual controls and CSS on device'});
