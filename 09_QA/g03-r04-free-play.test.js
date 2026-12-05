import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash,webcrypto} from 'node:crypto';
import {createFreePlay} from '../02_CORE/free-play.js';
import {createPackageReader,warmPackageResource} from '../02_CORE/package-reader.js';
import {freeLevelKey} from '../02_CORE/package-contract.js';
import {PreloadPool} from '../02_CORE/preload.js';
const bytes=new TextEncoder().encode('{"steps":2}');
const sha=createHash('sha256').update(bytes).digest('hex');
const f=path=>({path,sha256:sha,bytes:bytes.length});
const pack=()=>({schemaVersion:1,id:'pz_free_fixture',version:'v1',entry:'driver.mjs',files:['driver.mjs','story.json','a.json','b.json'].map(f),levels:[{id:'story',revision:'r1',mode:'story',difficulty:8,data:'story.json'},{id:'a',revision:'r1',mode:'free',difficulty:3,data:'a.json'},{id:'b',revision:'r1',mode:'free',difficulty:5,data:'b.json'}]});
function memory(){const data=new Map();return {data,block:()=>false,getItem:k=>data.get(k)??null,setItem(k,v){if(this.block(k))throw Error('quota');data.set(k,v)}}}
function target(){const roots=new Set();return {roots,ownerDocument:{createElement(){return {remove(){roots.delete(this)}}}},appendChild(x){roots.add(x)}}}
const mod={createDriver({level}){let n=0;return {mount(){},dispose(){},dispatch(a){if(a==='step')n=Math.min(level.data.steps,n+1)},snapshot(){return {n,level:level.id}},serialize(){return {n}},validateState(x){return Number.isInteger(x?.n)&&x.n>=0&&x.n<=level.data.steps},restore(x){n=x.n},isSolved(){return n===level.data.steps}}}};
const play=(storage,extra={})=>createFreePlay({manifest:pack(),storage,loadModule:async()=>mod,readLevel:async l=>({steps:l.id==='a'?2:3}),...extra});
test('R04.08 free levels select independent data and restore independently',async()=>{
 const s=memory(),t=target(),p=play(s);s.setItem('mindlab6:pz_free_fixture','legacy');
 await p.open('a',t);p.dispatch('step');await p.open('b',t);assert.deepEqual(p.snapshot(),{n:0,level:'b'});p.dispatch('step');p.dispatch('step');p.close();
 const again=play(s);await again.open('a',t);assert.deepEqual(again.snapshot(),{n:1,level:'a'});await again.open('b',t);assert.deepEqual(again.snapshot(),{n:2,level:'b'});again.close();
 assert.equal(t.roots.size,0);assert.equal(s.getItem('mindlab6:pz_free_fixture'),'legacy');assert.equal(s.getItem('mindlab6:progress:v1'),null);
});
test('R04.08 story level cannot enter free play; optional sequential policy unlocks once',async()=>{
 const s=memory(),p=play(s,{unlockPolicy:'sequential'}),t=target();await assert.rejects(p.open('story',t),/unavailable/);await assert.rejects(p.open('b',t),/unavailable/);
 await p.open('a',t);p.dispatch('step');p.dispatch('step');assert.equal(p.status().reward,true);p.dispatch('step');assert.equal(p.status().reward,false);assert.deepEqual(p.list().map(x=>[x.id,x.completed,x.unlocked]),[['a',true,true],['b',false,true]]);await p.open('b',t);p.close();
});
test('R04.08 interrupted free completion recovers without story or library reward',async()=>{
 const s=memory(),t=target();let p=play(s);await p.open('a',t);s.block=k=>k.includes(':completion:');p.dispatch('step');p.dispatch('step');assert.equal(p.status().reward,false);p.close();s.block=()=>false;p=play(s);await p.open('a',t);assert.equal(p.status().reward,true);p.close();p=play(s);await p.open('a',t);assert.equal(p.status().reward,false);assert.equal(p.list()[0].completed,true);p.close();assert.equal(s.getItem('mindlab6:progress:v1'),null);
});
test('R04.08 changed package version preserves previous save and starts isolated',async()=>{
 const s=memory(),t=target(),p=play(s);await p.open('a',t);p.dispatch('step');p.close();const k=freeLevelKey(pack(),'a'),before=s.getItem(k);const manifest=pack();manifest.version='v2';const next=play(s,{manifest});await next.open('a',t);assert.deepEqual(next.snapshot(),{n:0,level:'a'});next.close();assert.equal(s.getItem(k),before);
});
test('R04.08 stale level loader cannot mount over replacement',async()=>{
 const s=memory(),t=target();let finish;const p=play(s,{readLevel:l=>l.id==='a'?new Promise(r=>finish=r):Promise.resolve({steps:3})});
 const pending=p.open('a',t);await p.open('b',t);finish({steps:2});assert.equal(await pending,false);assert.deepEqual(p.snapshot(),{n:0,level:'b'});assert.equal(t.roots.size,1);p.close();
});
test('R04.08 copied free save is not restored into another level',async()=>{
 const s=memory(),t=target(),p=play(s);await p.open('a',t);p.dispatch('step');p.close();s.setItem(freeLevelKey(pack(),'b'),s.getItem(freeLevelKey(pack(),'a')));await p.open('b',t);assert.equal(p.status().restore,'invalid');assert.deepEqual(p.snapshot(),{n:0,level:'b'});p.dispatch('step');assert.equal(p.status().save,'failed');p.close();
});
const reader=(fetcher)=>createPackageReader(pack(),'https://example.test/packages/v1/',{fetcher,crypto:webcrypto});
test('R04.09 package reader verifies bytes and versioned digest key',async()=>{
 const r=reader(async url=>{assert.equal(url,'https://example.test/packages/v1/a.json');return new Response(bytes)});
 assert.deepEqual(await r.read('a.json'),bytes);assert(r.key('a.json').includes(sha));await assert.rejects(r.read('../x'),/manifest/);
});
test('R04.09 size and digest mismatch fail before cache admission',async()=>{
 await assert.rejects(reader(async()=>new Response(new Uint8Array(bytes.length+1))).read('a.json'),/size/);
 await assert.rejects(reader(async()=>new Response(new Uint8Array(bytes.length))).read('a.json'),/digest/);
 await assert.rejects(reader(async()=>new Response(null,{status:404})).read('a.json'),/response/);
});
test('R04.09 verified preload deduplicates fetch and protects cached bytes',async()=>{
 let calls=0;const r=reader(async()=>{calls++;return new Response(bytes)}),pool=new PreloadPool();
 const first=await warmPackageResource(pool,r,'a.json');first.value[0]=0;
 const second=await warmPackageResource(pool,r,'a.json');assert.deepEqual(second.value,bytes);assert.equal(calls,1);assert.equal((await warmPackageResource(pool,r,'b.json',{saveData:true})).status,'skipped');assert.equal(calls,1);pool.clear();
});
test('R04.09 failed verified preload does not poison retry',async()=>{
 let fail=true;const r=reader(async()=>new Response(fail?new Uint8Array(bytes.length):bytes)),pool=new PreloadPool();
 assert.equal((await warmPackageResource(pool,r,'a.json')).status,'failed');assert.equal(pool.stats().entries,0);fail=false;assert.equal((await warmPackageResource(pool,r,'a.json')).status,'ready');
});
