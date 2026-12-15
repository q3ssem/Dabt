export function createEngine(level, rules){
 let history=[],state=rules.initial(level);const clone=x=>structuredClone(x);
 const snapshot=()=>clone(state);
 function dispatch(action){const result=rules.step(level,state,action);if(result.ok){state=result.state;history.push(clone(action));}return {...result,state:snapshot()};}
 function reset(){history=[];state=rules.initial(level);return snapshot();}
 function restore(data){const oldState=state,oldHistory=history;let accepted=false;try{reset();if(!data||data.schema!==1||!Array.isArray(data.actions)||data.actions.length>300)return false;for(const a of data.actions){if(!dispatch(a).ok){reset();return false;}}accepted=true;return true}catch{return false}finally{if(!accepted){state=oldState;history=oldHistory;}}}
 return {dispatch,snapshot,reset,restore,serialize:()=>({schema:1,actions:clone(history)}),isSolved:()=>state.status==='success',hint:()=>rules.hint(level,state)};
}
const wrap=n=>((n-1)%5+5)%5+1;
export function solve(l){const out=[];for(let a=1;a<=2;a++)for(let b=1;b<=2;b++){let notes=Array(l.size).fill(null);notes[0]=l.anchor;let valid=true;function put(i,n){if(notes[i]!==null&&notes[i]!==n)valid=false;notes[i]=n;}
 l.echoA.forEach((n,i)=>{if(n!==null)put(i,wrap(n-a))});l.echoB.forEach((n,i)=>{if(n!==null)put(l.size-1-i,wrap(n+b))});if(valid&&notes.every(n=>n!==null))out.push(notes);}return out;}
export const rules={initial:()=>({notes:[],status:'playing'}),step(l,s,a){if(s.status==='success'||!a)return {ok:false,message:'أعد البدء للعزف مجدداً'};if(a.type==='undo'&&s.notes.length)return {ok:true,state:{notes:s.notes.slice(0,-1),status:'playing'}};if(a.type!=='pluck'||!Number.isInteger(a.note)||a.note<1||a.note>5||s.notes.length>=l.size)return {ok:false,message:'راجع الأوتار'};const notes=[...s.notes,a.note];let status='playing';if(notes.length===l.size)status=solve(l).some(x=>x.every((n,i)=>n===notes[i]))?'success':'error';return {ok:true,state:{notes,status},message:status==='error'?'اللحن لا يطابق الصدفتين؛ تراجع عن النغمات وراجع ترتيب الصدى.':''};},hint:()=> 'ابدأ بالنغمة المثبتة؛ قارنها بأول صدى وآخر صدى لتعرف مقدار التحويل. الصدى الثاني معكوس زمنياً.'};
