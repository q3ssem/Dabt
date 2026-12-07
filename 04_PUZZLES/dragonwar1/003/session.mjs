import {createEngine,stageIds} from './engine.mjs';
const clone=x=>JSON.parse(JSON.stringify(x));
const engines=new Map(stageIds.map(id=>[id,createEngine(id)]));
const legacyId=stageIds.at(-1), MAX=256;
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const record=E=>({state:E.initial(),undo:[],redo:[],hints:0});
const fresh=()=>({schema:2,active:stageIds[0],records:Object.fromEntries(stageIds.map(id=>[id,record(engines.get(id))])),completed:{},legacyCompletion:false});
function legal(E,s){return E.validateState(s)&&Object.keys(s).length===3;}
function adjacent(a,b){return b.turns===a.turns+1&&a.orientation.filter((v,i)=>v!==b.orientation[i]).length===1;}
export function validateSave(x){try{if(x?.schema===1)return legal(engines.get(legacyId),x.state)&&Number.isInteger(x.hints)&&x.hints>=0&&x.hints<=3;
 if(x?.schema!==2||!engines.has(x.active)||!x.records||!x.completed||typeof x.legacyCompletion!=='boolean'||Object.keys(x.records).length!==stageIds.length)return false;
 for(const id of stageIds){const E=engines.get(id),r=x.records[id];if(!r||!legal(E,r.state)||!Number.isInteger(r.hints)||r.hints<0||r.hints>3||!Array.isArray(r.undo)||!Array.isArray(r.redo)||r.undo.length>MAX||r.redo.length>MAX)return false;
 const chain=[...r.undo,r.state,...r.redo.slice().reverse()];if(chain.some(s=>!legal(E,s))||chain.some((s,i)=>i>0&&!adjacent(chain[i-1],s)))return false;}
 for(const [id,s] of Object.entries(x.completed)){const E=engines.get(id);if(!E||!legal(E,s)||!E.evaluate(s.orientation).won)return false;}
 if(x.legacyCompletion&&!Object.hasOwn(x.completed,legacyId))return false;return true;}catch{return false}}
export function createSession(){let data=fresh(); const active=()=>data.records[data.active],E=()=>engines.get(data.active);
 const solved=()=>data.legacyCompletion||Object.keys(data.completed).length===stageIds.length;
 function restore(x){if(!validateSave(x))return false;if(x.schema===1){data=fresh();data.active=legacyId;data.records[legacyId].state=clone(x.state);data.records[legacyId].hints=x.hints;if(E().evaluate(active().state.orientation).won){data.completed[legacyId]=clone(x.state);data.legacyCompletion=true;}}else data=clone(x);return true;}
 function snapshot(){const r=active();return {stageId:data.active,state:clone(r.state),hintCount:r.hints,completed:Object.keys(data.completed),legacyCompletion:data.legacyCompletion,canUndo:!!r.undo.length,canRedo:!!r.redo.length,stageSolved:E().evaluate(r.state.orientation).won};}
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
