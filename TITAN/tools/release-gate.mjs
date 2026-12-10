// RC3 — Release gate (R04.11 smart asset management + R04.18 mandatory post-update cleanup).
// Runs on a BUILD OUTPUT (made by build-rc2.mjs), read-only. Writes <build>.release-gate.json
// and <build>.inventory.json beside the build, never inside it, and never deletes anything.
//
// Gates (all must pass):
//  1 forbidden    — no QA/tools/staging/HOLD content shipped
//  2 rewrites     — every dedupe rewrite target exists; no rewrite source is shadowed by a real file
//  3 references   — the build introduces no missing reference that the source tree did not already have
//                   (rewrite sources count as present: Vercel serves them)
//  4 packages     — every code file in PACKAGE_MANIFESTS.json exists in the build with the same SHA-256
//  5 offline      — sw.js and GENERATION_MANIFEST.json ship; BUILD_ID = sha256(manifest); every member byte-identical
//  6 update       — with --previous <build>: files removed since the previous build are not referenced
//                   by the new build; the post-update cleanup plan is produced in dry-run only
//                   (destructive:false, requiresOwnerApproval:true)
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {join,posix} from 'node:path';
import {createHash} from 'node:crypto';
import {scanDirectory} from '../../11_MAINTENANCE/package-output.mjs';
import {trackAssets} from '../../11_MAINTENANCE/asset-tracker.mjs';
import {planPostUpdateCleanup} from '../../11_MAINTENANCE/post-update-cleanup.js';

const args=process.argv.slice(2),build=args[0],pi=args.indexOf('--previous'),previous=pi>0?args[pi+1]:null;
if(!build||!existsSync(build))throw Error('usage: release-gate.mjs <build-dir> [--previous <previous-build-dir>]');
const src=new URL('../../',import.meta.url).pathname;
const gates={},fail=(g,detail)=>{gates[g]={pass:false,...detail}},ok=(g,detail={})=>{gates[g]??={pass:true,...detail}};

const inv=scanDirectory(build),have=new Set(inv.map(f=>f.path)),bySha=new Map(inv.map(f=>[f.path,f.sha256]));
writeFileSync(build.replace(/\/$/,'')+'.inventory.json',JSON.stringify({files:inv.length,bytes:inv.reduce((a,f)=>a+f.bytes,0),inventory:inv},null,0));

// 1 forbidden
// Atheran ships since Grand Final RC4 as an owner preview (HOLD shown in its UI); its QA folder and the
// staging HOLD file must never ship.
const FORBIDDEN=/(^|\/)(09_QA|09_PREVIEW_QA|preview-qa|TITAN|\.github|08_STAGING|01_HANDOFF|11_MAINTENANCE|12_SDK|12_STUDIO|ASSETS_INBOX)(\/|$)|^ATHRAN\/qa\/|athran\.hold/i;
const shipped=inv.map(f=>f.path).filter(p=>FORBIDDEN.test(p));
shipped.length?fail('1-forbidden',{shipped}):ok('1-forbidden');

// 2 rewrites
const vercel=JSON.parse(readFileSync(join(build,'vercel.json'),'utf8')),rw=(vercel.rewrites??[]).filter(r=>!/[:*(]/.test(r.source));
const rwSources=new Set(rw.map(r=>r.source.slice(1)));
const badTarget=rw.filter(r=>!have.has(r.destination.slice(1))).map(r=>r.destination);
const shadowed=[...rwSources].filter(p=>have.has(p));
const dupSources=rw.length-rwSources.size;
badTarget.length||shadowed.length||dupSources?fail('2-rewrites',{badTarget,shadowed,dupSources}):ok('2-rewrites',{rewrites:rw.length});

// 3 references: compare against the source tree restricted to shipped files
const key=m=>m.from+' -> '+m.spec;
const esc=x=>x.replace(/[.+?^()|[\]\\]/g,'\\$&');
const resolvedPresent=m=>{
 if(m.kind==='pattern'){const rx=new RegExp('^'+esc(posix.dirname(m.from))+'/(?:.+/)?'+esc(m.spec).replace(/\$\{[^}]*\}/g,'[^/]*')+'$');if([...rwSources].some(p=>rx.test(p)))return true;
  // relative template specs ("../x/${a}.webp"): resolve the directory part, then match shipped files or rewrites
  const norm=posix.normalize(posix.join(posix.dirname(m.from),m.spec));if(norm.startsWith('..'))return false;const rx2=new RegExp('^'+esc(norm).replace(/\$\{[^}]*\}/g,'[^/]*')+'$');return [...have,...rwSources].some(p=>rx2.test(p))}
 const p=posix.normalize(posix.join(posix.dirname(m.from),m.spec));return rwSources.has(p)||have.has(p)};
const inBuild=trackAssets({root:build,entries:[]});
const srcTrack=trackAssets({root:src,entries:[]});
const srcMissing=new Set(srcTrack.missing.filter(m=>have.has(m.from)||rwSources.has(m.from)).map(key));
const buildMissing=inBuild.missing.filter(m=>!resolvedPresent(m));
const introduced=[...new Set(buildMissing.map(key))].filter(k=>!srcMissing.has(k));
introduced.length?fail('3-references',{introduced}):ok('3-references',{preexistingMissing:srcMissing.size,scan:inBuild.referenceScan,incomplete:inBuild.incomplete.map(i=>i.file)});

// 4 packages
const pm=JSON.parse(readFileSync(join(build,'04_PUZZLES/PACKAGE_MANIFESTS.json'),'utf8'));
const pkgBad=[];let pkgFiles=0;
for(const p of pm.packages)for(const f of p.files??p.code??[]){pkgFiles++;const path=f.path??f.url;const s=bySha.get(path);if(s!==f.sha256)pkgBad.push({id:p.id,path,expected:f.sha256,actual:s??null})}
pkgFiles===0?fail('4-packages',{reason:'manifest file list not recognised'}):pkgBad.length?fail('4-packages',{pkgBad:pkgBad.slice(0,20),count:pkgBad.length}):ok('4-packages',{packages:pm.packages.length,files:pkgFiles});

// 5 offline generation (G1): the shipped GENERATION_MANIFEST.json is the worker's identity, every boot
// member is shipped, and every listed member is byte-identical to what ships.
if(!have.has('sw.js')||!have.has('GENERATION_MANIFEST.json'))fail('5-offline',{reason:'sw.js or GENERATION_MANIFEST.json not shipped'});
else{const sw=readFileSync(join(build,'sw.js'),'utf8'),genBytes=readFileSync(join(build,'GENERATION_MANIFEST.json'));
 const buildId=sw.match(/const BUILD_ID='([a-f0-9]{64})'/)?.[1],actual=createHash('sha256').update(genBytes).digest('hex'),gen=JSON.parse(genBytes);
 const shipped=p=>have.has(p)||rwSources.has(p);
 const absent=gen.precache.filter(p=>!shipped(p));
 const differs=gen.files.filter(([p,,h])=>have.has(p)&&bySha.get(p)!==h).map(([p])=>p);
 const missingFiles=gen.files.filter(([p])=>!shipped(p)).map(([p])=>p);
 const pinned=['packages','worlds'].filter(k=>gen.manifests[k]&&bySha.get(gen.manifests[k].path)!==gen.manifests[k].sha256);
 const wm=JSON.parse(readFileSync(join(build,gen.manifests.worlds.path),'utf8'));
 const aliases=new Map(rw.map(r=>[r.source.slice(1),r.destination.slice(1)]));
 const requested=new Map();
 for(const w of wm.worlds)for(const f of w.files)requested.set(f.path,f.sha256);
 for(const p of pm.packages.filter(p=>p.active&&p.visibility==='normal'))for(const f of [...p.code,...p.assets])requested.set(f.path,f.sha256);
 const badDownload=[...requested].filter(([path,sha])=>bySha.get(aliases.get(path)??path)!==sha).map(([path])=>path);
 (!buildId||buildId!==actual||absent.length||differs.length||missingFiles.length||pinned.length||badDownload.length)
  ?fail('5-offline',{buildId,actual,absent,differs:differs.slice(0,20),missingFiles:missingFiles.slice(0,20),pinned,badDownload:badDownload.slice(0,20),badDownloadCount:badDownload.length})
  :ok('5-offline',{buildId,precache:gen.precache.length,files:gen.files.length,downloadMembers:requested.size,cachePrefixOnly:/startsWith\('mindlab6-sw-'\)/.test(sw)||/CACHE_PREFIX='mindlab6-sw-scope:'/.test(sw)});}

// 6 update
let update=null;
if(previous){
 const prev=scanDirectory(previous),prevSet=new Set(prev.map(f=>f.path));
 const removed=[...prevSet].filter(p=>!have.has(p)&&!rwSources.has(p));
 const added=inv.map(f=>f.path).filter(p=>!prevSet.has(p));
 const prevSha=new Map(prev.map(f=>[f.path,f.sha256])),changed=inv.filter(f=>prevSha.has(f.path)&&prevSha.get(f.path)!==f.sha256).map(f=>f.path);
 const referenced=new Set();for(const [,set] of Object.entries(inBuild.classes??{}))void set;
 const stillReferenced=removed.filter(p=>inBuild.missing.some(m=>posix.normalize(posix.join(posix.dirname(m.from),m.spec))===p));
 const plan=planPostUpdateCleanup({previous:prev,next:inv,output:inv,references:[],referenceScanComplete:inBuild.referenceScan==='COMPLETE'});
 update={previous,added:added.length,removed:removed.length,changed:changed.length,stillReferenced,plan:{status:plan.status,destructive:plan.destructive,requiresOwnerApproval:plan.requiresOwnerApproval,candidates:plan.candidates.length}};
 stillReferenced.length||plan.destructive!==false?fail('6-update',update):ok('6-update',update);
}else ok('6-update',{skipped:'no --previous build given'});

const pass=Object.values(gates).every(g=>g.pass);
const report={schemaVersion:1,build,files:inv.length,bytes:inv.reduce((a,f)=>a+f.bytes,0),pass,gates,deleted:0,sourceModified:false};
writeFileSync(build.replace(/\/$/,'')+'.release-gate.json',JSON.stringify(report,null,1));
console.log(JSON.stringify({pass,files:report.files,MB:+(report.bytes/1048576).toFixed(1),gates:Object.fromEntries(Object.entries(gates).map(([k,v])=>[k,v.pass]))}));
if(!pass){for(const [k,v] of Object.entries(gates))if(!v.pass)console.error(k,JSON.stringify(v).slice(0,1500));process.exit(1)}
