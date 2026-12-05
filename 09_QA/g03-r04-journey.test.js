import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Registry} from '../02_CORE/registry.js';
import {SaveStore} from '../02_CORE/save.js';
import {Progress} from '../02_CORE/progress.js';
import {StationCompletion,stationReceiptKey} from '../02_CORE/station-completion.js';
import {stationContext} from '../02_CORE/station-context.js';
import {createJourneyService} from '../03_APPLICATION/journey-service.js';
const catalog=JSON.parse(readFileSync(new URL('../03_APPLICATION/content/routes.json',import.meta.url),'utf8'));
const a={stationId:'sea7_0',chapterId:'seven_seas',scope:'campaign',runtimeId:'pz_laser',runtimeVersion:'fixture-1',bindingRevision:'r1',approval:'approved'},b={...a,stationId:'ml10_01',chapterId:'side',scope:'side'};
const item=(binding,id,kind)=>({id,stationId:binding.stationId,chapterId:binding.chapterId,scope:binding.scope,bindingRevision:binding.bindingRevision,approval:'approved',kind,title:id,text:'fixture'});
const contract={schemaVersion:1,bindings:[a,b],discoveries:[item(a,'evidence_a','evidence'),item(a,'collectible_a','collectible'),item(a,'scene_a','scene'),item(b,'evidence_b','evidence')]};
const key=x=>stationReceiptKey(stationContext(x));
function memory(){const data=new Map();return {data,block:()=>false,getItem:k=>data.get(k)??null,setItem(k,v){if(this.block(k))throw Error('quota');data.set(k,v)}}}
const ok=x=>Number.isInteger(x?.n)&&x.n>=0&&x.n<=2;
function driver(initial=0){let n=initial;return {mount(){},dispose(){},dispatch(x){if(x==='step')n=Math.min(2,n+1);if(x==='reset')n=0;return n},snapshot(){return {n}},serialize(){return {n}},restore(x){n=x.n},validateState:ok,isSolved(){return n===2}}}
function registry(initial=0,version=a.runtimeVersion){const r=new Registry();r.register({id:a.runtimeId,version},async()=>({createDriver:()=>driver(initial)}));return r}
function target(){const roots=new Set();return {roots,ownerDocument:{createElement(){return {remove(){roots.delete(this)}}}},appendChild(x){roots.add(x)}}}
const service=(s,r=registry(),c=contract)=>createJourneyService({catalog,contract:c,registry:r,storage:s});
const chapter=(svc,id)=>svc.progress().chapters.find(x=>x.id===id);
const win=svc=>{svc.dispatch('step');svc.dispatch('step');};
test('R04.03 no production binding means no session or receipt',async()=>{
 const s=memory(),empty={schemaVersion:1,bindings:[],discoveries:[]},j=service(s,registry(),empty);await assert.rejects(j.open(a.stationId,target()),/not approved/);assert.equal(s.data.size,0);assert(j.progress().chapters.every(x=>x.completed===0));
});
test('R04.03 library achievement and save do not complete a story station',async()=>{
 const s=memory();new Progress(s,{namespace:'dragonwar1-library'}).record(a.runtimeId,{isSolved:()=>true});new SaveStore(s).write(a.runtimeId,a.runtimeVersion,{n:2},ok,true);
 const j=service(s);await j.open(a.stationId,target());assert.deepEqual(j.snapshot(),{n:0});assert.equal(chapter(j,a.chapterId).completed,0);j.close();
});
test('R04.03 two stations sharing a runtime have separate receipts and journal',async()=>{
 const s=memory(),j=service(s);await j.open(a.stationId,target());win(j);assert.equal(chapter(j,a.chapterId).completed,1);assert.equal(chapter(j,b.chapterId).completed,0);
 await j.open(b.stationId,target());assert.deepEqual(j.snapshot(),{n:0});win(j);assert.equal(chapter(j,b.chapterId).completed,1);assert.notEqual(key(a),key(b));assert.equal(new Progress(s).list().length,0);j.close();
});
test('R04.03 failed solved-state save cannot issue receipt',async()=>{
 const s=memory(),j=service(s);await j.open(a.stationId,target());j.dispatch('step');s.block=k=>k===SaveStore.forStation(s,a).key(a.runtimeId);j.dispatch('step');assert.equal(j.status().save,'failed');assert.equal(s.getItem(key(a)),null);
 s.block=()=>false;assert.equal(j.checkpoint().reward,true);assert.equal(chapter(j,a.chapterId).completed,1);j.close();
});
test('R04.03 receipt write failure recovers on restart without duplicate grants',async()=>{
 const s=memory();let j=service(s);await j.open(a.stationId,target());s.block=k=>k===key(a);win(j);assert.equal(j.status().reward,false);assert.equal(SaveStore.forStation(s,a).read(a.runtimeId,a.runtimeVersion,ok).pendingCompletion,true);assert.throws(()=>j.dispatch('reset'),/pending completion/);j.close();
 s.block=()=>false;j=service(s);await j.open(a.stationId,target());assert.equal(j.status().reward,true);const raw=s.getItem(key(a));j.close();j=service(s);await j.open(a.stationId,target());assert.equal(j.status().reward,false);assert.equal(s.getItem(key(a)),raw);assert.equal(chapter(j,a.chapterId).completed,1);j.close();
});
test('R04.03 stale pending marker after receipt commit cannot issue a second receipt',async()=>{
 const s=memory(),j=service(s);await j.open(a.stationId,target());j.dispatch('step');let writes=0;const saveKey=SaveStore.forStation(s,a).key(a.runtimeId);s.block=k=>k===saveKey&&++writes===2;j.dispatch('step');assert.equal(j.status().save,'completion-marker-retained');const raw=s.getItem(key(a));j.close();s.block=()=>false;const next=service(s);await next.open(a.stationId,target());assert.equal(next.status().reward,false);assert.equal(s.getItem(key(a)),raw);assert.equal(SaveStore.forStation(s,a).read(a.runtimeId,a.runtimeVersion,ok).pendingCompletion,false);next.close();
});
test('R04.03 already solved on mount is not a completion transition',async()=>{
 const s=memory(),j=service(s,registry(2));await j.open(a.stationId,target());j.dispatch('step');assert.equal(chapter(j,a.chapterId).completed,0);j.close();
});
test('R04.03 mismatched versions and hidden or unapproved bindings cannot open',async()=>{
 const s=memory(),j=service(s,registry(0,'wrong'));await assert.rejects(j.open(a.stationId,target()),/runtime unavailable/);assert.equal(s.data.size,0);
 assert.throws(()=>service(s,registry(),{...contract,bindings:[{...a,approval:'draft'}],discoveries:[]}));
});
test('R04.04 discoveries and collectibles derive from completion, once only',async()=>{
 const s=memory(),j=service(s);assert.deepEqual(chapter(j,a.chapterId).journal,[]);await j.open(a.stationId,target());win(j);j.dispatch('step');j.dispatch('reset');win(j);
 assert.deepEqual(chapter(j,a.chapterId).journal.map(x=>x.id),['evidence_a','collectible_a','scene_a']);assert.equal(chapter(j,a.chapterId).completed,1);j.close();
});
test('R04.04 corrupted or cross-context receipt is withheld and reported, not overwritten',async()=>{
 const s=memory(),j=service(s);await j.open(a.stationId,target());win(j);j.close();s.setItem(key(b),s.getItem(key(a)));assert.equal(chapter(j,b.chapterId).completed,0);assert.deepEqual(j.progress().storageIssues,[{stationId:b.stationId,status:'invalid'}]);const raw=s.getItem(key(b));
 await j.open(b.stationId,target());win(j);assert.equal(j.status().reward,false);assert.equal(s.getItem(key(b)),raw);j.close();
});
test('R04.04 changed binding revision does not reveal old discoveries',async()=>{
 const s=memory(),j=service(s);await j.open(a.stationId,target());win(j);j.close();const next={...a,bindingRevision:'r2'},c={schemaVersion:1,bindings:[next],discoveries:[item(next,'new_evidence','evidence')]};const n=service(s,registry(),c);assert.equal(chapter(n,a.chapterId).completed,0);assert.deepEqual(chapter(n,a.chapterId).journal,[]);assert(s.getItem(key(a)));
});
test('R04.04 completion storage rejects unsolved and different runtime',()=>{
 const s=memory(),p=new StationCompletion(s,a);assert.equal(p.record(a.runtimeId,{isSolved:()=>false}),false);assert.equal(p.record('pz_other',{isSolved:()=>true}),false);assert.equal(p.read().status,'missing');
});
test('R04.04 approved configuration is snapshotted and close revokes session',async()=>{
 const s=memory(),c=structuredClone(contract),j=service(s,registry(),c);c.bindings[0].runtimeId='pz_other';c.discoveries[0].title='changed';const t=target();await j.open(a.stationId,t);win(j);assert.equal(chapter(j,a.chapterId).journal[0].title,'evidence_a');j.close();assert.equal(t.roots.size,0);assert.throws(()=>j.dispatch('step'),/no station session/);
});
