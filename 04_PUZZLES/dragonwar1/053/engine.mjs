// Parameterization of the existing 053 rules: mask, boat side, cargo, unsafe unattended bank.
export const LIMIT=10000;
const copy=structuredClone;
export const initial=()=>({mask:0,side:0,selected:[],trips:0});
export const solved=(s,l)=>s.mask===(1<<l.items.length)-1&&s.side===1;
const no=message=>({ok:false,message});
export function transition(s,a,l){
 if(!a||solved(s,l))return no('انتهى التحدي');
 if(a.type==='select'){
  if(!Number.isInteger(a.i)||a.i<0||a.i>=l.items.length||((s.mask>>a.i)&1)!==s.side)return no('القارب على الضفة الأخرى');
  const selected=s.selected.includes(a.i)?s.selected.filter(i=>i!==a.i):[...s.selected,a.i];
  if(selected.length>l.capacity)return no(`سعة القارب ${l.capacity}`);
  const pair=(l.boatConflicts??[]).find(([x,y])=>selected.includes(x)&&selected.includes(y));if(pair)return no('لا يمكن أن يتشارك '+pair.map(i=>l.labels[i]).join(' و')+' القارب.');
  return {ok:true,state:{...s,selected}};
 }
 if(a.type==='sail'){
  const pair=(l.boatConflicts??[]).find(([x,y])=>s.selected.includes(x)&&s.selected.includes(y));if(pair)return no('حمولة القارب غير آمنة.');
  const group=s.selected.reduce((m,i)=>m|(1<<i),0),mask=s.mask^group,side=1-s.side,alone=side?((1<<l.items.length)-1)^mask:mask;
  const bad=l.conflicts.find(([a,b])=>(alone>>a&1)&&(alone>>b&1));
  if(bad)return no('لا تترك '+bad.map(i=>l.labels[i]).join(' و')+' دون ورد');
  return {ok:true,state:{mask,side,selected:[],trips:s.trips+1}};
 }
 return no('حركة غير صالحة');
}
export function createEngine(level){
 let state=initial(),journal=[],redo=[],previous=[];
 function restore(actions){if(!Array.isArray(actions)||actions.length>LIMIT)return false;let s=initial(),p=[],j=[];for(const a of actions){const r=transition(s,a,level);if(!r.ok)return false;p.push(s);s=r.state;j.push(a.type==='select'?{type:'select',i:a.i}:{type:'sail'});}state=s;journal=j;previous=p;redo=[];return true;}
 function dispatch(a){if(a?.type==='undo'){if(!journal.length)return no('لا توجد حركة سابقة');redo.push(journal.pop());state=previous.pop();return {ok:true};}if(a?.type==='redo'){if(!redo.length)return no('لا توجد حركة للإعادة');const v=redo.at(-1),r=transition(state,v,level);if(!r.ok)return r;redo.pop();previous.push(state);state=r.state;journal.push(v);return {ok:true};}if(a?.type==='reset'){restore([]);return {ok:true};}if(journal.length>=LIMIT)return no('بلغت حد الحركات المحفوظة');const r=transition(state,a,level);if(r.ok){previous.push(state);state=r.state;journal.push(a.type==='select'?{type:'select',i:a.i}:{type:'sail'});redo=[];}return r;}
 return {dispatch,restore,snapshot:()=>copy({...state,won:solved(state,level),canUndo:!!journal.length,canRedo:!!redo.length}),serialize:()=>copy(journal),isSolved:()=>solved(state,level)};
}
// Bounded, local reasoning only: no prerecorded solutions or search on moves.
export function hint(s,l,tier=1){
 const leaving=l.items.map((_,i)=>i).filter(i=>((s.mask>>i)&1)===s.side&&!s.selected.includes(i));
 const conflicts=l.conflicts.filter(([a,b])=>leaving.includes(a)&&leaving.includes(b));
 if(conflicts.length)return tier===1?'راجع الأزواج التي ستبقى على الضفة بعد الإبحار.':`فكّر كيف تفصل ${conflicts.map(p=>p.map(i=>l.labels[i]).join(' و')).join('، ')} قبل المغادرة.`;
 return tier===1?'الحمولة الحالية لا تترك زوجًا متعارضًا. خطط للعودة أيضًا.':'فكّر في حمولة العودة التي تمنع اجتماع زوج متعارض على ضفة الوصول بعد رحلتك التالية.';
}
