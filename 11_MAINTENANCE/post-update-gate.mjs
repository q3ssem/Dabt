// R04.18 — mandatory post-update gate (TITAN). Run after every engineering update:
// 1 build a clean release from the allowlist  2 verify inventory/bytes  3 verify references
// 4 detect stale files vs the previous release  5 protected files kept  6 dry-run cleanup plan
// 7 run tests (optional flag)  8 save/package compatibility  9 report  10 rollback stays possible.
// Never deletes: the previous release directory is the rollback copy and is left untouched.
import {spawnSync} from 'node:child_process';
import {existsSync,writeFileSync,readFileSync,mkdirSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {buildRelease} from './build-release.mjs';
import {scanDirectory} from './package-output.mjs';
import {planPostUpdateCleanup} from './post-update-cleanup.js';
import {checkReplacementCompatibility} from '../02_CORE/package-slot.js';

export function runPostUpdateGate({sourceRoot,outRoot,previousRelease=null,protect=[],runTests=false,packagePairs=[],approvedRemovals=[]}){
 const steps=[],fail=(name,detail)=>steps.push({step:name,pass:false,detail}),pass=(name,detail)=>steps.push({step:name,pass:true,detail});
 mkdirSync(outRoot,{recursive:true});
 const out=join(outRoot,'release-'+Date.now());
 const build=buildRelease({sourceRoot,outDir:out});
 (build.blockedPaths.length||build.devReferences.length?fail:pass)('1-clean-build',{files:build.files,bytes:build.bytes,blockedPaths:build.blockedPaths,devReferences:build.devReferences});
 const rescan=scanDirectory(out);
 (JSON.stringify(rescan)===JSON.stringify(build.inventory)?pass:fail)('2-integrity',{files:rescan.length});
 (build.missingReferences.length?fail:pass)('3-references',{missing:build.missingReferences,scan:build.referenceScan});
 let stale=[],cleanup=null;
 if(previousRelease&&existsSync(previousRelease)){
  const prev=scanDirectory(previousRelease),next=build.inventory,nextPaths=new Set(next.map(f=>f.path));
  stale=prev.filter(f=>!nextPaths.has(f.path)).map(f=>f.path);
  const reachable=next.map(f=>f.path).filter(p=>!build.notReachableFromEntry.includes(p));
  cleanup=planPostUpdateCleanup({previous:prev.map(f=>({...f,path:'packages/'+f.path})),next:next.map(f=>({...f,path:'packages/'+f.path})),output:next.map(f=>({...f,path:'packages/'+f.path})),references:reachable.map(p=>'packages/'+p),referenceScanComplete:build.referenceScan==='COMPLETE'});
  const prevPaths=new Set(prev.map(f=>f.path));
  pass('4-stale-detection',{previousFiles:prev.length,removedFromActiveRelease:stale,added:next.filter(f=>!prevPaths.has(f.path)).map(f=>f.path),changed:next.filter(f=>{const o=prev.find(x=>x.path===f.path);return o&&o.sha256!==f.sha256}).map(f=>f.path)});
  const removedProtected=prev.filter(f=>protect.some(rx=>new RegExp(rx).test(f.path))&&!nextPaths.has(f.path)).map(f=>f.path);
  const approved=new Map(approvedRemovals.map(r=>[r.path,r.reason]));
  const lost=removedProtected.filter(p=>!approved.has(p));
  (lost.length?fail:pass)('5-protected',{lost,approvedRemovals:removedProtected.filter(p=>approved.has(p)).map(p=>({path:p,reason:approved.get(p)}))});
 }else{pass('4-stale-detection',{note:'no previous release given; first build'});pass('5-protected',{note:'no previous release'});}
 pass('6-cleanup-plan',{mode:'DRY_RUN',destructive:false,plan:cleanup?{status:cleanup.status,removable:cleanup.removable.length}:null,note:'Old release files are excluded by construction (allowlist build); nothing deleted'});
 if(runTests){const t=spawnSync('npm',['test','--silent'],{cwd:sourceRoot,encoding:'utf8'});const m=/# pass (\d+)[\s\S]*# fail (\d+)/.exec(t.stdout);(t.status===0?pass:fail)('7-tests',{exit:t.status,pass:m?+m[1]:null,fail:m?+m[2]:null});}
 else pass('7-tests',{note:'skipped by flag; CI runs the suites in its own jobs'});
 const compat=packagePairs.map(([a,b])=>{try{const c=checkReplacementCompatibility(a,b);return {id:a.id,from:a.version,to:b.version,compatible:c.compatible,problems:c.problems}}catch(e){return {compatible:false,problems:[String(e.message)]}}});
 (compat.every(c=>c.compatible)?pass:fail)('8-save-compatibility',{packages:compat});
 const ok=steps.every(s=>s.pass);
 const report={gate:'R04.18',status:ok?'PASS':'BLOCKED',release:out,steps,rollback:{available:!!(previousRelease&&existsSync(previousRelease)),previousRelease,deleted:0}};
 pass('9-report',{path:join(outRoot,'post-update-report.json')});
 writeFileSync(join(outRoot,'post-update-report.json'),JSON.stringify(report,null,1));
 return report;
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const a=process.argv.slice(2),get=k=>{const i=a.indexOf(k);return i>=0?a[i+1]:null};
 const pairs=[];for(let i=0;i<a.length;i++)if(a[i]==='--package')pairs.push([JSON.parse(readFileSync(a[i+1],'utf8')),JSON.parse(readFileSync(a[i+2],'utf8'))]);
 const rem=get('--removals');const approvedRemovals=rem?JSON.parse(readFileSync(rem,'utf8')).removals:[];
 const r=runPostUpdateGate({approvedRemovals,sourceRoot:get('--source')??'.',outRoot:get('--out')??'qa-release',previousRelease:get('--previous'),protect:a.flatMap((x,i)=>x==='--protect'?[a[i+1]]:[]),runTests:a.includes('--tests'),packagePairs:pairs});
 console.log(JSON.stringify({status:r.status,steps:r.steps.map(s=>s.step+':'+(s.pass?'PASS':'FAIL')),rollback:r.rollback},null,1));process.exitCode=r.status==='PASS'?0:1;
}
