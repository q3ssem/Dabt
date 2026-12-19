import test from 'node:test';
import assert from 'node:assert/strict';
import {ACTIVE_MS,createVictorySequence} from '../03_APPLICATION/victory/sequencer.mjs';
function fixture(frameMs=16){
 let now=0,seq=0,valid=true,seen=[],sounded=[],animations=[],timers=new Map(),doc={hidden:false};
 function after(fn,ms){let i=++seq;timers.set(i,{fn,t:now+ms});return i}
 function advance(target){for(;;){let next=[...timers].sort((a,b)=>a[1].t-b[1].t)[0];if(!next||next[1].t>target)break;timers.delete(next[0]);now=next[1].t;next[1].fn()}now=target}
 const node={animate(frames,timing){let a={frames,timing,cancelled:false,cancel(){this.cancelled=true}};animations.push(a);return a}};
 const root={querySelector:()=>node},mount={inert:false,dataset:{},isConnected:true,querySelector:()=>({shadowRoot:root})};
 const v=createVictorySequence({doc,wait:after,clear:id=>timers.delete(id),now:()=>now,defer:fn=>{let i=after(fn,frameMs);return()=>timers.delete(i)}});
 let params={mount,event:'victory',key:'p|level|victory',cue:{tracks:[{selector:'#goal',frames:[{opacity:0},{opacity:1}],duration:5000}]},valid:()=>valid,present(args){seen.push({now,...args});if(!args.silent)sounded.push(now)}};
 return {begin:(overrides={})=>v.begin({...params,...overrides}),advance,v,seen,sounded,animations,mount,doc,timers,invalidate:()=>valid=false};
}
test('only stage/victory, valid connected route; no effect before saved host event',()=>{const f=fixture();for(const event of ['checkpoint','progress','transition',null])assert.equal(f.begin({event}),false);assert.equal(f.seen.length,0);f.invalidate();assert.equal(f.begin(),false)});
test('one active timeline; duplicate win cannot replay, cue and panel coincide after ~2s',()=>{const f=fixture();assert(f.begin());assert.equal(f.begin(),false);f.advance(16);assert.equal(f.animations.length,1);assert.equal(f.animations[0].timing.duration,ACTIVE_MS-16);assert.equal(f.mount.inert,true);f.advance(ACTIVE_MS-1);assert.equal(f.seen.length,0);f.advance(ACTIVE_MS);assert.deepEqual(f.sounded,[ACTIVE_MS]);assert.equal(f.seen.length,1);assert.equal(f.mount.inert,false);assert.equal(f.timers.size,0)});
test('abort before first frame or mid animation never opens stale panel or plays sound',()=>{for(let t of [5,50]){const f=fixture();f.begin();f.advance(t);f.v.cancel();f.advance(5000);assert.equal(f.seen.length,0);assert.equal(f.v.pending(),null);assert.equal(f.timers.size,0);assert(f.animations.every(a=>a.cancelled));assert.equal(f.mount.inert,false)}});
test('route/level becomes invalid during motion: no panel and audio',()=>{const f=fixture();f.begin();f.advance(500);f.invalidate();f.advance(5000);assert.equal(f.seen.length,0);assert.equal(f.mount.inert,false)});
test('reduced motion immediate; uncued puzzle unchanged; hidden result silent/unfocused',()=>{for(const opt of [{reduced:true},{cue:null}]){const f=fixture();assert(f.begin(opt));assert.equal(f.seen[0].now,0);assert.equal(f.animations.length,0);assert.equal(f.mount.inert,false)}const f=fixture();f.doc.hidden=true;f.begin();assert.deepEqual(f.seen,[{now:0,silent:true,focus:false}]);assert.equal(f.sounded.length,0)});
test('background mid-transition settles quietly and restores controls',()=>{const f=fixture();f.begin();f.advance(50);f.doc.hidden=true;f.v.skip();f.advance(5000);assert.deepEqual(f.seen,[{now:50,silent:true,focus:false}]);assert.equal(f.sounded.length,0);assert(f.animations.every(a=>a.cancelled));assert.equal(f.mount.inert,false)});
test('missing art/unsupported animation fails open on frame instead of synthetic timeout',()=>{let f=fixture();f.begin({cue:{tracks:[]}});f.advance(16);assert.equal(f.seen.length,1);assert.equal(f.mount.inert,false);assert.equal(f.timers.size,0)});

test('late or absent animation frame cannot extend the deadline',()=>{for(const t of [900,5000]){const f=fixture(t);f.begin();f.advance(ACTIVE_MS);assert.equal(f.seen.length,1);assert.equal(f.seen[0].now,ACTIVE_MS);assert.equal(f.timers.size,0);assert.equal(f.mount.inert,false);assert.equal(f.animations[0].timing.duration,ACTIVE_MS-90)}});
