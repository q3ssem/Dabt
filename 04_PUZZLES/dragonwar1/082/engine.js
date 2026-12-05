export function createEngine(level, rules){
 let history=[],state=rules.initial(level);const clone=x=>structuredClone(x);
 const snapshot=()=>clone(state);
 function dispatch(action){const result=rules.step(level,state,action);if(result.ok){state=result.state;history.push(clone(action));}return {...result,state:snapshot()};}
 function reset(){history=[];state=rules.initial(level);return snapshot();}
 function restore(data){reset();if(!data||data.schema!==1||!Array.isArray(data.actions)||data.actions.length>300)return false;for(const a of data.actions){if(!dispatch(a).ok){reset();return false;}}return true;}
 return {dispatch,snapshot,reset,restore,serialize:()=>({schema:1,actions:clone(history)}),isSolved:()=>state.status==='success',hint:()=>rules.hint(level,state)};
}
export function moves(p,limits){return p.flatMap((n,i)=>Array.from({length:Math.min(n,limits[i])},(_,k)=>({pile:i,count:k+1})));}
export function after(p,m){return p.map((n,i)=>i===m.pile?n-m.count:n);}
export function xor(p,limits){return p.reduce((v,n,i)=>v^(n%(limits[i]+1)),0)}
export function optimal(p,limits){const m=moves(p,limits);return m.find(x=>xor(after(p,x),limits)===0)||m[0];}
export const rules={initial:l=>({piles:[...l.piles],status:'playing',dragon:null}),step(l,s,a){if(s.status!=='playing'||!a||a.type!=='take'||!Number.isInteger(a.pile)||!Number.isInteger(a.count)||!moves(s.piles,l.limits).some(m=>m.pile===a.pile&&m.count===a.count))return {ok:false,message:'اختر عدداً مسموحاً من كومة واحدة'};let p=after(s.piles,a);if(p.every(n=>!n))return {ok:true,state:{piles:p,status:'success',dragon:null}};const dragon=optimal(p,l.limits);p=after(p,dragon);return {ok:true,state:{piles:p,status:p.every(n=>!n)?'lost':'playing',dragon},message:p.every(n=>!n)?'أخذ التنين آخر حرشفة. جرّب استراتيجية أخرى.':`التنين أخذ ${dragon.count} من الكومة ${dragon.pile+1}`};},hint:()=> 'حلّل كل كومة على حدة: الباقي بعد قسمة عدد الحراشف على (حد السحب + ١) يحدد قيمتها. حاول جعل XOR للقيم الثلاث صفراً.'};
