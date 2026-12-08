import assert from 'node:assert/strict';
import {runtimeFit} from '../03_APPLICATION/ui/runtime-fit.js';
for(const w of [320,375,390,402,430,820])for(const h of [375,667,780,844,932,1100])for(const chrome of [56,80,112])for(const stage of [600,932,1200]){
 const f=runtimeFit(w,h,chrome,stage),expected=Math.min(1,w/430);
 assert.equal(f.scale,expected);assert.ok(f.touch*f.scale>=44-1e-9);
 assert.equal(f.stageHeight,stage);assert.equal(f.scroll,stage*expected>Math.max(0,h-chrome)+.5);
 assert.ok(430*f.scale<=w+1e-9);
}
assert.equal(runtimeFit(430,780,56).scale,1);
assert.equal(runtimeFit(390,844,56).scale,390/430);
assert.equal(runtimeFit(0,844,56),null);
console.log(JSON.stringify({cases:324,widthFirst:true,shortContentNotShrunk:true,safeTouchFloor:true}));
