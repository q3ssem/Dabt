import {createEngine,stageIds} from './engine.mjs';
const clone=x=>JSON.parse(JSON.stringify(x));
const engines=new Map(stageIds.map(id=>[id,createEngine(id)])),masters=new Map(stageIds.map(id=>[id,createEngine(id,'master')]));
const legacyId=stageIds.at(-1), MAX=256;
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const record=E=>({state:E.initial(),undo:[],redo:[],hints:0});
const bankFor=(x,id)=>x.schema===3&&!x.classicIds.includes(id)?'master':'classic';
const engineFor=(x,id)=>(bankFor(x,id)==='master'?masters:engines).get(id);
const fresh=(classic=false)=>({schema:classic?2:3,...(classic?{}:{bank:'laser-master-v1',classicIds:[]}),active:stageIds[0],records:Object.fromEntries(stageIds.map(id=>[id,record((classic?engines:masters).get(id))])),completed:{},legacyCompletion:false});
function legal(E,s){return E.validateState(s)&&Object.keys(s).length===3;}
function adjacent(a,b){return b.turns===a.turns+1&&a.orientation.filter((v,i)=>v!==b.orientation[i]).length===1;}
export function validateSave(x){try{if(x?.schema===1)return legal(engines.get(legacyId),x.state)&&Number.isInteger(x.hints)&&x.hints>=0&&x.hints<=3;
 if(![2,3].includes(x?.schema)||!engines.has(x.active)||!x.records||!x.completed||typeof x.legacyCompletion!=='boolean'||Object.keys(x.records).length!==stageIds.length)return false;
 if(x.schema===3&&(x.bank!=='laser-master-v1'||!Array.isArray(x.classicIds)||new Set(x.classicIds).size!==x.classicIds.length||x.classicIds.some(id=>!engines.has(id))||x.legacyCompletion&&!x.classicIds.includes(legacyId)))return false;
 for(const id of stageIds){const E=engineFor(x,id),r=x.records[id];if(!r||!legal(E,r.state)||!Number.isInteger(r.hints)||r.hints<0||r.hints>3||!Array.isArray(r.undo)||!Array.isArray(r.redo)||r.undo.length>MAX||r.redo.length>MAX)return false;
 const chain=[...r.undo,r.state,...r.redo.slice().reverse()];if(chain.some(s=>!legal(E,s))||chain.some((s,i)=>i>0&&!adjacent(chain[i-1],s)))return false;}
 for(const [id,s] of Object.entries(x.completed)){const E=engineFor(x,id);if(!E||!legal(E,s)||!E.evaluate(s.orientation).won)return false;}
 if(x.legacyCompletion&&!Object.hasOwn(x.completed,legacyId))return false;return true;}catch{return false}}
export function normalize(x){if(!validateSave(x))return null;if(x.schema===3)return clone(x);let old=clone(x);if(x.schema===1){old=fresh(true);old.active=legacyId;old.records[legacyId].state=clone(x.state);old.records[legacyId].hints=x.hints;if(engines.get(legacyId).evaluate(x.state.orientation).won){old.completed[legacyId]=clone(x.state);old.legacyCompletion=true;}}
 const out=fresh();out.active=old.active;out.completed=clone(old.completed);out.legacyCompletion=old.legacyCompletion;out.classicIds=stageIds.filter(id=>{const r=old.records[id];return id===old.active||Object.hasOwn(old.completed,id)||r.state.turns>0||r.undo.length||r.redo.length||r.hints||!eq(r.state.orientation,engines.get(id).initial().orientation);});for(const id of out.classicIds)out.records[id]=clone(old.records[id]);return validateSave(out)?out:null;}
export function createSession(){let data=fresh(); const active=()=>data.records[data.active],E=()=>engineFor(data,data.active);
 const solved=()=>data.legacyCompletion||Object.keys(data.completed).length===stageIds.length;
 function restore(x){const next=normalize(x);if(!next)return false;data=next;return true;}
 function snapshot(){const r=active();return {stageId:data.active,layoutId:E().layoutId,layoutBank:bankFor(data,data.active),state:clone(r.state),hintCount:r.hints,completed:Object.keys(data.completed),legacyCompletion:data.legacyCompletion,canUndo:!!r.undo.length,canRedo:!!r.redo.length,stageSolved:E().evaluate(r.state.orientation).won};}
 function dispatch(a){if(!a||typeof a!=='object')return false;let r=active(),engine=E(),next,message='';switch(a.type){
 case 'stage':if(!engines.has(a.stageId))return false;data.active=a.stageId;break;
 case 'rotate':next=engine.rotate(r.state,a.i);if(!next||r.state.turns===Number.MAX_SAFE_INTEGER)return false;r.undo.push(r.state);if(r.undo.length>MAX)r.undo.shift();r.redo=[];r.state=next;r.hints=0;break;
 case 'undo':if(!r.undo.length)return false;r.redo.push(r.state);r.state=r.undo.pop();r.hints=0;break;
 case 'redo':if(!r.redo.length)return false;r.undo.push(r.state);r.state=r.redo.pop();r.hints=0;break;
 case 'reset':data.records[data.active]=record(engine);break;
 case 'hint':r.hints=Math.min(3,r.hints+1);message=engine.hint(r.state);if(r.hints>=2&&!engine.evaluate(r.state.orientation).won){const ev=engine.evaluate(r.state.orientation);const i=ev.rays.findIndex((ray,j)=>!ev.receiver[j]);if(i>=0&&ev.rays[i].mirrors.size){const k=[...ev.rays[i].mirrors].at(-1),[x,y]=engine.definition().mirrors[k];message+=` راجع آخر مرآة بلغها الشعاع ${i===0?'الذهبي':'الأزرق'}: الصف ${y+1}، العمود ${x+1}.`; }else if(r.hints===3)message+=' تتبّع الشعاعين كلًا على حدة، ثم قارن البلورات.';}break;
 default:return false;}
 r=active();if(E().evaluate(r.state.orientation).won)data.completed[data.active]=clone(r.state);return {state:snapshot(),message};}
 return {snapshot,dispatch,restore,validateState:validateSave,serialize:()=>clone(data),isSolved:solved};}
