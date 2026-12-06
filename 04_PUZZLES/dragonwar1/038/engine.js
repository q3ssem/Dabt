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
export const initialValue=()=>0;
export function update(l,v,a){return a.type==='time'&&Number.isInteger(a.value)&&a.value>=l.min&&a.value<=l.max&&a.value!==v?a.value:null;}
export function inspect(l,t){const hours=l.cadences.map((c,i)=>(l.offsets[i]+Math.floor(t/c))%12);const sky=Math.floor(t/l.skyCadence)%4;const inWindow=t>=l.window[0]&&t<=l.window[1];return {hours,sky,inWindow,valid:inWindow&&hours.every(x=>x===0)&&sky===l.skyTarget};}
export function hint(l,t){let f=inspect(l,t);if(!f.inWindow)return 'شهادة الحارس تحدد النافذة؛ استبعد ما يقع خارجها.';if(f.hours.some(x=>x!==0))return 'احسب الدقات التي تحتاجها كل ساعة إلى الثانية عشرة، وتذكّر أن الحركة لا تحدث إلا بعد دورة كاملة من وتيرتها.';return 'حين تتفق الساعات، قارن شكل الكوكبة باتجاه النموذج؛ السماء لا تتغير مع كل دقة.';}
export function rotated(stars,r){return stars.map(([x,y])=>{for(let i=0;i<r;i++)[x,y]=[3-y,x];return [x,y]});}
