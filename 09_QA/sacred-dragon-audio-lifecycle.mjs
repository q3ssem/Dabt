import test from 'node:test';
import assert from 'node:assert/strict';
import {createExperience} from '../03_APPLICATION/experience/experience.mjs';

function fixture(){
 const view=new EventTarget(),doc=Object.assign(new EventTarget(),{
  defaultView:view,hidden:false,createElement:()=>({canPlayType:()=>'probably'})
 });
 const media=[],games=['a','b','c'].map(game=>({
  game,policy:'play',actions:{drop:'settle'},
  cues:Object.fromEntries(['entry','engage','settle'].map(name=>[name,{wav:{path:game+'-'+name+'.wav'}}]))
 }));
 const api=createExperience({runtime:{games},doc,base:'https://example.invalid/',makeAudio:src=>{
  const audio={src,paused:true,currentTime:0,plays:0,loads:0,
   play(){this.paused=false;this.plays++;return Promise.resolve()},
   pause(){this.paused=true},
   removeAttribute(name){if(name==='src')this.src=null},
   load(){this.loads++}
  };
  media.push(audio);return audio;
 }});
 return {api,view,doc,media,plays:()=>media.reduce((n,m)=>n+m.plays,0)};
}

test('pagehide silences late callbacks even before visibilitychange; pageshow never auto-plays',()=>{
 const {api,view,doc,media,plays}=fixture();
 assert.equal(api.cue('a','entry'),'entry');
 view.dispatchEvent(new Event('pagehide'));
 assert.equal(doc.hidden,false);
 assert.equal(media[0].paused,true);
 assert.equal(api.cue('b','entry'),null);
 assert.equal(plays(),1);
 view.dispatchEvent(new Event('pageshow'));
 assert.equal(plays(),1);
 assert.equal(api.cue('b','entry'),'entry');
 assert.equal(plays(),2);
 doc.hidden=true;
 doc.dispatchEvent(new Event('visibilitychange'));
 view.dispatchEvent(new Event('pageshow'));
 assert.equal(api.cue('a','entry'),null);
 assert.equal(plays(),2);
});
test('repeated pagehide drains both warm games; passive restore does not recreate media',()=>{
 const {api,view,media,plays}=fixture();
 for(let i=1;i<=20;i++){
  api.cue('a','entry');api.cue('b','entry');
  assert.equal(plays(),i*2);
  view.dispatchEvent(new Event('pagehide'));
  view.dispatchEvent(new Event('pagehide'));
  assert.ok(media.every(m=>m.paused&&m.src===null&&m.loads===1));
  view.dispatchEvent(new Event('pageshow'));
  assert.equal(media.length,i*2);
 }
});
test('releasing a game before its first settle cannot resurrect its media',async()=>{
 const {api,media}=fixture();
 api.onAction('a',{type:'drop'},true,null);
 api.release('a');
 await new Promise(resolve=>setTimeout(resolve,45));
 assert.equal(media.length,0);
});
test('releasing a different game never cancels a live game’s settle',async()=>{
 const {api,media,plays}=fixture();
 api.cue('b','entry');
 api.onAction('a',{type:'drop'},true,null);
 api.release('b');
 await new Promise(resolve=>setTimeout(resolve,45));
 assert.equal(plays(),2);
 assert.equal(media.at(-1).src,'https://example.invalid/a-settle.wav');
});
