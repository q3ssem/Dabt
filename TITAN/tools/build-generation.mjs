// MINDLAB VI — G1 Generation Identity.
// Builds GENERATION_MANIFEST.json and injects its BUILD_ID into sw.js.
//
//   node TITAN/tools/build-generation.mjs          write / refresh
//   node TITAN/tools/build-generation.mjs --check  fail if the committed files are stale
//
// Identity rules (deterministic, no circular dependency):
//  * Every shipped file is covered: package members through PACKAGE_MANIFESTS.json, world members
//    through WORLD_OFFLINE_MANIFEST.json (both pinned here by bytes + sha256), every other shipped
//    file listed directly in `files`.
//  * sw.js is covered as `worker`: its sha256 is taken with the BUILD_ID literal replaced by a fixed
//    placeholder, so the worker code is part of the identity without hashing its own output.
//  * BUILD_ID = sha256 of the exact GENERATION_MANIFEST.json bytes. The manifest never contains it.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {shippedFiles} from './shipped-files.mjs';

const root=new URL('../../',import.meta.url).pathname;
const check=process.argv.includes('--check');
const sha=b=>createHash('sha256').update(b).digest('hex');
const read=p=>readFileSync(join(root,p));
const PKG='04_PUZZLES/PACKAGE_MANIFESTS.json',WORLD='03_APPLICATION/content/WORLD_OFFLINE_MANIFEST.json';
const OUT='GENERATION_MANIFEST.json',WORKER='sw.js';
const NOT_SERVED_BY_APP=new Set([WORKER,OUT,'vercel.json','preview-manifest.json']);
const BUILD_RE=/const BUILD_ID='([a-f0-9]{64}|PENDING)';/;
const PLACEHOLDER="const BUILD_ID='PENDING';";

const shipped=shippedFiles(root);
const shippedSet=new Set(shipped);
for(const p of [PKG,WORLD,WORKER])if(!shippedSet.has(p))throw Error('missing shipped file '+p);

// Members already pinned by the package and world manifests: they must match the tree exactly.
const listed=new Map();
const pin=(f,where)=>{
 if(typeof f.path!=='string'||!Number.isSafeInteger(f.bytes)||!/^[a-f0-9]{64}$/.test(f.sha256))throw Error('invalid member in '+where);
 const prev=listed.get(f.path);
 if(prev&&(prev.bytes!==f.bytes||prev.sha256!==f.sha256))throw Error('conflicting member '+f.path);
 listed.set(f.path,f);
};
const pkg=JSON.parse(read(PKG));for(const p of pkg.packages)for(const f of [...(p.code??[]),...(p.assets??[])])pin(f,PKG);
const world=JSON.parse(read(WORLD));for(const w of world.worlds)for(const f of w.files)pin(f,WORLD);
for(const [p,f] of listed){
 if(!existsSync(join(root,p)))throw Error('manifest member missing from tree: '+p);
 const b=read(p);if(b.byteLength!==f.bytes||sha(b)!==f.sha256)throw Error('manifest member differs from tree: '+p);
}

const entry=p=>{const b=read(p);return [p,b.byteLength,sha(b)]};
const files=shipped.filter(p=>!listed.has(p)&&!NOT_SERVED_BY_APP.has(p)&&p!==PKG&&p!==WORLD).sort().map(entry);

// Boot code of the generation: installed atomically before the generation may activate.
const swText=read(WORKER).toString('utf8');
if(!BUILD_RE.test(swText))throw Error('sw.js has no BUILD_ID literal');
// G4 R02/R05: CORE VI modules are precached only when shipped runtime code reaches them through static
// imports (transitively). Tooling-only CORE VI modules (used by 12_SDK/12_STUDIO/QA) stay shipped and listed
// in `files` with their hash, so they are still served and verified on demand; they are no longer forced
// into every boot install. A runtime import of a non-precached CORE module fails the build below.
const IMPORT_RE=/(?:\bimport\s[^'"`;]*?\bfrom\s*|\bimport\(\s*|\bimport\s*|<script[^>]*\ssrc=)(['"])([^'"\n]+?\.m?js)\1/g;
const importsOf=p=>{if(!/\.(m?js|html?)$/.test(p))return [];const t=read(p).toString('utf8'),dir=p.includes('/')?p.slice(0,p.lastIndexOf('/')):'';const out=[];
 for(const m of t.matchAll(IMPORT_RE)){const spec=m[2];if(/^[a-z][a-z0-9+.-]*:|^\/\//i.test(spec))continue;
  const parts=(spec.startsWith('/')?spec.slice(1):(dir?dir+'/':'')+spec).split('/'),norm=[];for(const x of parts){if(x==='..')norm.pop();else if(x&&x!=='.')norm.push(x)}
  out.push(norm.join('/'))}return out};
const runtimeRoots=shipped.filter(p=>!p.startsWith('02_CORE/')&&/\.(m?js|html?)$/.test(p));
const coreReached=new Set(),queue=runtimeRoots.flatMap(importsOf).filter(p=>p.startsWith('02_CORE/'));
while(queue.length){const c=queue.pop();if(coreReached.has(c)||!shippedSet.has(c))continue;coreReached.add(c);for(const n of importsOf(c))if(n.startsWith('02_CORE/'))queue.push(n)}
const precache=[...new Set([
 'index.html','manifest.webmanifest','04_PUZZLES/PUZZLE_REGISTRY.json','04_PUZZLES/dragonwar1/register.mjs',
 // R04: the 1254² logo master stays shipped (served on demand, verified via `files`) but is no longer
 // precached: the app shows its 696² display derivative, so boot installs download one logo only.
 ...shipped.filter(p=>/^03_APPLICATION\//.test(p)&&p!==WORLD&&p!=='03_APPLICATION/ui/art/omega/A_ROYAL.webp'),
 ...coreReached,
 // R13: the entry HTML and lightweight entry controllers are local from the first boot.
 ...world.worlds.map(w=>w.entry),
 'SEVEN_SEAS/07_LAB/seven-seas-host/lab.js','ATHRAN/regenesis/app.mjs','NEUROGENESIS/results.mjs'
])].filter(p=>shippedSet.has(p)).sort();

{const pre=new Set(precache);const missing=[...coreReached].filter(p=>!pre.has(p));if(missing.length)throw Error('runtime CORE import not precached: '+missing.join(', '));
 if(!coreReached.size)throw Error('no CORE VI module reached from runtime code: import scan broken');}
const fileEntry=p=>{const b=read(p);return {path:p,bytes:b.byteLength,sha256:sha(b)}};
const manifest={
 schemaVersion:1,
 kind:'mindlab6-generation',
 worker:{path:WORKER,sha256:sha(Buffer.from(swText.replace(BUILD_RE,PLACEHOLDER)))},
 manifests:{packages:fileEntry(PKG),worlds:fileEntry(WORLD)},
 precache,
 files
};
const bytes=Buffer.from(JSON.stringify(manifest)+'\n');
const buildId=sha(bytes);
const nextSw=swText.replace(BUILD_RE,`const BUILD_ID='${buildId}';`);

if(check){
 const stale=[];
 if(!existsSync(join(root,OUT))||!read(OUT).equals(bytes))stale.push(OUT);
 if(nextSw!==swText)stale.push(WORKER+' BUILD_ID');
 if(stale.length){console.error('STALE generation identity: '+stale.join(', ')+' — run node TITAN/tools/build-generation.mjs');process.exit(1)}
 console.log(JSON.stringify({buildId,files:files.length,precache:precache.length,status:'fresh'}));
}else{
 writeFileSync(join(root,OUT),bytes);
 writeFileSync(join(root,WORKER),nextSw);
 console.log(JSON.stringify({buildId,files:files.length,precache:precache.length,bytes:bytes.byteLength}));
}
