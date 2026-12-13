// MINDLAB VI — Unified Experience Engine tests (node, no browser).
// Runtime guards, cue routing, resource limits, visual binding, intake of Work packages (built at test time
// from CURRENT repo assets — no candidate art or sound is stored in the repo), approval refusal/acceptance, and
// the 133-game registry.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync,mkdtempSync,existsSync,cpSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {decide,pickFormat,createExperience,ENGAGE_GAP_MS,MAX_GAMES_WARM,accepted} from '../03_APPLICATION/experience/experience.mjs';
import {verifyVisual,verifySingle,verifyAudio,approve,imageInfo,audioInfo} from '../TITAN/tools/experience-intake.mjs';

const root=new URL('../',import.meta.url).pathname;
const sha=b=>createHash('sha256').update(b).digest('hex');
let n=0;const pending=[];const t=(name,fn)=>{const r=fn();if(r?.then)pending.push(r.then(()=>console.log('ok',name)));else console.log('ok',++n,name);if(r?.then)n++};

// ---------------------------------------------------------------- runtime
const files=(cue)=>({wav:{path:`fixture/${cue}.wav`,sha256:'0'.repeat(64),bytes:1},opus:{path:`fixture/${cue}.opus`,sha256:'0'.repeat(64),bytes:1}});
const runtime={enabled:true,games:[
 {game:'pz_tan',kind:'puzzle',cues:{engage:files('engage'),settle:files('settle'),finish:files('finish')},visual:{board:{path:'fixture/board.webp'}}},
 {game:'pz_pclock',kind:'puzzle',cues:{engage:files('engage'),escapement:files('esc'),finish:files('finish')},replace:{engage:'escapement'},visual:{}},
 {game:'NG03',kind:'neurogenesis',cues:{entry:files('entry'),finish:files('finish')},visual:{}},
 {game:'pz_lock',kind:'puzzle',cues:{engage:files('engage')},visual:{}},{game:'pz_sudo',kind:'puzzle',cues:{engage:files('engage')},visual:{}},
 {game:'pz_river',kind:'puzzle',policy:'play',actions:{sail:'oar'},cues:{engage:files('engage'),settle:files('settle'),oar:files('oar'),finish:files('finish')},visual:{}},
 {game:'pz_scale',kind:'puzzle',policy:'play',actions:{weigh:'settle'},replace:{settle:'hinge'},cues:{engage:files('engage'),hinge:files('hinge'),finish:files('finish')},visual:{}},
 {game:'pz_tmap',kind:'puzzle',policy:'menu-only',cues:{entry:files('entry'),finish:files('finish')},visual:{}},
 {game:'dual',kind:'classic',policy:'classic-hooks',cues:{entry:files('entry'),finish:files('finish')},visual:{}}]};
function rig({settings={sound:true,effects:true},hidden=false}={}){
 let clock=1000;const played=[],made=[],released=[];
 const doc={hidden,createElement:()=>({canPlayType:t=>/opus/.test(t)?'probably':''}),addEventListener(){},defaultView:null};
 const makeAudio=src=>{const a={src,currentTime:0,paused:true,play(){played.push(src.split('/').pop());this.paused=false;return Promise.resolve()},pause(){this.paused=true},removeAttribute(){released.push(src)},load(){}};made.push(a);return a};
 const x=createExperience({runtime,doc,base:'https://h/',now:()=>clock,makeAudio,settings:()=>settings});
 return {x,played,made,released,tick:ms=>{clock+=ms},settings,doc};
}
const S=(o={})=>({enabled:true,bindings:{g:{cues:{engage:{},finish:{},entry:{}}}},muted:false,hidden:false,measuring:new Set(),last:new Map(),...o});
t('decide: not approved / disabled / muted / hidden / measurement',()=>{
 assert.equal(decide(S(),{game:'other',cue:'engage',at:0}).reason,'not-approved');
 assert.equal(decide(S({enabled:false}),{game:'g',cue:'engage',at:0}).reason,'disabled');
 assert.equal(decide(S({muted:true}),{game:'g',cue:'engage',at:0}).reason,'muted');
 assert.equal(decide(S({hidden:true}),{game:'g',cue:'engage',at:0}).reason,'hidden');
 assert.equal(decide(S({measuring:new Set(['g'])}),{game:'g',cue:'entry',at:0}).reason,'measurement-silence');
 assert.equal(decide(S(),{game:'g',cue:'settle',at:0}).reason,'cue-not-approved');
 assert.equal(decide(S(),{game:'g',cue:'engage',at:0}).cue,'engage');
});
t('decide: engage gap, settle replaces engage, finish once per completion',()=>{
 const last=new Map([['g',{engage:100,settle:-1e9,finishFor:'c1'}]]);
 assert.equal(decide(S({last}),{game:'g',cue:'engage',at:100+ENGAGE_GAP_MS-1}).reason,'engage-gap');
 assert.equal(decide(S({last}),{game:'g',cue:'engage',at:100+ENGAGE_GAP_MS}).cue,'engage');
 assert.equal(decide(S({last:new Map([['g',{settle:500}]])}),{game:'g',cue:'engage',at:550}).reason,'settle-replaces-engage');
 assert.equal(decide(S({last}),{game:'g',cue:'finish',at:0,completion:'c1'}).reason,'finish-once');
 assert.equal(decide(S({last}),{game:'g',cue:'finish',at:0,completion:'c2'}).cue,'finish');
});
t('pickFormat: Opus when declared, else WAV, else none (Safari without Ogg Opus → WAV)',()=>{
 assert.equal(pickFormat(t=>/opus/.test(t)?'probably':'maybe'),'opus');
 assert.equal(pickFormat(t=>/wav/.test(t)?'maybe':''),'wav');
 assert.equal(pickFormat(()=>''),null);
});
t('accepted(): explicit report decides; otherwise host snapshot changed; hint never a cue',()=>{
 for(const r of [true,{accepted:true},{ok:true,error:'x'}])assert.equal(accepted(r),true);
 for(const r of [false,undefined,null,{accepted:false},{ok:false},{},'yes',1])assert.equal(accepted(r),false);
 // drivers that do not report acceptance (legacy runtime: undefined; replay model: {state}) → host snapshot changed
 const a={schema:1,actions:[]},b={schema:1,actions:[{type:'toggle',i:0}]};
 assert.equal(accepted(undefined,a,b),true);assert.equal(accepted({state:b},a,b),true);
 assert.equal(accepted(undefined,a,{...a}),false);assert.equal(accepted({state:a},a,a),false);
 assert.equal(accepted({accepted:false},a,b),false);assert.equal(accepted(false,a,b),false);
 assert.equal(accepted(true,a,b,{type:'hint'}),false);assert.equal(accepted(undefined,a,b,{type:'hint'}),false);
});
t('puzzle: accepted action → engage, rejected → nothing; checkpoint only gives finish once',()=>{
 const r=rig();
 assert.equal(r.x.onAction('pz_tan',{type:'place'},true,null),'settle');          // nothing animating: settle INSTEAD of engage
 r.tick(200);assert.equal(r.x.onAction('pz_tan',{type:'place'},false,null),null);  // rejected: silent
 assert.equal(r.x.onCheckpoint('pz_tan',{event:undefined}),null);                  // checkpoints no longer play engage
 assert.equal(r.x.onCheckpoint('pz_tan',{denied:true}),null);
 assert.equal(r.x.onCheckpoint('pz_tan',{event:'stage'}),null);
 assert.equal(r.x.onCheckpoint('pz_tan',{event:'victory'}),'finish');
 assert.equal(r.x.onCheckpoint('pz_tan',{event:'victory'}),null);
 r.x.closePuzzle('pz_tan');assert.equal(r.x.onCheckpoint('pz_tan',{event:'victory'}),'finish');
 assert.equal(r.x.onAction('pz_rid',{type:'x'},true,null),null);                  // not approved: silent
});
t('named actions: pz_river sail → oar (any boat load), pz_scale weigh → hinge at rest (same for every tilt)',()=>{
 const r=rig();
 assert.equal(r.x.onAction('pz_river',{type:'sail',load:['a','b']},true,null),'oar');
 r.tick(200);assert.equal(r.x.onAction('pz_river',{type:'sail',load:[]},true,null),'oar');
 r.tick(200);assert.equal(r.x.onAction('pz_river',{type:'sail'},false,null),null);
 r.tick(200);assert.equal(r.x.onAction('pz_scale',{type:'weigh',left:[1],right:[2]},true,null),null);   // hinge plays at rest (next frame)
 return new Promise(res=>setTimeout(()=>{assert.ok(r.played.includes('hinge.opus'),'hinge at rest');assert.ok(!r.played.includes('engage.opus'));res()},60));
});
t('menu-only contract (37 games, audio=false in play): entry on open, finish on return; nothing during play',()=>{
 const r=rig();
 assert.equal(r.x.openPuzzle('pz_tmap'),'entry');
 assert.equal(r.x.onAction('pz_tmap',{type:'dig'},true,null),null);
 assert.equal(r.x.onCheckpoint('pz_tmap',{event:'victory'}),null);
 assert.equal(r.x.closePuzzle('pz_tmap'),'finish');
 assert.equal(r.x.openPuzzle('pz_tan'),null);                                       // 'play' policy: no menu cue
});
t('classic hooks: start → entry, end → finish once per round, same for every result; measurement silences',()=>{
 const r=rig();
 assert.equal(r.x.fromClassic('juggle','start'),false);                             // not approved: legacy sounds only
 assert.equal(r.x.fromClassic('dual','start'),true);r.x.beginMeasurement('dual');
 r.x.fromClassic('dual','start');                                                   // stray start during measurement: silent
 r.x.endMeasurement('dual');assert.equal(r.x.fromClassic('dual','end'),true);
 assert.deepEqual(r.played,['entry.opus','finish.opus']);
});
t('engage spacing and replacement (pz_pclock escapement)',()=>{
 const r=rig();
 assert.equal(r.x.onAction('pz_pclock',{type:'turn'},true,null),'escapement');r.tick(50);
 assert.equal(r.x.onAction('pz_pclock',{type:'turn'},true,null),null);r.tick(60);
 assert.equal(r.x.onAction('pz_pclock',{type:'turn'},true,null),'escapement');
});
t('mute, effects off and hidden page silence every cue',()=>{
 for(const s of [{sound:false,effects:true},{sound:true,effects:false}]){const r=rig({settings:s});assert.equal(r.x.onAction('pz_lock',{},true,null),null);assert.equal(r.played.length,0)}
 const r=rig({hidden:true});assert.equal(r.x.onAction('pz_lock',{},true,null),null);
});
t('PHOENIX III mapping: unapproved games keep shared sfx; entry per round; one finish per round for every grade',()=>{
 const r=rig();
 assert.equal(r.x.fromPhoenix('NG04','round-start'),false);
 assert.equal(r.x.fromPhoenix('NG03','select'),false);
 assert.equal(r.x.fromPhoenix('NG03','round-start'),true);
 assert.equal(r.x.fromPhoenix('NG03','correct'),true);
 assert.equal(r.x.fromPhoenix('NG03','wrong'),true);            // same round: suppressed, still handled
 r.x.fromPhoenix('NG03','round-start');r.x.fromPhoenix('NG03','wrong');
 assert.deepEqual(r.played,['entry.opus','finish.opus','entry.opus','finish.opus']);
 r.x.beginMeasurement('NG03');r.x.fromPhoenix('NG03','round-start');assert.equal(r.played.length,4);r.x.endMeasurement('NG03');
});
t('resource limit: cue media kept for at most MAX_GAMES_WARM games',()=>{
 const r=rig();for(const g of ['pz_lock','pz_sudo','pz_river']){r.x.onAction(g,{type:'x'},true,null);r.tick(200)}
 assert.equal(MAX_GAMES_WARM,2);assert.ok(r.released.some(s=>s.includes('engage')),'oldest game media released');
});
t('visual binding: approved roles become --uxe-<role> on the engine host; others are cleared',()=>{
 const r=rig();const props=new Map();const el={style:{setProperty:(k,v)=>props.set(k,v),removeProperty:k=>props.delete(k),[Symbol.iterator]:function*(){yield* props.keys()}},dataset:{}};
 assert.equal(r.x.applyVisual('pz_tan',el),1);assert.match(props.get('--uxe-board'),/fixture\/board\.webp/);assert.equal(el.dataset.uxe,'pz_tan');
 assert.equal(r.x.applyVisual('pz_rid',el),0);assert.equal(props.size,0);
});

// ---------------------------------------------------------------- intake (packages built now from CURRENT assets)
const tmp=mkdtempSync(join(tmpdir(),'uxe-'));
const art=['03_APPLICATION/ui/art/g5/W12_UI_VICTORY_LAUREL_SEAL.webp','03_APPLICATION/ui/art/g5/W12_UI_STAGE_CRYSTAL_BADGE.webp'].map(p=>readFileSync(join(root,p)));
function pkg(dir,{game='pz_tan',rev='R09',tamper=false,dropHandoff=false,badPx=false,traversal=false}={}){
 mkdirSync(dir,{recursive:true});const w=join(dir,'w');mkdirSync(join(w,'WEBP_RUNTIME'),{recursive:true});mkdirSync(join(w,'HANDOFF'),{recursive:true});
 const man=art.map((b,i)=>{const info=imageInfo(b);writeFileSync(join(w,'WEBP_RUNTIME',`L0${i+1}_part.webp`),b);return {asset:`L0${i+1}_part`,px:badPx&&i===0?[info.w+1,info.h]:[info.w,info.h],layer:i+1,alpha:[0,255],webp:sha(b)}});
 writeFileSync(join(w,'HANDOFF','ASSET_MANIFEST.json'),JSON.stringify(man));
 const lines=[];for(const part of ['HANDOFF','WEBP_RUNTIME'])for(const f of execFileSync('ls',[join(w,part)],{encoding:'utf8'}).split('\n').filter(Boolean))lines.push(`${sha(readFileSync(join(w,part,f)))}  ${part}/${f}`);
 if(tamper)lines[lines.length-1]='f'.repeat(64)+lines[lines.length-1].slice(64);
 writeFileSync(join(w,'SHA256.txt'),lines.join('\n')+'\n');
 const z=(part,src)=>execFileSync('zip',['-qjX',join(dir,`99_${game}_${rev}_${part}.zip`),...src]);
 z('SHA256',[join(w,'SHA256.txt')]);if(!dropHandoff)z('HANDOFF',[join(w,'HANDOFF','ASSET_MANIFEST.json')]);
 if(traversal)execFileSync('python3',['-I','-c',`import zipfile,sys\nz=zipfile.ZipFile(sys.argv[1],'w');z.writestr('../evil.webp',b'x');z.close()`,join(dir,`99_${game}_${rev}_WEBP_RUNTIME.zip`)]);
 else z('WEBP_RUNTIME',man.map(m=>join(w,'WEBP_RUNTIME',m.asset+'.webp')));
 return dir;
}
let k=0;const one=(o)=>verifyVisual(pkg(join(tmp,'v'+(++k)),o))[0];
t('intake visual: a complete package built from current art verifies',()=>{const r=one();assert.equal(r.status,'VERIFIED',r.reason);assert.equal(r.files.length,2);assert.ok(r.files.every(f=>f.alpha!==null&&f.size))});
t('intake visual: tampered sha → REJECTED_HASH',()=>assert.equal(one({tamper:true}).status,'REJECTED_HASH'));
t('intake visual: missing HANDOFF → INCOMPLETE',()=>assert.equal(one({dropHandoff:true}).status,'INCOMPLETE'));
t('intake visual: size disagreeing with manifest → REJECTED_FORMAT',()=>assert.equal(one({badPx:true}).status,'REJECTED_FORMAT'));
t('intake visual: unknown game → REJECTED_GAME',()=>assert.equal(one({game:'pz_nothere'}).status,'REJECTED_GAME'));
t('intake visual: path traversal → REJECTED_PATHS',()=>assert.equal(one({traversal:true}).status,'REJECTED_PATHS'));

// Shape B (single ZIP with folders) and library kinds, built from current art.
function single(dir,{id='pz_tan',name=null,kind='stage',tamper=false}={}){
 mkdirSync(dir,{recursive:true});const b=art[0],i=imageInfo(b);
 const man={[kind]:id,assets:[{id:'scene',webp:'WEBP_RUNTIME/scene.webp',png:'PNG_RGBA/scene.png',px:[i.w,i.h],alpha:[0,255],sha256:'0'.repeat(64)}],approval:'CENTRAL_REVIEW_REQUIRED'};
 const py=`import zipfile,hashlib,sys,json
z=zipfile.ZipFile(sys.argv[1],'w')
b=open(sys.argv[2],'rb').read();m=sys.argv[3].encode()
files={'HANDOFF/ASSET_MANIFEST.json':m,'WEBP_RUNTIME/scene.webp':b}
l=''.join(f"{hashlib.sha256(v).hexdigest() if not ${tamper?'True':'False'} or k!='WEBP_RUNTIME/scene.webp' else 'f'*64}  {k}\\n" for k,v in files.items())+('0'*64+'  PNG_RGBA/scene.png\\n')
z.writestr('SHA256/SHA256.txt',l)
[z.writestr(k,v) for k,v in files.items()]
z.close()`;
 const src=join(dir,'b.webp');writeFileSync(src,b);execFileSync('python3',['-I','-c',py,join(dir,`41_${name??id}.zip`),src,JSON.stringify(man)]);return dir}
t('intake shape B: single ZIP verifies; listed-but-absent PNG master recorded, not invented',()=>{const r=verifySingle(single(join(tmp,'s1')))[0];assert.equal(r.status,'VERIFIED',r.reason);assert.deepEqual(r.listedNotInArchive,{PNG_RGBA:1})});
t('intake shape B: tampered entry → REJECTED_HASH',()=>assert.equal(verifySingle(single(join(tmp,'s2'),{tamper:true}))[0].status,'REJECTED_HASH'));
t('intake character library: id is a character id, destination 05_G5_ART/characters on approval only',()=>{
 const d=single(join(tmp,'c1'),{id:'hero_noha',kind:'character'});const st=join(tmp,'cst');const r=verifySingle(d,{kind:'character',stage:st});assert.equal(r[0].status,'VERIFIED',r[0].reason);assert.equal(r[0].kind,'character');
 assert.equal(verifySingle(d)[0]?.status??'none','none');            // a character zip is never read as puzzle art
 const repo=join(tmp,'crepo');mkdirSync(join(repo,'09_QA/UXE/intake'),{recursive:true});writeFileSync(join(repo,'09_QA/UXE/intake/C.json'),JSON.stringify({records:r}));
 const rec=join(tmp,'crec.json');writeFileSync(rec,JSON.stringify({game:'hero_noha',library:'character',approvedBy:'owner',approvedAt:'2026-12-13T12:00:00Z',visual:{revision:'R01',roles:[{role:'portrait',asset:'scene',sha256:r[0].files[0].sha256}]}}));
 const out=approve(rec,st,{repo});assert.match(out.visual.roles.portrait.path,/^05_G5_ART\/characters\/hero_noha\/art\//);assert.ok(existsSync(join(repo,'09_QA/UXE/approvals/characters/hero_noha.json')));
});
t('intake: the real library 41–77 delivery (37 single ZIPs) all VERIFIED',()=>{const r=JSON.parse(readFileSync(join(root,'09_QA/UXE/intake/VISUAL_131220261230.json'),'utf8')).records;assert.equal(r.length,37);assert.ok(r.every(x=>x.status==='VERIFIED'))});
const wav=readFileSync(join(root,'04_PUZZLES/dragonwar1/004/assets/tap.wav'));const wi=audioInfo(wav);
const opus=Buffer.concat([Buffer.from('OggS'),Buffer.alloc(24),Buffer.from('OpusHead'),Buffer.from([1,1,0,0,0x80,0xbb,0,0,0,0,0])]);
function register(dir,{bad=false}={}){mkdirSync(join(dir,'pack','pz_tan'),{recursive:true});writeFileSync(join(dir,'pack','pz_tan','engage.wav'),wav);writeFileSync(join(dir,'pack','pz_tan','engage.opus'),opus);
 const h='game,title,cue,event,material,root_Hz,guard,source,rights,WAV,Opus,seconds,WAV_peak_dBFS,WAV_rms_dBFS,Opus_peak_dBFS,Opus_rms_dBFS,SHA256_WAV,SHA256_Opus';
 const row=['pz_tan','t','engage','e','m','300','after acceptance only','test','test','pz_tan/engage.wav','pz_tan/engage.opus',wi.seconds.toFixed(3),'-14','-30','-14','-30',sha(wav),bad?'0'.repeat(64):sha(opus)];
 writeFileSync(join(dir,'R.csv'),h+'\n'+row.join(',')+'\n');return dir}
t('intake audio: register + pack built from a current WAV verifies; header and duration checked',()=>{const d=register(join(tmp,'a1'));const r=verifyAudio(join(d,'R.csv'),{pack:join(d,'pack'),stage:join(d,'stage')});assert.equal(r.status,'VERIFIED',JSON.stringify(r.problems));assert.equal(r.items[0].binaries,'verified')});
t('intake audio: binary differing from register → REJECTED_REGISTER',()=>{const d=register(join(tmp,'a2'),{bad:true});assert.equal(verifyAudio(join(d,'R.csv'),{pack:join(d,'pack')}).status,'REJECTED_REGISTER')});
t('intake audio: the real Work register (236 cues, 96 games) is consistent',()=>{const r=JSON.parse(readFileSync(join(root,'09_QA/UXE/intake/AUDIO_131220260935.json'),'utf8'));assert.equal(r.status,'REGISTER_ONLY');assert.equal(r.cues,236);assert.equal(r.games,96);assert.equal(r.problemCount,0)});

// ---------------------------------------------------------------- approval: only with an owner record and verified fingerprints
t('approve: refuses without owner record; places verified files in the offline unit with one',()=>{
 const repo=join(tmp,'repo');mkdirSync(join(repo,'09_QA/UXE/intake'),{recursive:true});
 const d=pkg(join(tmp,'appr'),{rev:'R09'}),stage=join(tmp,'stage');const recs=verifyVisual(d,{stage});
 writeFileSync(join(repo,'09_QA/UXE/intake/V.json'),JSON.stringify({records:recs}));
 const f=recs[0].files[0];const rec=p=>{const x=join(tmp,'rec.json');writeFileSync(x,JSON.stringify(p));return x};
 const good={game:'pz_tan',approvedBy:'owner',approvedAt:'2026-12-13T12:00:00Z',visual:{revision:'R09',roles:[{role:'board',asset:f.asset,sha256:f.sha256}]}};
 assert.throws(()=>approve(rec({...good,approvedBy:'claude'}),stage,{repo}),/approvedBy/);
 assert.throws(()=>approve(rec({...good,visual:{revision:'R09',roles:[{role:'board',asset:f.asset,sha256:'1'.repeat(64)}]}}),stage,{repo}),/differs|VERIFIED/);
 const out=approve(rec(good),stage,{repo});
 assert.equal(out.visual.roles.board.sha256,f.sha256);assert.ok(existsSync(join(repo,out.visual.roles.board.path)));
 assert.match(out.visual.roles.board.path,/^04_PUZZLES\/dragonwar1\/\d{3}\/assets\/experience\/art\//);
});

// ---------------------------------------------------------------- registry and protected scope
t('registry: 133 unique games, 310 scoped cues, contracts, outputs current, nothing approved',()=>{
 execFileSync('node',[join(root,'TITAN/tools/experience-registry.mjs'),'--check']);
 const reg=JSON.parse(readFileSync(join(root,'09_QA/UXE/EXPERIENCE_REGISTRY.json'),'utf8'));
 assert.equal(reg.games.length,133);assert.deepEqual(reg.summary.byKind,{puzzle:77,neurogenesis:16,classic:40});
 assert.equal(reg.summary.scopeCues,310);assert.deepEqual(reg.summary.policies,{play:40,'menu-only':37,phoenix:16,'classic-hooks':40});assert.equal(reg.summary.soundTriggersNeedHook,0);
 assert.deepEqual(reg.games.find(g=>g.id==='pz_river').contract.actions,{sail:'oar'});assert.equal(reg.characters.expected,48);
 const routes=JSON.parse(readFileSync(join(root,'03_APPLICATION/content/routes.json'),'utf8')).puzzles.filter(p=>p.visibility==='normal').map(p=>p.id);
 for(const id of routes)assert.ok(reg.games.some(g=>g.id===id),id);
 const rt=JSON.parse(readFileSync(join(root,'03_APPLICATION/experience/runtime.json'),'utf8'));
 assert.equal(rt.games.length,reg.summary.approved);
 for(const g of rt.games)assert.ok(existsSync(join(root,'09_QA/UXE/approvals',g.game+'.json')),'runtime binding without approval: '+g.game);
});
t('offline units: brain pack includes NEUROGENESIS/experience/, engine packages walk assets/',()=>{
 assert.match(readFileSync(join(root,'TITAN/tools/build-world-offline-manifest.mjs'),'utf8'),/audio\\\/\|experience\\\/\|/);
 assert.match(readFileSync(join(root,'TITAN/tools/build-engine-packages.mjs'),'utf8'),/walkAssets/);
});
await Promise.all(pending);console.log(`UXE UNIT: ${n} PASS`);
