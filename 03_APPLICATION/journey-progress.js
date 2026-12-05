// G03: read-only station/journal projection. No persistence, unlocks, rewards or proof generation.
// The caller MUST obtain approved bindings and verified receipts from a future trusted host/service.
// This module validates identity consistency, not the authenticity of a completion proof.
const idPattern=/^[a-z0-9_]+$/;
const runtimePattern=/^pz_[a-z0-9_]+$/;
const revision=x=>typeof x==='string'&&x.length>0&&x.length<=128&&x.trim()===x;
const kinds=new Set(['scene','evidence','collectible']);
function require(condition,message){if(!condition)throw new Error(message)}
function stationIndex(catalog){
 const index=new Map(),chapters=new Map();
 for(const [scope,group] of [['campaign',catalog.campaign],['side',catalog.sideJourneys]]){
  for(const chapter of group){
   require(!chapters.has(chapter.id),'duplicate chapter');
   chapters.set(chapter.id,{id:chapter.id,scope,total:chapter.stations.length});
   for(const st of chapter.stations){
    require(!index.has(st.id),'duplicate station');
    index.set(st.id,{chapterId:chapter.id,scope,stationId:st.id});
   }
  }
 }
 return {index,chapters};
}
export function projectJourneys(catalog,contract,verifiedReceipts=[]){
 const {index,chapters}=stationIndex(catalog);
 require(contract?.schemaVersion===1&&Array.isArray(contract.bindings)&&Array.isArray(contract.discoveries),'journey contract schema');
 require(Array.isArray(verifiedReceipts),'receipt schema');
 const bindings=new Map(),discoveries=new Map(),hidden=new Set(catalog.puzzles.filter(p=>p.visibility!=='normal').map(p=>p.id));
 for(const b of contract.bindings){
  const st=index.get(b?.stationId);
  require(st&&b.chapterId===st.chapterId&&b.scope===st.scope,'binding station context');
  require(b.approval==='approved'&&runtimePattern.test(b.runtimeId??'')&&!hidden.has(b.runtimeId)&&revision(b.runtimeVersion)&&revision(b.bindingRevision),'binding not approved or invalid');
  require(!bindings.has(b.stationId),'duplicate station binding');
  bindings.set(b.stationId,b);
 }
 for(const d of contract.discoveries){
  const b=bindings.get(d?.stationId);
  require(b&&d.chapterId===b.chapterId&&d.scope===b.scope&&d.bindingRevision===b.bindingRevision&&d.approval==='approved','discovery context');
  require(typeof d.id==='string'&&idPattern.test(d.id)&&kinds.has(d.kind)&&typeof d.title==='string'&&d.title.trim().length>0&&typeof d.text==='string','discovery schema');
  require(!discoveries.has(d.id),'duplicate discovery');
  discoveries.set(d.id,d);
 }
 const completed=new Set(),receiptIds=new Map(),excluded=[];
 for(const r of verifiedReceipts){
  // Unknown, stale or non-station receipts never count. Do not expose their contents.
  const b=bindings.get(r?.stationId);
  if(!b||r.kind!=='station-completion'||r.chapterId!==b.chapterId||r.scope!==b.scope||r.runtimeId!==b.runtimeId||r.runtimeVersion!==b.runtimeVersion||r.bindingRevision!==b.bindingRevision||!revision(r.receiptId)){
   excluded.push('unmatched-receipt');continue;
  }
  if(receiptIds.has(r.receiptId)&&receiptIds.get(r.receiptId)!==r.stationId)throw Error('receipt reused across stations');
  receiptIds.set(r.receiptId,r.stationId);
  completed.add(r.stationId);
 }
 const result=[...chapters.values()].map(c=>{
  const stationIds=[...bindings.values()].filter(b=>b.chapterId===c.id&&completed.has(b.stationId)).map(b=>b.stationId);
  const entries=[...discoveries.values()].filter(d=>d.chapterId===c.id&&completed.has(d.stationId)).map(({id,stationId,kind,title,text})=>({id,stationId,kind,title,text}));
  return {...c,completed:stationIds.length,stationIds,journal:entries};
 });
 return {chapters:result,excludedCount:excluded.length};
}
