// Grand Final — intake checker for the art/engine packages (SACRED ALPHA B01–B08 for Atheran,
// NEUROGENESIS NG03 + W1–W4). Read-only; never extracts to disk, never activates anything.
//
//   node TITAN/tools/intake-check.mjs [--inbox ASSETS_INBOX] [--out GRAND_FINAL/INTAKE_STATUS.json]
//
// Per package (GRAND_FINAL/PACKAGE_RECEIPT.json):
//   missing file                    -> BLOCKED_TRANSFER
//   size differs from Drive size    -> REJECTED_SIZE
//   no expected SHA-256 (receipt or <file>.sha256 sidecar) -> RECEIVED_HASH_UNCONFIRMED (not opened)
//   SHA-256 differs                 -> REJECTED_HASH (not opened)
//   SHA-256 matches                 -> VERIFIED; only now the ZIP index is listed and MANIFEST.json read
//                                      into memory (unzip -Z1 / unzip -p), path traversal refused
// Per game: the 24 Atheran stations (ml10_01…ml10_25, no ml10_15) and the 16 NEUROGENESIS
// production candidates get an exact list of what still blocks them. Atheran stays HOLD: this tool
// never writes a binding; the live journey contract is only read.
import {readFileSync,existsSync,statSync,writeFileSync,createReadStream,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {join} from 'node:path';

const root=new URL('../../',import.meta.url).pathname;
const arg=(k,d)=>{const i=process.argv.indexOf(k);return i>0?process.argv[i+1]:d};
const inbox=arg('--inbox',join(root,'ASSETS_INBOX')),out=arg('--out',join(root,'GRAND_FINAL/INTAKE_STATUS.json'));
const receipt=JSON.parse(readFileSync(arg('--receipt',join(root,'GRAND_FINAL/PACKAGE_RECEIPT.json')),'utf8'));
const sha=p=>new Promise((ok,no)=>{const h=createHash('sha256');createReadStream(p).on('data',d=>h.update(d)).on('end',()=>ok(h.digest('hex'))).on('error',no)});
const HEX=/^[a-f0-9]{64}$/;

async function checkPackage(p){
 const file=join(inbox,p.file),r={id:p.id,file:p.file,expectedBytes:p.bytes};
 if(!existsSync(file))return {...r,status:'BLOCKED_TRANSFER',reason:'file not in inbox'};
 const bytes=statSync(file).size;r.bytes=bytes;
 if(bytes!==p.bytes)return {...r,status:'REJECTED_SIZE',reason:`size ${bytes} != Drive size ${p.bytes}`};
 const side=existsSync(file+'.sha256')?readFileSync(file+'.sha256','utf8').trim().split(/\s+/)[0].toLowerCase():null;
 const expected=HEX.test(p.sha256??'')?p.sha256:HEX.test(side??'')?side:null;r.expectedSource=p.sha256?'receipt':side?'sidecar':null;
 r.sha256=await sha(file);
 if(!expected)return {...r,status:'RECEIVED_HASH_UNCONFIRMED',reason:'no expected SHA-256 from receipt or sidecar; ZIP not opened'};
 if(expected!==r.sha256)return {...r,status:'REJECTED_HASH',reason:'SHA-256 mismatch; ZIP not opened'};
 let entries;
 try{entries=execFileSync('unzip',['-Z1',file],{encoding:'utf8',maxBuffer:64<<20}).split('\n').filter(Boolean)}catch(e){return {...r,status:'REJECTED_ZIP',reason:'unreadable ZIP index'}}
 const unsafe=entries.filter(e=>e.startsWith('/')||e.split('/').includes('..')||/^[a-z]:/i.test(e));
 if(unsafe.length)return {...r,status:'REJECTED_PATHS',reason:'unsafe entry paths',unsafe:unsafe.slice(0,10)};
 const man=entries.find(e=>/(^|\/)(MANIFEST|SACRED_ALPHA_MANIFEST)\.json$/i.test(e));
 let manifest=null;
 if(man){try{manifest=JSON.parse(execFileSync('unzip',['-p',file,man],{maxBuffer:64<<20}).toString('utf8'))}catch{return {...r,status:'REJECTED_MANIFEST',reason:'MANIFEST.json is not valid JSON',entries:entries.length}}}
 return {...r,status:manifest?'VERIFIED':'VERIFIED_NO_MANIFEST',entries:entries.length,manifestPath:man??null,manifestKeys:manifest?Object.keys(manifest).slice(0,20):[]};
}

const packages=[];for(const p of receipt.packages)packages.push(await checkPackage(p));
const byId=Object.fromEntries(packages.map(p=>[p.id,p]));

// Atheran: 24 stations, HOLD
const routes=JSON.parse(readFileSync(join(root,'03_APPLICATION/content/routes.json'),'utf8'));
const contract=JSON.parse(readFileSync(join(root,'03_APPLICATION/content/journey-contract.json'),'utf8'));
const side=routes.sideJourneys.find(j=>j.id==='side');
const sacred=packages.filter(p=>/^B0[1-8]$|^SA-?B0[1-8]$/.test(p.id)||/SACRED|ALPHA/i.test(p.file));
const sacredReady=sacred.length===8&&sacred.every(p=>p.status.startsWith('VERIFIED'));
const athran=side.stations.map(st=>{
 const blockers=[];
 if(!sacredReady)blockers.push('art package not verified ('+sacred.filter(p=>!p.status.startsWith('VERIFIED')).map(p=>p.id+':'+p.status).join(', ')+')');
 // RC4: the station's ORIGINAL engine is the expedition10 journey copied byte-for-byte into ATHRAN/
 const csv=existsSync(join(root,'ATHRAN/expedition10/stages.csv'))?readFileSync(join(root,'ATHRAN/expedition10/stages.csv'),'utf8'):'';
 const engine=csv.split('\n').some(l=>l.split(',')[1]===st.id)&&existsSync(join(root,'ATHRAN/expedition10/app.js'));
 if(!engine)blockers.push('no original engine for this station (none may be invented)');
 const b=contract.bindings.find(x=>x.stationId===st.id);
 if(!b)blockers.push('no binding in journey-contract.json');else if(b.approval!=='approved')blockers.push('binding not approved');
 blockers.push('HOLD: owner approval of final packages required');
 return {id:st.id,order:st.order,title:st.title,engine:engine?'ORIGINAL (ATHRAN/expedition10, playable owner preview)':'MISSING',status:engine&&sacredReady?'PREVIEW_HOLD':'BLOCKED',blockers};
});

// NEUROGENESIS: 16 production candidates (engines integrated: fair resume + separate results)
const NG16=['NG03','NG04','NG06','NG07','NG08','NG09','NG10','NG13','NG15','NG16','NG17','NG21','NG22','NG23','NG24','NG25'];
const labText=['R04','WAVE_2','WAVE_3','CHALLENGERS'].map(d=>readdirSync(join(root,'NEUROGENESIS',d)).filter(f=>/\.(m?js|html)$/.test(f)).map(f=>readFileSync(join(root,'NEUROGENESIS',d,f),'utf8')).join('\n')).join('\n');
const ngPk=packages.filter(p=>/^NG/.test(p.id));
const neuro=NG16.map(id=>{
 const pk=(id==='NG03'?[byId.NG03]:ngPk.filter(p=>p.id!=='NG03')).filter(Boolean);
 const blockers=[];
 if(!labText.includes(id))blockers.push('engine route not found');
 const artIdx=join(root,'NEUROGENESIS/art',id,'index.json');
 if(!pk.some(p=>p?.status?.startsWith('VERIFIED')))blockers.push('art package not verified ('+pk.map(p=>p.id+':'+p.status).join(', ')+')'+(id==='NG03'?'':' — exact wave from MANIFEST once received'));
 const imported=existsSync(artIdx);return {id,engine:labText.includes(id)?'INTEGRATED (lab route, fair resume, separate results)':'MISSING',art:blockers.length?'BLOCKED':imported?'IMPORTED (verified, board art live)':'READY_FOR_INTEGRATION',status:blockers.length?'PLAYABLE_WITHOUT_FINAL_ART':imported?'PLAYABLE_WITH_ART':'READY',blockers};
});

const report={schemaVersion:1,generatedBy:'TITAN/tools/intake-check.mjs',inbox:inbox.replace(root,''),liveContractStatus:contract.status,liveBindings:contract.bindings.length,
 packages,summary:{packages:Object.fromEntries([...new Set(packages.map(p=>p.status))].map(s=>[s,packages.filter(p=>p.status===s).length])),athran:{stations:athran.length,previewHold:athran.filter(a=>a.status==='PREVIEW_HOLD').length,blocked:athran.filter(a=>a.status==='BLOCKED').length},neurogenesis:{games:neuro.length,engineIntegrated:neuro.filter(n=>n.engine.startsWith('INTEGRATED')).length,artBlocked:neuro.filter(n=>n.art==='BLOCKED').length}},
 games40:{athran,neurogenesis:neuro},rules:['nothing extracted to disk','ZIP opened only after SHA-256 match','no binding written; Atheran HOLD','no engine, rule or asset invented']};
writeFileSync(out,JSON.stringify(report,null,1)+'\n');
console.log(JSON.stringify(report.summary));
