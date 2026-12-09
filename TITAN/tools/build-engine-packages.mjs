// TITAN II — package manifests for the 86 library engines (R04.10/R04.12 on real content).
// For each puzzle: the full static module graph from its driver (package files + shared runtime
// + core modules), every code file with SHA-256 and size, and the package's non-code assets.
// Output: 04_PUZZLES/PACKAGE_MANIFESTS.json. Reads only; never modifies engines or assets.
import {readFileSync,writeFileSync,readdirSync,statSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {posix} from 'node:path';
const root=new URL('../../',import.meta.url).pathname;
const sha=b=>createHash('sha256').update(b).digest('hex');
const SPEC=[/\b(?:import|export)\s*[{*\w$][^'"`;]*?\bfrom\s*(['"])([^'"]+)\1/g,/(?:^|[;\n}])\s*import\s*(['"])([^'"\n]+)\1/g,/\bimport\(\s*(['"])([^'"]+)\1\s*\)/g];
function deps(path){const text=readFileSync(root+path,'utf8'),out=[];for(const rx of SPEC)for(const m of text.matchAll(rx)){const s=m[2];if(/^(?:[a-z]+:|\/\/)/i.test(s))throw Error('external import in '+path+': '+s);out.push(posix.normalize(posix.join(posix.dirname(path),s)))}
 if(/\bimport\(\s*(?!['"])/.test(text))throw Error('computed import in '+path);return [...new Set(out)];}
function file(path){const b=readFileSync(root+path);return {path,sha256:sha(b),bytes:b.byteLength};}
function walkAssets(dir){const out=[];for(const n of readdirSync(root+dir).sort()){const p=dir+'/'+n;if(statSync(root+p).isDirectory())out.push(...walkAssets(p));else if(!/\.(m?js)$/.test(n))out.push(file(p));}return out;}
// Shared files are explicit dependencies, not extra copies in each puzzle directory.
const sharedWardNumbers=new Set(['026','028','032','058']);
function packageAssets(number){
 const dir=`04_PUZZLES/dragonwar1/${number}`,items=walkAssets(dir);
 const name=sharedWardNumbers.has(number)?'ward_full.png':number==='059'?'dug_sand_pit.png':number==='061'?'dug_pit.png':null;
 if(!name)return items;
 const local=dir+'/assets/'+name,shared='04_PUZZLES/dragonwar1/shared-assets/'+(number==='061'?'dug_sand_pit.png':name);
 if(existsSync(root+local))throw Error('duplicate shared asset: '+local);
 const member=file(shared);
 // Preserve directory traversal ordering at the original asset's virtual position.
 const at=items.findIndex(f=>f.path>local);
 items.splice(at<0?items.length:at,0,member);
 return items;
}
const ledger=JSON.parse(readFileSync(root+'04_PUZZLES/PUZZLE_REGISTRY.json','utf8'));
const packages=[];
for(const p of ledger.puzzles){
 const entry=`04_PUZZLES/dragonwar1/${p.historicalNumber}/driver.mjs`;if(!existsSync(root+entry))throw Error('missing '+entry);
 const seen=new Map(),order=[];
 (function visit(f,stack){if(stack.includes(f))throw Error('import cycle '+[...stack,f].join(' > '));if(seen.has(f))return;for(const d of deps(f))visit(d,[...stack,f]);seen.set(f,file(f));order.push(f);})(entry,[]);
 packages.push({id:p.id,number:p.historicalNumber,version:p.runtimeVersion,visibility:p.catalogVisibility,active:ledger.active.includes(p.id),entry,code:order.map(f=>seen.get(f)),assets:packageAssets(p.historicalNumber)});
}
const out={schemaVersion:1,kind:'mindlab6-engine-packages',generatedFrom:'04_PUZZLES/PUZZLE_REGISTRY.json',count:packages.length,packages};
writeFileSync(root+'04_PUZZLES/PACKAGE_MANIFESTS.json',JSON.stringify(out)+'\n');
const shared=new Map();for(const p of packages)for(const c of p.code)if(!c.path.startsWith(`04_PUZZLES/dragonwar1/${p.number}/`))shared.set(c.path,(shared.get(c.path)??0)+1);
console.log(JSON.stringify({packages:packages.length,active:packages.filter(p=>p.active).length,visible:packages.filter(p=>p.visibility==='normal').length,codeFiles:packages.reduce((a,p)=>a+p.code.length,0),sharedModules:Object.fromEntries(shared)}));
