import {createExperience} from '../../03_APPLICATION/experience/experience.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const runtime=JSON.parse(readFileSync('03_APPLICATION/experience/runtime.json'));
let now=0,serial=0,playing=0,frames=new Map(),made=0;
globalThis.requestAnimationFrame=f=>{frames.set(++serial,f);return serial};
globalThis.cancelAnimationFrame=k=>frames.delete(k);
const doc=new EventTarget();doc.defaultView=new EventTarget();doc.createElement=()=>({canPlayType:()=>'probably'});
const u=createExperience({runtime,doc,now:()=>now,base:'https://localhost/',makeAudio:()=>{made++;return {play(){playing++},pause(){},removeAttribute(){},load(){}}}});
const id='pz_untangle',root={getAnimations:()=>[{playState:'running'}]};
for(let i=0;i<100;i++){now+=20;u.onAction(id,{type:'move'},true,root)}
const peak=frames.size,old=[...frames.values()];u.closePuzzle(id);
const afterExit=frames.size,n=playing;now+=2000;for(const f of old)f();
console.log(JSON.stringify({peak,afterExit,late:playing-n,made}));
assert.equal(peak,1);assert.equal(afterExit,0);assert.equal(playing,n);
for(let i=0;i<50;i++){
 now+=3000;u.openPuzzle(id);u.onAction(id,{type:'move'},true,root);
 const cb=[...frames.values()];doc.hidden=true;doc.dispatchEvent(new Event('visibilitychange'));
 doc.hidden=false;const total=playing;now+=1700;for(const f of cb)f();assert.equal(total,playing);assert(!frames.size);
 u.closePuzzle(id)
}
u.beginMeasurement('NG03');const at=playing;u.cue('NG03','entry');assert.equal(at,playing);u.endMeasurement('NG03');
console.log('PASS hide/return x50, measurement silence');
