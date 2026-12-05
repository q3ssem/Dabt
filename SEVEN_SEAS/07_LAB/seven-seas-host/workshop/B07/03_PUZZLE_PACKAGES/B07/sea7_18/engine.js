const initial=l=>l.start.slice();
const won=(s,l)=>s.every((v,i)=>v===l.target[i]);
const valid=(s,l)=>Array.isArray(s)&&s.length===4&&s.every((v,i)=>Number.isInteger(v)&&v>=0&&v<=l.cap[i])&&s.reduce((a,b)=>a+b,0)===31;
function step(s,a,l){const {from:i,to:j}=a;if(!Number.isInteger(i)||!Number.isInteger(j)||i<0||j<0||i>=4||j>=4||i===j)return null;const n=Math.min(s[i],l.cap[j]-s[j]);if(n<=0)return null;const t=s.slice();t[i]-=n;t[j]+=n;return t;}
const actions=s=>s.flatMap((_,from)=>s.map((_,to)=>({from,to}))).filter(a=>a.from!==a.to);
function solve(s,l){const q=[[s,[]]],seen=new Set([s.join(',')]);for(let k=0;k<q.length;k++){const [v,p]=q[k];if(won(v,l))return p;for(const a of actions(v)){const t=step(v,a,l);if(t&&!seen.has(t.join(','))){seen.add(t.join(','));q.push([t,[...p,a]]);}}}return null;}
const hint=(s,l,n)=>n%2===0?'السكب يتوقف فقط عند امتلاء المستقبل أو فراغ المصدر. اصنع فرقًا بين السعات.':(()=>{const a=solve(s,l)?.[0];return a?`جرّب النقل من ${l.names[a.from]} إلى ${l.names[a.to]}.`:'لا يوجد مسار من هذه الحالة؛ تراجع أو أعد المحاولة.'})();
export {initial,valid,step,won,solve,hint};
