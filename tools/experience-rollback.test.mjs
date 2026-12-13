// MINDLAB VI — UXE/OMEGA rollback, end to end, in a throw-away git worktree of HEAD (owner R02/OMEGA §6: undoing an
// approval must really restore the previous behaviour and assets after the rebuild).
//  1. One game: unapprove → full rebuild → its binding, its files and its manifest entries are gone and the shared
//     outputs changed; re-approve from the recorded fingerprints (files restored from git into a stage) → full
//     rebuild → runtime.json, PACKAGE_MANIFESTS.json, WORLD_OFFLINE_MANIFEST.json, GENERATION_MANIFEST.json, sw.js and
//     the registry are byte-identical to HEAD.
//  2. All approvals: unapprove every game → full rebuild → no binding, no approved file on disk, no approved path in
//     any manifest; runtime.json and the registry summary equal the pre-OMEGA state (0 approved).
// Writes the evidence to argv[2] (optional).
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync,mkdtempSync,existsSync,rmSync,readdirSync,copyFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {join,dirname} from 'node:path';
import {tmpdir} from 'node:os';
const repo=new URL('../',import.meta.url).pathname;
const sha=b=>createHash('sha256').update(b).digest('hex');
const OUT=['03_APPLICATION/experience/runtime.json','04_PUZZLES/PACKAGE_MANIFESTS.json','03_APPLICATION/content/WORLD_OFFLINE_MANIFEST.json','GENERATION_MANIFEST.json','sw.js','09_QA/UXE/EXPERIENCE_REGISTRY.json'];
const wt=mkdtempSync(join(tmpdir(),'uxe-rb-'));rmSync(wt,{recursive:true});
execFileSync('git',['-C',repo,'worktree','add','--detach',wt,'HEAD'],{stdio:'ignore'});
const run=(...a)=>execFileSync('node',a,{cwd:wt,stdio:['ignore','pipe','pipe']}).toString();
const rebuild=()=>{run('TITAN/tools/build-engine-packages.mjs');run('TITAN/tools/experience-registry.mjs');execFileSync('git',['-C',wt,'add','-A'],{stdio:'ignore'});run('TITAN/tools/build-world-offline-manifest.mjs');run('TITAN/tools/build-generation.mjs')};
const snap=()=>Object.fromEntries(OUT.map(p=>[p,sha(readFileSync(join(wt,p)))]));
const apprDir=join(wt,'09_QA/UXE/approvals');
const ev={};
try{
 rebuild();const before=snap();ev.before=before;
 for(const p of OUT)assert.equal(before[p],sha(readFileSync(join(repo,p))),p+' at HEAD must already be the rebuilt state');
 const {approve,unapprove}=await import(join(wt,'TITAN/tools/experience-intake.mjs'));
 const games=readdirSync(apprDir).filter(f=>f.endsWith('.json')).map(f=>f.slice(0,-5)).sort();ev.approvedAtHead=games.length;
 // 1. one game, both directions
 const G=games.includes('pz_lights')?'pz_lights':games[0];
 const rec=JSON.parse(readFileSync(join(apprDir,G+'.json'),'utf8'));
 const files=[...Object.values(rec.visual?.roles??{}),...Object.values(rec.sound?.cues??{}).flatMap(c=>Object.values(c))];
 assert.ok(files.length,'fixture game has approved files');
 ev.unapproved=unapprove(G,{repo:wt});rebuild();const during=snap();ev.during=during;
 const rt=JSON.parse(readFileSync(join(wt,OUT[0]),'utf8'));assert.ok(!rt.games.some(x=>x.game===G),'binding removed');
 for(const f of files){assert.ok(!existsSync(join(wt,f.path)),'file removed '+f.path);
  for(const p of [OUT[1],OUT[2]])assert.ok(!readFileSync(join(wt,p),'utf8').includes(f.path),f.path+' no longer in '+p)}
 for(const p of [OUT[0],OUT[3],OUT[4]])assert.notEqual(during[p],before[p],p+' should change after unapprove');
 // re-approve exactly what was recorded: files come back from git into a stage, approve verifies every SHA-256
 const stage=mkdtempSync(join(tmpdir(),'uxe-stage-'));const input={game:G,approvedBy:rec.approvedBy,approvedAt:rec.approvedAt,reference:rec.reference};
 if(rec.visual){input.visual={revision:rec.visual.revision,roles:[]};for(const [role,f] of Object.entries(rec.visual.roles)){const name=f.path.split('/').pop().replace(/\.webp$/,'');const d=join(stage,G,rec.visual.revision);mkdirSync(d,{recursive:true});writeFileSync(join(d,name+'.webp'),execFileSync('git',['-C',repo,'show','HEAD:'+f.path],{maxBuffer:64<<20}));input.visual.roles.push({role,asset:name,sha256:f.sha256})}}
 if(rec.sound){input.sound={set:rec.sound.set??null,cues:[]};for(const [cue,fs] of Object.entries(rec.sound.cues)){const c={cue};for(const [fmt,f] of Object.entries(fs)){const d=join(stage,'audio',G);mkdirSync(d,{recursive:true});writeFileSync(join(d,cue+'.'+fmt),execFileSync('git',['-C',repo,'show','HEAD:'+f.path],{maxBuffer:64<<20}));c[fmt]=f.sha256}input.sound.cues.push(c)}if(rec.sound.replace)input.sound.replace=rec.sound.replace}
 const ip=join(stage,'approval.json');writeFileSync(ip,JSON.stringify(input));approve(ip,stage,{repo:wt});
 assert.equal(sha(readFileSync(join(apprDir,G+'.json'))),sha(execFileSync('git',['-C',repo,'show','HEAD:09_QA/UXE/approvals/'+G+'.json'])),'approval record restored byte-identical');
 rebuild();const again=snap();ev.again=again;
 for(const p of OUT)assert.equal(again[p],before[p],p+' must be byte-identical after re-approval');
 // 2. every approval withdrawn
 for(const g of games)unapprove(g,{repo:wt});rebuild();const none=snap();ev.none=none;
 const rt0=JSON.parse(readFileSync(join(wt,OUT[0]),'utf8'));assert.equal(rt0.games.length,0,'no binding left');
 const reg0=JSON.parse(readFileSync(join(wt,OUT[5]),'utf8'));assert.equal(reg0.summary.approved,0,'registry shows 0 approved');
 for(const p of [OUT[1],OUT[2]]){const t=readFileSync(join(wt,p),'utf8');assert.ok(!/assets\/experience\/|NEUROGENESIS\/experience\//.test(t),'no approved path left in '+p)}
 const left=execFileSync('git',['-C',wt,'ls-files','--others','--cached','--','04_PUZZLES/*/*/assets/experience','NEUROGENESIS/experience'],{encoding:'utf8'}).split('\n').filter(f=>f&&existsSync(join(wt,f)));
 assert.equal(left.length,0,'no approved file left on disk: '+left.slice(0,3).join(', '));
 ev.PASS=true;console.log(`UXE ROLLBACK: PASS — ${G}: unapprove removed binding+files+manifest entries; re-approval restored all ${OUT.length} outputs byte-identical; all ${games.length} approvals withdrawn → 0 bindings, 0 files, 0 manifest entries`);
}finally{if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify(ev,null,1));execFileSync('git',['-C',repo,'worktree','remove','--force',wt],{stdio:'ignore'})}
