import level from './level.js';
export const initial=()=>({node:0,phase:0,mask:0,steps:0,won:false});
export function reduce(s,a){if(!a||typeof a!=="object")return {state:s,error:"فعل غير صالح"};
 if(s.won)return {state:s,error:'انتهت الرحلة.'}; if(s.steps>=level.budget)return {state:s,error:'نفد وقت المد. أعد المحاولة أو تراجع.'};
 let n=s.node;if(a.type==='wait'){if(!level.safe.includes(n))return {state:s,error:'لا يمكن الانتظار هنا؛ ابحث عن مرسى آمن.'};}
 else if(a.type==='move'){if(!Number.isInteger(a.to)||!level.edges.some(([u,v,ph])=>u===n&&v===a.to&&ph.includes(s.phase)))return {state:s,error:'هذا الممر مغلق في طور الماء الحالي.'};n=a.to;}else return {state:s,error:'فعل غير معروف'};
 let mask=s.mask;if(n===2)mask|=1;if(n===3)mask|=2;if(n===6&&(mask&3)===3)mask|=4;if(n===4&&(mask&4))mask|=8;
 const next={node:n,phase:(s.phase+1)%3,mask,steps:s.steps+1,won:n===0&&mask===15};return {state:next};
}
export const hint=s=>!(s.mask&1)?'لا تتجاوز المأوى: ستحتاج إلى الانتظار في مكان آمن لتغيير الطور.':!(s.mask&2)?'راقب الجرس: يلزم الوصول إليه في السكون من المأوى.':!(s.mask&4)?'حان وقت التخطيط لدخول البرج والعودة عبر القوس.':!(s.mask&8)?'لا تعد مباشرة إلى المرسى؛ مر بالقوس بعد البرج.':'انتظر في الرصيف الآمن حتى يفتح ممر المرسى.';
export function solve(start=initial()){let q=[[start,[]]],seen=new Set();while(q.length){let [s,path]=q.shift();if(s.won)return path;let k=JSON.stringify(s);if(seen.has(k))continue;seen.add(k);for(const a of [{type:'wait'},...level.names.map((_,to)=>({type:'move',to}))]){let z=reduce(s,a);if(!z.error)q.push([z.state,[...path,a]]);}}return null;}
