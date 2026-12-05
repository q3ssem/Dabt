// Single interaction controller shared by standalone and PROJECT ZERO driver.
export function createSession(E,index){
 let state=E.initial(),selection=[],history=[],message='',kind='';
 const snapshot=()=>structuredClone(state);
 const result=(accepted,changed=false,signal='')=>({accepted,changed,signal,won:E.won(state),message,kind});
 function feedback(text,k='',accepted=true){message=text;kind=k;return result(accepted,false,k==='error'?'error':'');}
 function commit(action){const next=E.step(state,action);if(!next)return feedback(index===0?'العبور مرفوض: البريد غير محمي على إحدى الضفتين، أو الحمولة غير صالحة.':'الحركة غير صالحة وفق قواعد اللوحة.','error',false);history.push(snapshot());state=next;selection=[];const won=E.won(state);message=won?'نجحت! استُعيد أثر المحطة.':'تمت الحركة.';kind=won?'success':'';return result(true,true,won?'success':'move');}
 function dispatch(action){
  if(!action||typeof action.type!=='string')return feedback('الفعل غير صالح.','error',false);
  if(action.type==='reset'){state=E.initial();selection=[];history=[];message='بدأت محاولة جديدة.';kind='';return result(true,true);}
  if(action.type==='undo'){if(!history.length)return feedback('لا توجد حركة للتراجع.');state=history.pop();selection=[];message='تم التراجع.';kind='';return result(true,true);}
  if(action.type==='hint')return feedback(E.won(state)?'تم استلام الأثر.':E.hint(state),'hint');
  if(E.won(state))return feedback('يمكنك إعادة المحاولة أو العودة للمحطات.');
  if(action.type==='move')return commit(action.value);
  if(action.type!=='touch'||typeof action.id!=='string')return feedback('الفعل غير صالح.','error',false);
  const id=action.id,m=/^(cargo|order|marks|accuse|mirror)-(\d+)$/.exec(id),type=m?.[1],i=m?Number(m[2]):-1;
  if(index===0){
   if(id==='cross')return commit(selection);
   if(type!=='cargo'||i<0||i>=6)return feedback('الاختيار غير صالح.','error',false);
   if(((state.mask>>i)&1)!==state.side)return feedback('القارب في الضفة الأخرى.','error',false);
   if(selection.includes(i))selection=selection.filter(x=>x!==i);else if(selection.length<2)selection=[...selection,i];else return feedback('سعة القارب شحنتان فقط.','error',false);
  }else if(index===1){
   if(i<0||i>=5||!['order','marks','accuse'].includes(type))return feedback('الاختيار غير صالح.','error',false);
   if(type==='accuse')return commit({type,i});
   if(selection[0]===type){if(selection[1]!==i)return commit({type,i:selection[1],j:i});selection=[];}else selection=[type,i];
  }else if(index===2){if(id==='shutter')return commit('shutter');if(type==='mirror')return commit(i);return feedback('الاختيار غير صالح.','error',false);}
  message=selection.length?'تم تحديد القطعة.':'';kind='';return result(true,false);
 }
 function restore(x){if(!E.valid(x))throw Error('invalid state');state=structuredClone(x);selection=[];history=[];message='';kind='';}
 return {dispatch,snapshot,serialize:snapshot,restore,validateState:E.valid,isSolved:()=>E.won(state),model:()=>({state:snapshot(),selection:[...selection],message,kind,won:E.won(state)})};
}
