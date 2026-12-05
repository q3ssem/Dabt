import test from 'node:test';import assert from 'node:assert/strict';import {Scope} from '../02_CORE/scope.js';import {Registry} from '../02_CORE/registry.js';import {SaveStore} from '../02_CORE/save.js';import {Progress} from '../02_CORE/progress.js';import {Host} from '../02_CORE/host.js';import {planChange} from '../11_MAINTENANCE/catalog.js';
test('cleanup LIFO once',()=>{const s=new Scope(),a=[];s.add(()=>a.push(1));s.add(()=>a.push(2));s.dispose();s.dispose();assert.deepEqual(a,[2,1])});
test('registry rejects duplicates',()=>{const r=new Registry();r.register({id:'pz_test',version:'1'},()=>{});assert.throws(()=>r.register({id:'pz_test',version:'2'},()=>{}))});
test('save validates version and state',()=>{const m=new Map(),s=new SaveStore({setItem:(k,v)=>m.set(k,v),getItem:k=>m.get(k)??null});assert.equal(s.write('pz_test','1',{n:1}),true);assert.equal(s.read('pz_test','1',x=>x.n===1).status,'ok');assert.equal(s.read('pz_test','2',()=>true).status,'invalid')});
test('progress rejects early and duplicate wins',()=>{const p=new Progress();assert.equal(p.record('pz_test',{isSolved:()=>false}),false);assert.equal(p.record('pz_test',{isSolved:()=>true}),true);assert.equal(p.record('pz_test',{isSolved:()=>true}),false)});
test('host cancels stale load',async()=>{const r=new Registry();let resolve;r.register({id:'pz_test',version:'1'},()=>new Promise(r=>resolve=r));const h=new Host(r,{});const p=h.open('pz_test',{});h.close();resolve({});assert.equal(await p,false)});
test('catalog requires approved candidate and preserves input',()=>{const a=[],c={id:'pz_test',version:'1',sha256:'a'.repeat(64),status:'APPROVED'};assert.throws(()=>planChange(a,'add',{...c,status:'DRAFT'}));assert.equal(planChange(a,'add',c).next.length,1);assert.equal(a.length,0)});
import {verifyDigest} from '../11_MAINTENANCE/verify-digest.js';
test('late cleanup runs immediately',()=>{const s=new Scope();s.dispose();let n=0;s.add(()=>n++);assert.equal(n,1)});
test('closed scope refuses listeners',()=>{const s=new Scope();s.dispose();let n=0;assert.throws(()=>s.listen({addEventListener(){n++}},'x',()=>{}));assert.equal(n,0)});
test('progress persists and rejects failed writes',()=>{const m=new Map(),storage={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};assert.equal(new Progress(storage).record('pz_test',{isSolved:()=>true}),true);assert.deepEqual(new Progress(storage).list(),['pz_test']);const p=new Progress({...storage,setItem(){throw Error('quota')}});assert.equal(p.record('pz_other',{isSolved:()=>true}),false);assert.deepEqual(p.list(),['pz_test'])});
test('save rejects invalid state before writing',()=>{const s=new SaveStore({setItem(){assert.fail('unexpected write')}});assert.equal(s.write('pz_test','1',undefined),false);assert.equal(s.write('pz_test','1',{n:-1},x=>x.n>=0),false)});
test('digest compares actual bytes',()=>{assert.equal(verifyDigest(Buffer.from('abc'),'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'),true);assert.equal(verifyDigest(Buffer.from('abd'),'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'),false)});

import {AudioService} from '../02_CORE/audio.js';
test('host detaches stale mount root and blocks early dispatch',async()=>{const roots=new Set(),target={ownerDocument:{createElement(){return {remove(){roots.delete(this)}}}},appendChild(r){roots.add(r)}};let finish,started;const ready=new Promise(r=>started=r);const r=new Registry();r.register({id:'pz_test',version:'1'},async()=>({createDriver({target,signal}){return {mount(){started({target,signal});return new Promise(r=>finish=r)},dispose(){},snapshot(){return {}},dispatch(){},isSolved(){return false}}}}));const h=new Host(r,{}),p=h.open('pz_test',target),session=await ready;assert.throws(()=>h.dispatch({}));h.close();assert.equal(session.signal.aborted,true);assert.equal(roots.size,0);finish();assert.equal(await p,false)});
test('audio stops when document becomes hidden',async()=>{const doc=new EventTarget();doc.hidden=false;const s=new Scope(),a=new AudioService();let paused=0;const media={play:async()=>{},pause(){paused++},currentTime:1};a.bindVisibility(doc,s);a.setMuted(false);assert.equal(await a.play(media),true);doc.hidden=true;doc.dispatchEvent(new Event('visibilitychange'));assert.equal(paused,1);assert.equal(await a.play(media),false);s.dispose()});

test('scope cancels pending timers on close',async()=>{const s=new Scope();let n=0;s.timeout(()=>n++,1);s.interval(()=>n++,1);s.dispose();await new Promise(r=>setTimeout(r,15));assert.equal(n,0)});
test('scope release is idempotent',()=>{const s=new Scope();let n=0;const release=s.add(()=>n++);release();release();s.dispose();assert.equal(n,1)});

function testTarget(){const roots=new Set();return {roots,ownerDocument:{createElement(){return {remove(){roots.delete(this)}}}},appendChild(root){roots.add(root)}}}
test('host survives 100 open-close cycles without retained roots or listeners',async()=>{const registry=new Registry(),target=testTarget(),events=new EventTarget();let created=0,disposed=0,hits=0;registry.register({id:'pz_test',version:'1'},async()=>({createDriver({scope}){created++;scope.listen(events,'tick',()=>hits++);return {mount(){},dispose(){disposed++},snapshot(){return {}},dispatch(){},isSolved(){return false}}}}));const host=new Host(registry,{});for(let i=0;i<100;i++){assert.equal(await host.open('pz_test',target),true);assert.equal(target.roots.size,1);events.dispatchEvent(new Event('tick'));host.close();assert.equal(target.roots.size,0);events.dispatchEvent(new Event('tick'))}assert.equal(created,100);assert.equal(disposed,100);assert.equal(hits,100)});
test('session audio revoked after close and cannot stop later session',async()=>{const registry=new Registry(),target=testTarget(),sessions=[];let plays=0,stops=0;const audio={async play(){plays++;return true},stop(){stops++}};registry.register({id:'pz_test',version:'1'},async()=>({createDriver({services}){sessions.push(services);return {mount(){},dispose(){},snapshot(){},dispatch(){},isSolved(){return false}}}}));const h=new Host(registry,{audio,progress:{record(){assert.fail('private service')}}});await h.open('pz_test',target);assert.equal(sessions[0].progress,undefined);assert.equal(await sessions[0].audio.play({}),true);await h.open('pz_test',target);const before=stops;assert.equal(await sessions[0].audio.play({}),false);sessions[0].audio.stop();assert.equal(stops,before);assert.equal(await sessions[1].audio.play({}),true);h.close();assert.equal(plays,2);assert.equal(stops,before+1)});
test('registry exposes immutable entries',()=>{const r=new Registry(),m={id:'pz_test',version:'1'};r.register(m,()=>{});m.version='2';assert.equal(r.get('pz_test').manifest.version,'1');assert.throws(()=>{r.get('pz_test').loader=null});assert.throws(()=>r.register({id:'pz_other',version:' '},()=>{}))});
test('cleanup continues after an individual failure',()=>{const s=new Scope(),calls=[];s.add(()=>calls.push('first'));s.add(()=>{throw Error('failure')});s.add(()=>calls.push('last'));assert.throws(()=>s.dispose(),AggregateError);assert.deepEqual(calls,['last','first']);s.dispose()});

function persistentDriver({initial=0}={}){let n=initial;return {mount(){},dispose(){},snapshot(){return {n}},serialize(){return {n}},validateState(x){return Number.isInteger(x?.n)&&x.n>=0&&x.n<=2},restore(x){n=x.n},dispatch(a){if(a==='inc'&&n<2)n++;return n},isSolved(){return n===2}}}
function memStorage(){const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)}}
test('host restores valid saved state and records only verified transition once',async()=>{const storage=memStorage(),save=new SaveStore(storage),r=new Registry();r.register({id:'pz_test',version:'1'},async()=>({createDriver:()=>persistentDriver()}));let progress=new Progress(storage),h=new Host(r,{save,progress});await h.open('pz_test',testTarget());h.dispatch('inc');assert.equal(h.status().reward,false);h.close();progress=new Progress(storage);h=new Host(r,{save,progress});await h.open('pz_test',testTarget());assert.deepEqual(h.snapshot(),{n:1});h.dispatch('inc');assert.equal(h.status().reward,true);assert.deepEqual(progress.list(),['pz_test']);h.dispatch('inc');assert.equal(h.status().reward,false);h.close()});
test('failed save withholds reward until checkpoint succeeds',async()=>{const storage=memStorage();let blocked=true;const save=new SaveStore({getItem:storage.getItem,setItem(k,v){if(blocked)throw Error('quota');storage.setItem(k,v)}}),progress=new Progress(storage),r=new Registry();r.register({id:'pz_test',version:'1'},async()=>({createDriver:()=>persistentDriver({initial:1})}));const h=new Host(r,{save,progress});await h.open('pz_test',testTarget());h.dispatch('inc');assert.equal(h.status().save,'failed');assert.deepEqual(progress.list(),[]);blocked=false;assert.equal(h.checkpoint().reward,true);h.close()});
test('already solved at mount does not grant reward',async()=>{const r=new Registry(),progress=new Progress();r.register({id:'pz_test',version:'1'},async()=>({createDriver:()=>persistentDriver({initial:2})}));const h=new Host(r,{progress});await h.open('pz_test',testTarget());h.dispatch('inc');assert.deepEqual(progress.list(),[]);h.close()});
test('failed driver creation aborts signal and cleans root',async()=>{const r=new Registry(),target=testTarget();let signal;r.register({id:'pz_test',version:'1'},async()=>({createDriver(ctx){signal=ctx.signal;throw Error('broken')}}));const h=new Host(r);await assert.rejects(h.open('pz_test',target),/broken/);assert.equal(signal.aborted,true);assert.equal(target.roots.size,0)});
test('shared audio ownership revokes prior host',async()=>{const r=new Registry(),sessions=[];let stops=0,plays=0;const audio={stop(){stops++},async play(){plays++;return true}};r.register({id:'pz_test',version:'1'},async()=>({createDriver({services}){sessions.push(services);return persistentDriver()}}));const a=new Host(r,{audio}),b=new Host(r,{audio});await a.open('pz_test',testTarget());await b.open('pz_test',testTarget());assert.equal(await sessions[0].audio.play({}),false);a.close();assert.equal(stops,0);assert.equal(await sessions[1].audio.play({}),true);b.close();assert.equal(stops,1);assert.equal(plays,1)});

test('pending completion recovers after interrupted progress write and restart',async()=>{const storage=memStorage(),save=new SaveStore(storage),r=new Registry();let blocked=true;const progressStorage={getItem:storage.getItem,setItem(k,v){if(blocked)throw Error('quota');storage.setItem(k,v)}};r.register({id:'pz_test',version:'1'},async()=>({createDriver:()=>persistentDriver()}));let progress=new Progress(progressStorage),h=new Host(r,{save,progress});await h.open('pz_test',testTarget());h.dispatch('inc');h.dispatch('inc');assert.equal(h.status().reward,false);assert.equal(save.read('pz_test','1',()=>true).pendingCompletion,true);assert.throws(()=>h.dispatch('inc'),/pending completion/);h.close();blocked=false;progress=new Progress(progressStorage);h=new Host(r,{save,progress});await h.open('pz_test',testTarget());assert.equal(h.status().reward,true);assert.deepEqual(progress.list(),['pz_test']);assert.equal(save.read('pz_test','1',()=>true).pendingCompletion,false);h.close();h=new Host(r,{save,progress:new Progress(progressStorage)});await h.open('pz_test',testTarget());assert.equal(h.status().reward,false);h.close()});
test('stale completion marker cannot duplicate durable reward',async()=>{const storage=memStorage(),r=new Registry();r.register({id:'pz_test',version:'1'},async()=>({createDriver:()=>persistentDriver()}));const save=new SaveStore(storage);save.write('pz_test','1',{n:2},()=>true,true);const progress=new Progress(storage);progress.record('pz_test',{isSolved:()=>true});const h=new Host(r,{save,progress});await h.open('pz_test',testTarget());assert.equal(h.status().reward,false);assert.deepEqual(progress.list(),['pz_test']);assert.equal(save.read('pz_test','1',()=>true).pendingCompletion,false);h.close()});
test('pending completion on unsolved state cannot grant reward',async()=>{const storage=memStorage(),save=new SaveStore(storage),progress=new Progress(storage),r=new Registry();r.register({id:'pz_test',version:'1'},async()=>({createDriver:()=>persistentDriver()}));save.write('pz_test','1',{n:1},()=>true,true);const h=new Host(r,{save,progress});await h.open('pz_test',testTarget());assert.deepEqual(progress.list(),[]);assert.equal(h.status().reward,false);h.close()});

import {readFileSync} from 'node:fs';
import {resolveRoute,routeHash,publicItems,searchPublic,validateCatalog} from '../03_APPLICATION/navigation.js';
const recoveredCatalog=JSON.parse(readFileSync(new URL('../03_APPLICATION/content/routes.json',import.meta.url),'utf8'));
test('G03 catalog preserves all identities and distinct station records',()=>{const d=validateCatalog(recoveredCatalog);assert.equal(d.puzzles.length,86);assert.equal(d.campaign.flatMap(c=>c.stations).length,61);assert.equal(d.sideJourneys.flatMap(c=>c.stations).length,24);assert.equal(d.sections.flatMap(s=>publicItems(d,s)).length,78)});
test('G03 rejects broken bindings and duplicate catalog identities',()=>{const d=structuredClone(recoveredCatalog);d.campaign[0].stations[0].puzzleId='pz_missing';assert.throws(()=>validateCatalog(d));const e=structuredClone(recoveredCatalog);e.sections[0].puzzleIds.push(e.sections[0].puzzleIds[0]);assert.throws(()=>validateCatalog(e))});
test('G03 route guards reject hidden and malformed links',()=>{const d=recoveredCatalog;assert.deepEqual(resolveRoute('#section/first_trace',d),{page:'home'});assert.deepEqual(resolveRoute('#chapter/side',d),{page:'chapter',id:'side'});assert.deepEqual(resolveRoute('#section/logic/extra',d),{page:'home'});assert.equal(routeHash(resolveRoute('#section/logic',d)),'#section/logic')});
test('G03 Arabic search excludes hidden and undiscovered identities',()=>{const d=recoveredCatalog;assert(searchPublic(d,'ليزر').some(p=>p.id==='pz_laser'));assert.equal(searchPublic(d,'أجراس الحطام').length,0);assert.equal(searchPublic(d,'وادي الهياكل').length,0);assert.equal(searchPublic(d,'كوكبة المعبد').length,0)});

import {validatePresentation,chapterPresentation,chapterParent,libraryProgress} from '../03_APPLICATION/presentation.js';
const g03Presentation=JSON.parse(readFileSync(new URL('../03_APPLICATION/content/presentation.json',import.meta.url),'utf8'));
test('G03 presentation covers each chapter without treating pending art as approved',()=>{
 const p=validatePresentation(g03Presentation,recoveredCatalog);
 assert.equal(p.chapters.length,4);
 assert.equal(chapterPresentation(p,'side').asset,null);
 assert.equal(chapterPresentation(null,'unknown').asset,null);
 const a=structuredClone(p);a.chapters[0].asset='./assets/unapproved.png';assert.throws(()=>validatePresentation(a,recoveredCatalog));
 const b=structuredClone(p);b.chapters[0].status='approved';b.chapters[0].asset='../secret.png';assert.throws(()=>validatePresentation(b,recoveredCatalog));
 const c=structuredClone(p);c.chapters[0].status='approved';c.chapters[0].asset='./assets/chapters/seven-seas.webp';assert.equal(chapterPresentation(validatePresentation(c,recoveredCatalog),'seven_seas').asset,c.chapters[0].asset);
 const d=structuredClone(p);d.chapters.pop();assert.throws(()=>validatePresentation(d,recoveredCatalog));
});
test('G03 back navigation distinguishes the side journey from campaign',()=>{
 assert.equal(chapterParent(recoveredCatalog,'side'),'side');
 assert.equal(chapterParent(recoveredCatalog,'palace'),'campaign');
});
test('G03 public achievement projection ignores hidden, foreign and duplicate ids',()=>{
 const hidden=recoveredCatalog.puzzles.find(p=>p.visibility!=='normal').id;
 const p=libraryProgress(recoveredCatalog,['pz_laser','pz_laser',hidden,'pz_unknown']);
 assert.equal(p.total,78);assert.deepEqual(p.completed.map(x=>x.id),['pz_laser']);
 assert.equal(libraryProgress(recoveredCatalog,null).completed.length,0);
});

// Isolated G03 journey projection cases; production bindings remain empty.
import './journey-progress.test.js';

import './g03-r04-core.test.js';

import './g03-r04-save.test.js';

import './g03-extensibility.test.js';

import './g03-maintenance.test.js';

import './g03-r04-journey.test.js';

import './g03-r04-lifecycle.test.js';

import './g03-r04-free-play.test.js';

// TITAN R04.10 — clean package replacement.
import './g03-r04-replacement.test.js';

// TITAN R04.11–R04.14.
import './g03-r04-assets.test.js';
import './g03-r04-maintenance-p4.test.js';

// TITAN R04.16–R04.18.
import './g03-r04-guard-p5.test.js';

// TITAN R04.19–R04.25.
import './g03-r04-experience-p7.test.js';

// TITAN R04.26–R04.35.
import './g03-r04-player-p9.test.js';

// TITAN R04.36–R04.43.
import './g03-r04-sdk-p11.test.js';
