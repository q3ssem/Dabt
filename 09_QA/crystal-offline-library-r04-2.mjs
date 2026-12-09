import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {storageEnough,offlinePercent} from '../03_APPLICATION/ui/offline-library.js';
const root=new URL('../',import.meta.url),inventory=JSON.parse(readFileSync(new URL('04_PUZZLES/PACKAGE_MANIFESTS.json',root),'utf8'));
const ctx=vm.createContext({URL,Set,self:{registration:{scope:'https://q3ssem.github.io/Dabt/'},addEventListener(){}}});
vm.runInContext(readFileSync(new URL('sw.js',root),'utf8')+'\nthis.lib=libraryPlan;this.snap=librarySnapshot;this.batch=selectLibraryBatch;this.content=contentURL;',ctx);
const plan=ctx.lib(inventory);assert.equal(plan.packages,77);assert.equal(plan.files.length,1596);// Exact size is derived independently from pinned members and verified by crystal-polish-integrity.
const unique=new Map();for(const p of inventory.packages.filter(p=>p.active&&p.visibility==='normal'))for(const f of [...p.code,...p.assets]){const old=unique.get(f.path);if(old)assert.deepEqual(old,f);else unique.set(f.path,f);}
assert.equal(plan.bytes,[...unique.values()].reduce((s,f)=>s+f.bytes,0));
assert.equal(plan.bytes,133928047); // Fusion R05: six redundant palace PNGs removed after switching legacy references to existing WebP; exact manifest integrity and quota checks retained.
assert.equal(new Set(plan.files.map(f=>f.path)).size,plan.files.length);
const keys=new Set(),scope='https://q3ssem.github.io/Dabt/';let n=0,ready=0;
for(;;){const s=ctx.snap(plan,keys);assert.equal(s.readyFiles,ready);if(!s.missing.length){assert.equal(s.readyBytes,plan.bytes);break}
 const batch=ctx.batch(s.missing);assert.ok(batch.length>0&&batch.length<=24);assert.ok(batch.reduce((n,f)=>n+f.bytes,0)<=12*1024*1024);
 for(const f of batch){keys.add(new URL(f.path,scope).href);const body=ctx.content(f);if(body)keys.add(body);ready++;}n++;
}
assert.equal(storageEnough({quota:200*1024**2,usage:50*1024**2},plan.bytes),true);
assert.equal(storageEnough({quota:100*1024**2,usage:50*1024**2},plan.bytes),false);assert.equal(storageEnough(undefined,plan.bytes),null);
assert.equal(offlinePercent({readyFiles:8,totalFiles:10}),80);assert.equal(offlinePercent({readyFiles:0,totalFiles:0}),0);
console.log(JSON.stringify({visible:77,unique:plan.files.length,bytes:plan.bytes,batches:n,resume:'PASS',quota:'PASS'}));
