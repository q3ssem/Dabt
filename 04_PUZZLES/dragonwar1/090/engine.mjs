import {stages} from './stages.mjs';
const byId=new Map(stages.map(s=>[s.id,s]));
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const obj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const exact=(v,keys)=>obj(v)&&Object.keys(v).length===keys.length&&keys.every(k=>own(v,k));
const reject=error=>({state:null,error});
export const initial=()=>({version:1,bank:'GARDEN_R01',active:stages[0].id,records:{}});
export const stageOf=id=>byId.get(id);
export const recordOf=(s,id=s.active)=>s.records[id]??{journal:[],solved:false};
export const won=s=>stages.every(st=>recordOf(s,st.id).solved);
export const ar=n=>n.toLocaleString('ar',{useGrouping:false});
export function route(stage,mask){
 const visited=new Set(),path=[],edges=[];let id=0;
 while(Number.isInteger(id)){
   const j=stage.junctions[id];if(!j||j.id!==id||visited.has(id))throw Error('Invalid stage topology');
   visited.add(id);path.push(id);const bit=((mask>>>j.group)&1)^j.offset;edges.push(id+':'+bit);id=j.outputs[bit];
 }
 if(typeof id!=='string'||!/^b\d+$/.test(id)||Number(id.slice(1))>=stage.targets.length)throw Error('Invalid stage basin');
 return {path:[...path,id],edges,basin:Number(id.slice(1))};
}
export function run(stage,journal){
 if(!Array.isArray(journal)||journal.length>stage.sourceUnits+stage.turnBudget)return null;
 const fills=stage.targets.map(()=>0);let mask=stage.initialMask,spent=0,turns=0;
 for(const action of journal){
  if(!Number.isInteger(action)||spent===stage.sourceUnits)return null;
  if(action===-1){const {basin}=route(stage,mask);if(fills[basin]>=stage.targets[basin])return null;fills[basin]++;spent++}
  else if(action>=0&&action<stage.groups&&turns<stage.turnBudget){mask^=1<<action;turns++}
  else return null;
 }
 return {mask,fills,spent,turns,won:spent===stage.sourceUnits&&fills.every((f,i)=>f===stage.targets[i])};
}
export function validateState(s){
 if(!exact(s,['version','bank','active','records'])||s.version!==1||s.bank!=='GARDEN_R01'||!byId.has(s.active)||!obj(s.records))return false;
 const entries=Object.entries(s.records);if(entries.length>stages.length)return false;
 for(const [id,r] of entries){const st=byId.get(id);if(!st||!exact(r,['journal','solved'])||typeof r.solved!=='boolean')return false;const v=run(st,r.journal);if(!v||r.solved!==v.won)return false}
 return true;
}
export function transition(s,a){
 if(!obj(a))return reject('إجراء غير متاح.');
 if(a.type==='stage')return byId.has(a.id)?{state:{...s,active:a.id}}:reject('مرحلة غير متاحة.');
 const st=stageOf(s.active),r=recordOf(s),prev=run(st,r.journal);
 if(r.solved)return reject('اكتمل ريّ هذه الحديقة.');
 let journal,trace=null;
 if(a.type==='pulse'){
  trace=route(st,prev.mask);if(prev.fills[trace.basin]>=st.targets[trace.basin])return reject('هذا الحوض أخذ حاجته؛ وجّه القطرة إلى حوض آخر.');
  journal=[...r.journal,-1];
 }else if(a.type==='toggle'){
  if(!Number.isInteger(a.group)||a.group<0||a.group>=st.groups)return reject('مجموعة غير متاحة.');
  if(prev.turns>=st.turnBudget)return reject('استخدم التراجع لتجربة ترتيب أقل تبديلًا.');
  journal=[...r.journal,a.group];
 }else if(a.type==='undo'&&r.journal.length){journal=r.journal.slice(0,-1)}
 else if(a.type==='reset'&&r.journal.length){journal=[]}
 else return reject('لا توجد حركة متاحة.');
 const next=run(st,journal);if(!next)return reject('تعذر تنفيذ الحركة.');
 const saved={...s,records:{...s.records,[s.active]:{journal,solved:next.won}}};
 return {state:saved,trace,message:next.won?'ارتوت الحديقة كاملة دون قطرة زائدة.':trace?'وصلت قطرة إلى الحوض '+ar(trace.basin+1)+'.':a.type==='undo'?'استُعيدت الحركة السابقة.':a.type==='reset'?'عادت الحديقة إلى بدايتها.':'تغيّر اتجاه المجموعة '+ar(a.group+1)+'.'};
}
