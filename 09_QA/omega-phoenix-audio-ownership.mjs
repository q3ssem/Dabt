import assert from 'node:assert/strict';
import test from 'node:test';
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

// Load the production modules and approvals; stub only browser media/storage.
const root=process.env.OMEGA_REPO?pathToFileURL(resolve(process.env.OMEGA_REPO)+'/'):new URL('../',import.meta.url);
const runtime=JSON.parse(await readFile(new URL('03_APPLICATION/experience/runtime.json',root),'utf8'));
const game=runtime.games.find(g=>g.policy==='phoenix'&&g.cues?.entry&&g.cues?.finish&&g.game==='NG08');
assert.ok(game,'NG08 must use approved entry/finish audio');
const window=new EventTarget(),doc=Object.assign(new EventTarget(),{
 defaultView:window,hidden:false,createElement:()=>({canPlayType:()=>'probably'})
});
const media=[],storage=new Map();
Object.assign(window,{localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)}});
Object.assign(globalThis,{window,document:doc,localStorage:window.localStorage,fetch:async next=>{
 assert.equal(next.href,new URL('03_APPLICATION/experience/runtime.json',root).href);
 return {ok:true,json:async()=>runtime};
},Audio:class {
 constructor(src){this.src=src;this.paused=true;this.currentTime=0;media.push(this);}
 play(){this.paused=false;return Promise.resolve();}
 pause(){this.paused=true;}
}});
const {sfx}=await import(new URL('NEUROGENESIS/phoenix.mjs',root));
const {loadExperience}=await import(new URL('03_APPLICATION/experience/experience.mjs',root));
const uxe=await loadExperience();
const active=()=>media.filter(a=>!a.paused);
const entry={phase:'play',mode:'practice',id:game.game};
function approvedEntry(){
 assert.equal(sfx.roundStart(entry),'round-start');
 assert.equal(active().length,1);
 const [cue]=active();
 assert.ok(cue.src.endsWith(game.cues.entry.opus.path));
 cue.currentTime=.1;
 return cue;
}
test('explicit game / round exit pauses, rewinds, then permits the next approved cue',()=>{
 const cue=approvedEntry();sfx.stop();
 try{
  assert.equal(cue.paused,true);
  assert.equal(cue.currentTime,0);
  assert.equal(approvedEntry(),cue);
 }finally{uxe.stop();}
});
test('local mute stops an already-playing approved cue and re-enable stays silent until start',()=>{
 const cue=approvedEntry();
 try{
  sfx.toggle();
  assert.equal(sfx.on,false);
  assert.equal(cue.paused,true);
  assert.equal(sfx.roundStart(entry),null);
  assert.deepEqual(active(),[]);
  sfx.toggle();
  assert.deepEqual(active(),[]);
  approvedEntry();
 }finally{if(!sfx.on)sfx.toggle();uxe.stop();}
});
