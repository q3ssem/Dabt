// New clean implementation. No imports from the legacy runtime.
export function createEngine(level){
 const initial=()=>({value:initialValue(level),checked:false});
 let state=initial();
 function snapshot(){const facts=inspect(level,state.value);return {value:structuredClone(state.value),facts,checked:state.checked,solved:state.checked&&facts.valid};}
 function dispatch(a){if(!a||typeof a!=='object'||snapshot().solved)return false;
  if(a.type==='check'){if(state.checked)return false;state.checked=true;return true;}
  const next=update(level,state.value,a);if(next===null)return false;state={value:next,checked:false};return true;
 }
 function reset(){state=initial();}
 function restore(log){if(!Array.isArray(log)||log.length>20000)return false;const before=state;reset();for(const a of log){if(!dispatch(a)){state=before;return false;}}return true;}
 return {snapshot,dispatch,reset,restore,hint:()=>hint(level,state.value)};
}
export const initialValue=l=>Array(l.groups.flat().length).fill(false);
export function update(l,v,a){if(a.type!=='toggle'||!Number.isInteger(a.index)||a.index<0||a.index>=v.length)return null;const next=v.slice();next[a.index]=!next[a.index];return next;}
export function inspect(l,v){const scale=36;const incoming=Array(l.groups.length).fill(0);for(let i=0;i<l.primary;i++)incoming[i]=l.source*scale/l.primary;let held=0,offset=0;const flowers=l.targets.map(()=>0),flows=[],amounts=[];for(let i=0;i<l.groups.length;i++){const group=l.groups[i],open=group.filter((_,j)=>v[offset+j]).length,share=open?incoming[i]/open:0;if(!open)held+=incoming[i];amounts.push(incoming[i]/scale);group.forEach((dest,j)=>{const amount=v[offset+j]?share:0;flows.push(amount/scale);if(dest<0)incoming[-dest-1]+=amount;else flowers[dest]+=amount;});offset+=group.length;}const values=flowers.map(x=>x/scale);return {values,flows,amounts,held:held/scale,valid:held===0&&values.every((x,i)=>x===l.targets[i])};}
export function hint(l,v){const f=inspect(l,v);if(f.values[4]>0)return 'تتبّع كل الممرات التي تنتهي عند الزهرة البيضاء؛ الماء الواصل إليها يجب أن يساوي صفرًا.';if(f.held>0)return 'راجع الموزعات التي تستقبل الماء ولا تملك مخرجًا مفتوحًا؛ الماء المحتجز لا يُسقي الأزهار.';return 'الموزع المشترك يستقبل من أكثر من مسار. احسب حصته أولًا ثم اقسمها على عدد مخارجه المفتوحة.';}
