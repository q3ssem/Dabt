// R04.11 — Asset Tracker (TITAN). Read-only. Never deletes, moves or rewrites files.
// Scans real files, extracts references from JS/MJS, CSS, HTML and JSON, resolves them,
// and classifies every file: used, shared, missing, duplicate (by SHA-256), orphan,
// protected, legacy. A reference that cannot be resolved statically (template literal
// with interpolation, computed import) marks the scan INCOMPLETE for that file, which
// blocks any cleanup candidate in that package (never guess).
import {readFileSync} from 'node:fs';
import {join,dirname,posix,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {scanDirectory} from './package-output.mjs';

const ASSET=/\.(?:png|jpe?g|webp|avif|gif|svg|woff2?|ttf|otf|mp3|ogg|wav|m4a|mp4|webm|json|css|m?js|html)$/i;
const CODE=/\.(?:m?js|css|html?|json)$/i;
const external=s=>/^(?:[a-z][a-z0-9+.-]*:|\/\/|#|data:|blob:)/i.test(s);
const strip=s=>s.split(/[?#]/)[0];

export function extractReferences(path,text){
 const refs=[],dynamic=[];
 const add=(spec,kind)=>{if(!spec||external(spec))return;const s=strip(spec.trim());if(s)refs.push({spec:s,kind});};
 if(/\.m?js$/i.test(path)){
  for(const m of text.matchAll(/\b(?:import|export)\s[^'"`;]*?\bfrom\s*(['"])([^'"]+)\1/g))add(m[2],'import');
  for(const m of text.matchAll(/(?:^|[;\n}])\s*import\s*(['"])([^'"\n]+)\1/g))add(m[2],'import');
  for(const m of text.matchAll(/\bimport\(\s*(['"])([^'"]+)\1\s*\)/g))add(m[2],'dynamic-import');
  for(const m of text.matchAll(/\bimport\(\s*(?!['"])([^)]{1,80})\)/g))dynamic.push({expr:m[1].trim(),kind:'computed-import'});
  for(const m of text.matchAll(/(['"])((?:\.{1,2}\/)?[A-Za-z0-9_\-./]+?\.[A-Za-z0-9]{2,5})\1/g))if(ASSET.test(m[2])&&!/^\d/.test(m[2]))add(m[2],'string');
  // String concatenation: 'assets/'+prefix+mood+'.png' becomes the pattern assets/*.png (package base);
  // an extension literal joined by + without a recoverable directory prefix is unresolvable.
  const EXT='png|jpe?g|webp|avif|gif|svg|woff2?|mp3|ogg|wav|m4a|json|m?js|css';
  const covered=[];
  for(const m of text.matchAll(new RegExp(`(['"])([A-Za-z0-9_\\-./]+)\\1\\s*\\+[^;\\n'"]{0,240}?\\+\\s*(['"])([A-Za-z0-9_\\-.]*\\.(?:${EXT}))\\3`,'gi'))){
   refs.push({spec:m[2]+'${*}'+m[4],kind:'pattern',pattern:true,anywhere:!m[2].includes('/')});covered.push(m.index+m[0].length);
  }
  for(const m of text.matchAll(new RegExp(`\\+\\s*(['"])([A-Za-z0-9_\\-.]*\\.(?:${EXT}))\\1`,'gi'))){
   // No recoverable prefix: conservatively treat every file with this suffix in the package as used.
   if(!covered.some(end=>end===m.index+m[0].length))refs.push({spec:'${*}'+m[2],kind:'pattern-broad',pattern:true,anywhere:true});
  }
  // Template literals: `${assetBase}assets/x.png` is a package-base reference (R03 runtime
  // convention). Interpolation inside the file name becomes a glob pattern; a path whose
  // directory part is computed is unresolvable and marks the scan incomplete.
  for(const m of text.matchAll(/`([^`]*)`/g)){
   const body=m[1];if(!body.includes('${'))continue;
   for(const t of body.matchAll(/(\$\{\s*[A-Za-z_$][\w$.]*\s*\})?((?:\.{1,2}\/)?[A-Za-z0-9_\-./]*(?:\$\{[^}]{1,60}\}[A-Za-z0-9_\-.]*)*\.(?:png|jpe?g|webp|avif|gif|svg|woff2?|mp3|ogg|wav|m4a|json|m?js|css))\b/gi)){
    const baseVar=t[1],path=t[2];if(!path||/^\.[a-z0-9]+$/i.test(path))continue;
    const known=!baseVar||/^\$\{\s*(?:assetBase|base|BASE|root)\s*\}$/.test(baseVar);
    if(!known&&!path.includes('/'))refs.push({spec:path,kind:'pattern',pattern:true,anywhere:true});
    else if(!path.includes('${'))add(path,'template');
    else if(/\$\{[^}]*\}[^/]*\//.test(path)||/^\$\{/.test(path))dynamic.push({expr:t[0].slice(0,120),kind:'computed-path'});
    else refs.push({spec:path,kind:'pattern',pattern:true});
   }
  }
 }else if(/\.css$/i.test(path)){
  for(const m of text.matchAll(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g))add(m[2],'css-url');
  for(const m of text.matchAll(/@import\s+(['"])([^'"]+)\1/g))add(m[2],'css-import');
 }else if(/\.html?$/i.test(path)){
  for(const m of text.matchAll(/\b(?:src|href|poster|data-src)\s*=\s*(['"])([^'"]+)\1/gi))add(m[2],'html');
  for(const m of text.matchAll(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g))add(m[2],'css-url');
  for(const m of text.matchAll(/<script[^>]*type=["']module["'][^>]*>([\s\S]*?)<\/script>/gi))for(const r of extractReferences('inline.mjs',m[1]).refs)refs.push(r);
 }else if(/\.json$/i.test(path)){
  for(const m of text.matchAll(/"((?:\.{1,2}\/)?[A-Za-z0-9_\-./]+?\.[A-Za-z0-9]{2,5})"/g))if(ASSET.test(m[1])&&!/^\d/.test(m[1]))add(m[1],'json');
 }
 return {refs,dynamic};
}

// Package root: nearest ancestor directory that contains a driver.mjs (or the scan root).
function packageRootOf(path,files){
 let d=posix.dirname(path);
 while(d&&d!=='.'){if(files.has(d+'/driver.mjs'))return d;d=posix.dirname(d);}
 return '';
}
function resolveRef(from,spec,files){
 if(spec.startsWith('/'))return {path:spec.slice(1),via:'root'};
 const base=posix.dirname(from);
 const direct=posix.normalize(base==='.'?spec:base+'/'+spec);
 if(!direct.startsWith('..')&&files.has(direct))return {path:direct,via:'file'};
 const pkg=packageRootOf(from,files);
 if(pkg&&!spec.startsWith('.')){const p=posix.normalize(pkg+'/'+spec);if(files.has(p))return {path:p,via:'package-base'};}
 if(files.has(posix.normalize(spec)))return {path:posix.normalize(spec),via:'root'};
 // Bare file names handed to helpers (sprite('x.png'), asset lists in definitions) resolve
 // inside their own package by basename. Conservative: every match counts as used.
 if(!spec.includes('/')){const scopeDir=pkg||base;const hits=[...files].filter(k=>(scopeDir==='.'||k.startsWith(scopeDir+'/'))&&k.endsWith('/'+spec));if(hits.length)return {path:hits[0],all:hits,via:'package-basename'};}
 return {path:direct.startsWith('..')?null:direct,via:'unresolved'};
}

export function trackAssets({root,entries=[],protect=[],legacy=[],packageMarker='driver.mjs',packageEntries=['template.html','style.css']}){
 const inventory=scanDirectory(root),files=new Map(inventory.map(f=>[f.path,f]));
 const keys=new Set(files.keys());
 const edges=new Map(),referrers=new Map(),missing=[],incomplete=[],outOfScope=[];
 for(const f of inventory){
  if(!CODE.test(f.path))continue;
  const {refs,dynamic}=extractReferences(f.path,readFileSync(join(root,...f.path.split('/')),'utf8'));
  if(dynamic.length)incomplete.push({file:f.path,dynamic});
  const out=new Set();
  for(const r of refs){
   if(r.pattern){
    const dir=posix.dirname(f.path),pkg=packageRootOf(f.path,keys)||dir;
    const esc=x=>x.replace(/[.+?^()|[\]\\]/g,'\\$&'),glob=x=>esc(x).replace(/\$\{[^}]*\}/g,'[^/]*');
    const rx=new RegExp('^'+(r.anywhere?esc(pkg)+'/(?:.+/)?'+glob(r.spec):glob(posix.normalize(pkg+'/'+r.spec)))+'$');
    const hits=[...keys].filter(k=>rx.test(k));
    if(!hits.length)missing.push({from:f.path,spec:r.spec,kind:'pattern'});
    for(const h of hits){out.add(h);(referrers.get(h)??referrers.set(h,new Set()).get(h)).add(f.path);}
    continue;
   }
   const res=resolveRef(f.path,r.spec,keys);
   if(res.via==='unresolved'){
    // Strings that merely look like file names are only "missing" when written as explicit relative paths or CSS/HTML/import refs.
    if(res.path===null){outOfScope.push({from:f.path,spec:r.spec});continue;}
    if(r.kind!=='string'&&r.kind!=='json'||r.spec.startsWith('./')||r.spec.startsWith('../'))missing.push({from:f.path,spec:r.spec,kind:r.kind});
    continue;
   }
   for(const hit of res.all??[res.path]){out.add(hit);(referrers.get(hit)??referrers.set(hit,new Set()).get(hit)).add(f.path);}
  }
  // Convention: a package marker implicitly loads its packageEntries via new URL(f, base).
  if(f.path===packageMarker||f.path.endsWith('/'+packageMarker)){const d=posix.dirname(f.path);for(const e of packageEntries){const p=d==='.'?e:d+'/'+e;if(keys.has(p)){out.add(p);(referrers.get(p)??referrers.set(p,new Set()).get(p)).add(f.path);}}}
  edges.set(f.path,out);
 }
 // Reachability from entries; when no entries given, every package marker and html is an entry.
 const starts=entries.length?entries:[...keys].filter(p=>p.endsWith('/'+packageMarker)||p===packageMarker||/\.html?$/i.test(p));
 const reached=new Set(),stack=[...starts.filter(p=>keys.has(p))];
 while(stack.length){const p=stack.pop();if(reached.has(p))continue;reached.add(p);for(const n of edges.get(p)??[])stack.push(n);}
 const isProtected=p=>protect.some(rx=>new RegExp(rx).test(p)),isLegacy=p=>legacy.some(rx=>new RegExp(rx).test(p));
 const byHash=new Map();for(const f of inventory)(byHash.get(f.sha256)??byHash.set(f.sha256,[]).get(f.sha256)).push(f.path);
 const duplicates=[...byHash.values()].filter(x=>x.length>1).map(paths=>({sha256:files.get(paths[0]).sha256,bytes:files.get(paths[0]).bytes,paths}));
 const incompletePackages=new Set(incomplete.map(i=>packageRootOf(i.file,keys)));
 const classes={used:[],shared:[],orphan:[],protected:[],legacy:[]};
 const candidates=[],blocked=[];
 for(const f of inventory){
  const p=f.path;
  if(isProtected(p)){classes.protected.push(p);continue;}
  if(isLegacy(p)){classes.legacy.push(p);continue;}
  if(reached.has(p)){classes.used.push(p);if((referrers.get(p)?.size??0)>1)classes.shared.push(p);continue;}
  classes.orphan.push(p);
  const pkg=packageRootOf(p,keys);
  if(incompletePackages.has(pkg))blocked.push({path:p,reason:'reference scan incomplete for its package'});
  else if(!CODE.test(p)||/\.json$/i.test(p))candidates.push({path:p,sha256:f.sha256,bytes:f.bytes});
  else blocked.push({path:p,reason:'unreferenced code/markup needs human review'});
 }
 const complete=incomplete.length===0;
 return Object.freeze({
  schemaVersion:1,root:resolve(root),files:inventory.length,bytes:inventory.reduce((a,f)=>a+f.bytes,0),entries:starts.length,
  referenceScan:complete?'COMPLETE':'INCOMPLETE',incomplete,missing,outOfScope,duplicates,
  classes:Object.fromEntries(Object.entries(classes).map(([k,v])=>[k,v.length])),
  orphans:classes.orphan,shared:classes.shared,
  cleanupPlan:Object.freeze({mode:'DRY_RUN',destructive:false,requiresOwnerApproval:true,candidates,blocked,reclaimableBytes:candidates.reduce((a,f)=>a+f.bytes,0)})
 });
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const [root,...rest]=process.argv.slice(2),opt={root,entries:[],protect:[],legacy:[]};
 for(let i=0;i<rest.length;i+=2){const [k,v]=[rest[i],rest[i+1]];if(k==='--entry')opt.entries.push(v);if(k==='--protect')opt.protect.push(v);if(k==='--legacy')opt.legacy.push(v);}
 if(!root){console.error('usage: asset-tracker.mjs <root> [--entry p] [--protect regex] [--legacy regex]');process.exit(2);}
 console.log(JSON.stringify(trackAssets(opt),null,1));
}
