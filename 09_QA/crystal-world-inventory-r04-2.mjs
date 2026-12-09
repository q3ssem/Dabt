import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
const root=new URL('../',import.meta.url);
const m=JSON.parse(readFileSync(new URL('03_APPLICATION/content/WORLD_OFFLINE_MANIFEST.json',root),'utf8'));
assert.equal(m.worlds.length,3);
let refs=0;const seen=new Map();
for(const w of m.worlds){
 assert.ok(w.files.some(f=>f.path===w.entry));assert.equal(w.totalBytes,w.files.reduce((n,f)=>n+f.bytes,0));
 assert.equal(new Set(w.files.map(f=>f.path)).size,w.files.length);
 for(const f of w.files){refs++;const prior=seen.get(f.path);if(prior){assert.equal(prior.sha256,f.sha256);assert.equal(prior.bytes,f.bytes);continue;}
 const b=readFileSync(new URL(f.path,root));assert.equal(b.length,f.bytes,f.path);assert.equal(createHash('sha256').update(b).digest('hex'),f.sha256,f.path);seen.set(f.path,f);}
}
console.log(JSON.stringify({worlds:m.worlds.map(w=>({id:w.id,files:w.files.length,bytes:w.totalBytes})),refs,uniqueFiles:seen.size,sha256:'PASS'}));

// Every indexed research asset must be in the offline brain inventory, including NG23 archive art.
const brain=new Map(m.worlds.find(w=>w.id==='brain').files.map(f=>[f.path,f]));let indexed=0;
for(const id of readdirSync(new URL('NEUROGENESIS/art/',root)).filter(s=>/^NG\d{2}$/.test(s))){
 const dir='NEUROGENESIS/art/'+id+'/';const index=JSON.parse(readFileSync(new URL(dir+'index.json',root),'utf8'));
 for(const a of index.assets){const path=dir+a.path,f=brain.get(path);assert.ok(f,'indexed art missing from brain offline inventory: '+path);assert.equal(f.sha256,a.sha256,path);assert.equal(f.bytes,a.bytes,path);indexed++;}
}
console.log(JSON.stringify({ngIndexedOfflineAssets:indexed,status:'PASS'}));
