// MINDLAB VI — UXE rollback, end to end, in a throw-away git worktree of HEAD:
//  approve (visual board + engage/finish cues built from CURRENT repo assets, never candidates) → full rebuild →
//  the files are in the engine package manifest, the offline manifests and the runtime binding → unapprove →
//  full rebuild → runtime.json, PACKAGE_MANIFESTS.json, WORLD_OFFLINE_MANIFEST.json, GENERATION_MANIFEST.json and
//  sw.js are byte-identical to the original HEAD. Writes the evidence to argv[2] (optional).
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync,mkdtempSync,existsSync,rmSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
const repo=new URL('../',import.meta.url).pathname;
const sha=b=>createHash('sha256').update(b).digest('hex');
const OUT=['03_APPLICATION/experience/runtime.json','04_PUZZLES/PACKAGE_MANIFESTS.json','03_APPLICATION/content/WORLD_OFFLINE_MANIFEST.json','GENERATION_MANIFEST.json','sw.js','09_QA/UXE/EXPERIENCE_REGISTRY.json'];
const wt=mkdtempSync(join(tmpdir(),'uxe-rb-'));rmSync(wt,{recursive:true});
execFileSync('git',['-C',repo,'worktree','add','--detach',wt,'HEAD'],{stdio:'ignore'});
const run=(...a)=>execFileSync('node',a,{cwd:wt,stdio:['ignore','pipe','pipe']}).toString();
const rebuild=()=>{run('TITAN/tools/build-engine-packages.mjs');run('TITAN/tools/experience-registry.mjs');execFileSync('git',['-C',wt,'add','-A'],{stdio:'ignore'});run('TITAN/tools/build-world-offline-manifest.mjs');run('TITAN/tools/build-generation.mjs')};
const snap=()=>Object.fromEntries(OUT.map(p=>[p,sha(readFileSync(join(wt,p)))]));
const ev={};
try{
 rebuild();execFileSync('git',['-C',wt,'add','-A'],{stdio:'ignore'});const before=snap();ev.before=before;
 // Fixture delivery from current repo assets, verified by the real intake, approved with an owner record.
 const {verifyVisual,verifyAudio,approve,unapprove}=await import(join(wt,'TITAN/tools/experience-intake.mjs'));
 const fx=mkdtempSync(join(tmpdir(),'uxe-fx-')),w=join(fx,'w');mkdirSync(join(w,'WEBP_RUNTIME'),{recursive:true});mkdirSync(join(w,'HANDOFF'));
 const art=readFileSync(join(wt,'03_APPLICATION/ui/art/g5/W12_UI_STAGE_CRYSTAL_BADGE.webp'));writeFileSync(join(w,'WEBP_RUNTIME','L01_board.webp'),art);
 const {imageInfo}=await import(join(wt,'TITAN/tools/experience-intake.mjs'));const ii=imageInfo(art);
 writeFileSync(join(w,'HANDOFF','ASSET_MANIFEST.json'),JSON.stringify([{asset:'L01_board',px:[ii.w,ii.h],alpha:[0,255],webp:sha(art)}]));
 writeFileSync(join(w,'SHA256.txt'),`${sha(readFileSync(join(w,'HANDOFF','ASSET_MANIFEST.json')))}  HANDOFF/ASSET_MANIFEST.json\n${sha(art)}  WEBP_RUNTIME/L01_board.webp\n`);
 for(const [part,files] of [['SHA256',['SHA256.txt']],['HANDOFF',['HANDOFF/ASSET_MANIFEST.json']],['WEBP_RUNTIME',['WEBP_RUNTIME/L01_board.webp']]])execFileSync('zip',['-qjX',join(fx,`77_pz_lights_R09_${part}.zip`),...files.map(f=>join(w,f))]);
 const stage=join(fx,'stage');const vr=verifyVisual(fx,{stage});assert.equal(vr[0].status,'VERIFIED');
 const wav=readFileSync(join(wt,'04_PUZZLES/dragonwar1/004/assets/tap.wav')),fin=readFileSync(join(wt,'04_PUZZLES/dragonwar1/004/assets/success.wav'));
 mkdirSync(join(stage,'audio','pz_lights'),{recursive:true});writeFileSync(join(stage,'audio','pz_lights','engage.wav'),wav);writeFileSync(join(stage,'audio','pz_lights','finish.wav'),fin);
 mkdirSync(join(wt,'09_QA/UXE/intake'),{recursive:true});
 writeFileSync(join(wt,'09_QA/UXE/intake/ZZ_ROLLBACK_FIXTURE.json'),JSON.stringify({records:vr}));
 writeFileSync(join(wt,'09_QA/UXE/intake/ZZ_ROLLBACK_FIXTURE_AUDIO.json'),JSON.stringify({kind:'audio',status:'VERIFIED',register:'fixture',items:[{game:'pz_lights',cue:'engage',files:{wav:{sha256:sha(wav)},opus:{sha256:'-'}}},{game:'pz_lights',cue:'finish',files:{wav:{sha256:sha(fin)},opus:{sha256:'-'}}}]}));
 const rec=join(fx,'approval.json');writeFileSync(rec,JSON.stringify({game:'pz_lights',approvedBy:'owner',approvedAt:'2026-12-13T12:00:00Z',reference:'rollback test fixture',
  visual:{revision:'R09',roles:[{role:'board',asset:'L01_board',sha256:sha(art)}]},sound:{cues:[{cue:'engage',wav:sha(wav)},{cue:'finish',wav:sha(fin)}]}}));
 const placed=approve(rec,stage,{repo:wt});ev.placed=placed;
 rebuild();const during=snap();ev.during=during;
 const rt=JSON.parse(readFileSync(join(wt,OUT[0]),'utf8'));assert.equal(rt.games.length,1);assert.equal(rt.games[0].game,'pz_lights');
 const pk=readFileSync(join(wt,OUT[1]),'utf8');assert.ok(pk.includes(placed.visual.roles.board.path),'engine package manifest lists the approved art');
 assert.ok(pk.includes(placed.sound.cues.engage.wav.path),'engine package manifest lists the approved cue');
 for(const p of [OUT[0],OUT[1],OUT[3],OUT[4]])assert.notEqual(during[p],before[p],p+' should change while approved');
 assert.equal(during[OUT[2]],before[OUT[2]],'a library puzzle ships in its engine package, not in a world pack');
 // Rollback
 ev.unapproved=unapprove('pz_lights',{repo:wt});
 rmSync(join(wt,'09_QA/UXE/intake/ZZ_ROLLBACK_FIXTURE.json'));rmSync(join(wt,'09_QA/UXE/intake/ZZ_ROLLBACK_FIXTURE_AUDIO.json'));
 rebuild();const after=snap();ev.after=after;
 for(const p of OUT)assert.equal(after[p],before[p],p+' must be byte-identical after rollback');
 assert.ok(!existsSync(join(wt,placed.visual.roles.board.path)),'approved art removed');
 ev.PASS=true;console.log('UXE ROLLBACK: PASS — approve changed 4 outputs (runtime, engine package manifest, generation, sw); rollback restored all',OUT.length,'byte-identical');
}finally{if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify(ev,null,1));execFileSync('git',['-C',repo,'worktree','remove','--force',wt],{stdio:'ignore'})}
