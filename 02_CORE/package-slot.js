// R04.10 — clean package replacement (TITAN).
// One active immutable package revision per engine id. A candidate becomes active only after:
//   1. strict manifest validation and compatibility checks,
//   2. every manifest file is read and verified (size + SHA-256) through a reader,
//   3. its revision appears in the caller's approved list,
//   4. no session lease is open (applied at the session boundary, never mid-session),
//   5. the active pointer was written to the journal (if configured).
// The previous revision is retained for immediate rollback. Nothing is deleted:
// no save data, no package files, no journal history. Save continuity is guaranteed only
// while the story level id and revision stay identical (save contract), see saveContract().
import {validatePackage,planPackageReplacement,packageRevisionKey} from './package-contract.js';

const JOURNAL_SCHEMA=1;
const need=(ok,message)=>{if(!ok)throw Error(message)};
const hex=buffer=>Array.from(new Uint8Array(buffer),x=>x.toString(16).padStart(2,'0')).join('');

// Content fingerprint over the exact file list and level table. A version string can never
// be reused for different content.
export async function packageFingerprint(input,{crypto=globalThis.crypto}={}){
 const p=validatePackage(input);
 const canonical=JSON.stringify({id:p.id,entry:p.entry,files:[...p.files].sort((a,b)=>a.path<b.path?-1:a.path>b.path?1:0).map(f=>[f.path,f.sha256,f.bytes]),levels:[...p.levels].sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0).map(l=>[l.id,l.revision,l.mode,l.difficulty,l.data])});
 return hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(canonical)));
}

// The save contract is the identity used by Host/SaveStore for story progress.
// It deliberately ignores the package version so that a clean asset/code update keeps saves.
export function saveContract(input){
 const p=validatePackage(input),story=p.levels.find(l=>l.mode==='story');
 return Object.freeze({id:p.id,storyLevel:story.id,version:story.revision});
}

export function checkReplacementCompatibility(previous,candidate){
 const plan=planPackageReplacement(previous,candidate);
 const a=saveContract(previous),b=saveContract(candidate),problems=[];
 if(a.storyLevel!==b.storyLevel)problems.push('story level id changed');
 if(a.version!==b.version)problems.push('story save revision changed; requires an approved migration contract (R04.16)');
 const before=new Map(validatePackage(previous).levels.map(l=>[l.id,l]));
 const freeLevels=validatePackage(candidate).levels.filter(l=>l.mode==='free').map(l=>{
  const old=before.get(l.id);
  return Object.freeze({id:l.id,status:!old?'new':old.mode!=='free'?'mode-changed':old.revision===l.revision?'same-revision':'new-revision'});
 });
 for(const l of freeLevels)if(l.status==='mode-changed')problems.push('level mode changed: '+l.id);
 const removedLevels=[...before.keys()].filter(id=>!validatePackage(candidate).levels.some(l=>l.id===id));
 return Object.freeze({compatible:problems.length===0,problems:Object.freeze(problems),plan,freeLevels:Object.freeze(freeLevels),removedLevels:Object.freeze(removedLevels),savesDeleted:false});
}

// Read every file of a candidate. Any failure rejects the whole candidate.
export async function verifyPackageFiles(reader,{signal,concurrency=4}={}){
 const p=reader.manifest,queue=[...p.files],verified=[];
 need(Number.isSafeInteger(concurrency)&&concurrency>=1&&concurrency<=16,'invalid concurrency');
 const errors=[];
 async function worker(){
  while(queue.length&&!errors.length){
   const f=queue.shift();
   try{const bytes=await reader.read(f.path,{signal});need(bytes.byteLength===f.bytes,'resource size mismatch');verified.push(f.path);}
   catch(e){errors.push({path:f.path,reason:String(e?.message||e)});}
  }
 }
 await Promise.all(Array.from({length:Math.min(concurrency,p.files.length)},worker));
 return Object.freeze({ok:errors.length===0&&verified.length===p.files.length,verified:verified.length,total:p.files.length,errors:Object.freeze(errors)});
}

function journalStore(storage,id){
 if(!storage)return null;
 const key='mindlab6:package-pointer:v1:'+id;
 return Object.freeze({
  key,
  read(){try{const raw=storage.getItem(key);return raw===null?{status:'missing'}:{status:'ok',value:JSON.parse(raw)}}catch{return {status:'unavailable-or-corrupt'}}},
  write(record){try{const raw=JSON.stringify(record);storage.setItem(key,raw);return storage.getItem(key)===raw}catch{return false}}
 });
}

export async function createPackageSlot({initial,known=[],approved=[],storage=null,crypto=globalThis.crypto,now=()=>Date.now()}={}){
 const base=validatePackage(initial);
 const catalog=new Map();
 const remember=async m=>{const v=validatePackage(m);need(v.id===base.id,'package identity mismatch');const fp=await packageFingerprint(v,{crypto});const prior=catalog.get(v.version);need(!prior||prior.fingerprint===fp,'version reused for different content');catalog.set(v.version,{manifest:v,fingerprint:fp});return {manifest:v,fingerprint:fp}};
 for(const m of [base,...known])await remember(m);
 const approvals=new Set(approved.map(x=>{need(typeof x==='string'&&x.length<=200,'invalid approval');return x}));
 const journal=journalStore(storage,base.id);
 const history=[];
 let active=catalog.get(base.version),previous=null,staged=null,pending=null,leaseSeq=0,boot='initial';
 const leases=new Map();
 if(journal){
  const saved=journal.read();
  if(saved.status==='ok'){
   const r=saved.value,a=catalog.get(r?.active?.version),b=catalog.get(r?.previous?.version);
   if(r?.schemaVersion===JOURNAL_SCHEMA&&r.id===base.id&&a&&a.fingerprint===r.active.fingerprint){
    active=a;previous=b&&b.fingerprint===r.previous?.fingerprint&&b!==a?b:null;boot='journal';
   }else boot='journal-ignored';// never erased automatically
  }else if(saved.status!=='missing')boot='journal-unreadable';
 }
 const describe=x=>x?Object.freeze({version:x.manifest.version,fingerprint:x.fingerprint}):null;
 const log=(event,detail={})=>{history.push(Object.freeze({at:now(),event,...detail}));if(history.length>200)history.shift();};
 log('boot',{source:boot,active:active.manifest.version});

 function switchTo(next,prev,event){
  const record={schemaVersion:JOURNAL_SCHEMA,id:base.id,active:describe(next),previous:describe(prev),at:now()};
  if(journal&&!journal.write(record)){log('switch-aborted',{reason:'journal write failed',target:next.manifest.version});return false;}
  const from=active.manifest.version;active=next;previous=prev;log(event,{from,to:next.manifest.version});return true;
 }
 function applyPending(){
  if(!pending||leases.size)return false;
  const p=pending;pending=null;
  if(p.kind==='activate'){
   if(!staged||staged.version!==p.version){log('activation-dropped',{reason:'staged candidate changed'});return false;}
   const target=staged.entry;staged=null;return switchTo(target,active,'activated');
  }
  if(p.kind==='rollback'){
   if(!previous||previous.manifest.version!==p.version){log('rollback-dropped',{reason:'previous changed'});return false;}
   return switchTo(previous,active,'rolled-back');
  }
  return false;
 }

 const slot={
  id:base.id,
  status(){return Object.freeze({id:base.id,active:describe(active),previous:describe(previous),staged:staged?Object.freeze({version:staged.version,compatible:true,verified:true,approved:approvals.has(base.id+'@'+staged.version)}):null,pending:pending?Object.freeze({...pending}):null,openSessions:leases.size,boot,saveContract:saveContract(active.manifest)});},
  history(){return Object.freeze([...history]);},
  manifest(){return active.manifest;},
  // Snapshot used by loaders: the revision a session will be pinned to.
  pin(){return Object.freeze({version:active.manifest.version,manifest:active.manifest});},
  acquire(expectedVersion){
   applyPending();
   need(expectedVersion===undefined||expectedVersion===active.manifest.version,'package revision changed during load; reopen');
   const id=++leaseSeq,version=active.manifest.version;leases.set(id,version);
   let released=false;
   return Object.freeze({version,manifest:active.manifest,release(){if(released)return;released=true;leases.delete(id);applyPending();}});
  },
  async stage(candidate,reader,{signal}={}){
   need(!pending,'a switch is already pending');
   const c=validatePackage(candidate);
   need(c.version!==active.manifest.version,'candidate already active');
   const compat=checkReplacementCompatibility(active.manifest,c);
   if(!compat.compatible){log('stage-rejected',{version:c.version,reason:compat.problems.join('; ')});return Object.freeze({status:'rejected',reason:'incompatible',problems:compat.problems});}
   need(reader?.manifest&&packageRevisionKey(reader.manifest)===packageRevisionKey(c),'reader does not match candidate');
   const check=await verifyPackageFiles(reader,{signal});
   if(!check.ok){log('stage-rejected',{version:c.version,reason:'verification failed'});return Object.freeze({status:'rejected',reason:'verification',errors:check.errors});}
   let entry;
   try{entry=await remember(c);}catch(e){log('stage-rejected',{version:c.version,reason:String(e.message)});return Object.freeze({status:'rejected',reason:String(e.message)});}
   staged={version:c.version,entry,compat};log('staged',{version:c.version,files:check.total});
   return Object.freeze({status:'staged',version:c.version,verified:check.verified,plan:compat.plan,freeLevels:compat.freeLevels,removedLevels:compat.removedLevels});
  },
  discardStaged(){if(pending?.kind==='activate')pending=null;const had=!!staged;staged=null;if(had)log('staged-discarded');return had;},
  requestActivation(){
   need(staged,'nothing staged');
   const key=base.id+'@'+staged.version;
   if(!approvals.has(key)){log('activation-refused',{version:staged.version,reason:'not approved'});return Object.freeze({status:'refused',reason:'not approved'});}
   need(!pending,'a switch is already pending');
   pending={kind:'activate',version:staged.version};
   const applied=applyPending();
   return Object.freeze({status:applied?'active':pending?'deferred-until-session-closes':'aborted',active:active.manifest.version});
  },
  requestRollback(){
   if(!previous)return Object.freeze({status:'refused',reason:'no previous revision'});
   need(!pending||pending.kind==='activate','rollback already pending');
   pending={kind:'rollback',version:previous.manifest.version};staged=null;
   const applied=applyPending();
   return Object.freeze({status:applied?'active':pending?'deferred-until-session-closes':'aborted',active:active.manifest.version});
  }
 };
 return Object.freeze(slot);
}

// Bind a slot to the existing Registry/Host without changing either.
// Registry version = story save revision (stable across clean package updates).
// importer(manifest) must load the module of that exact immutable revision.
export function registerPackageSlot(registry,slot,importer){
 need(typeof importer==='function','importer required');
 const contract=slot.status().saveContract;
 registry.register({id:slot.id,version:contract.version},async()=>{
  const pin=slot.pin(),module=await importer(pin.manifest);
  need(typeof module?.createDriver==='function','package entry has no createDriver');
  return Object.freeze({createDriver(context){
   const lease=slot.acquire(pin.version);
   context.scope.add(()=>lease.release());
   return module.createDriver({...context,package:Object.freeze({id:pin.manifest.id,version:pin.version})});
  }});
 });
 return contract;
}
