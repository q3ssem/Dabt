// R04.33 — startup self-check and safe repair (TITAN).
// Checks are read-only. Repairs are proposals; applying one is reversible, logged, and can never
// delete or reset player progress: the only actions are quarantine copies, disabling a broken
// package locally (via the package manager) and dropping an offline cache copy that failed
// verification (re-downloadable; never a save).
const PREFIX='mindlab6:';
export async function runSelfCheck({storage,packages=[],manager=null,offline=null,saveKinds={}}){
 const findings=[],repairs=[];
 try{const probe=PREFIX+'self-check-probe';storage.setItem(probe,'1');if(storage.getItem(probe)!=='1')throw Error();storage.removeItem?.(probe);findings.push({check:'storage',status:'ok'})}
 catch{findings.push({check:'storage',status:'unavailable',note:'progress cannot be saved on this device session'})}
 for(let i=0;i<(storage.length??0);i++){
  const k=storage.key(i);if(!k?.startsWith(PREFIX)||/:(backup|quarantine|restore-backup):/.test(k))continue;
  const raw=storage.getItem(k);let ok=true;try{JSON.parse(raw)}catch{ok=false}
  const kind=Object.entries(saveKinds).find(([prefix])=>k.startsWith(prefix))?.[1];
  if(ok&&kind)try{ok=kind(JSON.parse(raw))}catch{ok=false}
  if(!ok){findings.push({check:'save',key:k,status:'unreadable'});repairs.push({id:'quarantine:'+k,kind:'quarantine',key:k,effect:'copy to a quarantine key; original left in place'})}
 }
 for(const slot of packages){
  const st=slot.status();findings.push({check:'package',id:st.id,status:st.boot==='journal-ignored'||st.boot==='journal-unreadable'?'pointer-ignored':'ok',active:st.active.version});
  if(offline){const a=await offline.availability(slot.manifest());if(!a.available&&a.reason!=='not installed'){findings.push({check:'offline-cache',id:st.id,status:'corrupt',reason:a.reason});repairs.push({id:'recache:'+st.id,kind:'drop-offline-copy',packageId:st.id,version:st.active.version,effect:'remove the failed offline copy only; it is downloaded again when online'})}}
  if(manager&&!manager.isEnabled(st.id))findings.push({check:'package-flag',id:st.id,status:'disabled'});
 }
 return {status:findings.some(f=>!['ok','disabled'].includes(f.status))?'attention':'ok',findings,repairs};
}
export function createRepairer({storage,offline=null,now=()=>Date.now()}){
 const log=[];
 return Object.freeze({
  async apply(repair){
   if(repair.kind==='quarantine'){const raw=storage.getItem(repair.key);const q=repair.key+':quarantine:'+now();storage.setItem(q,raw);const entry={at:now(),repair:repair.id,undo:{remove:q}};log.push(entry);return {status:'applied',quarantine:q}}
   if(repair.kind==='drop-offline-copy'&&offline){const r=await offline.retire(repair.packageId,{keep:['__none__']});log.push({at:now(),repair:repair.id,undo:{note:'reinstall from network'}});return {status:'applied',removed:r.removed}}
   return {status:'refused',reason:'unknown or unsafe repair'};
  },
  undo(index){const e=log[index];if(!e?.undo?.remove)return {status:'not-reversible-here'};storage.removeItem?.(e.undo.remove);e.undone=true;return {status:'undone'}},
  log:()=>log.map(e=>({...e}))
 });
}
