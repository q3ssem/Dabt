import test from 'node:test';
import assert from 'node:assert/strict';
import {Host} from '../02_CORE/host.js';
const deferred=()=>{let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b});return {promise,resolve,reject}};
function harness(){
 const roots=new Set(), counters={mounted:0,disposed:0,events:0}, bus=new EventTarget();
 const target={ownerDocument:{createElement(){const n={remove(){roots.delete(n)}};return n}},appendChild(n){roots.add(n)}};
 const entries=new Map();
 const entry=(id,{load,mount,cleanup}={})=>{entries.set(id,{manifest:{id,version:1},loader:async({signal})=>{if(load)await load.promise;return {createDriver({scope}){scope.listen(bus,'test',()=>counters.events++);scope.interval(()=>{},60000);return {async mount(){counters.mounted++;if(mount)await mount.promise},dispose(){counters.disposed++;if(cleanup)throw Error('deliberate cleanup failure')},snapshot(){return{}},dispatch(){},isSolved(){return false}}}}}})};
 const host=new Host({get:id=>entries.get(id)});
 function empty(){assert.equal(roots.size,0);assert.equal(host.diagnostics().resources.total,0);assert.equal(host.diagnostics().mounted,false);const prior=counters.events;bus.dispatchEvent(new Event('test'));assert.equal(counters.events,prior)}
 return {host,target,entry,empty,roots,counters,bus};
}
test('100 open-close cycles release all session-owned resources',async()=>{
 const h=harness();h.entry('a');
 for(let i=0;i<100;i++){assert.equal(await h.host.open('a',h.target),true);assert.equal(h.roots.size,1);h.bus.dispatchEvent(new Event('test'));h.host.close();h.empty()}
 assert.equal(h.counters.mounted,100);assert.equal(h.counters.disposed,100);assert.equal(h.counters.events,100);
});
test('50 interrupted loader races cannot mount the old puzzle',async()=>{
 const h=harness();h.entry('b');
 for(let i=0;i<50;i++){const load=deferred();h.entry('a',{load});const pending=h.host.open('a',h.target);assert.equal(await h.host.open('b',h.target),true);load.resolve();assert.equal(await pending,false);assert.equal(h.roots.size,1);h.host.close();h.empty()}
 assert.equal(h.counters.mounted,50);assert.equal(h.counters.disposed,50);
});
test('50 exits during asynchronous mount cannot revive the closed session',async()=>{
 const h=harness();
 for(let i=0;i<50;i++){const mount=deferred();h.entry('a',{mount});const pending=h.host.open('a',h.target);await Promise.resolve();await Promise.resolve();assert.equal(h.roots.size,1);h.host.close();h.empty();mount.resolve();assert.equal(await pending,false);h.empty()}
 assert.equal(h.counters.mounted,50);assert.equal(h.counters.disposed,50);
});
test('cleanup failure still removes roots, listeners and timers',async()=>{
 const h=harness();h.entry('a',{cleanup:true});h.entry('b');
 await h.host.open('a',h.target);assert.throws(()=>h.host.close());h.empty();assert.equal(await h.host.open('b',h.target),true);h.host.close();h.empty();
});
