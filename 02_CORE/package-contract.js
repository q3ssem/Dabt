// G03 extensibility foundation. Strict, data-only manifest; no publication authority.
const identifier=x=>typeof x==='string'&&x.length<=80&&/^[a-z0-9_][a-z0-9_-]*$/.test(x);
const hash=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const pathOk=x=>typeof x==='string'&&x.length<=240&&x.split('/').every(p=>p.length>0&&p!=='.'&&p!=='..'&&/^[a-zA-Z0-9_-][a-zA-Z0-9_.-]*$/.test(p));
const need=(ok,message)=>{if(!ok)throw Error(message)};
export function validatePackage(input){
 need(input?.schemaVersion===1&&identifier(input.id)&&/^pz_[a-z0-9_]+$/.test(input.id)&&identifier(input.version),'package identity');
 need(Array.isArray(input.files)&&input.files.length>0&&input.files.length<=4096,'package files');
 const paths=new Map();
 const files=input.files.map(f=>{
  need(pathOk(f?.path)&&hash(f.sha256)&&Number.isSafeInteger(f.bytes)&&f.bytes>=0&&!paths.has(f.path),'invalid or duplicate file');
  const item=Object.freeze({path:f.path,sha256:f.sha256,bytes:f.bytes});
  paths.set(f.path,item);return item;
 });
 need(paths.has(input.entry)&&/\.(?:m?js)$/.test(input.entry),'entry missing');
 need(Array.isArray(input.levels)&&input.levels.length>0&&input.levels.length<=512,'package levels');
 const ids=new Set();
 const levels=input.levels.map(l=>{
  need(identifier(l?.id)&&identifier(l.revision)&&!ids.has(l.id)&&['story','free'].includes(l.mode)&&paths.has(l.data),'invalid or duplicate level');
  need(Number.isInteger(l.difficulty)&&l.difficulty>=1&&l.difficulty<=10,'difficulty');
  if(l.mode==='story')need(l.difficulty===8,'story target D8');
  ids.add(l.id);return Object.freeze({id:l.id,revision:l.revision,mode:l.mode,difficulty:l.difficulty,data:l.data});
 });
 need(levels.filter(l=>l.mode==='story').length===1,'exactly one story level');
 return Object.freeze({schemaVersion:1,id:input.id,version:input.version,entry:input.entry,files:Object.freeze(files),levels:Object.freeze(levels)});
}
export function freeLevelKey(input,levelId){
 const p=validatePackage(input),l=p.levels.find(x=>x.id===levelId&&x.mode==='free');
 need(l,'unknown free level');
 // Reserved identity only. Persistence adapter and migrations are a subsequent increment.
 return ['mindlab6','save','free','v1',p.id,p.version,l.id,l.revision].join(':');
}
export function packageRevisionKey(input){
 const p=validatePackage(input);return p.id+'@'+p.version;
}
export function planPackageReplacement(previous,candidate){
 const old=validatePackage(previous),next=validatePackage(candidate);
 need(old.id===next.id&&old.version!==next.version,'replacement identity/version');
 const before=new Map(old.files.map(f=>[f.path,f])),after=new Map(next.files.map(f=>[f.path,f]));
 const removed=old.files.filter(f=>!after.has(f.path)).map(f=>f.path);
 const changed=next.files.filter(f=>before.has(f.path)&&(before.get(f.path).sha256!==f.sha256||before.get(f.path).bytes!==f.bytes)).map(f=>f.path);
 const added=next.files.filter(f=>!before.has(f.path)).map(f=>f.path);
 const unchanged=next.files.filter(f=>before.has(f.path)&&!changed.includes(f.path)).map(f=>f.path);
 // New release contains only its exact manifest. Old immutable package retained for rollback.
 return Object.freeze({id:old.id,from:old.version,to:next.version,added:Object.freeze(added),changed:Object.freeze(changed),removed:Object.freeze(removed),unchanged:Object.freeze(unchanged),activeFiles:next.files,requiresOwnerApproval:true,deleteHistorical:false});
}
