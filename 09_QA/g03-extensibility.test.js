import test from 'node:test';
import assert from 'node:assert/strict';
import {validatePackage,freeLevelKey,packageRevisionKey,planPackageReplacement} from '../02_CORE/package-contract.js';
import {PreloadPool} from '../02_CORE/preload.js';
const file=(path,sha256='a'.repeat(64),bytes=10)=>({path,sha256,bytes});
const pack=()=>({schemaVersion:1,id:'pz_example',version:'v1',entry:'driver.mjs',files:[file('driver.mjs'),file('levels/story.json'),file('levels/free1.json'),file('assets/background.webp')],levels:[{id:'story',revision:'r1',mode:'story',difficulty:8,data:'levels/story.json'},{id:'free_1',revision:'r1',mode:'free',difficulty:3,data:'levels/free1.json'}]});
test('R04 extension supports many free levels without changing the story D8',()=>{
 const p=pack();for(let i=2;i<=20;i++)p.levels.push({id:'free_'+i,revision:'r1',mode:'free',difficulty:Math.min(10,i),data:'levels/free1.json'});
 const v=validatePackage(p);assert.equal(v.levels.length,21);assert.equal(v.levels.filter(x=>x.mode==='story').length,1);assert(Object.isFrozen(v.levels[0]));
 assert.notEqual(freeLevelKey(p,'free_1'),freeLevelKey(p,'free_2'));assert.throws(()=>freeLevelKey(p,'story'));
});
test('R04 extension rejects duplicate ids, invalid story target and missing assets',()=>{
 for(const mutate of [p=>p.levels.push(p.levels[0]),p=>p.levels[0].difficulty=7,p=>p.levels[0].mode='free',p=>p.levels[1].data='absent',p=>p.files.push(file('../outside')),p=>p.files.push(file(p.entry)),p=>p.files.push(file('a/%2e%2e/b')),p=>p.entry='absent']){
  const p=pack();mutate(p);assert.throws(()=>validatePackage(p));
 }
});
test('R04 extension keys version and level revision separately',()=>{
 const p=pack(),old=freeLevelKey(p,'free_1'),key=packageRevisionKey(p);
 p.levels[1].revision='r2';assert.notEqual(freeLevelKey(p,'free_1'),old);
 p.version='v2';assert.notEqual(packageRevisionKey(p),key);assert.notEqual(freeLevelKey(p,'free_1'),old);
});
test('R04 replacement active inventory excludes old backgrounds and code',()=>{
 const old=pack(),next=pack();next.version='v2';next.files=next.files.filter(f=>f.path!=='assets/background.webp');next.files[0]=file('driver.mjs','b'.repeat(64));next.files.push(file('assets/new.webp'));
 const p=planPackageReplacement(old,next);assert.deepEqual(p.removed,['assets/background.webp']);assert.deepEqual(p.changed,['driver.mjs']);assert.deepEqual(p.added,['assets/new.webp']);assert(!p.activeFiles.some(f=>f.path==='assets/background.webp'));assert.equal(p.deleteHistorical,false);assert.equal(p.requiresOwnerApproval,true);assert.equal(old.files.length,4);
});
test('R04 replacement rejects cross-identity and same-version replacement',()=>{
 const a=pack(),b=pack();assert.throws(()=>planPackageReplacement(a,b));b.version='v2';b.id='pz_other';assert.throws(()=>planPackageReplacement(a,b));
});
test('R04 preload deduplicates a resource and bounds concurrent work',async()=>{
 const pool=new PreloadPool({maxEntries:2,maxConcurrent:1,maxBytes:20});let resolve,calls=0;
 const first=pool.warm('pz_x@v1:driver',()=>{calls++;return new Promise(r=>resolve=r)},{bytes:10});
 const second=pool.warm('pz_x@v1:driver',()=>{assert.fail('duplicate load')},{bytes:10});
 assert.equal(first,second);assert.deepEqual(await pool.warm('pz_y@v1:driver',()=>0,{bytes:10}),{status:'skipped'});
 resolve('module');assert.deepEqual(await first,{status:'ready',value:'module'});assert.equal(calls,1);assert.deepEqual(pool.stats(),{entries:1,pending:0,bytes:10});
});
test('R04 preload evicts old ready entries within declared byte budget',async()=>{
 const pool=new PreloadPool({maxEntries:2,maxConcurrent:1,maxBytes:12});
 await pool.warm('a',()=>1,{bytes:6});await pool.warm('b',()=>2,{bytes:6});await pool.warm('a',()=>0,{bytes:6});
 await pool.warm('c',()=>3,{bytes:6});assert.deepEqual(pool.stats(),{entries:2,pending:0,bytes:12});
 let calls=0;await pool.warm('b',()=>{calls++;return 2},{bytes:6});assert.equal(calls,1);
});
test('R04 preload ignores obsolete result after invalidation and can retry',async()=>{
 const pool=new PreloadPool();let resolve,signal;const old=pool.warm('old',s=>{signal=s;return new Promise(r=>resolve=r)},{bytes:10});
 await Promise.resolve();pool.invalidate('old');assert.equal(signal.aborted,true);resolve('old bytes');assert.deepEqual(await old,{status:'cancelled'});assert.equal(pool.stats().entries,0);
 assert.deepEqual(await pool.warm('old',()=>4,{bytes:10}),{status:'ready',value:4});
});
test('R04 preload failure releases budget and leaves retry possible',async()=>{
 const pool=new PreloadPool({maxEntries:1,maxConcurrent:1,maxBytes:10});
 assert.deepEqual(await pool.warm('a',()=>{throw Error('network')},{bytes:10}),{status:'failed'});assert.equal(pool.stats().bytes,0);
 assert.deepEqual(await pool.warm('a',()=>1,{bytes:11}),{status:'skipped'});
 assert.deepEqual(await pool.warm('a',()=>1,{bytes:10}),{status:'ready',value:1});pool.clear();assert.deepEqual(pool.stats(),{entries:0,pending:0,bytes:0});
});
