// TITAN II — package manifests for the 86 library engines (R04.10/R04.12 on real content).
// For each puzzle: the full static module graph from its driver (package files + shared runtime
// + core modules), every code file with SHA-256 and size, and the package's non-code assets.
// Output: 04_PUZZLES/PACKAGE_MANIFESTS.json. Reads only; never modifies engines or assets.
import {readFileSync,writeFileSync,readdirSync,statSync,existsSync,renameSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {posix} from 'node:path';
import {isDeepStrictEqual} from 'node:util';
const root=new URL('../../',import.meta.url).pathname;
const output=root+'04_PUZZLES/PACKAGE_MANIFESTS.json';
const check=process.argv.includes('--check');
const previousText=existsSync(output)?readFileSync(output,'utf8'):null;
const previous=previousText===null?null:JSON.parse(previousText);
const previousAssets=new Map(previous?.packages?.map(p=>[p.number,p.assets.map(a=>a.path)])??[]);
const approvedLocalFonts=new Set([
 '057:tajawal-arabic-400-normal.woff2',
 '057:tajawal-arabic-700-normal.woff2'
]);
const sha=b=>createHash('sha256').update(b).digest('hex');
const SPEC=[/\b(?:import|export)\s*[{*\w$][^'"`;]*?\bfrom\s*(['"])([^'"]+)\1/g,/(?:^|[;\n}])\s*import\s*(['"])([^'"\n]+)\1/g,/\bimport\(\s*(['"])([^'"]+)\1\s*\)/g];
function deps(path){const text=readFileSync(root+path,'utf8'),out=[];for(const rx of SPEC)for(const m of text.matchAll(rx)){const s=m[2];if(/^(?:[a-z]+:|\/\/)/i.test(s))throw Error('external import in '+path+': '+s);out.push(posix.normalize(posix.join(posix.dirname(path),s)))}
 if(/\bimport\(\s*(?!['"])/.test(text))throw Error('computed import in '+path);return [...new Set(out)];}
function file(path){const b=readFileSync(root+path);return {path,sha256:sha(b),bytes:b.byteLength};}
function walkAssets(dir){const out=[];for(const n of readdirSync(root+dir).sort()){const p=dir+'/'+n;if(statSync(root+p).isDirectory())out.push(...walkAssets(p));else if(!/\.(m?js)$/.test(n))out.push(file(p));}return out;}
// Shared assets are explicit dependencies with their original virtual ordering.
const sharedAssetAliases={"026":{"ward_full.png":"ward_full.png"},"028":{"ward_full.png":"ward_full.png"},"032":{"ward_full.png":"ward_full.png"},"058":{"ward_full.png":"ward_full.png"},"059":{"dug_sand_pit.png":"dug_sand_pit.png"},"061":{"dug_pit.png":"dug_sand_pit.png"},"004":{"tajawal-arabic-400-normal.woff2":"tajawal-arabic-400-normal.woff2","tajawal-arabic-700-normal.woff2":"tajawal-arabic-700-normal.woff2"},"006":{"tajawal-arabic-400-normal.woff2":"tajawal-arabic-400-normal.woff2","tajawal-arabic-700-normal.woff2":"tajawal-arabic-700-normal.woff2"},"008":{"tajawal-arabic-400-normal.woff2":"tajawal-arabic-400-normal.woff2"},"009":{"tajawal-arabic-400-normal.woff2":"tajawal-arabic-400-normal.woff2","tajawal-arabic-700-normal.woff2":"tajawal-arabic-700-normal.woff2"},"010":{"tajawal-arabic-400-normal.woff2":"tajawal-arabic-400-normal.woff2","tajawal-arabic-700-normal.woff2":"tajawal-arabic-700-normal.woff2"},"011":{"tajawal-arabic-400-normal.woff2":"tajawal-arabic-400-normal.woff2","tajawal-arabic-700-normal.woff2":"tajawal-arabic-700-normal.woff2"},"012":{"tajawal-arabic-400-normal.woff2":"tajawal-arabic-400-normal.woff2","tajawal-arabic-700-normal.woff2":"tajawal-arabic-700-normal.woff2"},"015":{"tajawal-arabic-400-normal.woff2":"tajawal-arabic-400-normal.woff2","tajawal-arabic-700-normal.woff2":"tajawal-arabic-700-normal.woff2"},"014":{"tajawal-arabic-400-normal.woff2":"tajawal-arabic-400-normal.woff2","tajawal-arabic-700-normal.woff2":"tajawal-arabic-700-normal.woff2","heroines/nuha_expressions.png":"nuha-expressions-r13.png"},"016":{"tajawal-arabic-400-normal.woff2":"tajawal-arabic-400-normal.woff2","tajawal-arabic-700-normal.woff2":"tajawal-arabic-700-normal.woff2"},"017":{"tajawal-arabic-400-normal.woff2":"tajawal-arabic-400-normal.woff2","tajawal-arabic-700-normal.woff2":"tajawal-arabic-700-normal.woff2","heroines/nuha_expressions.png":"nuha-expressions-r13.png"},"020":{"tajawal-arabic-400-normal.woff2":"tajawal-arabic-400-normal.woff2","tajawal-arabic-700-normal.woff2":"tajawal-arabic-700-normal.woff2","ward_full.png":"ward-expression-r13.png"},"021":{"tajawal-arabic-400-normal.woff2":"tajawal-arabic-400-normal.woff2","tajawal-arabic-700-normal.woff2":"tajawal-arabic-700-normal.woff2","ward_full.png":"ward-expression-r13.png"},"022":{"tajawal-arabic-400-normal.woff2":"tajawal-arabic-400-normal.woff2","tajawal-arabic-700-normal.woff2":"tajawal-arabic-700-normal.woff2","ward_full.png":"ward-expression-r13.png"},"023":{"tajawal-arabic-400-normal.woff2":"tajawal-arabic-400-normal.woff2","tajawal-arabic-700-normal.woff2":"tajawal-arabic-700-normal.woff2","ward_full.png":"ward-expression-r13.png"},"024":{"tajawal-arabic-400-normal.woff2":"tajawal-arabic-400-normal.woff2","tajawal-arabic-700-normal.woff2":"tajawal-arabic-700-normal.woff2","ward_full.png":"ward-expression-r13.png"},"025":{"tajawal-arabic-400-normal.woff2":"tajawal-arabic-400-normal.woff2","tajawal-arabic-700-normal.woff2":"tajawal-arabic-700-normal.woff2","ward_full.png":"ward-expression-r13.png"},"029":{"tajawal-arabic-400-normal.woff2":"tajawal-arabic-400-normal.woff2","tajawal-arabic-700-normal.woff2":"tajawal-arabic-700-normal.woff2"},"031":{"tajawal-arabic-400-normal.woff2":"tajawal-arabic-400-normal.woff2","tajawal-arabic-700-normal.woff2":"tajawal-arabic-700-normal.woff2"},"033":{"tajawal-arabic-400-normal.woff2":"tajawal-arabic-400-normal.woff2","tajawal-arabic-700-normal.woff2":"tajawal-arabic-700-normal.woff2"},"034":{"tajawal-arabic-400-normal.woff2":"tajawal-arabic-400-normal.woff2","tajawal-arabic-700-normal.woff2":"tajawal-arabic-700-normal.woff2"},"036":{"tajawal-arabic-400-normal.woff2":"tajawal-arabic-400-normal.woff2","tajawal-arabic-700-normal.woff2":"tajawal-arabic-700-normal.woff2"},"037":{"tajawal-arabic-400-normal.woff2":"tajawal-arabic-400-normal.woff2","tajawal-arabic-700-normal.woff2":"tajawal-arabic-700-normal.woff2"},"038":{"tajawal-arabic-400-normal.woff2":"tajawal-arabic-400-normal.woff2","tajawal-arabic-700-normal.woff2":"tajawal-arabic-700-normal.woff2"},"039":{"tajawal-arabic-400-normal.woff2":"tajawal-arabic-400-normal.woff2","tajawal-arabic-700-normal.woff2":"tajawal-arabic-700-normal.woff2"},"040":{"tajawal-arabic-400-normal.woff2":"tajawal-arabic-400-normal.woff2","tajawal-arabic-700-normal.woff2":"tajawal-arabic-700-normal.woff2"},"041":{"tajawal-arabic-400-normal.woff2":"tajawal-arabic-400-normal.woff2","tajawal-arabic-700-normal.woff2":"tajawal-arabic-700-normal.woff2"},"042":{"tajawal-arabic-400-normal.woff2":"tajawal-arabic-400-normal.woff2","tajawal-arabic-700-normal.woff2":"tajawal-arabic-700-normal.woff2"},"043":{"tajawal-arabic-400-normal.woff2":"tajawal-arabic-400-normal.woff2","tajawal-arabic-700-normal.woff2":"tajawal-arabic-700-normal.woff2"},"044":{"tajawal-arabic-400-normal.woff2":"tajawal-arabic-400-normal.woff2","tajawal-arabic-700-normal.woff2":"tajawal-arabic-700-normal.woff2"},"045":{"tajawal-arabic-400-normal.woff2":"tajawal-arabic-400-normal.woff2","tajawal-arabic-700-normal.woff2":"tajawal-arabic-700-normal.woff2"},"046":{"tajawal-arabic-400-normal.woff2":"tajawal-arabic-400-normal.woff2","tajawal-arabic-700-normal.woff2":"tajawal-arabic-700-normal.woff2"},"047":{"tajawal-arabic-400-normal.woff2":"tajawal-arabic-400-normal.woff2","tajawal-arabic-700-normal.woff2":"tajawal-arabic-700-normal.woff2"},"048":{"tajawal-arabic-400-normal.woff2":"tajawal-arabic-400-normal.woff2","tajawal-arabic-700-normal.woff2":"tajawal-arabic-700-normal.woff2"},"049":{"tajawal-arabic-400-normal.woff2":"tajawal-arabic-400-normal.woff2","tajawal-arabic-700-normal.woff2":"tajawal-arabic-700-normal.woff2"},"050":{"tajawal-arabic-400-normal.woff2":"tajawal-arabic-400-normal.woff2","tajawal-arabic-700-normal.woff2":"tajawal-arabic-700-normal.woff2"},"051":{"tajawal-arabic-400-normal.woff2":"tajawal-arabic-400-normal.woff2","tajawal-arabic-700-normal.woff2":"tajawal-arabic-700-normal.woff2"},"054":{"tajawal-arabic-400-normal.woff2":"tajawal-arabic-400-normal.woff2","tajawal-arabic-700-normal.woff2":"tajawal-arabic-700-normal.woff2"},"057":{"tajawal-arabic-400-normal.woff2":"tajawal-arabic-400-normal.woff2","tajawal-arabic-700-normal.woff2":"tajawal-arabic-700-normal.woff2"},"063":{"tajawal-arabic-400-normal.woff2":"tajawal-arabic-400-normal.woff2","tajawal-arabic-700-normal.woff2":"tajawal-arabic-700-normal.woff2"},"064":{"tajawal-arabic-400-normal.woff2":"tajawal-arabic-400-normal.woff2","tajawal-arabic-700-normal.woff2":"tajawal-arabic-700-normal.woff2"},"065":{"tajawal-arabic-400-normal.woff2":"tajawal-arabic-400-normal.woff2","tajawal-arabic-700-normal.woff2":"tajawal-arabic-700-normal.woff2"},"066":{"tajawal-arabic-400-normal.woff2":"tajawal-arabic-400-normal.woff2","tajawal-arabic-700-normal.woff2":"tajawal-arabic-700-normal.woff2"},"067":{"tajawal-arabic-400-normal.woff2":"tajawal-arabic-400-normal.woff2","tajawal-arabic-700-normal.woff2":"tajawal-arabic-700-normal.woff2"},"068":{"tajawal-arabic-400-normal.woff2":"tajawal-arabic-400-normal.woff2","tajawal-arabic-700-normal.woff2":"tajawal-arabic-700-normal.woff2"},"069":{"tajawal-arabic-400-normal.woff2":"tajawal-arabic-400-normal.woff2","tajawal-arabic-700-normal.woff2":"tajawal-arabic-700-normal.woff2"},"070":{"tajawal-arabic-400-normal.woff2":"tajawal-arabic-400-normal.woff2","tajawal-arabic-700-normal.woff2":"tajawal-arabic-700-normal.woff2"}};
function compareAssetPath(a,b){const x=a.split('/'),y=b.split('/');for(let i=0;i<Math.min(x.length,y.length);i++){if(x[i]!==y[i])return x[i]<y[i]?-1:1;}return x.length-y.length;}
function packageAssets(number){
 const dir=`04_PUZZLES/dragonwar1/${number}`,items=walkAssets(dir),virtual=new Map();
 for(const [name,dest] of Object.entries(sharedAssetAliases[number]??{})){
  const local=dir+'/assets/'+name,shared='04_PUZZLES/dragonwar1/shared-assets/'+dest;
  // P57's restored installer has real local font URLs. The shared URLs also stay
  // pinned for pre-existing package consumers. Nothing else can opt into duplicates.
  if(existsSync(root+local)&&(!approvedLocalFonts.has(number+':'+name)||!readFileSync(root+local).equals(readFileSync(root+shared))))throw Error('duplicate shared asset: '+local);
  virtual.set(shared,local);items.push(file(shared));
 }
 const ordered=items.sort((a,b)=>compareAssetPath(virtual.get(a.path)??a.path,virtual.get(b.path)??b.path));
 // Stable lock ordering avoids a no-content rebuild looking like a generation update.
 // Only ordering is carried over: membership, hashes and sizes always come from disk.
 const fresh=new Map(ordered.map(item=>[item.path,item])),kept=[];
 for(const path of previousAssets.get(number)??[])if(fresh.has(path)){kept.push(fresh.get(path));fresh.delete(path);}
 return [...kept,...fresh.values()];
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
const serialized=JSON.stringify(out,null,previousText?.startsWith('{\n  ') ? 2 : undefined)+'\n';
const unchanged=previous!==null&&isDeepStrictEqual(previous,out);
if(check){
 if(!unchanged)throw Error('package manifest out of date');
}else if(!unchanged){
 const temp=output+'.new-'+process.pid;
 writeFileSync(temp,serialized);
 renameSync(temp,output);
}
const shared=new Map();for(const p of packages)for(const c of p.code)if(!c.path.startsWith(`04_PUZZLES/dragonwar1/${p.number}/`))shared.set(c.path,(shared.get(c.path)??0)+1);
console.log(JSON.stringify({packages:packages.length,active:packages.filter(p=>p.active).length,visible:packages.filter(p=>p.visibility==='normal').length,codeFiles:packages.reduce((a,p)=>a+p.code.length,0),sharedModules:Object.fromEntries(shared)}));
