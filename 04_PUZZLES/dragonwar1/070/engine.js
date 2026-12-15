export function createEngine(level){
 const mode=level.number; const empty=()=>mode===71?Array(6).fill(null):[];
 let state=empty(); const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const valid=n=>Number.isInteger(n)&&n>=0&&n<(mode===69?4:5);
 function score(a,b){let exact=a.filter((v,i)=>v===b[i]).length; let total=0;for(let i=0;i<5;i++)total+=Math.min(a.filter(v=>v===i).length,b.filter(v=>v===i).length);return [exact,total-exact]}
 function matches(a){if(mode===69)return a.length===8&&[0,1,2,3].every(v=>a.filter(x=>x===v).length===2)&&level.gaps.every(([v,d])=>a.lastIndexOf(v)-a.indexOf(v)===d)&&a.indexOf(level.before[0])<a.indexOf(level.before[1]);if(mode===70)return a.length===3&&level.clues.every(([g,e,m])=>eq(score(g,a),[e,m]));return a.length===6&&a.every(v=>v===0||v===1)&&a[0]===0&&sum(a)===level.target;}
 function sum(a){return a.reduce((s,v,i)=>s+(v===null?0:level.pairs[i][v]),0)}
 function complete(a){return mode===71?a.every(v=>v!==null):a.length===(mode===69?8:3)}
 function dispatch(action){if(!action||typeof action!=='object')return false; if(action.type==='reset'){state=empty();return true} if(matches(state))return false;
 if(mode===71){if(action.type!=='pick'||!Number.isInteger(action.i)||action.i<0||action.i>=6||![0,1].includes(action.v))return false;state[action.i]=state[action.i]===action.v?null:action.v;return true}
 if(action.type==='undo'&&Number.isInteger(action.i)&&action.i>=0&&action.i<state.length){state=state.slice(0,action.i);return true}
 if(action.type!=='pick'||!valid(action.v)||complete(state)||(mode===69&&state.filter(x=>x===action.v).length>=2))return false;state.push(action.v);return true}
 function hint(){if(mode===69){let bad=level.gaps.find(([v,d])=>state.filter(x=>x===v).length===2&&state.lastIndexOf(v)-state.indexOf(v)!==d);return bad?'راجع المسافة بين اشتعالي '+level.names[bad[0]]+'.':'ارسم المواضع الثمانية ذهنيًا؛ الفاصل بين اشتعالين يقيّد موضعيهما معًا.'}if(mode===70){let bad=state.length===3?level.clues.find(([g,e,m])=>!eq(score(g,state),[e,m])):null;return bad?'ترتيبك لا يطابق السجل '+(level.clues.indexOf(bad)+1)+'. راجع عدد الرموز قبل مواقعها.':'احسب المطابقة مرتين: الموقع الصحيح أولًا، ثم الرموز الباقية دون عدّ الرمز نفسه مرتين.'}return sum(state)>level.target?'مجموع القبطان تجاوز الهدف. قارن فروق قيم الكيسين من كل لون.':'ابدأ بالفرق بين الكيسين من كل لون؛ كل تبديل يزيد نصيب أحدهما وينقص الآخر بالقيمة نفسها.'}
 function snapshot(){return {values:[...state],won:matches(state),error:complete(state)&&!matches(state),sums:mode===71?[sum(state),state.reduce((s,v,i)=>s+(v===null?0:level.pairs[i][1-v]),0)]:null}}
 function restore(payload){
  // Restore is transactional: malformed input must leave the current board untouched.
  const previous=state;let accepted=false;
  try{
   if(!payload||payload.schema!==1||payload.id!==level.id||payload.version!=='R01'||!Array.isArray(payload.values))return false;
   const a=Array.from(payload.values);
   if(mode===71){if(a.length!==6||!a.every(v=>v===null||v===0||v===1))return false}
   else if(a.length>(mode===69?8:3)||!a.every(valid)||(mode===69&&[0,1,2,3].some(v=>a.filter(x=>x===v).length>2)))return false;
   state=empty();
   if(mode===71){for(let i=0;i<6;i++)if(a[i]!==null&&!dispatch({type:'pick',i,v:a[i]}))return false}
   else{for(const v of a)if(!dispatch({type:'pick',v}))return false}
   accepted=true;return true;
  }catch{return false}
  finally{if(!accepted)state=previous}
 }
 return {dispatch,snapshot,hint,restore,serialize:()=>({schema:1,id:level.id,version:'R01',values:[...state]}),matches,score};}
