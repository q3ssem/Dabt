// TITAN II — RC2 build: copies the playable tree (allowlist) into a new output directory,
// then deduplicates identical asset files by SHA-256 inside the OUTPUT ONLY: one canonical
// copy is kept and every duplicate path is served through a vercel.json rewrite to it.
// Source files, Git history and historical assets are never touched or deleted.
import {readdirSync,statSync,mkdirSync,copyFileSync,readFileSync,writeFileSync,existsSync,rmSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join,dirname} from 'node:path';
const root=new URL('../../',import.meta.url).pathname,out=process.argv[2];
if(!out||existsSync(out))throw Error('usage: build-rc2.mjs <new-output-dir> (must not exist)');
const ALLOW=['index.html','sw.js','preview-manifest.json','vercel.json','02_CORE/','03_APPLICATION/','04_PUZZLES/','NEUROGENESIS/','SEVEN_SEAS/','ATHRAN/'];
const BLOCK=/(^|\/)(09_QA|09_PREVIEW_QA|preview-qa|TITAN|\.github)(\/|$)|^ATHRAN\/qa\/|(^|\/)\.[^/]+$/;
const files=[];(function walk(d){for(const n of readdirSync(join(root,d)).sort()){const p=d?d+'/'+n:n;if(n==='.git')continue;const st=statSync(join(root,p));if(st.isDirectory())walk(p);else if(ALLOW.some(a=>a.endsWith('/')?p.startsWith(a):p===a)&&!BLOCK.test(p))files.push(p);}})('');
const sha=p=>createHash('sha256').update(readFileSync(join(root,p))).digest('hex');
const groups=new Map();for(const p of files)if(/\.(png|jpe?g|webp|svg|woff2?|mp3|ogg|wav)$/i.test(p)){const h=sha(p);(groups.get(h)??groups.set(h,[]).get(h)).push(p)}
const rewrites=[];let saved=0,removed=0;const skip=new Set();
for(const [h,ps] of groups)if(ps.length>1){const canonical=ps[0];for(const d of ps.slice(1)){skip.add(d);rewrites.push({source:'/'+d,destination:'/'+canonical});saved+=statSync(join(root,d)).size;removed++}}
for(const p of files){if(skip.has(p))continue;const t=join(out,p);mkdirSync(dirname(t),{recursive:true});copyFileSync(join(root,p),t)}
const v=JSON.parse(readFileSync(join(root,'vercel.json'),'utf8'));v.rewrites=[...(v.rewrites??[]),...rewrites];writeFileSync(join(out,'vercel.json'),JSON.stringify(v,null,1)+'\n');
writeFileSync(out+'.dedupe-report.json',JSON.stringify({files:files.length,written:files.length-removed,duplicateGroups:[...groups.values()].filter(x=>x.length>1).length,removedFromOutput:removed,bytesSaved:saved,rewrites:rewrites.length,sourceModified:false},null,1));
console.log(JSON.stringify({files:files.length,written:files.length-removed,removedFromOutput:removed,MBsaved:+(saved/1048576).toFixed(1)}));
