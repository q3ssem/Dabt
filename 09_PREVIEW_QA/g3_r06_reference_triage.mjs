// R06A: supplementary read-only classification. Does not weaken release gates.
import {readFileSync,writeFileSync,existsSync,statSync} from 'node:fs';
import {join,posix} from 'node:path';
import {trackAssets} from '../11_MAINTENANCE/asset-tracker.mjs';
import {scanDirectory} from '../11_MAINTENANCE/package-output.mjs';
const [source,build,out]=process.argv.slice(2);
if(!source||!build||!out)throw Error('usage: source build report');
const inventory=scanDirectory(build),have=new Set(inventory.map(f=>f.path));
const sourceFiles=new Set(scanDirectory(source).map(f=>f.path));
const aliases=new Map((JSON.parse(readFileSync(join(build,'vercel.json'),'utf8')).rewrites??[]).filter(r=>! /[:*(]/.test(r.source)).map(r=>[r.source.slice(1),r.destination.slice(1)]));
for(const [p,q] of aliases)if(!have.has(q)||have.has(p))throw Error('invalid rewrite '+p);
const src=trackAssets({root:source,entries:[]});
const built=trackAssets({root:build,entries:[]});
const key=m=>m.from+' -> '+m.spec;
const gateRows=[...new Map(src.missing.filter(m=>have.has(m.from)||aliases.has(m.from)).map(m=>[key(m),m])).values()];
const buildRows=[...new Map(built.missing.map(m=>[key(m),m])).values()];
const missing=new Map([...gateRows,...buildRows].map(m=>[key(m),m]));
const read=p=>readFileSync(join(source,p),'utf8');
function resolveLiteral(m){
 let base=new URL('/'+m.from,'https://audit.invalid');
 if(/\.html?$/i.test(m.from)&&sourceFiles.has(m.from)){
  const match=read(m.from).match(/<base\s+[^>]*href\s*=\s*(['"])(.*?)\1/i);
  if(match){base=new URL(match[2],base);}
 }
 if(base.origin!=='https://audit.invalid')return null;
 try{const url=new URL(m.spec,base);return url.origin==='https://audit.invalid'?decodeURIComponent(url.pathname.slice(1)):null;}catch{return null;}
}
function classify(m){
 if(m.kind==='pattern'||m.kind==='template'||m.kind==='computed-import'||m.kind==='computed-path'||m.spec.includes('${'))return {class:'DYNAMIC_REVIEW',target:null};
 const target=resolveLiteral(m);
 if(!target)return {class:'CONTEXT_REVIEW',target};
 if(have.has(target))return {class:'LITERAL_PRESENT_IN_BUILD',target};
 if(aliases.has(target))return {class:'VERIFIED_OUTPUT_ALIAS',target,canonical:aliases.get(target)};
 if(sourceFiles.has(target))return {class:'SOURCE_ONLY_REVIEW',target};
 if(m.kind==='html'&&target.endsWith('/')&&existsSync(join(build,target))&&statSync(join(build,target)).isDirectory())return {class:'DIRECTORY_OR_BASE',target};
 if(m.from.endsWith('.html')&&m.kind==='html')return {class:'HTML_MISSING_REVIEW',target};
 if(m.kind==='css-url'||m.kind==='css-import')return {class:'CSS_MISSING_REVIEW',target};
 return {class:'CONTEXT_REVIEW',target};
}
const gateKeys=new Set(gateRows.map(key)),buildKeys=new Set(buildRows.map(key));
const rows=[...missing.values()].map(m=>({...m,...classify(m),sourceGate:gateKeys.has(key(m)),buildScan:buildKeys.has(key(m))}));
const counts=rows.reduce((a,r)=>(a[r.class]=(a[r.class]??0)+1,a),{});
const sourceCounts=rows.filter(r=>r.sourceGate).reduce((a,r)=>(a[r.class]=(a[r.class]??0)+1,a),{});
const result={sourceGateUnique:gateRows.length,buildScanRaw:built.missing.length,buildScanUnique:buildRows.length,unionUnique:rows.length,counts,sourceCounts,incomplete:built.incomplete,duplicateGroups:built.duplicates.length,blocked:built.cleanupPlan.blocked,rows,destructive:false,note:'Literal path resolution only; CSS injection, dynamic helpers and historical context are not proven by this scan.'};
writeFileSync(out,JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify({sourceGateUnique:result.sourceGateUnique,buildScanRaw:result.buildScanRaw,counts,sourceCounts,incomplete:result.incomplete.map(x=>x.file)}));
