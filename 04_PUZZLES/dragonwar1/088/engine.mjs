import {stages} from './stages.mjs';
const byId=new Map(stages.map(stage=>[stage.id,stage]));
const own=(x,k)=>Object.hasOwn(x,k);
const validCell=c=>Array.isArray(c)&&c.length===2&&c.every(n=>Number.isInteger(n)&&n>=0&&n<6);
const same=(a,b)=>a[0]===b[0]&&a[1]===b[1];
const bad=error=>({state:null,error});
export const initial=()=>({bank:'ATLAS_R01',active:stages[0].id,records:{}});
export const stageOf=id=>byId.get(id);
export const recordOf=(state,id=state.active)=>state.records[id]??{found:[],dug:null};
export const won=state=>stages.every(s=>recordOf(state,s.id).dug!==null);
export function validateState(s){
 if(!s||s.bank!=='ATLAS_R01'||!byId.has(s.active)||!s.records||Array.isArray(s.records)||Object.keys(s).length!==3)return false;
 for(const [id,r] of Object.entries(s.records)){
  const stage=byId.get(id);if(!stage||!r||Object.keys(r).length!==2||!Array.isArray(r.found)||!own(r,'dug'))return false;
  const seen=new Set();for(const key of r.found){const a=stage.discoveries.find(x=>x.id===key);if(!a||a.id==='dig'||seen.has(key)||!a.requires.every(req=>seen.has(req)))return false;seen.add(key)}
  if(r.dug!==null&&(!validCell(r.dug)||!same(r.dug,stage.treasureCell)||!stage.digRequires.every(x=>seen.has(x))))return false;
 }return true;
}
export function transition(state,a){
 const stage=stageOf(state.active),r=recordOf(state);if(!a||!stage)return bad('الإجراء غير متاح.');
 if(a.type==='stage'){if(!byId.has(a.id))return bad('المرحلة غير متاحة.');return {state:{...state,active:a.id}}}
 const update=record=>({...state,records:{...state.records,[stage.id]:record}});
 if(r.dug!==null)return bad('اكتمل اكتشاف الجزيرة.');
 if(a.type==='discover'){
  const step=stage.discoveries.find(x=>x.id===a.id&&x.id!=='dig');
  if(!step||a.landmark!==stage.landmarks[step.landmarkIndex]?.id)return bad('لا يوجد اكتشاف هنا.');
  if(!step.requires.every(x=>r.found.includes(x)))return bad('تحتاج إلى اكتشاف سابق قبل هذه الخطوة.');
  if(r.found.includes(step.id))return {state,message:step.resultAr};
  return {state:update({...r,found:[...r.found,step.id]}),message:step.resultAr};
 }
 if(a.type==='dig'){
  if(!validCell(a.cell))return bad('اختر خانة على الخريطة.');
  if(!stage.digRequires.every(x=>r.found.includes(x)))return bad('أكمل مطابقة الاكتشافات قبل الحفر.');
  if(!same(a.cell,stage.treasureCell))return bad('لم تجد الكنز هنا. احتفظ بقرائنك وجرّب موضعًا آخر.');
  return {state:update({...r,dug:[...a.cell]}),message:'وجدت الكنز!'};
 }
 return bad('الإجراء غير متاح.');
}
