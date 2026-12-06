const module={exports:{}};
(function(root){'use strict';
const labels=['منبع','س','ص','ع','ف','ق'];const clues=[[2,4,36],[6,7,52],[3,4,52],[2,7,51]];const nodeNames=['س','ص','ع','ف','ق','أ','ب','ج'];
function evaluate(g){if(!Array.isArray(g)||g.length!==6||g.some(x=>![1,2,3].includes(x)))return null;const k=(n,i)=>n*g[i]/4;const x=k(64,0),y=64-x,p=k(x,1),q=x-p+k(y,2),z=y-k(y,2),a=k(p,3)+z-k(z,5),b=p-k(p,3)+k(q,4),c=q-k(q,4)+k(z,5),values=[x,y,p,q,z,a,b,c];const checks=clues.map(([i,j,t])=>values[i]+values[j]===t);return {values,checks,won:checks.every(Boolean)}}
const initial=()=>({version:'D8_R01',gates:Array(6).fill(null),submitted:false,hint:0});
function restore(raw){const s=initial();if(raw?.version!==s.version)return s;s.gates=Array.from({length:6},(_,i)=>[1,2,3].includes(raw.gates?.[i])?raw.gates[i]:null);s.submitted=raw.submitted===true&&!!evaluate(s.gates);s.hint=Number.isInteger(raw.hint)?Math.max(0,Math.min(3,raw.hint)):0;return s}
function result(s){return s.submitted?evaluate(s.gates):null}
function reduce(s,a){s=restore(s);if(a.type==='reset')return initial();if(result(s)?.won)return s;if(a.type==='gate'&&Number.isInteger(a.index)&&a.index>=0&&a.index<6&&[1,2,3].includes(a.value)){s.gates[a.index]=a.value;s.submitted=false;}if(a.type==='submit'&&evaluate(s.gates))s.submitted=true;if(a.type==='hint')s.hint=Math.min(3,s.hint+1);return s}
function hint(s){if(s.hint===1)return 'كمية المنبع ٦٤ ثابتة. اجمع خلجان النهاية لتجد كمية الخليج أ من القرينة الثانية.';if(s.hint===2)return 'المفترقات ع وف وق تستقبل معًا ٦٤. استخدم القرينتين الأولى والثالثة لمعرفة نصيب ف وع.';if(s.hint>=3){const e=evaluate(s.gates);return e&&!e.checks[3]?'راجع وصول ج من فرعي ف وق، ثم اجمعه مع ع.':'بعد معرفة الكميات، ارجع إلى المنبع: كل مفترق يسمح بربع أو نصف أو ثلاثة أرباع للفرع الأول فقط.'}return ''}
const api={labels,clues,nodeNames,evaluate,initial,restore,result,reduce,hint};if(typeof module!=='undefined')module.exports=api;else root.Engine=api;
})(globalThis);

export default module.exports;
