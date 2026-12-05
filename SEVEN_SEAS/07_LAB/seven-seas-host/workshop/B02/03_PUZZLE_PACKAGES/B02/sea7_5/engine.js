import level from './level.js';
export const initial=()=>({cells:Array(49).fill(0),won:false});
export function runs(a){let out=[],n=0;for(let x of [...a,0]){if(x===1)n++;else if(n){out.push(n);n=0;}}return out;}
export const line=(cells,axis,i)=>Array.from({length:7},(_,j)=>cells[axis==='r'?i*7+j:j*7+i]);
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function check(cells){return ['r','c'].map(axis=>Array.from({length:7},(_,i)=>{let l=line(cells,axis,i);return l.every(Boolean)&&eq(runs(l),(axis==='r'?level.rows:level.cols)[i]);}));}
export function reduce(s,a){if(!a||typeof a!=="object")return {state:s,error:"فعل غير صالح"};if(s.won)return {state:s,error:'استعيدت الطبعة.'};if(a.type==='cell'&&Number.isInteger(a.index)&&a.index>=0&&a.index<49&&[0,1,2].includes(a.value)){const cells=s.cells.slice();cells[a.index]=cells[a.index]===a.value?0:a.value;return {state:{cells,won:false}};}if(a.type==='verify'){if(s.cells.includes(0))return {state:s,error:'حدّد جميع الخانات: أثر حبر أو فراغ.'};if(!check(s.cells).flat().every(Boolean))return {state:s,error:'بعض الصفوف أو الأعمدة لا يطابق علامات الإطار.'};return {state:{...s,won:true}};}return {state:s,error:'فعل غير صالح'};}
export const hint=s=>s.cells.slice(28,35).every(x=>x===1)?'في القرينة ٢+٣ يفصل بين الأثرين فراغ واحد على الأقل؛ قارن التقاطعات.':'الصف الخامس قرينته ٧، فلا يوجد فراغ في هذا الصف.';
