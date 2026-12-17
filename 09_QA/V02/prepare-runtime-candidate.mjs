// V02 DEF-01/03/05 — guarded correction candidate, full checkout only.
// node 09_QA/V02/prepare-runtime-candidate.mjs [--apply]
// Default dry run. --apply requires clean audit branch and rebuilds integrity manifests.
import {readFileSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../../',import.meta.url));
const paths=["04_PUZZLES/dragonwar1/028/driver.mjs","04_PUZZLES/dragonwar1/058/driver.mjs","04_PUZZLES/dragonwar1/062/driver.mjs"];
const expected=["7205d94fc7a9bc10685371477042dab7259f2daa","5331a9b0803772ca9df434e7b47069552fac10f4","a057d3fb2523525837c71880dbcc114921ccdd07"];
function gitBlob(s){const b=Buffer.from(s);return createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex')}
function replaceOnce(s,a,b){if(s.split(a).length!==2)throw Error('unexpected match count: '+a);return s.replace(a,b)}
function transform(s,i){
 s=replaceOnce(s,'width:430px;height:932px;direction:rtl','width:100%;max-width:430px;height:auto;min-height:var(--runtime-stage-height,932px);direction:rtl');
 s=replaceOnce(s,'min-height:28px','min-height:var(--runtime-touch,44px)');
 if(i===2)s=replaceOnce(s,"import {interactionTone} from '../../../02_CORE/tone.js';\n","");
 return s;
}
const run=(...args)=>execFileSync(args[0],args.slice(1),{cwd:root,stdio:'inherit'});
const originals=paths.map((p,i)=>{const s=readFileSync(resolve(root,p),'utf8');if(gitBlob(s)!==expected[i])throw Error('Unexpected source bytes: '+p);return s});
const next=originals.map(transform);
const manifests=['04_PUZZLES/PACKAGE_MANIFESTS.json','03_APPLICATION/content/WORLD_OFFLINE_MANIFEST.json','GENERATION_MANIFEST.json','sw.js'];
const builders=['TITAN/tools/build-engine-packages.mjs','TITAN/tools/build-world-offline-manifest.mjs','TITAN/tools/build-generation.mjs'];
console.log(JSON.stringify(paths.map((path,i)=>({path,before:gitBlob(originals[i]),candidate:gitBlob(next[i])})),null,2));
if(process.argv.includes('--apply')){
 const branch=execFileSync('git',['branch','--show-current'],{cwd:root,encoding:'utf8'}).trim();
 if(branch!=='audit/mindlab-vi-sacred-master-v02-p12-p21')throw Error('Wrong branch; no files changed');
 if(execFileSync('git',['status','--porcelain'],{cwd:root,encoding:'utf8'}).trim())throw Error('Dirty checkout; no files changed');
 const old=manifests.map(p=>readFileSync(resolve(root,p)));
 try{
  paths.forEach((p,i)=>writeFileSync(resolve(root,p),next[i]));
  for(const b of builders)run(process.execPath,b);
  for(const b of builders)run(process.execPath,b,'--check');
  run(process.execPath,'09_QA/V02/p21-engine-audit.mjs');
  console.log('Candidate prepared; actual browser QA still required.');
 }catch(e){paths.forEach((p,i)=>writeFileSync(resolve(root,p),originals[i]));manifests.forEach((p,i)=>writeFileSync(resolve(root,p),old[i]));throw e}
}
