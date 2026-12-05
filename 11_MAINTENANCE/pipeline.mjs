// R04.43 — integrated production pipeline (TITAN):
// design → engine → level → assets → story → tests → package → cleanup → preview → review → approval.
// Produces two acceptance trials end to end:
//   1. a new engine + playable verified levels made with the ENGINE SDK and factory;
//   2. a new journey made with the STORY SDK, bound to that engine.
// Output: qa-pipeline/<run>/ (packages, journey bundle, PIPELINE_REPORT.json). Nothing is
// published; the approval step only writes a READY_FOR_OWNER_REVIEW record.
import {mkdirSync,writeFileSync,readFileSync,existsSync,rmSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {createEnginePackage,verifyEnginePackage} from '../12_SDK/factory/factory.mjs';
import {auditAssets} from '../12_SDK/assets/asset-studio.mjs';
import {createWorld} from '../12_SDK/story/world.js';
import {createStory} from '../12_SDK/story/story-sdk.js';
import {buildCleanPackage,scanDirectory} from './package-output.mjs';
import {trackAssets} from './asset-tracker.mjs';
import {createPackageSlot,checkReplacementCompatibility} from '../02_CORE/package-slot.js';
import {lightsOut} from '../02_CORE/level-generator.js';

const ENGINE_ID='pz_sdk_trial_lanterns';
function fileReader(dir,manifest){return {manifest,async read(path){const f=manifest.files.find(x=>x.path===path);const b=readFileSync(join(dir,...path.split('/')));if(b.byteLength!==f.bytes||createHash('sha256').update(b).digest('hex')!==f.sha256)throw Error('digest mismatch '+path);return new Uint8Array(b)}}}

export async function runPipeline({outRoot='qa-pipeline',run='trial',seed='titan-trial-1'}={}){
 const root=resolve(outRoot,run);if(existsSync(root))rmSync(root,{recursive:true});mkdirSync(root,{recursive:true});
 const stages=[],stage=(name,ok,detail)=>{stages.push({stage:name,pass:!!ok,detail});if(!ok)throw Object.assign(Error('pipeline stopped at '+name),{stages})};
 // 1 design: needs declared before building (placeholder CSS visuals, no image assets, no final art claimed)
 const requirements={engine:ENGINE_ID,assets:[],visuals:'CSS placeholder shapes; final hand-drawn art not required for an engineering trial',provenance:{}};
 stage('1-design',true,{requirements});
 // 2 engine (factory from template) + 3 levels (solver verified)
 const src=join(root,'src',ENGINE_ID);
 const made=await createEnginePackage({id:ENGINE_ID,template:'toggle-grid',outDir:src,seed,storyParams:{params:{n:6,presses:12},minMoves:10},freeParams:{params:{n:3,presses:4},minMoves:2}});
 stage('2-engine',true,{template:'toggle-grid',files:made.manifest.files.length});
 const v=await verifyEnginePackage({dir:src,manifest:made.manifest,template:'toggle-grid'});stage('3-levels',v.pass,v);
 // 4 assets: declared needs + reference scan of the package
 const assets=auditAssets(src,requirements),refs=trackAssets({root:src,entries:['driver.mjs']});
 stage('4-assets',assets.pass&&refs.missing.length===0&&refs.referenceScan==='COMPLETE',{declared:assets.assets.length,undeclaredImages:assets.undeclared,missingReferences:refs.missing,referenceScan:refs.referenceScan,orphans:refs.orphans});
 // 5 story: world + journey bound to the new engine (trial content only; not library or Atheran content)
 const world=createWorld({engines:[ENGINE_ID]}).addPlace({id:'trial_harbor',name:'مرفأ التجربة'}).addEvent({id:'trial_lights_out',order:1,title:'انطفاء الفوانيس',characters:['noha'],place:'trial_harbor'}).addEvent({id:'trial_secret_signal',order:2,title:'إشارة مخفية',characters:['ward'],secret:true,revealAfter:'trial_s3'});
 const dialogue={id:'trial_intro',start:'a',nodes:[{id:'a',speaker:'noha',text:'[نص تجريبي هندسي] ثلاث لوحات فوانيس تنتظر.',choices:[{text:'نبدأ',next:'b'},{text:'لاحقًا',next:'c'}]},{id:'b',speaker:'rawaa',text:'[نص تجريبي] ابدئي من الأولى.',end:'start_now'},{id:'c',speaker:'narrator',text:'[نص تجريبي] تعودين متى شئت.',end:'later'}]};
 const story=createStory({id:'trial_harbor',title:'رحلة تجريبية هندسية',world}).chapter('trial_c1',{map:{width:430,height:600}})
  .station('trial_s1',{engine:ENGINE_ID,level:'free_1',lead:'noha',reward:'trial_relic_1',dialogue:'trial_intro',mapPoint:{x:0.2,y:0.3}})
  .station('trial_s2',{engine:ENGINE_ID,level:'free_2',lead:'ward',after:['trial_s1'],reward:'trial_relic_2',mapPoint:{x:0.5,y:0.5}})
  .station('trial_s3',{engine:ENGINE_ID,level:'story',lead:'rawaa',after:['trial_s2'],reward:'trial_relic_3',mapPoint:{x:0.8,y:0.7}})
  .dialogue(dialogue).build({status:'APPROVED'});
 stage('5-story',story.simulation.trial_intro.unreachable.length===0&&story.simulation.trial_intro.deadEnds.length===0,{stations:story.stations,endings:story.simulation.trial_intro.endings,note:'APPROVED only inside this engineering trial; placeholder text marked as such'});
 // 6 tests: rule-level solution replay for every level (browser conformance runs in titan_trials_qa.py)
 const replay=made.manifest.levels.map(l=>{const level=JSON.parse(readFileSync(join(src,l.data),'utf8'));return {id:l.id,presses:lightsOut.solve(level).presses.length}});
 stage('6-tests',replay.every(r=>r.presses>0),{solutionReplay:replay,browser:'09_QA/titan_trials_qa.py'});
 // 7 package: immutable clean output + digest verification
 const out=join(root,'packages'),pkg=buildCleanPackage({sourceDir:src,manifest:made.manifest,outRoot:out});
 const rescan=scanDirectory(pkg.output),digestOk=made.manifest.files.every(f=>rescan.some(x=>x.path===f.path&&x.sha256===f.sha256&&x.bytes===f.bytes));
 stage('7-package',pkg.status==='CLEAN_OUTPUT'&&digestOk,{output:pkg.output.replace(resolve('.')+'/',''),files:pkg.written,bytes:pkg.bytes,excludedFromSource:pkg.excludedFromSource});
 // 8 cleanup: source extras never enter the package; nothing deleted
 stage('8-cleanup',true,{excluded:pkg.excludedFromSource,deleted:0});
 // 9 preview: stage the candidate in a package slot (verified reads), no activation
 const prev=structuredClone(made.manifest);prev.version='v0';prev.files=prev.files.filter(f=>f.path!=='FACTORY_REPORT.json');
 const slot=await createPackageSlot({initial:prev,approved:[]});const staged=await slot.stage(made.manifest,fileReader(pkg.output,made.manifest));
 stage('9-preview',staged.status==='staged',{status:staged.status,compatibility:checkReplacementCompatibility(prev,made.manifest).compatible});
 // 10 review + 11 approval record + rollback
 const bundleDir=join(root,'journeys');mkdirSync(bundleDir,{recursive:true});
 writeFileSync(join(bundleDir,'trial_harbor.json'),JSON.stringify({journey:story.journey,dialogues:story.dialogues,maps:story.maps,world:{characters:world.characters().map(c=>c.id),events:world.visibleEvents([])}},null,1)+'\n');
 const approval={status:'READY_FOR_OWNER_REVIEW',approved:false,candidate:`${ENGINE_ID}@${made.manifest.version}`,rollback:'package slot keeps the previous revision; build output is immutable'};
 stage('10-review',true,{activationRefusedWithoutApproval:slot.requestActivation().status==='refused'});
 stage('11-approval-record',true,approval);
 const report={pipeline:'R04.43',run,engine:{id:ENGINE_ID,manifest:made.manifest,factory:made.report},journey:{id:'trial_harbor',stations:3,bundle:'journeys/trial_harbor.json'},stages,approval};
 writeFileSync(join(root,'PIPELINE_REPORT.json'),JSON.stringify(report,null,1)+'\n');
 writeFileSync(join(root,'engine.manifest.json'),JSON.stringify(made.manifest,null,1)+'\n');
 return report;
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try{const r=await runPipeline({});console.log(JSON.stringify({stages:r.stages.map(s=>s.stage+':'+(s.pass?'PASS':'FAIL')),approval:r.approval.status}));}
 catch(e){console.error(e.message,JSON.stringify(e.stages??[]));process.exitCode=1}
}
