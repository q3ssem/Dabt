// TITAN R04.10 — clean package replacement. Real bytes and real SHA-256 through createPackageReader.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdtempSync,writeFileSync,mkdirSync,readFileSync,existsSync,readdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createPackageReader} from '../02_CORE/package-reader.js';
import {createPackageSlot,registerPackageSlot,checkReplacementCompatibility,packageFingerprint,saveContract} from '../02_CORE/package-slot.js';
import {Registry} from '../02_CORE/registry.js';
import {Host} from '../02_CORE/host.js';
import {SaveStore} from '../02_CORE/save.js';
import {scanDirectory,buildCleanPackage,describePackage} from '../11_MAINTENANCE/package-output.mjs';

const enc=s=>new TextEncoder().encode(s);
const sha=b=>createHash('sha256').update(b).digest('hex');
function build(version,files,{storyRevision='r1',freeRevision='r1',story='story'}={}){
 const bytes=new Map(Object.entries(files).map(([p,s])=>[p,enc(s)]));
 const manifest={schemaVersion:1,id:'pz_pipes',version,entry:'driver.mjs',files:[...bytes].map(([path,b])=>({path,sha256:sha(b),bytes:b.byteLength})),levels:[{id:story,revision:storyRevision,mode:'story',difficulty:8,data:'levels/story.json'},{id:'free_1',revision:freeRevision,mode:'free',difficulty:3,data:'levels/free1.json'}]};
 return {manifest,bytes};
}
const v1=()=>build('v1',{'driver.mjs':'export const v=1','levels/story.json':'{"s":1}','levels/free1.json':'{"f":1}','assets/bg-old.webp':'OLD-BACKGROUND'});
const v2=()=>build('v2',{'driver.mjs':'export const v=2','levels/story.json':'{"s":1}','levels/free1.json':'{"f":1}','assets/bg-new.webp':'NEW-BACKGROUND'});
function readerFor({manifest,bytes},{corrupt,missing,counter}={}){
 const fetcher=async url=>{const path=url.replace('https://pkg.test/'+manifest.version+'/','');if(counter)counter.n++;
  if(path===missing)return new Response('',{status:404});
  let b=bytes.get(path);if(path===corrupt){b=b.slice();b[0]^=1;}
  return new Response(b);};
 return createPackageReader(manifest,'https://pkg.test/'+manifest.version+'/',{fetcher});
}
const memory=()=>{const m=new Map();return {m,getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v))}};
const approved=['pz_pipes@v2','pz_pipes@v3'];

test('R04.10 stages a candidate only after every file is read and verified by SHA-256',async()=>{
 const slot=await createPackageSlot({initial:v1().manifest,approved}),counter={n:0};
 const r=await slot.stage(v2().manifest,readerFor(v2(),{counter}));
 assert.equal(r.status,'staged');assert.equal(r.verified,4);assert.equal(counter.n,4);
 assert.deepEqual(r.plan.removed,['assets/bg-old.webp']);assert.deepEqual(r.plan.added,['assets/bg-new.webp']);
 assert.equal(slot.status().active.version,'v1');assert(!r.plan.activeFiles.some(f=>f.path==='assets/bg-old.webp'));
});
test('R04.10 rejects corrupt or incomplete candidates and keeps the active revision',async()=>{
 for(const opt of [{corrupt:'assets/bg-new.webp'},{missing:'levels/free1.json'}]){
  const slot=await createPackageSlot({initial:v1().manifest,approved});
  const r=await slot.stage(v2().manifest,readerFor(v2(),opt));
  assert.equal(r.status,'rejected');assert.equal(r.reason,'verification');assert.equal(slot.status().staged,null);assert.equal(slot.status().active.version,'v1');
  assert.throws(()=>slot.requestActivation(),/nothing staged/);
 }
});
test('R04.10 refuses a reader bound to another manifest',async()=>{
 const slot=await createPackageSlot({initial:v1().manifest,approved}),other=build('v3',{'driver.mjs':'x','levels/story.json':'{}','levels/free1.json':'{}'});
 await assert.rejects(slot.stage(v2().manifest,readerFor(other)),/reader does not match/);
});
test('R04.10 refuses activation of an unapproved revision',async()=>{
 const slot=await createPackageSlot({initial:v1().manifest,approved:[]});
 await slot.stage(v2().manifest,readerFor(v2()));
 assert.equal(slot.requestActivation().status,'refused');assert.equal(slot.status().active.version,'v1');
});
test('R04.10 never switches mid-session; applies atomically at the session boundary',async()=>{
 const slot=await createPackageSlot({initial:v1().manifest,approved});
 const lease=slot.acquire();await slot.stage(v2().manifest,readerFor(v2()));
 assert.equal(slot.requestActivation().status,'deferred-until-session-closes');
 assert.equal(slot.status().active.version,'v1');assert.equal(lease.version,'v1');assert.equal(lease.manifest.files.some(f=>f.path==='assets/bg-old.webp'),true);
 lease.release();assert.equal(slot.status().active.version,'v2');assert.equal(slot.status().previous.version,'v1');
 const next=slot.acquire();assert.equal(next.version,'v2');next.release();lease.release();assert.equal(slot.status().openSessions,0);
});
test('R04.10 rollback is immediate when idle and deferred while a session is open',async()=>{
 const slot=await createPackageSlot({initial:v1().manifest,approved});
 await slot.stage(v2().manifest,readerFor(v2()));slot.requestActivation();
 const lease=slot.acquire();assert.equal(slot.requestRollback().status,'deferred-until-session-closes');assert.equal(slot.status().active.version,'v2');
 lease.release();assert.equal(slot.status().active.version,'v1');assert.equal(slot.status().previous.version,'v2');
 assert.equal(slot.requestRollback().status,'active');assert.equal(slot.status().active.version,'v2');
 assert(slot.history().some(h=>h.event==='rolled-back'));
});
test('R04.10 a version string cannot be reused for different content',async()=>{
 const fake=v2();fake.manifest.version='v1';
 const slot=await createPackageSlot({initial:v1().manifest,approved:['pz_pipes@v1']});
 await assert.rejects(slot.stage(fake.manifest,readerFor(fake)),/candidate already active/);
 const a=v2(),b=build('v2',{'driver.mjs':'export const v=99','levels/story.json':'{"s":1}','levels/free1.json':'{"f":1}'});
 await assert.rejects(createPackageSlot({initial:v1().manifest,known:[a.manifest,b.manifest]}),/version reused/);
 assert.notEqual(await packageFingerprint(a.manifest),await packageFingerprint(b.manifest));
});
test('R04.10 story save contract is protected; free level revisions are reported',async()=>{
 const changedStory=build('v2',{'driver.mjs':'2','levels/story.json':'{}','levels/free1.json':'{}'},{storyRevision:'r2'});
 const renamed=build('v2',{'driver.mjs':'2','levels/story.json':'{}','levels/free1.json':'{}'},{story:'tale'});
 assert.equal(checkReplacementCompatibility(v1().manifest,changedStory.manifest).compatible,false);
 assert.equal(checkReplacementCompatibility(v1().manifest,renamed.manifest).compatible,false);
 const slot=await createPackageSlot({initial:v1().manifest,approved});
 assert.equal((await slot.stage(changedStory.manifest,readerFor(changedStory))).reason,'incompatible');
 const freeBump=build('v2',{'driver.mjs':'2','levels/story.json':'{}','levels/free1.json':'{}'},{freeRevision:'r2'});
 const c=checkReplacementCompatibility(v1().manifest,freeBump.manifest);assert.equal(c.compatible,true);assert.equal(c.freeLevels[0].status,'new-revision');assert.equal(c.savesDeleted,false);
 assert.deepEqual(saveContract(v1().manifest),saveContract(v2().manifest));
});
test('R04.10 journal write failure aborts the switch without partial state',async()=>{
 const store=memory();let fail=false;const storage={getItem:store.getItem,setItem:(k,v)=>{if(fail)throw Error('quota');store.setItem(k,v)}};
 const slot=await createPackageSlot({initial:v1().manifest,approved,storage});
 await slot.stage(v2().manifest,readerFor(v2()));fail=true;
 assert.equal(slot.requestActivation().status,'aborted');assert.equal(slot.status().active.version,'v1');assert.equal(slot.status().previous,null);
 assert(slot.history().some(h=>h.event==='switch-aborted'));
});
test('R04.10 journal restores the active pointer after restart and ignores a tampered pointer without erasing it',async()=>{
 const storage=memory();
 const slot=await createPackageSlot({initial:v1().manifest,approved,storage});
 await slot.stage(v2().manifest,readerFor(v2()));slot.requestActivation();
 const again=await createPackageSlot({initial:v1().manifest,known:[v2().manifest],approved,storage});
 assert.equal(again.status().boot,'journal');assert.equal(again.status().active.version,'v2');assert.equal(again.status().previous.version,'v1');
 const key='mindlab6:package-pointer:v1:pz_pipes',raw=JSON.parse(storage.m.get(key));raw.active.fingerprint='0'.repeat(64);storage.m.set(key,JSON.stringify(raw));
 const tampered=await createPackageSlot({initial:v1().manifest,known:[v2().manifest],storage});
 assert.equal(tampered.status().boot,'journal-ignored');assert.equal(tampered.status().active.version,'v1');assert(storage.m.has(key));
 const unknown=await createPackageSlot({initial:v1().manifest,storage});assert.equal(unknown.status().active.version,'v1');
});
test('R04.10 Host integration keeps the open session on the old revision and preserves the story save',async()=>{
 const storage=memory(),save=new SaveStore(storage),registry=new Registry(),slot=await createPackageSlot({initial:v1().manifest,approved});
 const opened=[];const roots=new Set();const target={ownerDocument:{createElement(){return {remove(){roots.delete(this)}}}},appendChild(r){roots.add(r)}};
 const importer=async m=>({createDriver(ctx){let n=0;opened.push({revision:ctx.package.version,assets:m.files.map(f=>f.path)});return {mount(){},dispose(){},snapshot(){return {n}},serialize(){return {n}},validateState(x){return Number.isInteger(x?.n)},restore(x){n=x.n},dispatch(){n++;return n},isSolved(){return false}}}});
 const contract=registerPackageSlot(registry,slot,importer);assert.equal(contract.version,'r1');
 const host=new Host(registry,{save});
 assert.equal(await host.open('pz_pipes',target),true);host.dispatch('inc');host.dispatch('inc');
 await slot.stage(v2().manifest,readerFor(v2()));assert.equal(slot.requestActivation().status,'deferred-until-session-closes');
 host.dispatch('inc');assert.equal(slot.status().active.version,'v1');
 host.close();assert.equal(slot.status().active.version,'v2');assert.equal(roots.size,0);
 assert.equal(await host.open('pz_pipes',target),true);
 assert.equal(opened[1].revision,'v2');assert.equal(host.snapshot().n,3);
 assert(!opened[1].assets.includes('assets/bg-old.webp'));assert(opened[1].assets.includes('assets/bg-new.webp'));
 host.close();assert.equal(slot.status().openSessions,0);
});
test('R04.10 load race: a revision switch between import and mount refuses mixing and leaks no lease',async()=>{
 const registry=new Registry(),slot=await createPackageSlot({initial:v1().manifest,approved});let gate;
 const importer=m=>new Promise(r=>gate=()=>r({createDriver(){return {mount(){},dispose(){},snapshot(){},dispatch(){},isSolved(){return false}}}}));
 registerPackageSlot(registry,slot,importer);await slot.stage(v2().manifest,readerFor(v2()));
 const host=new Host(registry,{}),target={ownerDocument:{createElement(){return {remove(){}}}},appendChild(){}};
 const opening=host.open('pz_pipes',target);await new Promise(r=>setTimeout(r,0));
 slot.requestActivation();assert.equal(slot.status().active.version,'v2');gate();
 await assert.rejects(opening,/revision changed during load/);assert.equal(slot.status().openSessions,0);
 const second=host.open('pz_pipes',target);await new Promise(r=>setTimeout(r,0));gate();
 assert.equal(await second,true);assert.equal(slot.status().openSessions,1);host.close();assert.equal(slot.status().openSessions,0);
});
test('R04.10 pressure: 300 alternating swaps and rollbacks leave no open lease',async()=>{
 const slot=await createPackageSlot({initial:v1().manifest,known:[v2().manifest],approved});
 await slot.stage(v2().manifest,readerFor(v2()));slot.requestActivation();
 for(let i=0;i<300;i++){const l=slot.acquire();slot.requestRollback();assert.equal(slot.status().active.version,l.version);l.release();}
 assert.equal(slot.status().openSessions,0);assert.equal(slot.status().active.version,'v2');assert(slot.history().length<=200);
});
test('R04.10 build tool writes only manifest files, refuses overwrite and never modifies the source',()=>{
 const root=mkdtempSync(join(tmpdir(),'titan-r0410-')),src=join(root,'src'),out=join(root,'out');
 mkdirSync(join(src,'levels'),{recursive:true});mkdirSync(join(src,'assets'),{recursive:true});
 const files={'driver.mjs':'export const v=2','levels/story.json':'{"s":1}','levels/free1.json':'{"f":1}','assets/bg-new.webp':'NEW-BACKGROUND','assets/bg-old.webp':'OLD-BACKGROUND','notes.txt':'draft'};
 for(const [p,s] of Object.entries(files))writeFileSync(join(src,p),s);
 const before=JSON.stringify(scanDirectory(src));
 const m=describePackage({dir:src,id:'pz_pipes',version:'v2',entry:'driver.mjs',include:p=>!['assets/bg-old.webp','notes.txt'].includes(p),levels:v2().manifest.levels});
 const r=buildCleanPackage({sourceDir:src,manifest:m,outRoot:out});
 assert.equal(r.status,'CLEAN_OUTPUT');assert.equal(r.written,4);assert.deepEqual(r.extras,[]);assert.deepEqual(r.excludedFromSource.sort(),['assets/bg-old.webp','notes.txt']);
 assert.equal(r.referenceScan,'NOT_EXECUTED');assert.equal(existsSync(join(out,'pz_pipes','v2','assets','bg-old.webp')),false);
 assert.equal(JSON.stringify(scanDirectory(src)),before);assert.throws(()=>buildCleanPackage({sourceDir:src,manifest:m,outRoot:out}),/never overwritten/);
 writeFileSync(join(src,'driver.mjs'),'tampered');const m3={...m,version:'v3'};
 const blocked=buildCleanPackage({sourceDir:src,manifest:m3,outRoot:out});assert.equal(blocked.status,'BLOCKED');assert.deepEqual(blocked.mismatched,['driver.mjs']);
 assert.equal(existsSync(join(out,'pz_pipes','v3')),false);assert.deepEqual(readdirSync(join(out,'pz_pipes')).sort(),['v2','v2.manifest.json']);
 assert.equal(JSON.parse(readFileSync(r.manifest,'utf8')).version,'v2');
});
