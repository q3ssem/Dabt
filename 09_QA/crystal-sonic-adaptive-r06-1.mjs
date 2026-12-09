import assert from 'node:assert/strict';
import {createWarmGate,adaptivePolicy} from '../03_APPLICATION/ui/efficiency.js';
import {createShellSonic,completionPCM,prepareCue} from '../03_APPLICATION/ui/polish-sound.js';
let now=0;const gate=createWarmGate({now:()=>now,ttl:30});
assert.equal(gate.allow(['a']),true);gate.start(['a']);assert.equal(gate.allow(['a']),false);
gate.finish(['a'],false);assert.equal(gate.allow(['a']),true);gate.start(['a']);gate.finish(['a'],true);assert.equal(gate.allow(['a']),false);now=31;assert.equal(gate.allow(['a']),true);
gate.start(['a']);gate.cancel();assert.equal(gate.allow(['a']),true);
assert.equal(adaptivePolicy({onLine:true},{mode:'eco'}).limit,1);assert.equal(adaptivePolicy({onLine:true},{mode:'off'}).limit,0);assert.equal(adaptivePolicy({onLine:true,connection:{saveData:true}},{mode:'smart'}).limit,0);
let enabled=true,plays=0,stops=0;now=0;
const sonic=createShellSonic({audio:{play(){plays++},stop(){stops++}},enabled:()=>enabled,now:()=>now,makeMedia:k=>({kind:k})});
assert.equal(sonic.play('navigate'),true);assert.equal(sonic.play('back'),false);now=100;assert.equal(sonic.play('back'),true);enabled=false;now=200;assert.equal(sonic.play('select'),false);assert.equal(sonic.play('victory'),false);sonic.stop();assert.equal(plays,2);assert.equal(stops,1);
enabled=true;sonic.reset();now=300;assert.equal(sonic.play('navigate'),true);sonic.stop();now=350;assert.equal(sonic.play('back'),false);now=400;assert.equal(sonic.play('back'),true);
const multi=createWarmGate({now:()=>now,ttl:30000,limit:2});for(const id of ['a','b']){multi.start([id]);multi.finish([id],true)}assert.equal(multi.allow(['a']),false);assert.equal(multi.allow(['b']),false);multi.start(['c']);multi.finish(['c'],true);assert.equal(multi.allow(['a']),true);assert.equal(multi.allow(['b']),false);
for(const k of ['navigate','back','select']){const pcm=completionPCM(k);assert.ok(pcm.length<4000);assert.ok(Math.max(...pcm)<2000);assert.equal(prepareCue(k),prepareCue(k));}
console.log(JSON.stringify({dedup:'PASS',failedRetry:'PASS',sessionModes:'PASS',shellAudioThrottle:'PASS',muted:'PASS',shortCueCache:'PASS'}));
