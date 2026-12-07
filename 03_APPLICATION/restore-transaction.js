// CRYSTAL R02.3: shell-local verified restore transaction; uses existing core backup format.
export function inspectForRestore(text,{storage,inspect}){
 try{
  const info=inspect(text,{storage});
  if(!info.ok)return info;
  if(typeof info.createdAt!=='string'||!Number.isFinite(Date.parse(info.createdAt)))return {ok:false,reason:'invalid backup date'};
  if(new Set(info.entries.map(([k])=>k)).size!==info.entries.length)return {ok:false,reason:'duplicate keys'};
  return info;
 }catch{return {ok:false,reason:'storage unavailable or invalid backup'}}
}
export function restoreSafely(text,{storage,inspect,now=()=>Date.now()}){
 const info=inspectForRestore(text,{storage,inspect});
 if(!info.ok)return {status:'refused',reason:info.reason};
 let previous,backupKey;
 try{
  previous=info.entries.map(([k])=>[k,storage.getItem(k)]);
  const base='mindlab6:restore-backup:'+now();backupKey=base;
  for(let i=1;storage.getItem(backupKey)!==null;i++){if(i>100)return {status:'refused',reason:'backup key unavailable'};backupKey=base+':'+i}
  const backup=JSON.stringify(previous.filter(([,v])=>v!==null));
  storage.setItem(backupKey,backup);
  if(storage.getItem(backupKey)!==backup)throw Error('backup verification failed');
 }catch{return {status:'refused',reason:'could not protect current data first'}}
 const touched=[];
 try{
  for(const [k,v] of info.entries){touched.push(k);storage.setItem(k,v);if(storage.getItem(k)!==v)throw Error('write verification failed')}
  return {status:'restored',written:touched,backupKey};
 }catch{
  const old=new Map(previous),failed=[];
  for(const k of touched.reverse()){
   try{const v=old.get(k);if(v===null)storage.removeItem(k);else storage.setItem(k,v);if(storage.getItem(k)!==v)throw Error('rollback verification failed')}
   catch{failed.push(k)}
  }
  return {status:failed.length?'rollback-incomplete':'rolled-back',reason:failed.length?'rollback could not be verified':'write failed; touched keys restored',backupKey,failed,...(failed.length?{recovery:{format:'mindlab6-restore-recovery',schemaVersion:1,backupKey,previous,failed}}:{})};
 }
}
