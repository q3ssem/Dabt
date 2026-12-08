import stages from './stages.mjs';
import masterStages from './master-stages.mjs';
import {create,act} from './original-engine.mjs';
export {stages};
export const copy=x=>structuredClone(x), ids=stages.map(s=>s.stageId), defs=new Map(stages.map(s=>[s.stageId,s.definition]));
const historic=stages.find(s=>s.original).stageId, LIMIT=64;
const masters=new Map(masterStages.map(s=>[s.stageId,s]));
export const stageDefinition=(s,id=s.stageId)=>s.schema===3&&!s.classicIds.includes(id)?masters.get(id).definition:defs.get(id);
export const layoutKey=s=>s.schema===3&&!s.classicIds.includes(s.stageId)?masters.get(s.stageId).layoutId:s.stageId;
const blank=()=>({door:null,orient:[null,null,null],last:null,won:false,phase:'start'});
const fresh=()=>({frame:blank(),undo:[],redo:[],proof:null,hints:0});
const initialClassic=()=>({schema:2,stageId:ids[0],records:Object.fromEntries(ids.map(id=>[id,fresh()])),legacyProof:null});
export const initial=()=>({...initialClassic(),schema:3,bank:'door-master-v1',classicIds:[]});
export const current=s=>s.records[s.stageId];
const frame=s=>({door:s.door,orient:s.orient.slice(),last:s.last,won:s.won,phase:s.phase});
function validFrame(d,f){if(!f||![null,1,2,3].includes(f.door)||!Array.isArray(f.orient)||f.orient.length!==3||!f.orient.every(v=>[null,0,1].includes(v))||![null,0,1,2].includes(f.last)||typeof f.won!=='boolean'||!['start','interact','error','success'].includes(f.phase))return false;
 if(f.last!==null&&f.orient[f.last]===null)return false;
 if(f.phase==='start'&&(f.door!==null||f.orient.some(v=>v!==null)||f.last!==null))return false;
 if(f.won!== (f.phase==='success'))return false;
 if(f.phase==='error'||f.won){const x=act({...f,definition:d,won:false},{type:'check'});return x.accepted&&x.state.won===f.won;}
 return true;}
function proofOK(d,p){return p===null||(validFrame(d,p)&&p.won===true)}
function validNew(s){if(!s||![2,3].includes(s.schema)||!defs.has(s.stageId)||!s.records||Object.keys(s.records).length!==ids.length||!proofOK(defs.get(historic),s.legacyProof))return false;if(s.schema===3&&(s.bank!=='door-master-v1'||!Array.isArray(s.classicIds)||new Set(s.classicIds).size!==s.classicIds.length||s.classicIds.some(id=>!defs.has(id))||s.legacyProof&&!s.classicIds.includes(historic)))return false;return ids.every(id=>{const r=s.records[id],d=stageDefinition(s,id);return r&&validFrame(d,r.frame)&&Array.isArray(r.undo)&&Array.isArray(r.redo)&&r.undo.length+r.redo.length<=LIMIT&&r.undo.every(f=>validFrame(d,f))&&r.redo.every(f=>validFrame(d,f))&&proofOK(d,r.proof)&&(!r.frame.won||r.proof!==null)&&Number.isInteger(r.hints)&&r.hints>=0&&r.hints<=3})}
function legacy(raw){if(!raw||raw.schema!==1||!Number.isInteger(raw.hints)||raw.hints<0||raw.hints>3||raw.state?.schema!==1||!Array.isArray(raw.state.actions)||raw.state.actions.length>10000)return null;
 const d=defs.get(historic),s=initialClassic(),r=s.records[historic];let f=create(d);for(const a of raw.state.actions){if(!a||!['door','orient','check'].includes(a.type))return null;const z=act(f,a);if(!z.accepted)return null;r.undo.push(frame(f));if(r.undo.length>LIMIT)r.undo.shift();f=z.state;}r.frame=frame(f);r.hints=raw.hints;s.stageId=historic;if(f.won){r.proof=frame(f);s.legacyProof=frame(f)}return s;}
export function validateState(s){try{return validNew(s)||!!legacy(s)}catch{return false}}
export function normalize(s){try{const old=validNew(s)?copy(s):legacy(s);if(!old)return null;if(old.schema===3)return old;const retained=ids.filter(id=>{const r=old.records[id];return id===old.stageId||r.proof||r.undo.length||r.redo.length||r.hints||r.frame.phase!=='start'||(id===historic&&old.legacyProof);});const y={...old,schema:3,bank:'door-master-v1',classicIds:retained};return validNew(y)?y:null;}catch{return null}}
export const isSolved=s=>s.legacyProof!==null||ids.every(id=>s.records[id].proof!==null);
export const countCompleted=s=>ids.filter(id=>s.records[id].proof!==null).length;
const remember=(r,f)=>{r.undo.push(copy(f));if(r.undo.length>LIMIT)r.undo.shift();r.redo=[]};
const hasOp=(x,op)=>Array.isArray(x)&&(x[0]===op||x.slice(1).some(y=>hasOp(y,op)));
export function hint(d,f,level){if(f.won)return 'تم حل المرحلة. انتقل إلى المرحلة التالية.';if(f.door===null||f.orient.includes(null))return level===1?(d.requiredTrue===1?'ابدأ بفرضية: أي نقش قد يكون الصادق الوحيد؟':'ابدأ بفرضية: أي نقش قد يكون الكاذب الوحيد؟'):level===2?'ضع المفتاح عند باب مفترض، وحدد اتجاه كل حارس وفق فرضيتك.':'اختبر مضمون كل نقش وفق الباب واتجاهات الحراس، ثم قارن صدقه بالاتجاه الذي اخترته.';
 if(f.orient.filter(v=>v===1).length!==d.requiredTrue)return d.requiredTrue===1?'راجع عدد الحراس المواجهين: يجب أن يكون نقش واحد فقط صادقًا.':'راجع عدد الحراس المواجهين: يجب أن يكون نقشَان فقط صادقين.';
 if(level===1)return 'راجع النقوش واحدًا واحدًا دون تغيير فرضية الباب أثناء الفحص.';
 if(level===2){if(d.rules.some(x=>hasOp(x,'eq')))return 'عبارتان لهما الصدق نفسه تعنيان أن كلتيهما صادقة أو كلتيهما كاذبة.';if(d.rules.some(x=>hasOp(x,'xor')))return 'واحد فقط صحيح: لا يجوز صدق الجزأين معًا أو كذبهما معًا.';if(d.rules.some(x=>hasOp(x,'not')))return 'انتبه إلى النفي: يقلب قيمة صدق العبارة التي ينطبق عليها.';return 'عندما يشير نقش إلى نقش آخر، اختبر اتساق فرضيتيهما معًا.';}
 return 'افترض الباب المختار صحيحًا، وطبّق مضمون النقوش الثلاثة على اتجاهاتك الحالية. إذا اختلف أي مضمون عن اتجاه حارسه فغيّر فرضية واحدة وأعد الفحص.';}
export function transition(s,a){const r=current(s),d=stageDefinition(s),bad=(message='الحركة غير متاحة.')=>({accepted:false,message,kind:'error'});if(!a||typeof a.type!=='string')return bad();
 if(a.type==='stage'){if(!defs.has(a.stageId))return bad();s.stageId=a.stageId;return {accepted:true,message:'تم اختيار المرحلة.'}}
 if(a.type==='hint'){r.hints=Math.min(3,r.hints+1);return {accepted:true,message:hint(d,r.frame,r.hints),kind:'hint'}}
 if(a.type==='reset'){const p=r.proof;s.records[s.stageId]=fresh();s.records[s.stageId].proof=p;return {accepted:true,message:'أعيدت المرحلة إلى بدايتها.'}}
 if(a.type==='undo'||a.type==='redo'){const from=a.type==='undo'?r.undo:r.redo,to=a.type==='undo'?r.redo:r.undo;if(!from.length)return bad();to.push(copy(r.frame));r.frame=from.pop();r.hints=0;return {accepted:true,message:a.type==='undo'?'تم التراجع.':'تمت الإعادة.'}}
 if(!['door','orient','check'].includes(a.type))return bad();const z=act({...r.frame,definition:d},a);if(!z.accepted)return bad(z.message);const next=frame(z.state);remember(r,r.frame);r.frame=next;r.hints=0;if(next.won)r.proof=copy(next);
 return {accepted:true,message:a.type==='check'?(next.won?'اتّفقت النقوش والاتجاهات، وظهر الكنز.':'لم تتفق النقوش مع افتراضاتك. راجع عدد النقوش الصادقة واتساقها.'):z.state.message,kind:a.type==='check'&&!next.won?'error':undefined};}
