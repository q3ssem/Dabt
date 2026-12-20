import {stages} from './stages.mjs';
export const BANK='CARAVAN_R01';
const index=new Map(stages.map(g=>[g.id,g]));
export const stageOf=id=>index.get(id);
export const initial=()=>({version:1,bankId:BANK,active:stages[0].id,records:{}});
const freshRecord=()=>({journal:[],won:false,proof:[]});
export const recordOf=(s,id=s.active)=>s.records[id]||freshRecord();
export const emptyPosition=g=>({boat:g.startBank,positions:g.entities.map(()=>g.startBank)});
export const reached=(g,p)=>p.boat===g.goalBank&&p.positions.every(b=>b===g.goalBank);
const error=(code,message,conflicts=[])=>({code,message,conflicts});
export function cross(g,p,a) {
 if(!a||!Array.isArray(a.cargo)||!Number.isInteger(a.toBank)||!g.connections[p.boat]?.includes(a.toBank))
   return error('destination','اختر مرسى متصلًا بمرساك الحالي.');
 const indices=a.cargo.map(id=>g.entities.findIndex(e=>e.id===id));
 if(indices.some(i=>i<0||p.positions[i]!==p.boat)||new Set(indices).size!==indices.length)
   return error('cargo','اختر حمولة من المرسى الذي يقف فيه القارب.');
 if(indices.length>g.maxCargoItems)return error('seats','الحمولة أكبر من عدد الأماكن المتاحة.');
 if(!indices.length&&!g.emptyReturnAllowed)return error('empty','لا يمكن الإبحار فارغًا.');
 if(indices.reduce((w,i)=>w+g.entities[i].weight,0)>g.capacityWeight)return error('weight','هذه الحمولة تتجاوز سعة القارب. أعد عنصرًا إلى المرسى.');
 const positions=[...p.positions];for(const i of indices)positions[i]=a.toBank;
 for(const [u,v] of g.conflicts)if(positions[u]===positions[v]&&positions[u]!==a.toBank)
   return error('conflict','سيبقى '+g.entities[u].labelAr+' و'+g.entities[v].labelAr+' معًا دون إشراف ورد.',[g.entities[u].id,g.entities[v].id]);
 return {pos:{boat:a.toBank,positions}};
}
export function replay(g,journal) {
 if(!Array.isArray(journal))return null;let p=emptyPosition(g);
 for(const t of journal){if(reached(g,p))return null;const out=cross(g,p,t);if(!out.pos)return null;p=out.pos}return p;
}
export function validateState(s) {
 if(!s||s.version!==1||s.bankId!==BANK||!stageOf(s.active)||!s.records||typeof s.records!=='object'||Array.isArray(s.records))return false;
 for(const [id,r] of Object.entries(s.records)){
  const g=stageOf(id);if(!g||!r||typeof r.won!=='boolean'||!Array.isArray(r.journal)||!Array.isArray(r.proof))return false;
  const pos=replay(g,r.journal),proof=replay(g,r.proof);
  if(!pos||!proof||r.won!==reached(g,proof)||(!r.won&&(r.proof.length||reached(g,pos))))return false;
 }
 return true;
}
export const won=s=>stages.every(g=>recordOf(s,g.id).won);
export function transition(s,a) {
 if(!a||typeof a!=='object')return error('action','اختر خطوة.');
 if(a.type==='stage')return stageOf(a.id)?{state:{...s,active:a.id}}:error('stage','مرحلة غير موجودة.');
 const g=stageOf(s.active),old=recordOf(s),pos=replay(g,old.journal);
 if(!pos)return error('state','تعذر استعادة المرحلة.');
 let next;
 if(a.type==='sail'){
  if(reached(g,pos))return error('done','اكتملت المرحلة.');
  const out=cross(g,pos,a);if(!out.pos)return out;
  const journal=[...old.journal,{toBank:a.toBank,cargo:[...a.cargo]}],finish=reached(g,out.pos);
  next={journal,won:old.won||finish,proof:old.won?old.proof:finish?journal:[]};
 }else if(a.type==='undo'){
  if(!old.journal.length)return error('undo','لا توجد رحلة للتراجع عنها.');
  next={...old,journal:old.journal.slice(0,-1)};
 }else if(a.type==='reset')next={...old,journal:[]};
 else return error('action','الخطوة غير معروفة.');
 return {state:{...s,records:{...s.records,[g.id]:next}}};
}
