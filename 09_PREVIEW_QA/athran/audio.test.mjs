import test from 'node:test';import assert from 'node:assert/strict';
import {athranAudio} from '../../ATHRAN/regenesis/production/audio-adapter.mjs';
const core=()=>({muted:true,played:[],stops:0,setMuted(v){this.muted=v},stop(){this.stops++},play(a){this.played.push(a);return Promise.resolve(!this.muted)},bindVisibility(){}});
test('named B07 sounds are silent no-ops while no file is registered',async()=>{const c=core();c.muted=false;const made=[];const a=athranAudio(c,undefined,u=>{made.push(u);return {}});
 assert.equal(await a.play('ml10_20_interact.wav'),false);assert.equal(made.length,0);assert.equal(c.played.length,0);assert.equal(a.log[0].available,false)});
test('unknown names are refused',async()=>{const c=core();c.muted=false;const a=athranAudio(c,{'x.wav':{url:'x'}},()=>({}));assert.equal(await a.play('x.wav'),false);assert.equal(a.log[0].known,false)});
test('registered file plays only when unmuted',async()=>{const c=core();const made=[];const a=athranAudio(c,{'ml10_21_hint.wav':{url:'u.wav'}},u=>{made.push(u);return {u}});
 assert.equal(await a.play('ml10_21_hint.wav'),false);assert.equal(made.length,0);a.setMuted(false);assert.equal(await a.play('ml10_21_hint.wav'),true);assert.deepEqual(made,['u.wav'])});
test('media elements pass through; stop/mute delegate',async()=>{const c=core();const a=athranAudio(c);const el={};await a.play(el);assert.equal(c.played[0],el);a.stop();assert.equal(c.stops,1);a.setMuted(false);assert.equal(a.muted,false)});
