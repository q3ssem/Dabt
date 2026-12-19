// ART5 R01 — several stages of one game behind one save (used by pz_xreef, pz_zcur, pz_zroute).
// Each stage keeps its own unchanged single-level model (factory/replay); this only chooses which one
// is active and records completion. Completion is never stored on trust: it is re-derived from every
// stage's own replayed state. The original single level is the first stage (legacyId); its old save
// (the bare single-level state) is upgraded once, as is, into that stage's record.
const own=(o,k)=>!!o&&typeof o==='object'&&Object.hasOwn(o,k);
export function stageBank({version,order,model,legacyId,isLegacy}){
 const M=id=>model(id);
 const derive=stages=>order.filter(id=>own(stages,id)&&M(id).won(stages[id])===true);
 const initial=()=>({v:version,active:order[0],completed:[],stages:{[order[0]]:M(order[0]).initial()}});
 function restore(x){
  if(!x||x.v!==version||!order.includes(x.active)||!Array.isArray(x.completed)||!x.stages||typeof x.stages!=='object'||Array.isArray(x.stages))return initial();
  const stages={};for(const id of order)if(own(x.stages,id))stages[id]=M(id).restore(x.stages[id]);
  if(!own(stages,x.active))stages[x.active]=M(x.active).initial();
  return {v:version,active:x.active,completed:derive(stages),stages};
 }
 // A bare single-level save is the original stage's state; accepted only if that model keeps it unchanged.
 function upgrade(x){
  if(!isLegacy(x))return null;const inner=M(legacyId).restore(x);
  if(JSON.stringify(inner)!==JSON.stringify(x))return null;
  const stages={[legacyId]:inner};return {v:version,active:legacyId,completed:derive(stages),stages};
 }
 const won=s=>s.completed.includes(s.active);
 function transition(state,action){
  const s=restore(state);
  switch(action?.type){
  case 'stage':if(!order.includes(action.stageId))return {state:null};s.active=action.stageId;if(!own(s.stages,s.active))s.stages[s.active]=M(s.active).initial();return {state:s};
  case 'resetStage':if(won(s))return {state:s};s.stages[s.active]=M(s.active).initial();return {state:s};
  case 'hint':return {state:s};
  default:{const r=M(s.active).transition(s.stages[s.active],action);if(!r?.state)return {state:null};s.stages[s.active]=r.state;s.completed=derive(s.stages);return {state:s,error:r.error,message:r.message,kind:r.kind};}
  }
 }
 return {initial,restore,upgrade,won,transition,
  active:s=>s.active,
  inner:s=>s.stages[s.active],
  snapshot:s=>M(s.active).snapshot(s.stages[s.active]),
  hint:s=>M(s.active).hint?.(s.stages[s.active])};
}
