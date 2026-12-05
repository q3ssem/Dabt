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
export const initialValue=l=>Array(l.digits).fill(null);
export function update(l,v,a){if(a.type!=='dial'||!Number.isInteger(a.index)||a.index<0||a.index>=v.length||!Number.isInteger(a.value)||a.value<0||a.value>9||v[a.index]===a.value)return null;let next=v.slice();next[a.index]=a.value;return next;}
export function inspect(l,v){const [a,b,c,d,e,f,g]=v;const complete=v.length===7&&v.every(x=>Number.isInteger(x)&&x>=0&&x<=9);const distinct=complete&&new Set(v).size===7;const checks=complete?[a+d===10,b+e===10,c+f===10,d-b===2,e-g===1,f-a===7,v.reduce((s,x)=>s+x,0)===33]:Array(7).fill(false);return {complete,distinct,checks,valid:complete&&distinct&&checks.every(Boolean)};}
export function hint(l,v){const f=inspect(l,v);if(f.complete&&!f.distinct)return 'لا يجوز أن يحمل ملكان الرقم نفسه. راجع الأقراص قبل اختبار العلاقات.';if(f.complete&&f.checks.slice(0,3).some(x=>!x))return 'ابدأ بأزواج الأقراص الثلاثة التي يبلغ مجموع كل منها عشرة.';return 'استبدل كل قرص في الأزواج بتعبير يعتمد على قرينه؛ اجمع الأزواج قبل استخدام قرينة المجموع الكلي.';}
