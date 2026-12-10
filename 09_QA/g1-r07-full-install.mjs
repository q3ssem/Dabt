import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const root=new URL('../',import.meta.url);
const load=p=>JSON.parse(readFileSync(new URL(p,root),'utf8'));
const ctx=vm.createContext({URL,Set,Map,self:{registration:{scope:'https://q3ssem.github.io/Dabt/'},addEventListener(){}}});
vm.runInContext(readFileSync(new URL('sw.js',root),'utf8')+'\nthis.lib=libraryPlan;this.full=fullInstallPlan;this.snap=librarySnapshot;this.batch=selectLibraryBatch;this.content=contentURL;this.state=publicLibraryState;',ctx);
const plans=new Map([['library',ctx.lib(load('04_PUZZLES/PACKAGE_MANIFESTS.json'))]]);
for(const w of load('03_APPLICATION/content/WORLD_OFFLINE_MANIFEST.json').worlds)plans.set(w.id,{packages:1,files:w.files,bytes:w.totalBytes});
assert.equal(plans.size,4);
const plan=ctx.full(plans),expected=new Map();
for(const p of plans.values())for(const f of p.files)expected.set(f.path,f);
assert.equal(plan.files.length,expected.size);assert.equal(plan.bytes,[...expected.values()].reduce((n,f)=>n+f.bytes,0));
assert.equal(plan.packages,80);assert.ok(plan.files.length>3000);
const scope='https://q3ssem.github.io/Dabt/',keys=new Set();
const add=f=>{keys.add(new URL(f.path,scope).href);const body=ctx.content(f);if(body)keys.add(body)};
for(const f of plans.get('library').files)add(f);
const initial=ctx.snap(plan,keys);assert.ok(initial.readyFiles>=1498);assert.ok(initial.missing.length>0);
let batches=0;
while(true){const s=ctx.snap(plan,keys);if(!s.missing.length){assert.equal(s.readyBytes,plan.bytes);assert.equal(ctx.state(s).complete,true);break}
 const b=ctx.batch(s.missing);assert.ok(b.length>0&&b.length<=24);b.forEach(add);batches++;
}
const first=plan.files[0];keys.delete(new URL(first.path,scope).href);assert.equal(ctx.state(ctx.snap(plan,keys)).complete,false);
assert.throws(()=>ctx.full(new Map([['a',{packages:1,files:[first]}],['b',{packages:1,files:[{...first,bytes:first.bytes+1}]}]])),/conflicting/);
console.log(JSON.stringify({groups:4,files:plan.files.length,bytes:plan.bytes,reusedInitialPaths:initial.readyFiles,resumeBatches:batches,status:'PASS'}));
