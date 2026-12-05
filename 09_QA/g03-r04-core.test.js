import test from 'node:test';
import assert from 'node:assert/strict';
import {Host} from '../02_CORE/host.js';
import {Registry} from '../02_CORE/registry.js';
import {Progress} from '../02_CORE/progress.js';
import {SaveStore} from '../02_CORE/save.js';

function storage(){const values=new Map();return {values,getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)}}
function target(){const roots=new Set();return {roots,ownerDocument:{createElement(){return {remove(){roots.delete(this)}}}},appendChild(root){roots.add(root)}}}
const solved={isSolved:()=>true};
function fixture({failDispose=false,holdMount=false}={}){
 const registry=new Registry(),sessions=[];let releaseMount,mounted;
 const started=new Promise(r=>mounted=r);
 registry.register({id:'pz_g03_contract',version:'r04-test'},async()=>({createDriver(ctx){
  let n=0;const session={...ctx,disposed:0};sessions.push(session);
  return {mount(){mounted(session);if(holdMount)return new Promise(r=>releaseMount=r)},dispose(){session.disposed++;if(failDispose)throw Error('injected dispose failure')},snapshot(){return {n}},serialize(){return {n}},restore(x){n=x.n},validateState(x){return Number.isInteger(x?.n)&&x.n>=0&&x.n<=2},dispatch(a){if(a==='step'&&n<2)n++;return n},isSolved(){return n===2}};
 }}));
 return {registry,sessions,started,finishMount:()=>releaseMount()};
}

test('R04 preserves legacy default progress bytes and isolates named library',()=>{
 const s=storage(),legacy=new Progress(s);legacy.record('pz_old',solved);
 const before=s.getItem('mindlab6:progress:v1'),library=new Progress(s,{namespace:'dragonwar1-library'});
 assert.deepEqual(library.list(),[]);assert.equal(library.record('pz_old',solved),true);
 assert.equal(library.record('pz_new',solved),true);assert.equal(s.getItem('mindlab6:progress:v1'),before);
 assert.deepEqual(new Progress(s).list(),['pz_old']);
 assert.deepEqual(new Progress(s,{namespace:'dragonwar1-library'}).list(),['pz_old','pz_new']);
});
test('R04 named scopes reject corrupt records without affecting other namespaces',()=>{
 const s=storage();s.setItem('mindlab6:progress:dragonwar1-library:v1','{bad');
 const p=new Progress(s,{namespace:'dragonwar1-library'}),other=new Progress(s,{namespace:'seven-seas'});
 assert.equal(p.status,'unavailable-or-corrupt');assert.equal(p.record('pz_x',solved),false);
 assert.equal(s.getItem('mindlab6:progress:dragonwar1-library:v1'),'{bad');assert.equal(other.record('pz_x',solved),true);
 assert.deepEqual(new Progress(s,{namespace:'seven-seas'}).list(),['pz_x']);
});
test('R04 rejects malformed namespace strings',()=>{
 for(const ns of ['','../x','x:y','a b','Upper'])assert.throws(()=>new Progress(storage(),{namespace:ns}),/namespace/);
});
test('R04 scoped dispatch persists progress and records one verified win',async()=>{
 const s=storage(),save=new SaveStore(s),p=new Progress(s,{namespace:'dragonwar1-library'}),f=fixture(),h=new Host(f.registry,{save,progress:p});
 await h.open('pz_g03_contract',target());const cap=f.sessions[0].services;
 assert.equal(Object.isFrozen(cap),true);assert.equal(cap.progress,undefined);assert.equal(cap.save,undefined);
 assert.equal(cap.dispatch('step'),1);assert.deepEqual(save.read('pz_g03_contract','r04-test',()=>true).state,{n:1});
 assert.equal(cap.dispatch('step'),2);assert.equal(h.status().reward,true);
 assert.equal(cap.dispatch('step'),2);assert.equal(h.status().reward,false);
 assert.deepEqual(p.list(),['pz_g03_contract']);assert.deepEqual(new Progress(s).list(),[]);h.close();
});
test('R04 old dispatch cannot modify a replacement session',async()=>{
 const f=fixture(),h=new Host(f.registry),t=target();await h.open('pz_g03_contract',t);const old=f.sessions[0].services;
 await h.open('pz_g03_contract',t);assert.equal(f.sessions[0].signal.aborted,true);assert.equal(f.sessions[0].disposed,1);
 assert.throws(()=>old.dispatch('step'),/expired puzzle session/);assert.deepEqual(h.snapshot(),{n:0});
 assert.equal(f.sessions[1].services.dispatch('step'),1);h.close();assert.equal(t.roots.size,0);
 assert.throws(()=>f.sessions[1].services.dispatch('step'),/expired puzzle session/);
});
test('R04 scoped dispatch rejects calls before async mount completes',async()=>{
 const f=fixture({holdMount:true}),h=new Host(f.registry),opening=h.open('pz_g03_contract',target()),session=await f.started;
 assert.throws(()=>session.services.dispatch('step'),/not mounted/);f.finishMount();assert.equal(await opening,true);
 assert.equal(session.services.dispatch('step'),1);h.close();
});
test('R04 cleanup failure remains visible but revokes capability and releases root',async()=>{
 const f=fixture({failDispose:true}),h=new Host(f.registry),t=target();await h.open('pz_g03_contract',t);
 assert.throws(()=>h.close(),e=>e instanceof AggregateError&&e.errors.some(x=>x.message==='injected dispose failure'));
 assert.equal(t.roots.size,0);assert.equal(f.sessions[0].signal.aborted,true);assert.equal(f.sessions[0].disposed,1);
 assert.throws(()=>f.sessions[0].services.dispatch('step'),/expired puzzle session/);h.close();
});
test('R04 namespaced pending reward restores once without altering legacy progress',async()=>{
 const s=storage(),legacy=new Progress(s);legacy.record('pz_old',solved);const before=s.getItem('mindlab6:progress:v1');
 let blocked=true;const ps={getItem:s.getItem,setItem(k,v){if(blocked)throw Error('quota');s.setItem(k,v)}};
 const f=fixture(),save=new SaveStore(s);let p=new Progress(ps,{namespace:'dragonwar1-library'}),h=new Host(f.registry,{save,progress:p});
 await h.open('pz_g03_contract',target());f.sessions.at(-1).services.dispatch('step');f.sessions.at(-1).services.dispatch('step');
 assert.equal(save.read('pz_g03_contract','r04-test',()=>true).pendingCompletion,true);assert.deepEqual(p.list(),[]);h.close();
 blocked=false;p=new Progress(ps,{namespace:'dragonwar1-library'});h=new Host(f.registry,{save,progress:p});
 await h.open('pz_g03_contract',target());assert.equal(h.status().reward,true);assert.deepEqual(p.list(),['pz_g03_contract']);
 assert.equal(save.read('pz_g03_contract','r04-test',()=>true).pendingCompletion,false);h.close();
 h=new Host(f.registry,{save,progress:new Progress(ps,{namespace:'dragonwar1-library'})});await h.open('pz_g03_contract',target());assert.equal(h.status().reward,false);h.close();
 assert.equal(s.getItem('mindlab6:progress:v1'),before);
});
