import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {planSmartPackages,smartNetworkAllowed} from '../03_APPLICATION/ui/efficiency.js';
const root=new URL('../',import.meta.url);
const inventory=JSON.parse(readFileSync(new URL('04_PUZZLES/PACKAGE_MANIFESTS.json',root),'utf8'));
const ctx=vm.createContext({URL,self:{registration:{scope:'https://q3ssem.github.io/Dabt/'},addEventListener(){}}});
vm.runInContext(readFileSync(new URL('sw.js',root),'utf8')+'\nthis.plan=buildSmartPlan;this.pathOK=packagePath;this.scopeURL=SCOPE.href;',ctx);
const order=inventory.packages.filter(p=>p.active&&p.visibility==='normal').map(p=>p.id);
const ids=planSmartPackages(inventory.packages,order[0],order);
assert.deepEqual(ids,order.slice(1,3));assert.deepEqual(planSmartPackages(inventory.packages,'no-such-puzzle',order),[]);
for(let i=0;i<order.length;i++){
 const next=planSmartPackages(inventory.packages,order[i],order),plan=ctx.plan(inventory,next);
 assert.ok(plan.files.length<=100&&plan.bytes<=8*1024*1024);
 assert.equal(new Set(plan.files.map(f=>f.path)).size,plan.files.length);
 for(const f of plan.files){assert.ok(ctx.pathOK(f.path));assert.ok(new URL(f.path,ctx.scopeURL).href.startsWith(ctx.scopeURL))}
}
const plan=ctx.plan(inventory,ids);assert.ok(plan.files.some(f=>/\.(webp|png|jpg)$/i.test(f.path)));assert.ok(plan.files.some(f=>f.path.endsWith('driver.mjs')));
assert.equal(ctx.plan(inventory,['https://example.com/', 'pz_wbone']).files.length,0);
for(const path of ['../evil','04_PUZZLES/../x','04_PUZZLES//x','https://example.com/x'])assert.equal(ctx.pathOK(path),false);
assert.ok(smartNetworkAllowed({onLine:true}));assert.ok(!smartNetworkAllowed({onLine:false}));assert.ok(!smartNetworkAllowed({connection:{saveData:true}}));assert.ok(!smartNetworkAllowed({connection:{effectiveType:'slow-2g'}}));
console.log(JSON.stringify({catalogRoutes:order.length,maxFiles:100,maxBytes:8*1024*1024,subpath:'PASS',assetsIncluded:true,networkGuards:'PASS'}));
