import test from 'node:test';
import assert from 'node:assert/strict';
import {Scope} from '../02_CORE/scope.js';
import {AudioService} from '../02_CORE/audio.js';
import {Host} from '../02_CORE/host.js';
import {Registry} from '../02_CORE/registry.js';

test('R04.05 scope reports registered resources and releases one-shot timers',async()=>{
 const s=new Scope(),t=new EventTarget();let hit=0;
 s.listen(t,'tick',()=>hit++);const release=s.interval(()=>{},1000);
 await new Promise(resolve=>s.timeout(resolve,0));
 assert.deepEqual(s.stats(),{closed:false,total:2,byKind:{listener:1,interval:1}});
 release();release();assert.equal(s.stats().total,1);assert(Object.isFrozen(s.stats().byKind));
 s.dispose();t.dispatchEvent(new Event('tick'));assert.equal(hit,0);assert.deepEqual(s.stats(),{closed:true,total:0,byKind:{}});
});
test('R04.05 mutable listener options cannot change removal capture',()=>{
 const s=new Scope(),options={capture:true},calls=[];
 const t={addEventListener(...a){calls.push(a)},removeEventListener(...a){calls.push(a)}};
 s.listen(t,'tick',()=>{},options);options.capture=false;s.dispose();
 assert.equal(calls[1][2],true);assert.equal(calls[0][1],calls[1][1]);
});
test('R04.05 observer and animation resources are released once',()=>{
 const s=new Scope(),calls=[],observer={observe(){calls.push('observe')},disconnect(){calls.push('disconnect')}},element={animate(){calls.push('animate');return {cancel(){calls.push('cancel')}}}};
 s.observe(observer,{});const a=s.animate(element,[],100);
 assert.deepEqual(s.stats().byKind,{observer:1,animation:1});a.release();a.release();s.dispose();
 assert.deepEqual(calls,['observe','animate','cancel','disconnect']);assert.equal(s.stats().total,0);
 assert.throws(()=>s.animate(element,[],100),/closed/);
});
test('R04.05 failed observer startup releases its owned observer',()=>{
 const s=new Scope();let disconnected=0;assert.throws(()=>s.observe({observe(){throw Error('injected')},disconnect(){disconnected++}},{}),/injected/);assert.equal(disconnected,1);assert.equal(s.stats().total,0);
});
test('R04.05 owned blob URL is revoked after closing scope',async()=>{
 const s=new Scope(),r=s.objectURL(new Blob(['resource']));
 assert.equal(await (await fetch(r.url)).text(),'resource');s.dispose();await assert.rejects(fetch(r.url));assert.equal(s.stats().total,0);
});
test('R04.05 cleanup failure does not retain ownership counters or skip later releases',()=>{
 const s=new Scope(),calls=[];s.add(()=>calls.push('old'));s.animate({animate(){return {cancel(){throw Error('cancel failed')}}}},[],100);s.add(()=>calls.push('new'));
 assert.throws(()=>s.dispose(),e=>e instanceof AggregateError&&e.errors[0].message==='cancel failed');assert.deepEqual(calls,['new','old']);assert.equal(s.stats().total,0);
});
function fakeDoc(){const d=new EventTarget();d.hidden=false;d.defaultView=new EventTarget();return d}
function media(){return {plays:0,pauses:0,currentTime:5,async play(){this.plays++},pause(){this.pauses++}}}
test('R04.06 pagehide stops sound and pageshow does not auto-resume',async()=>{
 const doc=fakeDoc(),s=new Scope(),a=new AudioService(),m=media();a.bindVisibility(doc,s);a.setMuted(false);assert.equal(await a.play(m),true);
 doc.defaultView.dispatchEvent(new Event('pagehide'));assert.equal(m.pauses,1);assert.equal(m.currentTime,0);
 doc.dispatchEvent(new Event('visibilitychange'));assert.equal(await a.play(m),false);
 doc.defaultView.dispatchEvent(new Event('pageshow'));assert.equal(m.plays,1);assert.equal(await a.play(m),true);s.dispose();assert.equal(m.pauses,2);assert.equal(await a.play(m),false);
});
test('R04.06 stale playback completion cannot stop a newer media session',async()=>{
 const a=new AudioService();a.setMuted(false);let finish;const first=media();first.play=()=>new Promise(r=>finish=r);const second=media();
 const old=a.play(first);assert.equal(await a.play(second),true);finish();assert.equal(await old,false);assert.equal(second.pauses,0);assert.equal(first.pauses,2);a.stop();assert.equal(second.pauses,1);
});
test('R04.06 same media late completion cannot pause its current lease',async()=>{
 const a=new AudioService();a.setMuted(false);const m=media();let finish,calls=0;m.play=()=>++calls===1?new Promise(r=>finish=r):Promise.resolve();
 const old=a.play(m);assert.equal(await a.play(m),true);const before=m.pauses;finish();assert.equal(await old,false);assert.equal(m.pauses,before);a.setMuted(true);assert.equal(m.pauses,before+1);
});
test('R04.06 mute during pending playback invalidates it',async()=>{
 const a=new AudioService();a.setMuted(false);let finish;const m=media();m.play=()=>new Promise(r=>finish=r);const p=a.play(m);a.setMuted(true);finish();assert.equal(await p,false);assert.equal(m.currentTime,0);
});
function target(){const roots=new Set();return {roots,ownerDocument:{createElement(){return {remove(){roots.delete(this)}}}},appendChild(x){roots.add(x)}}}
test('R04.07 host diagnostics remain bounded through 250 session replacements',async()=>{
 const reg=new Registry(),t=target(),event=new EventTarget();let live=0,hit=0;
 reg.register({id:'pz_pressure',version:'1'},async()=>({createDriver({scope}){live++;scope.listen(event,'tick',()=>hit++);scope.interval(()=>{},10000);return {mount(){},dispose(){live--},snapshot(){return {}},dispatch(){},isSolved(){return false}}}}));
 const h=new Host(reg);
 for(let i=0;i<250;i++){assert.equal(await h.open('pz_pressure',t),true);assert.equal(live,1);assert.equal(t.roots.size,1);assert.deepEqual(h.diagnostics().resources.byKind,{custom:2,listener:1,interval:1});event.dispatchEvent(new Event('tick'))}
 h.close();event.dispatchEvent(new Event('tick'));assert.equal(live,0);assert.equal(hit,250);assert.equal(t.roots.size,0);assert.deepEqual(h.diagnostics(),{mounted:false,resources:{closed:true,total:0,byKind:{}}});
});
test('R04.07 rejected async mount releases resources and diagnostics',async()=>{
 const reg=new Registry(),t=target();reg.register({id:'pz_pressure',version:'1'},async()=>({createDriver({scope}){scope.interval(()=>{},10000);return {async mount(){throw Error('mount failure')},dispose(){},snapshot(){},dispatch(){},isSolved(){return false}}}}));
 const h=new Host(reg);await assert.rejects(h.open('pz_pressure',t),/mount failure/);assert.equal(t.roots.size,0);assert.equal(h.diagnostics().resources.total,0);
});
