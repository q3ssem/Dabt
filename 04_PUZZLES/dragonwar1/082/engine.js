export function createEngine(level, rules){
 let history=[],state=rules.initial(level);const clone=x=>structuredClone(x);
 const snapshot=()=>clone(state);
 function dispatch(action){const result=rules.step(level,state,action);if(result.ok){state=result.state;history.push(clone(action));}return {...result,state:snapshot()};}
 function reset(){history=[];state=rules.initial(level);return snapshot();}
 function restore(data){const oldState=state,oldHistory=history;let accepted=false;try{reset();if(!data||data.schema!==1||!Array.isArray(data.actions)||data.actions.length>300)return false;for(const a of data.actions){if(!dispatch(a).ok){reset();return false;}}accepted=true;return true}catch{return false}finally{if(!accepted){state=oldState;history=oldHistory;}}}
 return {dispatch,snapshot,reset,restore,serialize:()=>({schema:1,actions:clone(history)}),isSolved:()=>state.status==='success',hint:()=>rules.hint(level,state)};
}
export function moves(p,limits){return p.flatMap((n,i)=>Array.from({length:Math.min(n,limits[i])},(_,k)=>({pile:i,count:k+1})));}
export function after(p,m){return p.map((n,i)=>i===m.pile?n-m.count:n);}
export function xor(p,limits){return p.reduce((v,n,i)=>v^(n%(limits[i]+1)),0)}
export function optimal(p,limits){const m=moves(p,limits);return m.find(x=>xor(after(p,x),limits)===0)||m[0];}
// The original L01 remains the implicit mode of every historic action log.
const variant=(l,s)=>s.mode==='expert'?l.expert:l;
const playing=(l,mode)=>({piles:[...(mode==='expert'?l.expert:l).piles],status:'playing',dragon:null,...(mode==='expert'?{mode:'expert'}:{})});
const tagged=(s,x)=>s.mode==='expert'?{...x,mode:'expert'}:x;
export const rules={
 initial:l=>playing(l,'classic'),
 step(l,s,a){
  if(a?.type==='challenge'){
   if(s.status!=='playing'||s.dragon!==null||!['classic','expert'].includes(a.mode)||a.mode==='expert'&&!l.expert)return {ok:false,message:'اختر التحدي قبل أول حركة'};
   return {ok:true,state:playing(l,a.mode)};
  }
  const d=variant(l,s);
  if(s.status!=='playing'||!a||a.type!=='take'||!Number.isInteger(a.pile)||!Number.isInteger(a.count)||!moves(s.piles,d.limits).some(m=>m.pile===a.pile&&m.count===a.count))return {ok:false,message:'اختر عدداً مسموحاً من كومة واحدة'};
  let p=after(s.piles,a);
  if(p.every(n=>!n))return {ok:true,state:tagged(s,{piles:p,status:'success',dragon:null})};
  const dragon=optimal(p,d.limits);p=after(p,dragon);
  return {ok:true,state:tagged(s,{piles:p,status:p.every(n=>!n)?'lost':'playing',dragon}),message:p.every(n=>!n)?'أخذ التنين آخر حرشفة. جرّب استراتيجية أخرى.':`التنين أخذ ${dragon.count} من الكومة ${dragon.pile+1}`};
 },
 hint:()=> 'حلّل كل كومة على حدة: الباقي بعد قسمة عدد الحراشف على (حد السحب + ١) يحدد قيمتها. حاول جعل XOR للقيم الثلاث صفراً.'
};
