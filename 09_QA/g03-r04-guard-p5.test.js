// TITAN R04.16–R04.18 Node tests.
import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,existsSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createSaveGuard,checksum,freeLevelSaveKeyV2} from '../02_CORE/save-guard.js';
import {freeLevelKey} from '../02_CORE/package-contract.js';
import {buildRelease} from '../11_MAINTENANCE/build-release.mjs';
import {runPostUpdateGate} from '../11_MAINTENANCE/post-update-gate.mjs';
import {scanDirectory} from '../11_MAINTENANCE/package-output.mjs';

function store({failOn}={}){const m=new Map();let writes=0;return {m,get length(){return m.size},key:i=>[...m.keys()][i]??null,getItem:k=>m.has(k)?m.get(k):null,setItem(k,v){writes++;if(failOn&&failOn(k,writes))throw Error('interrupted');m.set(k,String(v))}}}
const K='mindlab6:settings';
function guard(s){const g=createSaveGuard({storage:s,now:(()=>{let t=1000;return ()=>t++})()});
 g.defineSchema('settings',{version:3,validate:x=>x&&typeof x.volume==='number'&&typeof x.lang==='string'});
 g.defineMigration('settings',1,2,x=>({volume:x.sound?1:0}));g.defineMigration('settings',2,3,x=>({...x,lang:'ar'}));return g}
const v1=(data={sound:true})=>JSON.stringify({schemaVersion:1,kind:'settings',version:1,checksum:checksum(JSON.stringify(data)),data});

test('R04.16 migrates step by step with a verified backup of the original',()=>{
 const s=store();s.setItem(K,v1());const g=guard(s),r=g.read(K,'settings');
 assert.equal(r.status,'migrated');assert.deepEqual(r.data,{volume:1,lang:'ar'});assert.equal(s.getItem(r.backup),v1());
 assert.equal(g.read(K,'settings').status,'ok');assert.equal(g.rollback(K).status,'restored');assert.equal(s.getItem(K),v1());
});
test('R04.16 corrupt data is quarantined, never deleted or replaced',()=>{
 for(const raw of ['{not json',v1().replace('"sound":true','"sound":false')]){
  const s=store();s.setItem(K,raw);const r=guard(s).read(K,'settings');
  assert.equal(r.status,'corrupt');assert.equal(s.getItem(K),raw);assert.equal(s.getItem(r.quarantine),raw);
 }
});
test('R04.16 interruption during migration keeps the original record',()=>{
 const s=store({failOn:(k,n)=>k===K&&n>1});s.setItem(K,v1());const r=guard(s).read(K,'settings');
 assert.equal(r.status,'migration-write-failed');assert.equal(s.getItem(K),v1());
 const s2=store({failOn:k=>k.includes(':backup:')});s2.setItem(K,v1());assert.equal(guard(s2).read(K,'settings').status,'backup-failed');assert.equal(s2.getItem(K),v1());
});
test('R04.16 newer data, missing paths and failing migrations are refused without loss',()=>{
 const s=store();s.setItem(K,JSON.stringify({schemaVersion:1,kind:'settings',version:9,checksum:checksum('{}'),data:{}}));
 assert.equal(guard(s).read(K,'settings').status,'newer-than-app');
 const g=createSaveGuard({storage:store()});g.defineSchema('settings',{version:2,validate:()=>true});const s3=store();s3.setItem(K,v1());
 assert.equal(createSaveGuard({storage:s3}).defineSchema('settings',{version:2,validate:()=>true})??'ok','ok');
 const g3=createSaveGuard({storage:s3});g3.defineSchema('settings',{version:2,validate:()=>true});assert.equal(g3.read(K,'settings').status,'no-migration-path');
 g3.defineMigration('settings',1,2,()=>{throw Error('bad')});assert.equal(g3.read(K,'settings').status,'migration-failed');assert.equal(s3.getItem(K),v1());
 assert.throws(()=>g.defineMigration('settings',1,3,x=>x));
});
test('R04.16 free-level save key v2 survives a package version change (fixes TITAN-R0410-002)',()=>{
 const m={schemaVersion:1,id:'pz_pipes',version:'v1',entry:'d.mjs',files:[{path:'d.mjs',sha256:'a'.repeat(64),bytes:1},{path:'l.json',sha256:'b'.repeat(64),bytes:1}],levels:[{id:'story',revision:'r1',mode:'story',difficulty:8,data:'l.json'},{id:'free_1',revision:'r1',mode:'free',difficulty:3,data:'l.json'}]};
 const old=freeLevelKey(m,'free_1');m.version='v2';assert.notEqual(freeLevelKey(m,'free_1'),old);
 assert.equal(freeLevelSaveKeyV2('pz_pipes','free_1','r1'),'mindlab6:save:free:v2:pz_pipes:free_1:r1');assert.throws(()=>freeLevelSaveKeyV2('x y','a','b'));
});
function repo(extra={}){const r=mkdtempSync(join(tmpdir(),'titan-rel-'));const files={'03_APPLICATION/index.html':'<script type="module" src="./app.js"></script>','03_APPLICATION/app.js':"import '../02_CORE/host.js';",'02_CORE/host.js':'export const h=1;','09_QA/secret.test.js':'solution','12_STUDIO/engineering/control-center/index.html':'x','01_HANDOFF/PROJECT_STATE.json':'{}',...extra};for(const [p,b] of Object.entries(files)){mkdirSync(join(r,p,'..'),{recursive:true});writeFileSync(join(r,p),b)}return r}
test('R04.17 the release build excludes control center, QA, handoff and studio files',()=>{
 const r=repo(),out=join(r,'..',r.split('/').pop()+'-out');const b=buildRelease({sourceRoot:r,outDir:out});
 assert.equal(b.status,'PASS');assert.deepEqual(scanDirectory(out).map(f=>f.path).sort(),['02_CORE/host.js','03_APPLICATION/app.js','03_APPLICATION/index.html']);
 assert.throws(()=>buildRelease({sourceRoot:r,outDir:out}),/never overwritten/);
 const leak=repo({'03_APPLICATION/app.js':"import '../12_STUDIO/engineering/control-center/control-center.js';"});
 assert.equal(buildRelease({sourceRoot:leak,outDir:leak+'-out'}).status,'BLOCKED');
});
test('R04.18 post-update gate passes a clean update and blocks a lost protected file',()=>{
 const before=repo({'03_APPLICATION/content/routes.json':'{}'}),after=repo();
 const prev=before+'-rel';buildRelease({sourceRoot:before,outDir:prev});
 const ok=runPostUpdateGate({sourceRoot:before,outRoot:before+'-gate',previousRelease:prev});assert.equal(ok.status,'PASS');assert.equal(ok.rollback.available,true);
 const bad=runPostUpdateGate({sourceRoot:after,outRoot:after+'-gate',previousRelease:prev,protect:['^03_APPLICATION/content/']});
 assert.equal(bad.status,'BLOCKED');assert.deepEqual(bad.steps.find(s=>s.step==='5-protected').detail.lost,['03_APPLICATION/content/routes.json']);
 assert(existsSync(join(prev,'03_APPLICATION/content/routes.json')),'previous release kept for rollback');
 assert.equal(JSON.parse(readFileSync(join(after+'-gate','post-update-report.json'),'utf8')).status,'BLOCKED');
});
test('R04.18 a protected removal passes only with an approved, reasoned removal record',()=>{
 const before=repo({'03_APPLICATION/content/old.json':'{}'}),after=repo(),prev=before+'-rel2';buildRelease({sourceRoot:before,outDir:prev});
 const blocked=runPostUpdateGate({sourceRoot:after,outRoot:after+'-g1',previousRelease:prev,protect:['^03_APPLICATION/content/']});assert.equal(blocked.status,'BLOCKED');
 const ok=runPostUpdateGate({sourceRoot:after,outRoot:after+'-g2',previousRelease:prev,protect:['^03_APPLICATION/content/'],approvedRemovals:[{path:'03_APPLICATION/content/old.json',reason:'test'}]});
 assert.equal(ok.status,'PASS');assert.equal(ok.steps.find(s=>s.step==='5-protected').detail.approvedRemovals[0].reason,'test');
});
