// FINAL100 — الجليد المنزلق: the twenty protected stages keep their own session (session.mjs, unchanged) and the
// twenty new stages run on the original R05 engine (engine.js createEngine, unchanged) as a second bank.
// Save: while no new stage has been touched, the saved state is exactly the protected session's state (old saves
// and old players are untouched). Once a new stage is used, the state gains `f100` and the top-level `active` /
// `completed` cover both banks (what the host stage picker reads); the protected part is still validated by the
// protected session's own validator, after the new-bank fields are taken out.
import {createSession,validateSave} from './session.mjs';
import {createEngine} from './engine.js';
import {f100Stages} from './f100-stages.mjs';
import {stageIds as classicIds} from './engine.mjs';
const MAX=128,clone=x=>JSON.parse(JSON.stringify(x));
const byId=new Map(f100Stages.map(s=>[s.stageId,s])),newIds=f100Stages.map(s=>s.stageId),classic=new Set(classicIds);
const E=new Map(f100Stages.map(s=>[s.stageId,createEngine(s.definition)]));
const integer=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const record=id=>({pos:byId.get(id).definition.start,turns:0,undo:[],redo:[],hints:0});
// one slide by the R05 engine: refused at the goal, refused when nothing moves (engine.step)
const slide=(id,pos,i)=>{const r=E.get(id).step({pos},{type:'slide',i});return r.ok?{pos:r.state.pos,path:r.path}:null};
const adjacent=(id,a,b)=>[0,1,2,3].some(i=>slide(id,a,i)?.pos===b);
function reachable(id){const d=byId.get(id).definition,seen=new Set([d.start]),q=[d.start];for(let k=0;k<q.length;k++)for(let i=0;i<4;i++){const n=slide(id,q[k],i);if(n&&!seen.has(n.pos)){seen.add(n.pos);q.push(n.pos)}}return seen}
const REACH=new Map(newIds.map(id=>[id,reachable(id)]));
const won=(id,r)=>r.pos===byId.get(id).definition.goal;
function validRecord(id,r){
 if(!r||!REACH.get(id).has(r.pos)||!integer(r.turns,0,Number.MAX_SAFE_INTEGER-1)||!integer(r.hints,0,3)||!Array.isArray(r.undo)||!Array.isArray(r.redo)||r.undo.length>MAX||r.redo.length>MAX||r.undo.length>r.turns)return false;
 const chain=[...r.undo,r.pos,...r.redo.slice().reverse()];
 if(chain.some(p=>!REACH.get(id).has(p))||chain.some((p,i)=>i>0&&!adjacent(id,chain[i-1],p)))return false;
 if(r.turns===r.undo.length&&chain[0]!==byId.get(id).definition.start)return false;
 return true}
function validBank(b){
 if(!b||b.v!==1||(b.active!==null&&!byId.has(b.active))||!classic.has(b.classicActive)||!b.records||typeof b.records!=='object'||Array.isArray(b.records)||!Array.isArray(b.completed))return false;
 for(const [id,r] of Object.entries(b.records))if(!byId.has(id)||!validRecord(id,r))return false;
 if(b.active!==null&&!Object.hasOwn(b.records,b.active))return false;
 const derived=newIds.filter(id=>Object.hasOwn(b.records,id)&&won(id,b.records[id]));
 return JSON.stringify(derived)===JSON.stringify(b.completed)}
const classicPart=x=>{const{f100,...rest}=x;return {...rest,active:f100.classicActive,completed:x.completed.filter(id=>classic.has(id))}};
export function validateF100(x){try{
 if(!x||typeof x!=='object')return false;
 if(!Object.hasOwn(x,'f100'))return validateSave(x);
 const b=x.f100;if(!validBank(b))return false;const c=classicPart(x);if(!validateSave(c))return false;
 return x.active===(b.active??b.classicActive)&&JSON.stringify(x.completed)===JSON.stringify([...c.completed,...b.completed])}catch{return false}}
export function createF100Session(){
 const base=createSession();let bank={v:1,active:null,classicActive:null,records:{},completed:[]};
 const touched=()=>bank.active!==null||Object.keys(bank.records).length>0;
 const snapNew=()=>{const id=bank.active,r=bank.records[id],s=byId.get(id),c=base.snapshot();
  return {stageId:id,stageMeta:clone({stageId:id,displayOrder:s.displayOrder,definition:s.definition,titleAr:s.titleAr,art:s.art}),displayOrder:s.displayOrder,state:{pos:r.pos,turns:r.turns},hintCount:r.hints,
   completed:[...c.completed,...bank.completed],legacyCompletion:c.legacyCompletion,stageSolved:won(id,r),canUndo:r.undo.length>0,canRedo:r.redo.length>0}};
 function snapshot(){if(bank.active)return snapNew();const c=base.snapshot();c.completed=[...c.completed,...bank.completed];return c}
 function serialize(){const c=base.serialize();if(!touched())return c;bank.classicActive=c.active;
  return {...c,active:bank.active??c.active,completed:[...c.completed,...bank.completed],f100:clone(bank)}}
 // classic hint wording (engine.mjs) over the R05 engine's own moves
 function hint(id,p,level){const d=byId.get(id).definition,n=d.n;if(p===d.goal)return 'وصلت إلى الملاذ.';const q=[{p,first:null}],seen=new Set([p]);
  for(let k=0;k<q.length;k++)for(let i=0;i<4;i++){const a=slide(id,q[k].p,i);if(!a||seen.has(a.pos))continue;const first=q[k].first??{d:i,pos:a.pos};
   if(a.pos===d.goal){if(level===1)return 'ابحث عن نقطة توقف تتيح الاقتراب من البيت؛ المرور فوقه لا يكفي.';if(level===2)return `جرّب التفكير في نقطة توقف في اتجاه ${['الأعلى','اليمين','الأسفل','اليسار'][first.d]}.`;return `تأمل نقطة التوقف: الصف ${Math.floor(first.pos/n)+1}، العمود ${first.pos%n+1}.`}
   seen.add(a.pos);q.push({p:a.pos,first})}
  return 'لا يوجد مسار من نقطة التوقف الحالية؛ تراجع عن آخر انزلاق أو أعد المرحلة.'}
 function dispatchNew(a){const id=bank.active,r=bank.records[id];let motion=null,message='';
  switch(a.type){
  case 'slide':{const next=slide(id,r.pos,a.i);if(!next||r.turns>=Number.MAX_SAFE_INTEGER-2)return false;motion={from:r.pos,to:next.pos,direction:a.i,path:next.path};r.undo.push(r.pos);if(r.undo.length>MAX)r.undo.shift();r.redo=[];r.pos=next.pos;r.turns++;r.hints=0;break}
  case 'undo':if(!r.undo.length)return false;r.redo.push(r.pos);r.pos=r.undo.pop();r.turns--;r.hints=0;break;
  case 'redo':if(!r.redo.length)return false;r.undo.push(r.pos);r.pos=r.redo.pop();r.turns++;r.hints=0;break;
  case 'reset':bank.records[id]=record(id);break;
  case 'hint':r.hints=Math.min(3,r.hints+1);message=hint(id,r.pos,r.hints);break;
  default:return false}
  bank.completed=newIds.filter(k=>Object.hasOwn(bank.records,k)&&won(k,bank.records[k]));
  return {state:snapshot(),motion,message}}
 function dispatch(a){if(!a||typeof a!=='object')return false;
  if(a.type==='stage'){
   if(byId.has(a.stageId)){bank.classicActive=base.snapshot().stageId;bank.active=a.stageId;if(!Object.hasOwn(bank.records,a.stageId))bank.records[a.stageId]=record(a.stageId);return {state:snapshot(),motion:null,message:''}}
   if(!classic.has(a.stageId))return false;bank.active=null;const r=base.dispatch(a);return r?{...r,state:snapshot()}:r}
  if(bank.active)return dispatchNew(a);const r=base.dispatch(a);return r?{...r,state:snapshot()}:r}
 function restore(x){if(!validateF100(x))return false;
  if(!Object.hasOwn(x,'f100')){if(!base.restore(x))return false;bank={v:1,active:null,classicActive:null,records:{},completed:[]};return true}
  if(!base.restore(classicPart(x)))return false;bank=clone(x.f100);return true}
 // Win rule of the game unchanged: the protected session decides when the game is solved.
 return {snapshot,dispatch,serialize,validateState:validateF100,restore,isSolved:base.isSolved,isNew:()=>bank.active!==null}}
