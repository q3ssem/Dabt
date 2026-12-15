export function createEngine(level, rules){
 let history=[],state=rules.initial(level);const clone=x=>structuredClone(x);
 const snapshot=()=>clone(state);
 function dispatch(action){const result=rules.step(level,state,action);if(result.ok){state=result.state;history.push(clone(action));}return {...result,state:snapshot()};}
 function reset(){history=[];state=rules.initial(level);return snapshot();}
 function restore(data){const previousState=state,previousHistory=history;let accepted=false;try{if(!data||data.schema!==1||!Array.isArray(data.actions)||data.actions.length>300)return false;reset();for(const a of data.actions){if(!dispatch(a).ok)return false;}accepted=true;return true;}catch{return false;}finally{if(!accepted){state=previousState;history=previousHistory;}}}
 return {dispatch,snapshot,reset,restore,serialize:()=>({schema:1,actions:clone(history)}),isSolved:()=>state.status==='success',hint:()=>rules.hint(level,state)};
}
export function allowed(l,p,n,t){if(!Number.isInteger(n)||n<0||n>=l.rows*l.cols)return false;const dist=Math.abs(Math.floor(p/l.cols)-Math.floor(n/l.cols))+Math.abs(p%l.cols-n%l.cols);return dist<=1&&!l.rocks.includes(n)&&!l.patrols.some(s=>n===s[(t+1)%s.length]||(p===s[(t+1)%s.length]&&n===s[t%s.length]));}
export function solve(l){let q=[[l.start,[]]],seen=new Set([l.start+':0']);for(let i=0;i<q.length;i++){let [p,w]=q[i];if(p===l.goal)return w;if(w.length>=l.budget)continue;for(let n=0;n<l.rows*l.cols;n++){let key=n+':'+(w.length+1);if(!seen.has(key)&&allowed(l,p,n,w.length)){seen.add(key);q.push([n,[...w,n]]);}}}return null;}
const originalRules={initial:l=>({path:[l.start],status:'playing'}),step(l,s,a){if(s.status==='success'||!a)return {ok:false,message:'أعد البدء للإبحار مجدداً'};if(a.type==='undo'&&s.path.length>1)return {ok:true,state:{path:s.path.slice(0,-1),status:'playing'}};let t=s.path.length-1,p=s.path.at(-1);if(a.type!=='move'||t>=l.budget||!allowed(l,p,a.cell,t))return {ok:false,message:'مسار غير آمن: صخرة أو أفعى أو خطوة بعيدة'};const path=[...s.path,a.cell],status=a.cell===l.goal?'success':t+1===l.budget?'error':'playing';return {ok:true,state:{path,status},message:status==='error'?'نفدت خطوات الرحلة، تراجع وأعد التخطيط.':''};},hint:()=> 'راقب موضع الأفاعي في الخطوة التالية، وليس موضعها الحالي فقط. لمس السفينة يعني الانتظار، والتراجع يعيد الزمن خطوة.'};

const active=(l,s)=>s.mode==='expert'?{...l,...l.expert}:l;
export const rules={initial:l=>originalRules.initial(l),hint:(l,s)=>originalRules.hint(active(l,s),s),step(l,s,a){
 if(a?.type==='challenge'){if(s.started||s.path.length!==1||s.status!=='playing'||!['classic','expert'].includes(a.mode)||a.mode==='expert'&&!l.expert)return {ok:false,message:'اختر التحدي قبل أول حركة'};return {ok:true,state:{...originalRules.initial(l),...(a.mode==='expert'?{mode:'expert'}:{})}}}
 const r=originalRules.step(active(l,s),s,a);if(!r.ok)return r;return {...r,state:{...r.state,...(s.mode==='expert'?{mode:'expert'}:{}),started:true}};
}};
