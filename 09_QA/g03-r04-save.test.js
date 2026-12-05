import test from 'node:test';
import assert from 'node:assert/strict';
import {SaveStore} from '../02_CORE/save.js';
import {stationContext,stationStorageKey} from '../02_CORE/station-context.js';
import {Registry} from '../02_CORE/registry.js';
import {Host} from '../02_CORE/host.js';
import {Progress} from '../02_CORE/progress.js';

const id='pz_shared',version='r1',ok=x=>Number.isInteger(x?.n)&&x.n>=0&&x.n<=2;
const binding=(extra={})=>({approval:'approved',scope:'campaign',chapterId:'test_chapter',stationId:'test_station_a',runtimeId:id,runtimeVersion:version,bindingRevision:'b1',...extra});
function memory(){const data=new Map();return {data,getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)}}
function target(){const roots=new Set();return {roots,ownerDocument:{createElement(){return {remove(){roots.delete(this)}}}},appendChild(root){roots.add(root)}}}
function driver(){let n=0;return {mount(){},dispose(){},dispatch(){n=Math.min(2,n+1)},snapshot(){return {n}},serialize(){return {n}},restore(s){n=s.n},validateState:ok,isSolved(){return n===2}}}

test('R04.02 legacy save key and exact schema-1 bytes stay unchanged',()=>{
 const s=memory(),store=new SaveStore(s);assert.equal(store.key(id),'mindlab6:'+id);
 const old=JSON.stringify({schemaVersion:1,id,version,state:{n:1},pendingCompletion:true});
 s.setItem(store.key(id),old);
 assert.deepEqual(store.read(id,version,ok),{status:'ok',state:{n:1},pendingCompletion:true});
 assert.equal(store.write(id,version,{n:1},ok,true),true);assert.equal(s.getItem(store.key(id)),old);
});
test('R04.02 identical engine has independent library, campaign and side saves',()=>{
 const s=memory(),lib=new SaveStore(s),a=SaveStore.forStation(s,binding()),b=SaveStore.forStation(s,binding({stationId:'test_station_b'})),side=SaveStore.forStation(s,binding({scope:'side',chapterId:'side_chapter'}));
 assert.equal(new Set([lib,a,b,side].map(x=>x.key(id))).size,4);
 lib.write(id,version,{n:2},ok,true);const before=s.getItem(lib.key(id));
 assert.equal(a.read(id,version,ok).status,'missing');
 a.write(id,version,{n:1},ok);b.write(id,version,{n:0},ok);side.write(id,version,{n:2},ok);
 assert.deepEqual(a.read(id,version,ok).state,{n:1});assert.deepEqual(b.read(id,version,ok).state,{n:0});assert.deepEqual(side.read(id,version,ok).state,{n:2});
 assert.equal(s.getItem(lib.key(id)),before);assert.equal(a.read(id,version,ok).pendingCompletion,false);
});
test('R04.02 version and binding revision change create distinct keys without migration',()=>{
 const s=memory(),a=SaveStore.forStation(s,binding());a.write(id,version,{n:2},ok,true);const before=s.getItem(a.key(id));
 for(const extra of [{bindingRevision:'b2'},{runtimeVersion:'r2'}]){
  const b=binding(extra),other=SaveStore.forStation(s,b);
  assert.notEqual(other.key(id),a.key(id));assert.equal(other.read(id,b.runtimeVersion,ok).status,'missing');
 }
 assert.equal(s.getItem(a.key(id)),before);
});
test('R04.02 station binding is immutable and rejects mismatched runtime or version',()=>{
 const s=memory(),b=binding(),a=SaveStore.forStation(s,b),key=a.key(id);b.stationId='changed';b.runtimeId='pz_other';
 assert.equal(a.key(id),key);assert.throws(()=>a.key('pz_other'),/runtime mismatch/);
 assert.equal(a.write('pz_other',version,{n:1},ok),false);assert.equal(a.write(id,'r2',{n:1},ok),false);
 assert.equal(a.read('pz_other',version,ok).status,'invalid');assert.equal(a.read(id,'r2',ok).status,'invalid');assert.equal(s.data.size,0);
});
test('R04.02 malformed or unapproved station contexts cannot silently fall back to legacy',()=>{
 for(const b of [undefined,null,{},binding({approval:'draft'}),binding({scope:'library'}),binding({stationId:'../bad'}),binding({runtimeId:'pz_'}),binding({bindingRevision:' '}),binding({runtimeVersion:'\ud800'}),binding({chapterId:'a'.repeat(129)})])assert.throws(()=>SaveStore.forStation(memory(),b),/invalid station binding/);
});
test('R04.02 encoded revisions cannot collide through delimiters',()=>{
 const a=stationContext(binding({bindingRevision:'a:b',runtimeVersion:'c'})),b=stationContext(binding({bindingRevision:'a',runtimeVersion:'b:c'}));
 assert.notEqual(stationStorageKey(a),stationStorageKey(b));assert(Object.isFrozen(a));
});
test('R04.02 copying a save across contexts cannot restore it',()=>{
 const s=memory(),a=SaveStore.forStation(s,binding()),b=SaveStore.forStation(s,binding({stationId:'test_station_b'})),lib=new SaveStore(s);
 a.write(id,version,{n:2},ok,true);const original=s.getItem(a.key(id));
 s.setItem(b.key(id),original);assert.equal(b.read(id,version,ok).status,'invalid');
 s.setItem(lib.key(id),original);assert.equal(lib.read(id,version,ok).status,'invalid');
 lib.write(id,version,{n:2},ok,true);s.setItem(a.key(id),s.getItem(lib.key(id)));assert.equal(a.read(id,version,ok).status,'invalid');
});
test('R04.02 corrupt, tampered and failed station writes are explicit',()=>{
 const s=memory(),a=SaveStore.forStation(s,binding()),key=a.key(id);
 s.setItem(key,'{bad');assert.equal(a.read(id,version,ok).status,'unavailable-or-corrupt');
 assert.equal(a.write(id,version,{n:-1},ok),false);assert.equal(s.getItem(key),'{bad');
 assert.equal(a.write(id,version,{n:1},ok),true);
 const envelope=JSON.parse(s.getItem(key));envelope.pendingCompletion='true';s.setItem(key,JSON.stringify(envelope));assert.equal(a.read(id,version,ok).status,'invalid');
 const blocked=SaveStore.forStation({getItem:s.getItem,setItem(){throw Error('quota')}},binding());assert.equal(blocked.write(id,version,{n:2},ok,true),false);
});
test('R04.02 host restarts preserve each context without migrating library achievements',async()=>{
 const s=memory(),reg=new Registry();reg.register({id,version},async()=>({createDriver:()=>driver()}));
 const library=new SaveStore(s),stationA=SaveStore.forStation(s,binding()),stationB=SaveStore.forStation(s,binding({stationId:'test_station_b'}));
 const lp=new Progress(s,{namespace:'dragonwar1-library'}),lib=new Host(reg,{save:library,progress:lp});await lib.open(id,target());lib.dispatch('step');lib.dispatch('step');lib.close();
 const before=s.getItem(library.key(id)),progressBefore=s.getItem('mindlab6:progress:dragonwar1-library:v1');
 let a=new Host(reg,{save:stationA});await a.open(id,target());assert.deepEqual(a.snapshot(),{n:0});a.dispatch('step');a.close();
 a=new Host(reg,{save:stationA});await a.open(id,target());assert.deepEqual(a.snapshot(),{n:1});a.close();
 const b=new Host(reg,{save:stationB});await b.open(id,target());assert.deepEqual(b.snapshot(),{n:0});b.close();
 assert.equal(s.getItem(library.key(id)),before);assert.equal(s.getItem('mindlab6:progress:dragonwar1-library:v1'),progressBefore);
});
test('R04.02 pending station completion cannot become a library reward through normal restore',async()=>{
 const s=memory(),reg=new Registry();reg.register({id,version},async()=>({createDriver:()=>driver()}));
 const a=SaveStore.forStation(s,binding());a.write(id,version,{n:2},ok,true);
 const lp=new Progress(s,{namespace:'dragonwar1-library'}),lib=new Host(reg,{save:new SaveStore(s),progress:lp});
 await lib.open(id,target());assert.deepEqual(lib.snapshot(),{n:0});assert.deepEqual(lp.list(),[]);assert.equal(lib.status().reward,false);lib.close();
 assert.equal(a.read(id,version,ok).pendingCompletion,true);
});
