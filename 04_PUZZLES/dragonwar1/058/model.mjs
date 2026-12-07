import * as E from './engine.js';
import stages from './stages.mjs';
import kind from './kind.mjs';
const copy=structuredClone;
const own=(x,k)=>Object.hasOwn(x,k);
const isPlain=x=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.getPrototypeOf(x)===Object.prototype;
const canonical=a=>{
 if(!isPlain(a))return null;
 if(kind==='lock'){if(a.type==='digit'&&Number.isInteger(a.value))return {type:a.type,value:a.value};if(['erase','check'].includes(a.type))return {type:a.type};}
 if(kind==='flow'){if(a.type==='cell'&&Array.isArray(a.args)&&a.args.length===1&&Number.isInteger(a.args[0]))return {type:'cell',args:[a.args[0]]};if(a.type==='check')return {type:'check'};}
 if(kind==='tan'||kind==='stroke'){const c=a.command;if(a.type!=='source'||!isPlain(c)||!Number.isInteger(c.i))return null;if(kind==='stroke'&&c.type==='node')return {type:'source',command:{type:'node',i:c.i}};if(kind==='tan'&&['rotate','flip','remove'].includes(c.type))return {type:'source',command:{type:c.type,i:c.i}};if(kind==='tan'&&c.type==='place'&&Number.isInteger(c.at))return {type:'source',command:{type:'place',i:c.i,at:c.at}};}
 if(kind==='untangle'&&a.type==='move'&&Number.isInteger(a.index)&&Number.isFinite(a.x)&&Number.isFinite(a.y))return {type:'move',index:a.index,x:a.x,y:a.y};
 return null;
};
function engine(d){let s=kind==='lock'?E.initial():kind==='flow'?E.create(d):kind==='tan'?E.makeEngine(d):kind==='stroke'?new E.Engine(d):E.createEngine(d);
 return {apply(a){if(kind==='lock'){let t=E.step(s,a,d);if(!t)return {ok:false};s=t;return {ok:true}}if(kind==='flow'){const r=E.act(s,a);if(r.accepted)s=r.state;return {ok:r.accepted,message:r.message||s.message}}if(kind==='untangle')return {ok:s.dispatch(a)};return s.act(a.command)},
  snapshot(){if(kind==='lock')return {state:copy(s),won:E.solved(s,d),error:E.error(s,d)};if(kind==='flow')return copy(s);if(kind==='stroke')return {l:copy(s.l),nodes:[...s.nodes],path:[...s.path],used:new Set(s.used),solved:s.solved};return s.snapshot()},
  won(){return kind==='lock'?E.solved(s,d):kind==='flow'?s.won:kind==='tan'?s.solved():kind==='stroke'?s.solved:s.isSolved()},hint(){return kind==='lock'?E.hint(s,d):kind==='flow'?E.hint(s):s.hint()}};
}
const ids=stages.map(s=>s.stageId);const original=stages.find(s=>s.original);const MAX=10000;
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function hydrate(d,actions){if(!Array.isArray(actions)||actions.length>MAX)return null;const m=engine(d);for(const a of actions){const c=canonical(a);if(!c||!same(a,c)||!m.apply(c).ok)return null}return m}
export function createModel(){let selected=ids[0], records=new Map(), active, cacheKey='', cacheValid=false;
 const ensure=id=>{let r=records.get(id);if(!r){r={actions:[],redo:[],hints:0,completion:null};records.set(id,r)}return r};
 const def=id=>stages[ids.indexOf(id)].definition;const rebuild=()=>{active=hydrate(def(selected),ensure(selected).actions);if(!active)throw Error('invalid internal history')};rebuild();
 const serialize=()=>({schema:2,selected,records:Object.fromEntries([...records].map(([k,r])=>[k,copy(r)]))});
 const markCache=()=>{cacheKey=JSON.stringify(serialize());cacheValid=true};markCache();
 function parse(x){if(!isPlain(x))return null;if(x.schema===1){if(!original||!isPlain(x.state)||x.state.schema!==1||!Number.isInteger(x.hints)||x.hints<0||x.hints>3)return null;const m=hydrate(original.definition,x.state.actions);if(!m)return null;return {selected:original.stageId,records:new Map([[original.stageId,{actions:copy(x.state.actions),redo:[],hints:x.hints,completion:m.won()?copy(x.state.actions):null}]])}}if(x.schema!==2||!ids.includes(x.selected)||!isPlain(x.records)||Object.keys(x.records).length>ids.length||!own(x.records,x.selected))return null;let rec=new Map();for(const [id,r] of Object.entries(x.records)){if(!ids.includes(id)||!isPlain(r)||!Number.isInteger(r.hints)||r.hints<0||r.hints>3||!(r.completion===null||Array.isArray(r.completion))||!Array.isArray(r.redo)||r.actions?.length+r.redo.length>MAX)return null;const m=hydrate(def(id),r.actions);if(!m||(!r.completion&&m.won())||(r.completion&&!hydrate(def(id),r.completion)?.won()))return null;if(r.redo.length&&!hydrate(def(id),[...r.actions,...r.redo.slice().reverse()]))return null;rec.set(id,copy(r))}return {selected:x.selected,records:rec}}
 return {stages,stage:()=>selected,definition:()=>def(selected),snapshot:()=>({stageId:selected,stage:active.snapshot(),completed:ids.filter(id=>records.get(id)?.completion),canUndo:!!ensure(selected).actions.length,canRedo:!!ensure(selected).redo.length}),viewSnapshot:()=>active.snapshot(),stageWon:()=>active.won(),isSolved:()=>ids.every(id=>records.get(id)?.completion!=null),hint:()=>active.hint(),serialize,validateState(x){try{if(cacheValid&&JSON.stringify(x)===cacheKey)return true;return !!parse(x)}catch{return false}},restore(x){try{const p=parse(x);if(!p)return false;selected=p.selected;records=p.records;rebuild();markCache();return true}catch{return false}},dispatch(a){const r=ensure(selected);if(!isPlain(a))return {ok:false};let out={ok:true};if(a.type==='stage'){if(!ids.includes(a.stageId))return {ok:false};selected=a.stageId;rebuild()}else if(a.type==='hint'){r.hints=Math.min(3,r.hints+1);out.message=active.hint()}else if(a.type==='reset'){r.actions=[];r.redo=[];r.hints=0;rebuild()}else if(a.type==='undo'){if(!r.actions.length)return {ok:false};r.redo.push(r.actions.pop());rebuild()}else if(a.type==='redo'){if(!r.redo.length)return {ok:false};const c=r.redo.at(-1);out=active.apply(c);if(!out.ok)return out;r.actions.push(r.redo.pop())}else{const c=canonical(a);if(!c||r.actions.length>=MAX)return {ok:false};out=active.apply(c);if(!out.ok)return out;r.actions.push(c);r.redo=[]}if(active.won()&&!ensure(selected).completion)ensure(selected).completion=copy(ensure(selected).actions);markCache();return out}};
}
