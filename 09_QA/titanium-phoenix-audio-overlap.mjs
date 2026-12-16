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
test('a neutral fallback move replaces, rather than overlaps, approved entry audio',()=>{
 const cue=approvedEntry();
 try{
  assert.equal(sfx.after('move',entry,{...entry,seed:41}),'move');
  assert.equal(cue.paused,true);
  assert.equal(cue.currentTime,0);
  assert.equal(active().length,1);
  assert.notEqual(active()[0],cue);
  assert.equal(sfx.after('move',entry,{...entry,phase:'done',result:{correct:true},seed:41}),'correct');
  assert.equal(active().length,1);
  assert.ok(active()[0].src.endsWith(game.cues.finish.opus.path));
 }finally{sfx.stop();uxe.stop();}
});
test('silent phases never steal the active approved cue or start a fallback',()=>{
 const cue=approvedEntry();
 try{
  const clip=media.length;
  const study={...entry,phase:'study'};
  assert.equal(sfx.after('begin',study,entry),null);
  assert.equal(sfx.after('move',study,entry),null);
  assert.equal(media.length,clip);
  assert.deepEqual(active(),[cue]);
 }finally{sfx.stop();uxe.stop();}
});
