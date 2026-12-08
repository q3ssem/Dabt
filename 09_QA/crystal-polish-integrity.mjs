import assert from 'node:assert/strict';
import {readFileSync,readdirSync,statSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {STAGE_CONFIG} from '../03_APPLICATION/ui/stage-policy.js';
const root=new URL('../',import.meta.url);
const read=p=>readFileSync(new URL(p,root));
const json=p=>JSON.parse(read(p));
const m=json('04_PUZZLES/PACKAGE_MANIFESTS.json'),ledger=json('04_PUZZLES/PUZZLE_REGISTRY.json');
assert.equal(m.count,85);assert.equal(m.packages.length,85);assert.equal(ledger.puzzles.length,85);
assert.equal(Object.values(STAGE_CONFIG).reduce((n,c)=>n+c.order.length,0),198);
const seen=new Map();let entries=0;
for(const p of m.packages){
 assert.ok(ledger.puzzles.some(x=>x.id===p.id));assert.equal(new Set(p.code.map(x=>x.path)).size,p.code.length);assert.equal(new Set(p.assets.map(x=>x.path)).size,p.assets.length);
 for(const f of [...p.code,...p.assets]){
  assert.ok(!f.path.split('/').includes('..')&&!f.path.startsWith('/'));
  let a=seen.get(f.path);if(!a){const b=read(f.path);a={bytes:b.length,sha256:createHash('sha256').update(b).digest('hex')};seen.set(f.path,a)}
  assert.equal(a.bytes,f.bytes,f.path+' bytes');assert.equal(a.sha256,f.sha256,f.path+' sha256');entries++;
 }
}
console.log(JSON.stringify({packages:m.count,entries,uniqueFiles:seen.size,stages:198,status:'PASS'}));
