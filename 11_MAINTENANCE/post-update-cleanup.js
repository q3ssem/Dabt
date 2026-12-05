// G03-R04 maintenance: deterministic dry-run inventory planner.
// Inventory must be generated from actual build output; references must come from
// a verified complete dependency scan. Never deletes files or modifies storage.
const digest=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const pathOk=x=>typeof x==='string'&&x.length>0&&x.length<=300&&x.split('/').every(s=>/^[a-zA-Z0-9_-][a-zA-Z0-9_.-]*$/.test(s)&&s!=='.'&&s!=='..');
const require=(ok,m)=>{if(!ok)throw Error(m)};
const allowed=p=>p.startsWith('packages/')||p.startsWith('assets/generated/');
function inventory(list){
 require(Array.isArray(list),'inventory missing');
 const m=new Map();
 for(const f of list){require(pathOk(f?.path)&&digest(f.sha256)&&Number.isSafeInteger(f.bytes)&&f.bytes>=0&&!m.has(f.path),'invalid inventory');m.set(f.path,Object.freeze({path:f.path,sha256:f.sha256,bytes:f.bytes}));}
 return m;
}
function paths(list){require(Array.isArray(list)&&list.every(pathOk),'invalid reference list');return new Set(list)}
export function planPostUpdateCleanup({previous,next,output,references,retained=[],referenceScanComplete=false}={}){
 const old=inventory(previous),active=inventory(next),actual=inventory(output),used=paths(references),protectedPaths=paths(retained);
 const missing=[],mismatched=[],unknownReferences=[],candidates=[],protectedFiles=[],unclassified=[];
 for(const [p,f] of active){const a=actual.get(p);if(!a)missing.push(p);else if(a.sha256!==f.sha256||a.bytes!==f.bytes)mismatched.push(p);}
 for(const p of used)if(!active.has(p))unknownReferences.push(p);
 const complete=referenceScanComplete===true&&!missing.length&&!mismatched.length&&!unknownReferences.length;
 for(const [p,f] of actual){
  if(active.has(p))continue;
  if(!allowed(p)||protectedPaths.has(p)||used.has(p)){protectedFiles.push(p);continue;}
  const before=old.get(p);
  if(!before||before.sha256!==f.sha256||before.bytes!==f.bytes){unclassified.push(p);continue;}
  candidates.push({path:p,sha256:f.sha256,bytes:f.bytes});
 }
 // Never promote a partial scan into an actionable deletion plan.
 const removable=complete?candidates:[];
 return Object.freeze({status:complete?'REVIEW_REQUIRED':'BLOCKED',missing,mismatched,unknownReferences,protectedFiles,unclassified,candidates,removable,reclaimableBytes:removable.reduce((a,f)=>a+f.bytes,0),destructive:false,requiresOwnerApproval:true});
}
export function auditCleanOutput({next,output,references,referenceScanComplete=false}={}){
 const active=inventory(next),actual=inventory(output),used=paths(references);
 const missing=[],mismatched=[],extras=[],unknownReferences=[];
 for(const [p,f] of active){const a=actual.get(p);if(!a)missing.push(p);else if(a.sha256!==f.sha256||a.bytes!==f.bytes)mismatched.push(p);}
 for(const p of actual.keys())if(!active.has(p))extras.push(p);
 for(const p of used)if(!active.has(p))unknownReferences.push(p);
 return {pass:referenceScanComplete===true&&![missing,mismatched,extras,unknownReferences].some(x=>x.length),missing,mismatched,extras,unknownReferences};
}
