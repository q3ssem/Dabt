// MINDLAB VI — Unified Experience Engine: the registry of the 133 games and the runtime bindings.
// Reads only what the repository already holds (routes, package manifests, NEUROGENESIS pages and art indices,
// PHOENIX III manifest, G5 profiles and contracts, intake records, owner approvals) and writes:
//   09_QA/UXE/GAME_IDENTITY.json        — id, kind, title, world, offline unit (used by the intake tool)
//   09_QA/UXE/EXPERIENCE_REGISTRY.json  — per game: current art/sound, triggers, Work deliveries, readiness, budgets
//   03_APPLICATION/experience/runtime.json — APPROVED bindings only (the one file the app reads)
//   node TITAN/tools/experience-registry.mjs [--check]   (--check: fail if any output is stale or a rule is broken)
import {readFileSync,writeFileSync,existsSync,readdirSync,statSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join} from 'node:path';

const root=new URL('../../',import.meta.url).pathname;
const read=p=>readFileSync(join(root,p),'utf8'),json=p=>JSON.parse(read(p));
const sha=b=>createHash('sha256').update(b).digest('hex');
const check=process.argv.includes('--check');

// Budgets per game for NEW approved material (current assets are already accounted for in their packs).
export const BUDGET=Object.freeze({visualBytes:3_000_000,audioBytes:1_000_000,cueSeconds:2,maxCues:6});

const routes=json('03_APPLICATION/content/routes.json');
const pk=json('04_PUZZLES/PACKAGE_MANIFESTS.json').packages;
const pkgById=new Map(pk.map(p=>[p.id,p]));
const sectionOf=new Map();for(const s of routes.sections)for(const id of s.puzzleIds??[])if(!sectionOf.has(id))sectionOf.set(id,s.id);
const profiles=existsSync(join(root,'09_QA/G5/G5_PUZZLE_PROFILES.json'))?json('09_QA/G5/G5_PUZZLE_PROFILES.json'):{};
const ngHtml=read('NEUROGENESIS/index.html');
// Catalog artwork can precede the title. Match only inside the same card;
// disabled cognitive cards remain identities without becoming launch links.
const ng=[...ngHtml.matchAll(/<(a|span)\b[^>]*\bdata-game="(NG\d{2})"[^>]*>((?:(?!<\/\1>|<(?:a|span)\b[^>]*\bdata-game=)[\s\S])*?)<\/\1>/g)]
 .map(m=>({id:m[2],title:m[3].match(/<b>([^<]+)<\/b>/)?.[1].trim()}))
 .filter(g=>g.title);
const classic=[...ngHtml.matchAll(/<a class="game classic" data-classic="([a-z0-9_]+)"[^>]*>[\s\S]*?<b>([^<]+)<\/b>/g)].map(m=>({id:m[1],title:m[2].trim()}));
const phoenixSrc=read('NEUROGENESIS/phoenix-manifest.mjs');const PHOENIX=JSON.parse(phoenixSrc.slice(phoenixSrc.indexOf('Object.freeze(')+14,phoenixSrc.lastIndexOf(');')));

// Intake records and approvals.
const intakeDir=join(root,'09_QA/UXE/intake'),apprDir=join(root,'09_QA/UXE/approvals');
const intake=existsSync(intakeDir)?readdirSync(intakeDir).filter(f=>f.endsWith('.json')).sort().map(f=>({f,...JSON.parse(readFileSync(join(intakeDir,f),'utf8'))})):[];
const allRecs=intake.flatMap(x=>(x.records??[]).map(r=>({...r,intakeFile:x.f})));
const visualRecs=allRecs.filter(r=>r.kind==='visual'&&(r.library??'puzzle')==='puzzle');
const bgRecs=allRecs.filter(r=>r.library==='background'),charRecs=allRecs.filter(r=>r.kind==='character');
const audioRecs=intake.filter(x=>x.kind==='audio');
const scope=Object.fromEntries(intake.filter(x=>x.kind==='scope').flatMap(x=>x.items).map(g=>[g.game,g]));
const approvals=existsSync(apprDir)?Object.fromEntries(readdirSync(apprDir).filter(f=>f.endsWith('.json')).map(f=>{const a=JSON.parse(readFileSync(join(apprDir,f),'utf8'));return [a.game,a]})):{};

// Engine action → cue, observed at the shell (no engine change). From the acoustic register's events.
const ACTIONS={pz_river:{actions:{sail:'oar'}},pz_pclock:{actions:{bell:'bell'},replace:{engage:'escapement'}},pz_scale:{actions:{weigh:'settle'},replace:{settle:'hinge'}}};
const games=[];
for(const r of routes.puzzles.filter(p=>p.visibility==='normal')){
 const p=pkgById.get(r.id);if(!p)throw new Error('no package for '+r.id);
 const dir=p.entry.replace(/\/driver\.mjs$/,'');
 games.push({id:r.id,kind:'puzzle',title:r.title,world:sectionOf.get(r.id)??null,mechanic:profiles[r.id]?.mech??null,
  offlineUnit:{type:'engine-package',package:dir,experienceDir:dir+'/assets/experience',builder:'TITAN/tools/build-engine-packages.mjs'},
  current:{art:p.assets.filter(a=>/\.(webp|png|jpe?g|svg)$/i.test(a.path)).map(a=>({path:a.path,sha256:a.sha256,bytes:a.bytes})),audio:p.assets.filter(a=>/\.(ogg|mp3|m4a|wav|opus)$/i.test(a.path)).map(a=>({path:a.path,sha256:a.sha256,bytes:a.bytes}))},
  triggers:{engage:'shell host.dispatch wrapper (accepted action only)',settle:'end of the engine\'s own animations after an accepted action',finish:'host.onCheckpoint victory (once per completion)',entry:'puzzle opened from the menu (menu-only contract)'}});
}
for(const g of ng){
 const idx=existsSync(join(root,`NEUROGENESIS/art/${g.id}/index.json`))?json(`NEUROGENESIS/art/${g.id}/index.json`):null;
 games.push({id:g.id,kind:'neurogenesis',title:g.title,world:'brain',mechanic:null,
  offlineUnit:{type:'world-pack',world:'brain',experienceDir:'NEUROGENESIS/experience/'+g.id,builder:'TITAN/tools/build-world-offline-manifest.mjs'},
  current:{art:(idx?.assets??[]).map(a=>({path:`NEUROGENESIS/art/${g.id}/`+a.path,sha256:a.sha256,bytes:a.bytes,role:a.role})).concat(PHOENIX.covers?.[g.id]?[{path:'NEUROGENESIS/'+PHOENIX.covers[g.id],role:'cover'}]:[]),audio:Object.keys(PHOENIX.sfx??{}).map(ev=>({phoenixShared:ev}))},
  triggers:{entry:'PHOENIX III round-start (before the first stimulus)',finish:'PHOENIX III result (one cue for every grade)',engage:null,settle:null}});
}
for(const g of classic)games.push({id:g.id,kind:'classic',title:g.title,world:'brain',mechanic:null,
 offlineUnit:{type:'world-pack',world:'brain',experienceDir:'NEUROGENESIS/experience/'+g.id,builder:'TITAN/tools/build-world-offline-manifest.mjs'},
 current:{art:existsSync(join(root,`LEGACY_NEURO/ui/art/games/${g.id}.webp`))?[{path:`LEGACY_NEURO/ui/art/games/${g.id}.webp`,role:'card'}]:[],audio:[]},
 triggers:{entry:'classic-play.js: countdown() wrapper (before the first stimulus; none for no-countdown games)',finish:'classic-play.js: finish(r) wrapper (any result, same cue)',engage:null,settle:null}});

const ids=games.map(g=>g.id);if(new Set(ids).size!==ids.length)throw new Error('duplicate game id');
const problems=[];
// 2026-12-19: owner removed P63 (pz_aroot, «ممرات راعي الجذور») and added ساعي الريح (pz_wind): 133 games.
if(games.length!==133)problems.push(`expected 133 games, found ${games.length}`);

// Work deliveries → per game status.
for(const g of games){
 const vis=visualRecs.filter(r=>r.game===g.id).sort((a,b)=>(+b.revision.slice(1))-(+a.revision.slice(1)));
 const cues=audioRecs.flatMap(a=>a.items.filter(c=>c.game===g.id).map(c=>({...c,register:a.register,registerStatus:a.status})));
 const appr=approvals[g.id]??null;
 const sc=scope[g.id]??null;
 const bg=bgRecs.filter(r=>r.game===g.id);
 g.contract={policy:g.kind==='neurogenesis'?'phoenix':g.kind==='classic'?'classic-hooks':sc?.policy==='menu-only'?'menu-only':'play',
  scopeCues:sc?.cues??0,material:sc?.material??null,note:sc?.note??null,listeningReview:!!sc?.listeningReview,
  ...(ACTIONS[g.id]?{actions:ACTIONS[g.id].actions,replace:ACTIONS[g.id].replace}:{})};
 // Special cues: a replacement for engage is triggerable now; others need an engine event.
 const special=c=>({escapement:'replaces engage (action turn)',hinge:'replaces settle (action weigh)',bell:'action bell (accepted)',oar:'action sail (accepted, once per crossing)'})[c.cue]??null;
 g.work={
  visual:vis.length?{latest:vis[0].revision,status:vis[0].status,runtimeFiles:vis[0].files?.length??0,runtimeBytes:vis[0].runtimeBytes??null,intake:vis[0].intakeFile,history:vis.map(v=>v.revision+':'+v.status)}:null,
  sound:cues.length?{cues:cues.map(c=>({cue:c.cue,event:c.event,guard:c.guard,seconds:c.seconds,peakDbfs:c.peakDbfs,binaries:c.binaries,trigger:g.triggers[c.cue]??special(c)??'engine hook needed',files:c.files})),status:[...new Set(cues.map(c=>c.registerStatus))].join('+')}:null,
  background:g.kind==='puzzle'?{workshop:bg.length?bg.at(-1).status:'awaiting-delivery',role:'scene',note:'replaces the board background only (role scene); pieces, text and controls stay'}:null,
  approved:appr?{at:appr.approvedAt,visualRoles:Object.keys(appr.visual?.roles??{}),cues:Object.keys(appr.sound?.cues??{})}:null};
 const s=g.work.sound;
 g.readiness={
  art:appr?.visual?'approved':g.work.visual?.status==='VERIFIED'?'verified-awaiting-approval':g.work.visual?'received-'+g.work.visual.status.toLowerCase():'awaiting-delivery',
  sound:appr?.sound?'approved':s?(s.cues.every(c=>c.binaries==='verified')?'verified-awaiting-approval':'register-verified-binaries-pending'):g.contract.scopeCues?'scope-only-binaries-pending':'awaiting-delivery',
  soundTriggers:s?{ready:s.cues.filter(c=>!/hook needed/.test(c.trigger)).map(c=>c.cue),needHook:s.cues.filter(c=>/hook needed/.test(c.trigger)).map(c=>c.cue)}:null};
 // Budgets on what would ship.
 if(g.work.visual?.runtimeBytes>BUDGET.visualBytes)g.budgetWarning=`visual delivery ${g.work.visual.runtimeBytes} B > ${BUDGET.visualBytes} B`;
 if(s){if(s.cues.length>BUDGET.maxCues)problems.push(`${g.id}: ${s.cues.length} cues > ${BUDGET.maxCues}`);for(const c of s.cues)if(c.seconds>BUDGET.cueSeconds)problems.push(`${g.id}/${c.cue}: ${c.seconds}s > ${BUDGET.cueSeconds}s`)}
}

// Runtime bindings from approvals only; every file must exist with its fingerprint.
const runtimeGames=[];
for(const [id,a] of Object.entries(approvals).sort()){
 const g=games.find(x=>x.id===id);if(!g){problems.push('approval for unknown game '+id);continue}
 const b={game:id,kind:g.kind,cues:{},visual:{}};let bytes=0;
 const keep=f=>{const p=join(root,f.path);if(!existsSync(p)){problems.push(`${id}: approved file missing ${f.path}`);return null}const buf=readFileSync(p);if(sha(buf)!==f.sha256){problems.push(`${id}: approved file changed ${f.path}`);return null}bytes+=buf.length;return {path:f.path,sha256:f.sha256,bytes:buf.length}};
 for(const [role,f] of Object.entries(a.visual?.roles??{})){const k=keep(f);if(k)b.visual[role]=k}
 for(const [cue,fs] of Object.entries(a.sound?.cues??{})){b.cues[cue]={};for(const [fmt,f] of Object.entries(fs)){const k=keep(f);if(k)b.cues[cue][fmt]=k}}
 b.policy=g.contract.policy;if(g.contract.actions)b.actions=g.contract.actions;if(g.contract.replace)b.replace=g.contract.replace;if(a.sound?.replace)b.replace={...b.replace,...a.sound.replace};
 if(bytes>BUDGET.visualBytes+BUDGET.audioBytes)problems.push(`${id}: approved ${bytes} B over budget`);
 runtimeGames.push(b);
}
const runtime={schema:1,enabled:true,note:'Owner-approved bindings only. Generated by TITAN/tools/experience-registry.mjs; do not edit.',games:runtimeGames};
const identity={schema:1,count:games.length,games:games.map(g=>({id:g.id,kind:g.kind,title:g.title,world:g.world,offlineUnit:g.offlineUnit}))};
const summary={total:games.length,byKind:Object.fromEntries(['puzzle','neurogenesis','classic'].map(k=>[k,games.filter(g=>g.kind===k).length])),
 art:Object.fromEntries([...new Set(games.map(g=>g.readiness.art))].map(k=>[k,games.filter(g=>g.readiness.art===k).length])),
 sound:Object.fromEntries([...new Set(games.map(g=>g.readiness.sound))].map(k=>[k,games.filter(g=>g.readiness.sound===k).length])),
 soundTriggersReady:games.reduce((n,g)=>n+(g.readiness.soundTriggers?.ready.length??0),0),soundTriggersNeedHook:games.reduce((n,g)=>n+(g.readiness.soundTriggers?.needHook.length??0),0),
 scopeCues:games.reduce((n,g)=>n+g.contract.scopeCues,0),policies:Object.fromEntries([...new Set(games.map(g=>g.contract.policy))].map(k=>[k,games.filter(g=>g.contract.policy===k).length])),
 approved:runtimeGames.length};
const apprChar=existsSync(join(apprDir,'characters'))?readdirSync(join(apprDir,'characters')).filter(f=>f.endsWith('.json')).map(f=>JSON.parse(readFileSync(join(apprDir,'characters',f),'utf8'))):[];
const characters={expected:48,destination:'05_G5_ART/characters/<id>/ (on demand; not in the boot generation)',received:[...new Set(charRecs.map(r=>r.game))].length,verified:charRecs.filter(r=>r.status==='VERIFIED').length,approved:apprChar.map(a=>a.game),
 note:'shared library from the parallel workshop; a game uses a character only through its own approved binding'};
const registry={schema:1,budget:BUDGET,summary,characters,games};
if(problems.length){console.error(problems.join('\n'));process.exit(1)}

const outputs=[['09_QA/UXE/GAME_IDENTITY.json',identity],['09_QA/UXE/EXPERIENCE_REGISTRY.json',registry],['03_APPLICATION/experience/runtime.json',runtime]];
let stale=[];
for(const [p,o] of outputs){const t=JSON.stringify(o,null,1)+'\n';const f=join(root,p);if(check){if(!existsSync(f)||readFileSync(f,'utf8')!==t)stale.push(p)}else{mkdirSync(join(f,'..'),{recursive:true});writeFileSync(f,t)}}
if(stale.length){console.error('stale: '+stale.join(', ')+' — run node TITAN/tools/experience-registry.mjs');process.exit(1)}
console.log(JSON.stringify(summary));
