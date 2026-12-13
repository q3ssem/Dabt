// MINDLAB VI — Unified Experience Engine: intake of Work deliveries (art, motion assets, sound).
// Builds on intake-check.mjs (SHA-256 before opening, path-traversal refusal) for the delivery shapes Work uses
// today. Verifying and staging never touch a shipped path; only `approve`, with an owner approval record that
// names the exact verified fingerprints, places files in the game's existing offline unit.
//
//   node TITAN/tools/experience-intake.mjs visual  --dir <folder of NN_<game>_Rxx_{WEBP_RUNTIME,PNG_RGBA,SHA256,HANDOFF,MOTION_ASSETS}.zip>
//                                                   [--stage <dir>] [--out 09_QA/UXE/intake]
//   node TITAN/tools/experience-intake.mjs visual  --kind background|character --dir <folder of NN_<id>.zip> [--stage <dir>]
//   node TITAN/tools/experience-intake.mjs audio   --register ACOUSTIC_REGISTER.csv [--pack <folder|zip>] [--stage <dir>]
//   node TITAN/tools/experience-intake.mjs approve --record <approval.json> --stage <dir>
//   node TITAN/tools/experience-intake.mjs unapprove --game <id>        (rollback, then rebuild as usual)
// Rebuild order after approve/unapprove: build-engine-packages → experience-registry → build-world-offline-manifest
// (after git add) → build-generation.
//
// Statuses (per game): VERIFIED · INCOMPLETE (a part missing) · REJECTED_HASH · REJECTED_PATHS · REJECTED_GAME
// (not one of the 133) · REJECTED_SUPERSEDED (older than an approved revision) · REJECTED_MANIFEST ·
// REJECTED_FORMAT (dimensions/alpha/header disagree with the manifest) · REGISTER_ONLY (sound metadata verified,
// binaries not received).
import {readFileSync,writeFileSync,existsSync,mkdirSync,readdirSync,statSync,copyFileSync,rmSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {join,basename,dirname} from 'node:path';

const root=new URL('../../',import.meta.url).pathname;
const argv=process.argv.slice(2),cmd=argv[0];
const arg=(k,d)=>{const i=argv.indexOf(k);return i>0?argv[i+1]:d};
const sha=b=>createHash('sha256').update(b).digest('hex');
const HEX=/^[a-f0-9]{64}$/;
export const IDENTITY=JSON.parse(readFileSync(join(root,'09_QA/UXE/GAME_IDENTITY.json'),'utf8'));
const known=new Set(IDENTITY.games.map(g=>g.id));
const approvedDir=join(root,'09_QA/UXE/approvals');
const outDir=arg('--out',join(root,'09_QA/UXE/intake'));

const zipList=f=>execFileSync('unzip',['-Z1',f],{encoding:'utf8',maxBuffer:64<<20}).split('\n').filter(Boolean).filter(e=>!e.endsWith('/'));
const zipRead=(f,e)=>execFileSync('unzip',['-p',f,e],{maxBuffer:256<<20,stdio:['ignore','pipe','ignore']});
const unsafe=e=>e.startsWith('/')||e.includes('\\')||e.split('/').includes('..')||/^[a-z]:/i.test(e);
const revNum=r=>+(/R(\d+)/.exec(r??'')?.[1]??0);
function approvedRevision(game){const p=join(approvedDir,game+'.json');if(!existsSync(p))return 0;try{return revNum(JSON.parse(readFileSync(p,'utf8')).visual?.revision)}catch{return 0}}

// Image headers, read without decoding (no third-party code): size and whether an alpha channel exists.
export function imageInfo(b){
 if(b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))){const ct=b[25];return {type:'png',w:b.readUInt32BE(16),h:b.readUInt32BE(20),alpha:ct===4||ct===6}}
 if(b.toString('ascii',0,4)==='RIFF'&&b.toString('ascii',8,12)==='WEBP'){
  const c=b.toString('ascii',12,16);
  if(c==='VP8X')return {type:'webp',w:1+b.readUIntLE(24,3),h:1+b.readUIntLE(27,3),alpha:!!(b[20]&0x10)};
  if(c==='VP8L'){const v=b.readUInt32LE(21);return {type:'webp',w:1+(v&0x3fff),h:1+((v>>14)&0x3fff),alpha:!!((v>>28)&1)}}
  if(c==='VP8 ')return {type:'webp',w:b.readUInt16LE(26)&0x3fff,h:b.readUInt16LE(28)&0x3fff,alpha:false};
 }
 return null;
}
// Audio headers: WAV (PCM fmt chunk → rate, channels, bits, duration) and Ogg Opus (OpusHead).
export function audioInfo(b){
 if(b.toString('ascii',0,4)==='RIFF'&&b.toString('ascii',8,12)==='WAVE'){
  let o=12,fmt=null,data=0;while(o+8<=b.length){const id=b.toString('ascii',o,o+4),n=b.readUInt32LE(o+4);if(id==='fmt ')fmt={ch:b.readUInt16LE(o+10),rate:b.readUInt32LE(o+12),bits:b.readUInt16LE(o+22)};if(id==='data')data=n;o+=8+n+(n&1)}
  if(!fmt)return null;return {type:'wav',...fmt,seconds:data/(fmt.rate*fmt.ch*fmt.bits/8)};
 }
 if(b.toString('ascii',0,4)==='OggS'&&b.indexOf('OpusHead')>0&&b.indexOf('OpusHead')<64)return {type:'opus',ch:b[b.indexOf('OpusHead')+9]};
 return null;
}

// ---------------------------------------------------------------- visual packages
const PART=/^(\d+)_(pz_[a-z0-9_]+|NG\d{2}|[a-z][a-z0-9_]*)_(R\d+)_(WEBP_RUNTIME|PNG_RGBA|SHA256|HANDOFF|MOTION_ASSETS)\.zip$/;
export function verifyVisual(dir,{stage=null}={}){
 const groups=new Map();
 for(const n of readdirSync(dir).sort()){const m=PART.exec(n);if(!m)continue;const k=m[2]+' '+m[3];if(!groups.has(k))groups.set(k,{game:m[2],revision:m[3],order:+m[1],parts:{}});groups.get(k).parts[m[4]]=join(dir,n)}
 const out=[];
 for(const g of groups.values()){
  const rec={kind:'visual',game:g.game,revision:g.revision,order:g.order,parts:Object.fromEntries(Object.entries(g.parts).map(([k,p])=>[k,{file:basename(p),bytes:statSync(p).size,sha256:sha(readFileSync(p))}]))};
  const done=(status,reason,extra={})=>{out.push({...rec,status,reason,...extra});return null};
  if(!known.has(g.game)){done('REJECTED_GAME','not one of the 133 game ids');continue}
  if(revNum(g.revision)<approvedRevision(g.game)){done('REJECTED_SUPERSEDED',`older than approved R${approvedRevision(g.game)}`);continue}
  const missing=['SHA256','HANDOFF','WEBP_RUNTIME'].filter(p=>!g.parts[p]);
  if(missing.length){done('INCOMPLETE','missing parts: '+missing.join(', '),{missing});continue}
  let entries={};try{for(const [part,f] of Object.entries(g.parts))entries[part]=zipList(f)}catch{done('REJECTED_ZIP','unreadable ZIP');continue}
  const bad=Object.values(entries).flat().filter(unsafe);if(bad.length){done('REJECTED_PATHS','unsafe entry paths',{unsafe:bad.slice(0,10)});continue}
  // SHA256.txt is the only list of truth: "<hex>  <PART>/<name>"
  const listed=new Map();for(const line of zipRead(g.parts.SHA256,entries.SHA256.find(e=>/SHA256\.txt$/i.test(e))??'SHA256.txt').toString('utf8').split('\n')){const m=/^([a-f0-9]{64})\s+\*?(.+)$/.exec(line.trim());if(m)listed.set(m[2].trim(),m[1])}
  if(!listed.size){done('REJECTED_MANIFEST','SHA256.txt missing or empty');continue}
  const mismatch=[],checked=[],bytesByPart={};
  for(const [part,f] of Object.entries(g.parts)){if(part==='SHA256')continue;for(const e of entries[part]){const key=part+'/'+e,want=listed.get(key);const b=zipRead(f,e);bytesByPart[part]=(bytesByPart[part]??0)+b.length;if(!want){mismatch.push({entry:key,why:'not listed in SHA256.txt'});continue}if(sha(b)!==want)mismatch.push({entry:key,why:'sha256 differs'});else checked.push(key)}}
  const unlisted=[...listed.keys()].filter(k=>Object.keys(g.parts).includes(k.split('/')[0])&&!checked.includes(k)&&!mismatch.some(m=>m.entry===k));
  if(mismatch.length){done('REJECTED_HASH',mismatch.length+' entries do not match SHA256.txt',{mismatch:mismatch.slice(0,20)});continue}
  let manifest,geometry=null,provenance=null;
  try{manifest=JSON.parse(zipRead(g.parts.HANDOFF,'ASSET_MANIFEST.json').toString('utf8'))}catch{done('REJECTED_MANIFEST','HANDOFF/ASSET_MANIFEST.json unreadable');continue}
  try{geometry=JSON.parse(zipRead(g.parts.HANDOFF,'GEOMETRY_AND_PIVOTS.json').toString('utf8'))}catch{}
  try{provenance=JSON.parse(zipRead(g.parts.HANDOFF,'ART_PROVENANCE.json').toString('utf8'))}catch{}
  const files=[],format=[];
  for(const a of manifest){
   const e=a.asset+'.webp';if(!entries.WEBP_RUNTIME.includes(e)){format.push({asset:a.asset,why:'runtime WebP missing'});continue}
   const b=zipRead(g.parts.WEBP_RUNTIME,e),h=sha(b),info=imageInfo(b);
   if(a.webp&&a.webp!==h)format.push({asset:a.asset,why:'ASSET_MANIFEST webp sha256 differs'});
   if(!info||info.type!=='webp')format.push({asset:a.asset,why:'not a WebP'});
   else if(a.px&&(info.w!==a.px[0]||info.h!==a.px[1]))format.push({asset:a.asset,why:`size ${info.w}x${info.h} != manifest ${a.px.join('x')}`});
   else if(a.alpha&&a.alpha[0]<255&&!info.alpha)format.push({asset:a.asset,why:'manifest says transparent; WebP has no alpha'});
   const pivot=geometry?.assets?.[a.asset.replace(/^L\d+_/,'')]?.pivot??null;
   files.push({asset:a.asset,layer:a.layer??null,path:'WEBP_RUNTIME/'+e,bytes:b.length,sha256:h,size:info?[info.w,info.h]:null,alpha:info?.alpha??null,pngSha256:a.png??null,pivot});
   if(stage&&!format.length){const d=join(stage,g.game,g.revision);mkdirSync(d,{recursive:true});writeFileSync(join(d,e),b)}
  }
  if(format.length){done('REJECTED_FORMAT',format.length+' assets disagree with the manifest',{format});continue}
  out.push({...rec,status:'VERIFIED',reason:'every entry matches SHA256.txt; runtime WebP size/alpha match ASSET_MANIFEST',
   counts:{listed:listed.size,checked:checked.length,unlistedNotDelivered:unlisted.length,runtime:files.length},bytes:bytesByPart,
   runtimeBytes:files.reduce((s,f)=>s+f.bytes,0),files,screen:geometry?.screen??null,provenance:provenance?{generator:provenance.generator??null,processing:provenance.processing??null}:null,staged:!!stage});
 }
 return out;
}

// Shape B (library 41–77 delivery): one ZIP per puzzle, NN_<game>.zip, with folders SHA256/ HANDOFF/ WEBP_RUNTIME/
// (+ PNG_RGBA/ MOTION_ASSETS/ PREVIEWS/). ASSET_MANIFEST {stage, assets:[{id,png,webp,px,sha256(of PNG),alpha}],
// approval}. Every entry present must match SHA256/SHA256.txt; listed-but-absent entries are recorded, not invented.
const SINGLE=/^(\d+)_(pz_[a-z0-9_]+)\.zip$/,LIB=/^(\d+)_([a-z][a-z0-9_]{1,40})\.zip$/;
// kind: 'puzzle' (default: art for one of the 133 games) · 'background' (the scene of one puzzle, from the background
// workshop) · 'character' (the shared library; id = character id, destination 05_G5_ART/characters/<id>/).
export function verifySingle(dir,{stage=null,kind='puzzle'}={}){
 const out=[];
 for(const n of readdirSync(dir).sort()){
  const m=(kind==='character'?LIB:SINGLE).exec(n);if(!m)continue;const f=join(dir,n),game=m[2];
  const rec={kind:kind==='character'?'character':'visual',library:kind,shape:'single-zip',game,revision:'R01',order:+m[1],parts:{ZIP:{file:n,bytes:statSync(f).size,sha256:sha(readFileSync(f))}}};
  const done=(status,reason,extra={})=>out.push({...rec,status,reason,...extra});
  if(kind!=='character'&&!known.has(game)){done('REJECTED_GAME','not one of the 133 game ids');continue}
  let entries;try{entries=zipList(f)}catch{done('REJECTED_ZIP','unreadable ZIP');continue}
  if(entries.some(unsafe)){done('REJECTED_PATHS','unsafe entry paths',{unsafe:entries.filter(unsafe).slice(0,10)});continue}
  const shaEntry=entries.find(e=>/^SHA256\/SHA256\.txt$/.test(e));if(!shaEntry){done('INCOMPLETE','SHA256/SHA256.txt missing');continue}
  const listed=new Map();for(const line of zipRead(f,shaEntry).toString('utf8').split('\n')){const x=/^([a-f0-9]{64})\s+\*?(.+)$/.exec(line.trim());if(x)listed.set(x[2].trim(),x[1])}
  const mismatch=[],checked=[];
  for(const e of entries){if(e===shaEntry)continue;const want=listed.get(e);const b=zipRead(f,e);if(!want){mismatch.push({entry:e,why:'not listed in SHA256.txt'});continue}if(sha(b)!==want)mismatch.push({entry:e,why:'sha256 differs'});else checked.push(e)}
  if(mismatch.length){done('REJECTED_HASH',mismatch.length+' entries do not match SHA256.txt',{mismatch:mismatch.slice(0,20)});continue}
  if(!entries.includes('HANDOFF/ASSET_MANIFEST.json')){done('INCOMPLETE','HANDOFF/ASSET_MANIFEST.json missing');continue}
  let man;try{man=JSON.parse(zipRead(f,'HANDOFF/ASSET_MANIFEST.json').toString('utf8'))}catch{done('REJECTED_MANIFEST','ASSET_MANIFEST.json unreadable');continue}
  if((man.stage??man.character??man.id)!==game){done('REJECTED_MANIFEST',`manifest id ${man.stage??man.character??man.id} != ${game}`);continue}
  let geometry=null;try{geometry=JSON.parse(zipRead(f,'HANDOFF/GEOMETRY_AND_PIVOTS.json').toString('utf8'))}catch{}
  const files=[],format=[];
  for(const a of man.assets??[]){
   if(!entries.includes(a.webp)){format.push({asset:a.id,why:'runtime WebP missing'});continue}
   const b=zipRead(f,a.webp),info=imageInfo(b);
   if(!info||info.type!=='webp')format.push({asset:a.id,why:'not a WebP'});
   else if(a.px&&(info.w!==a.px[0]||info.h!==a.px[1]))format.push({asset:a.id,why:`size ${info.w}x${info.h} != manifest ${a.px.join('x')}`});
   else if(a.alpha&&a.alpha[0]<255&&!info.alpha)format.push({asset:a.id,why:'manifest says transparent; WebP has no alpha'});
   if(entries.includes(a.png)&&sha(zipRead(f,a.png))!==a.sha256)format.push({asset:a.id,why:'PNG master sha256 differs from manifest'});
   files.push({asset:a.id,purpose:a.purpose??null,path:a.webp,bytes:b.length,sha256:sha(b),size:info?[info.w,info.h]:null,alpha:info?.alpha??null,pngSha256:a.sha256??null,placements:a.placement?.length??0,pivot:geometry?.assets?.[a.id]?.pivot??null});
   if(stage&&info){const d=join(stage,game,'R01');mkdirSync(d,{recursive:true});writeFileSync(join(d,basename(a.webp)),b)}
  }
  if(format.length){done('REJECTED_FORMAT',format.length+' assets disagree with the manifest',{format});continue}
  const notDelivered=[...listed.keys()].filter(k=>!entries.includes(k));
  out.push({...rec,status:'VERIFIED',reason:'every present entry matches SHA256.txt; runtime WebP size/alpha match ASSET_MANIFEST',
   approvalField:man.approval??null,counts:{listed:listed.size,checked:checked.length,listedNotInArchive:notDelivered.length,runtime:files.length},
   listedNotInArchive:notDelivered.map(k=>k.split('/')[0]).reduce((a,k)=>(a[k]=(a[k]??0)+1,a),{}),
   runtimeBytes:files.reduce((s,x)=>s+x.bytes,0),files,screen:geometry?.screen??null,staged:!!stage});
 }
 return out;
}

// ---------------------------------------------------------------- sound register (+ optional pack)
const CUE_SET=new Set(['entry','engage','settle','finish','escapement','bell','oar','hinge']);
function parseCsv(t){const rows=[];let row=[],f='',q=false;for(let i=0;i<t.length;i++){const c=t[i];if(q){if(c==='"'&&t[i+1]==='"'){f+='"';i++}else if(c==='"')q=false;else f+=c}else if(c==='"')q=true;else if(c===','){row.push(f);f=''}else if(c==='\n'){row.push(f.replace(/\r$/,''));rows.push(row);row=[];f=''}else f+=c}if(f||row.length){row.push(f);rows.push(row)}const [h,...r]=rows;return r.filter(x=>x.length>1).map(x=>Object.fromEntries(h.map((k,i)=>[k.replace(/^\uFEFF/,''),x[i]??''])))}
export function verifyAudio(registerPath,{pack=null,stage=null}={}){
 const text=readFileSync(registerPath,'utf8'),rows=parseCsv(text);
 const problems=[],cues=[];
 const packFile=p=>{if(!pack)return null;if(statSync(pack).isDirectory()){const f=join(pack,p);return existsSync(f)?readFileSync(f):null}try{const e=zipList(pack).find(e=>e.endsWith('/'+p)||e===p);return e?zipRead(pack,e):null}catch{return null}};
 for(const r of rows){
  const id=`${r.game}/${r.cue}`;
  if(!known.has(r.game))problems.push({cue:id,why:'unknown game id'});
  if(!CUE_SET.has(r.cue))problems.push({cue:id,why:'unknown cue name'});
  if(!r.guard?.trim())problems.push({cue:id,why:'no guard'});
  for(const k of ['SHA256_WAV','SHA256_Opus'])if(!HEX.test(r[k]??''))problems.push({cue:id,why:k+' not a sha256'});
  for(const k of ['WAV','Opus'])if(unsafe(r[k]??'')||!r[k]?.startsWith(r.game+'/'))problems.push({cue:id,why:k+' path outside the game folder'});
  const secs=+r.seconds;if(!(secs>0&&secs<=2))problems.push({cue:id,why:'duration outside 0–2 s'});
  if(+r.WAV_peak_dBFS>-1)problems.push({cue:id,why:'WAV peak above -1 dBFS'});
  const c={game:r.game,cue:r.cue,event:r.event,material:r.material,guard:r.guard,seconds:secs,peakDbfs:+r.WAV_peak_dBFS,rmsDbfs:+r.WAV_rms_dBFS,rights:r.rights,source:r.source,
   files:{wav:{path:r.WAV,sha256:r.SHA256_WAV},opus:{path:r.Opus,sha256:r.SHA256_Opus}},binaries:pack?'missing':'not-received'};
  if(pack){
   const w=packFile(r.WAV),o=packFile(r.Opus);
   if(w&&o){const wi=audioInfo(w),oi=audioInfo(o);
    if(sha(w)!==r.SHA256_WAV||sha(o)!==r.SHA256_Opus)problems.push({cue:id,why:'binary sha256 differs from register'});
    else if(!wi||wi.type!=='wav'||Math.abs(wi.seconds-secs)>0.02)problems.push({cue:id,why:'WAV header/duration disagrees'});
    else if(!oi||oi.type!=='opus')problems.push({cue:id,why:'Opus header missing'});
    else{c.binaries='verified';c.files.wav.bytes=w.length;c.files.opus.bytes=o.length;c.wav={rate:wi.rate,ch:wi.ch,bits:wi.bits};
     if(stage){const d=join(stage,'audio',r.game);mkdirSync(d,{recursive:true});writeFileSync(join(d,basename(r.WAV)),w);writeFileSync(join(d,basename(r.Opus)),o)}}}
  }
  cues.push(c);
 }
 const games=[...new Set(cues.map(c=>c.game))];
 const status=problems.length?'REJECTED_REGISTER':pack?(cues.every(c=>c.binaries==='verified')?'VERIFIED':'INCOMPLETE'):'REGISTER_ONLY';
 return {kind:'audio',register:basename(registerPath),registerSha256:sha(Buffer.from(text)),status,games:games.length,cues:cues.length,
  byCue:Object.fromEntries([...CUE_SET].map(k=>[k,cues.filter(c=>c.cue===k).length]).filter(([,n])=>n)),problems:problems.slice(0,50),problemCount:problems.length,items:cues};
}

// ---------------------------------------------------------------- approval (the only step that writes shipped files)
// The record must be an owner approval naming the game and the exact sha256 of every file it approves; each file
// must exist in staging with that fingerprint and appear VERIFIED in an intake record. Destination: the game's
// existing offline unit (engine package assets for library puzzles; the brain world pack for NEUROGENESIS and
// classic games), so offline packs and package manifests pick them up through their own builders.
export function approve(recordPath,stage,{repo=root}={}){
 const rec=JSON.parse(readFileSync(recordPath,'utf8'));
 const fail=why=>{throw new Error('APPROVAL REFUSED: '+why)};
 if(rec.approvedBy!=='owner')fail('approvedBy must be "owner"');
 if(!rec.approvedAt||!/^\d{4}-\d\d-\d\dT/.test(rec.approvedAt))fail('approvedAt (ISO time) required');
 const isChar=rec.library==='character';const game=isChar?{id:rec.game,offlineUnit:{experienceDir:'05_G5_ART/characters/'+rec.game}}:IDENTITY.games.find(g=>g.id===rec.game);if(!game)fail('unknown game '+rec.game);if(isChar&&!/^[a-z][a-z0-9_]{1,40}$/.test(rec.game))fail('bad character id');
 const intake=readdirSync(join(repo,'09_QA/UXE/intake')).filter(f=>f.endsWith('.json')).map(f=>JSON.parse(readFileSync(join(repo,'09_QA/UXE/intake',f),'utf8')));
 const verified=new Set();
 for(const r of intake.flatMap(x=>Array.isArray(x)?x:x.records??[x])){
  if((r.kind==='visual'||r.kind==='character')&&r.status==='VERIFIED'&&r.game===rec.game)for(const f of r.files)verified.add(f.sha256);
  if(r.kind==='audio'&&r.status==='VERIFIED')for(const c of r.items)if(c.game===rec.game){verified.add(c.files.wav.sha256);verified.add(c.files.opus.sha256)}
 }
 const unit=game.offlineUnit.experienceDir;const placed={visual:{},cues:{}};
 const put=(src,want,name)=>{if(!existsSync(src))fail('not in staging: '+src);const b=readFileSync(src);if(sha(b)!==want)fail('staged file differs from approved sha256: '+name);if(!verified.has(want))fail('not VERIFIED by any intake record: '+name);const dst=join(repo,unit,name);mkdirSync(dirname(dst),{recursive:true});copyFileSync(src,dst);return {path:unit+'/'+name,sha256:want,bytes:b.length}};
 for(const v of rec.visual?.roles??[])placed.visual[v.role]=put(join(stage,rec.game,rec.visual.revision,v.asset+'.webp'),v.sha256,'art/'+v.asset+'.webp');
 for(const c of rec.sound?.cues??[]){placed.cues[c.cue]={};for(const fmt of ['opus','wav'])if(c[fmt])placed.cues[c.cue][fmt]=put(join(stage,'audio',rec.game,c.cue+(fmt==='opus'?'.opus':'.wav')),c[fmt],'audio/'+c.cue+(fmt==='opus'?'.opus':'.wav'))}
 const out={game:rec.game,approvedBy:rec.approvedBy,approvedAt:rec.approvedAt,reference:rec.reference??null,visual:rec.visual?{revision:rec.visual.revision,roles:placed.visual}:null,sound:rec.sound?{set:rec.sound.set??null,cues:placed.cues,replace:rec.sound.replace??null}:null};
 if(isChar)out.library='character';const dir=join(repo,'09_QA/UXE/approvals',isChar?'characters':'');mkdirSync(dir,{recursive:true});writeFileSync(join(dir,rec.game+'.json'),JSON.stringify(out,null,1)+'\n');
 return out;
}

// Rollback: removes exactly the files an approval placed (each checked against its recorded sha256 first) and the
// approval record. After the normal rebuild (experience-registry, build-engine-packages, world offline manifest,
// generation) every output is byte-identical to the state before the approval (tools/experience-rollback.test.mjs).
export function unapprove(game,{repo=root}={}){
 const p=join(repo,'09_QA/UXE/approvals',game+'.json');if(!existsSync(p))throw new Error('no approval for '+game);
 const a=JSON.parse(readFileSync(p,'utf8'));const files=[...Object.values(a.visual?.roles??{}),...Object.values(a.sound?.cues??{}).flatMap(c=>Object.values(c))];
 for(const f of files){const fp=join(repo,f.path);if(!existsSync(fp))continue;if(sha(readFileSync(fp))!==f.sha256)throw new Error('ROLLBACK REFUSED: '+f.path+' changed since approval');}
 for(const f of files){const fp=join(repo,f.path);if(existsSync(fp))rmSync(fp)}
 for(const d of new Set(files.map(f=>dirname(join(repo,f.path)))))for(let x=d;x.includes('/experience');x=dirname(x)){try{if(readdirSync(x).length)break;rmSync(x,{recursive:true})}catch{break}}
 rmSync(p);return {game,removed:files.length};
}

if(import.meta.url===`file://${process.argv[1]}`){
 mkdirSync(outDir,{recursive:true});
 const stamp=arg('--stamp',new Date().toISOString().slice(0,16).replace(/\D/g,''));
 if(cmd==='visual'){const kind=arg('--kind','puzzle');const r=kind==='puzzle'?[...verifyVisual(arg('--dir'),{stage:arg('--stage',null)}),...verifySingle(arg('--dir'),{stage:arg('--stage',null)})]:verifySingle(arg('--dir'),{stage:arg('--stage',null),kind});writeFileSync(join(outDir,`VISUAL_${stamp}.json`),JSON.stringify({kind:'visual-batch',source:basename(arg('--dir')),records:r},null,1)+'\n');for(const x of r)console.log(x.game,x.revision,x.status,x.reason);process.exit(r.some(x=>x.status!=='VERIFIED')&&argv.includes('--strict')?1:0)}
 else if(cmd==='audio'){const r=verifyAudio(arg('--register'),{pack:arg('--pack',null),stage:arg('--stage',null)});writeFileSync(join(outDir,`AUDIO_${stamp}.json`),JSON.stringify(r,null,1)+'\n');console.log(JSON.stringify({status:r.status,games:r.games,cues:r.cues,byCue:r.byCue,problems:r.problemCount}))}
 else if(cmd==='approve'){console.log(JSON.stringify(approve(arg('--record'),arg('--stage'))))}
 else if(cmd==='unapprove'){console.log(JSON.stringify(unapprove(arg('--game'))))}
 else{console.error('usage: visual|audio|approve (see header)');process.exit(2)}
}
