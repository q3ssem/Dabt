// TITAN II — RC2 build: copies the playable tree (allowlist) into a new output directory,
// then deduplicates identical asset files by SHA-256 inside the OUTPUT ONLY: one canonical
// copy is kept and every duplicate path is served through a vercel.json rewrite to it.
// Source files, Git history and historical assets are never touched or deleted.
import {readdirSync,statSync,mkdirSync,copyFileSync,readFileSync,writeFileSync,existsSync,rmSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join,dirname} from 'node:path';
import {retirementSet} from './retire-output-code.mjs';
const root=new URL('../../',import.meta.url).pathname,out=process.argv[2];
if(!out||existsSync(out))throw Error('usage: build-rc2.mjs <new-output-dir> (must not exist)');
const ALLOW=['index.html','sw.js','manifest.webmanifest','preview-manifest.json','vercel.json','02_CORE/','03_APPLICATION/','04_PUZZLES/','NEUROGENESIS/','LEGACY_NEURO/','SEVEN_SEAS/','ATHRAN/','ATHRAN_LOCK/workshops/'];
const BLOCK=/(^|\/)(09_QA|09_PREVIEW_QA|preview-qa|TITAN|\.github)(\/|$)|^ATHRAN\/qa\/|(^|\/)\.[^/]+$/;
// MINDLAB VI: developer notes and tooling scripts never ship (README/notes *.md, *.py helpers)
const DEV_ONLY=/\.(md|py)$/i;
// Atheran engine lock: ship only the runtime parts of each locked workshop (drivers, engines, levels,
// drawn art, audio, character assets); never tests, proofs, witnesses, reports or tooling.
const LOCK_RUNTIME=/^ATHRAN_LOCK\/workshops\/B0[1-8]\/(03_SOURCE_CODE|05_SEPARATED_ASSETS|06_ICONS|07_AUDIO|RC5\/ATHRAN_STATIONS|02_LOGIC_AND_LEVELS\/ml10_\d\d\.json$|logic|integration|assets|character\.(css|mjs)$|dialogues\.(mjs|json)$|puzzles|style\.css$|src|reference\/station-character\.json$)/;
const LOCK_BLOCK=/\.test\.[cm]?js$|\.(py|md|tap|txt|zip)$|(^|\/)(tests?|qa|proof|internal|evidence)(\/|$)|witness(?!_seal)|proof|enumeration|INTERNAL_|LEVEL_PROOF|PROVENANCE|provenance|QA\.json$|browser-lab|\/(lab|main|qa|rc5-qa|play)\.mjs$|\.html$/i;
const lockOk=p=>!p.startsWith('ATHRAN_LOCK/')||(LOCK_RUNTIME.test(p)&&!LOCK_BLOCK.test(p));
const retireAt=process.argv.indexOf('--retirement-plan');if(retireAt>=0&&!process.argv[retireAt+1])throw Error('missing retirement plan');
const retired=retirementSet(root,retireAt>=0?process.argv[retireAt+1]:null);
const files=[];(function walk(d){for(const n of readdirSync(join(root,d)).sort()){const p=d?d+'/'+n:n;if(n==='.git')continue;const st=statSync(join(root,p));if(st.isDirectory())walk(p);else if(ALLOW.some(a=>a.endsWith('/')?p.startsWith(a):p===a)&&!BLOCK.test(p)&&!DEV_ONLY.test(p)&&lockOk(p)&&!retired.has(p))files.push(p);}})('');
const sha=p=>createHash('sha256').update(readFileSync(join(root,p))).digest('hex');
const groups=new Map();for(const p of files)if(/\.(png|jpe?g|webp|svg|woff2?|mp3|ogg|wav)$/i.test(p)){const h=sha(p);(groups.get(h)??groups.set(h,[]).get(h)).push(p)}
const rewrites=[];let saved=0,removed=0;const skip=new Set();
for(const [h,ps] of groups)if(ps.length>1){const canonical=ps[0];for(const d of ps.slice(1)){skip.add(d);rewrites.push({source:'/'+d,destination:'/'+canonical});saved+=statSync(join(root,d)).size;removed++}}
for(const p of files){if(skip.has(p))continue;const t=join(out,p);mkdirSync(dirname(t),{recursive:true});copyFileSync(join(root,p),t)}
const v=JSON.parse(readFileSync(join(root,'vercel.json'),'utf8'));v.rewrites=[...(v.rewrites??[]),...rewrites];writeFileSync(join(out,'vercel.json'),JSON.stringify(v,null,1)+'\n');
writeFileSync(out+'.dedupe-report.json',JSON.stringify({files:files.length,written:files.length-removed,duplicateGroups:[...groups.values()].filter(x=>x.length>1).length,removedFromOutput:removed,bytesSaved:saved,rewrites:rewrites.length,retiredOutputCode:retired.size,sourceModified:false},null,1));
console.log(JSON.stringify({files:files.length,written:files.length-removed,removedFromOutput:removed,MBsaved:+(saved/1048576).toFixed(1)}));
