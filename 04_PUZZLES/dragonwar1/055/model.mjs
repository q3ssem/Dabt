// Workshop 055: stage controller over the exact historical Engine.
import {Engine} from './engine.js';
import stages from './stages.json' with {type:'json'};
export const STAGES=Object.freeze(stages.sort((a,b)=>a.displayOrder-b.displayOrder));
const byId=new Map(STAGES.map(s=>[s.stageId,s]));
const original=STAGES.find(s=>s.original).stageId;
const DIR=['u','d','l','r'];const copy=x=>structuredClone(x);
const capture=e=>({player:e.player,boxes:[...e.boxes],pushes:e.pushes,solved:e.solved});
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const validMove=a=>a?.type==='move'&&DIR.includes(a.d);
const LIMIT=10000;
export function createSession(){
 let current=STAGES[0].stageId, records=new Map(), completed=new Set(), wins=new Map(), hints=0;
 function fresh(id){return {engine:new Engine(byId.get(id).definition),moves:[],redo:[]};}
 function record(id){if(!records.has(id))records.set(id,fresh(id));return records.get(id)}
 record(current);
 function snapshot(){let r=record(current);return {stageId:current,displayOrder:byId.get(current).displayOrder,stageCount:STAGES.length,...capture(r.engine),moves:r.moves.length,canUndo:r.moves.length>0,canRedo:r.redo.length>0,completed:[...completed].sort(),hints};}
 // Only certain static dead squares, plus a solid 2x2 block containing an off-goal crate.
 // Reverse geometry is computed per definition at first use, never a global solver.
 const deadCache=new Map();
 function deadSquares(e){let id=current;if(deadCache.has(id))return deadCache.get(id);let live=new Set(e.l.goals),q=[...live];const opp={u:'d',d:'u',l:'r',r:'l'};for(let k=0;k<q.length;k++)for(let d of DIR){let b=e.step(q[k],opp[d]),p=e.step(b,opp[d]);if(e.open(b)&&e.open(p)&&!live.has(b)){live.add(b);q.push(b)}}let dead=new Set(e.l.wall.flatMap((w,i)=>!w&&!live.has(i)?[i]:[]));deadCache.set(id,dead);return dead;}
 function risk(e){let d=deadSquares(e);let b=e.boxes.find(x=>d.has(x)&&!e.l.goals.includes(x));if(b!==undefined)return {kind:'static-dead',cell:b};let boxes=new Set(e.boxes),w=e.l.w;for(let y=0;y<e.l.h-1;y++)for(let x=0;x<w-1;x++){let i=y*w+x,group=[i,i+1,i+w,i+w+1];if(group.every(v=>!e.open(v)||boxes.has(v))&&group.some(v=>boxes.has(v)&&!e.l.goals.includes(v)))return {kind:'blocked-square',cell:group.find(v=>boxes.has(v)&&!e.l.goals.includes(v))};}return null;}
 function hint(){let e=record(current).engine,r=risk(e);if(r)return {text:'صندوق في موضع حصر مؤكد؛ حاول التراجع قبل متابعة النقل.',cell:r.cell,kind:r.kind};if(e.solved)return {text:'أحسنت، جميع الصناديق في أهدافها.'};let reach=new Set([e.player]),queue=[e.player],boxes=new Set(e.boxes);for(let i=0;i<queue.length;i++)for(let d of DIR){let n=e.step(queue[i],d);if(e.open(n)&&!boxes.has(n)&&!reach.has(n)){reach.add(n);queue.push(n)}}const opp={u:'d',d:'u',l:'r',r:'l'};let choices=[];for(let b of e.boxes)for(let d of DIR){let from=e.step(b,opp[d]),to=e.step(b,d);if(reach.has(from)&&e.open(to)&&!boxes.has(to)&&!deadSquares(e).has(to))choices.push({b,from,to});}let c=choices.find(c=>!e.l.goals.includes(c.b)&&e.l.goals.includes(c.to))??choices.find(c=>!e.l.goals.includes(c.b))??choices[0];return c?{text:hints<=1?'ابحث عن ممر يسمح لك بالوقوف خلف صندوق غير مستقر على هدفه.':hints===2?'فكّر في إعادة تموضع الصندوق المحدد، واترك ممرًا لتغيير اتجاه الدفع.':'يمكن الوصول إلى موضع الدفع المحدد الآن؛ افحص عواقب الدفع قبل تنفيذه.',...(hints>=2?{cell:hints===2?c.b:c.from}:{}),kind:'reachable-push-not-solution'}:{text:'راجع ترتيب الصناديق؛ قد تحتاج إلى التراجع لاستعادة ممر للدفع.'};}
 function mark(){let r=record(current);if(r.engine.solved&&!completed.has(current)){completed.add(current);wins.set(current,[...r.moves]);}}
 function dispatch(a){if(!a||typeof a!=='object')return {accepted:false};let r=record(current),e=r.engine;
  if(a.type==='selectStage'){if(!byId.has(a.stageId))return {accepted:false};current=a.stageId;record(current);hints=0;return {accepted:true};}
  if(a.type==='reset'){records.set(current,fresh(current));hints=0;return {accepted:true};}
  if(a.type==='hint'){hints=Math.min(3,hints+1);return {accepted:true,hint:hint()};}
  if(a.type==='undo'||a.type==='source'&&a.command?.type==='undo'){
    if(!r.moves.length)return {accepted:false,message:'لا توجد حركة للتراجع.'}; // allow undo after win; preserve earned completion
    e.solved=false;let res=e.act({type:'undo'});if(!res.ok)throw Error('undo invariant');e.solved=e.boxes.every(b=>e.l.goals.includes(b));r.redo.push(r.moves.pop());return {accepted:true};}
  if(a.type==='redo'){if(!r.redo.length||e.solved)return {accepted:false};let d=r.redo.at(-1),v=e.act({type:'move',d});if(!v.ok)return {accepted:false};r.redo.pop();r.moves.push(d);mark();return {accepted:true,message:v.message};}
  if(a.type!=='source'||!validMove(a.command)||r.moves.length>=LIMIT)return {accepted:false};
  let v=e.act(a.command);if(!v.ok)return {accepted:false,message:v.message};r.moves.push(a.command.d);r.redo=[];mark();return {accepted:true,message:v.message};
 }
 function serialize(){return {schema:2,stageId:current,hints,completed:[...completed].sort(),wins:Object.fromEntries([...wins].sort(([a],[b])=>a.localeCompare(b))),records:Object.fromEntries([...records].sort(([a],[b])=>a.localeCompare(b)).map(([id,r])=>[id,{moves:[...r.moves],redo:[...r.redo],state:capture(r.engine)}]))};}
 function parse(raw){try{
  if(raw?.schema===1){ // exact historical envelope: schema:1,state:{schema:1,actions},hints
    if(raw.state?.schema!==1||!Array.isArray(raw.state.actions)||raw.state.actions.length>LIMIT||!Number.isInteger(raw.hints)||raw.hints<0||raw.hints>3)return null;let r=fresh(original);for(let a of raw.state.actions){if(a.type!=='source')return null;if(a.command?.type==='undo'){if(!r.moves.length||!r.engine.act(a.command).ok)return null;r.moves.pop()}else{if(!validMove(a.command)||!r.engine.act(a.command).ok)return null;r.moves.push(a.command.d)}}return {current:original,hints:raw.hints,records:new Map([[original,r]]),completed:new Set(r.engine.solved?[original]:[]),wins:new Map(r.engine.solved?[[original,[...r.moves]]]:[])};
  }
  if(raw?.schema!==2||!byId.has(raw.stageId)||!Number.isInteger(raw.hints)||raw.hints<0||raw.hints>3||!Array.isArray(raw.completed)||!raw.records||typeof raw.records!=='object'||Array.isArray(raw.records))return null;
  let c=new Set(raw.completed);if(!raw.wins||typeof raw.wins!=='object'||Array.isArray(raw.wins)||Object.keys(raw.wins).length!==c.size)return null;let winMap=new Map();for(let id of c){if(!byId.has(id)||!Array.isArray(raw.wins[id])||raw.wins[id].length>LIMIT)return null;let e=fresh(id).engine;for(let d of raw.wins[id])if(!DIR.includes(d)||!e.act({type:'move',d}).ok)return null;if(!e.solved)return null;winMap.set(id,[...raw.wins[id]])}if(c.size!==raw.completed.length||[...c].some(id=>!byId.has(id)))return null;let rs=new Map();for(let [id,v] of Object.entries(raw.records)){if(!byId.has(id)||!Array.isArray(v?.moves)||!Array.isArray(v?.redo)||v.moves.length+v.redo.length>LIMIT)return null;let r=fresh(id);for(let d of v.moves){if(!DIR.includes(d)||!r.engine.act({type:'move',d}).ok)return null;r.moves.push(d)}if(!same(capture(r.engine),v.state)||r.engine.solved&&!c.has(id))return null;let test=fresh(id);for(let d of [...v.moves,...v.redo.slice().reverse()])if(!DIR.includes(d)||!test.engine.act({type:'move',d}).ok)return null;r.redo=[...v.redo];rs.set(id,r);}if(!rs.has(raw.stageId)||[...c].some(id=>!rs.has(id)))return null;return {current:raw.stageId,hints:raw.hints,records:rs,completed:c,wins:winMap};
 }catch{return null}}
 // Validate external saves by replay. Cache only an exact serialized snapshot emitted by this instance.
 let trusted=null;function trustedSerialize(){let v=serialize();trusted=JSON.stringify(v);return v;}
 return {snapshot,dispatch,serialize:trustedSerialize,validateState:x=>{try{return JSON.stringify(x)===trusted||!!parse(x)}catch{return false}},restore(x){let n=parse(x);if(!n)return false;({current,hints,records,completed,wins}=n);trusted=null;return true;},isSolved:()=>completed.size===STAGES.length,definition:()=>byId.get(current).definition,risk:()=>risk(record(current).engine)};
}
