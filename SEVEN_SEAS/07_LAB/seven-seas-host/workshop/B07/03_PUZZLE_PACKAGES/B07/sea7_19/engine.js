const initial=l=>l.start.slice();const won=(s,l)=>s.every((v,i)=>v===l.target[i]);
const valid=(s,l)=>Array.isArray(s)&&s.length===7&&s.every(v=>Number.isInteger(v)&&v>=0&&v<4);
function step(s,a,l){if(!Number.isInteger(a.i)||a.i<0||a.i>=7)return null;const t=s.slice();for(const j of l.links[a.i])t[j]=(t[j]+1)%4;return t;}
function solve(s,l){for(let k=0;k<16384;k++){let t=s.slice(),p=[];for(let i=0;i<7;i++)for(let n=0;n<((k>>(2*i))&3);n++){t=step(t,{i},l);p.push({i});}if(won(t,l))return p;}return null;}
const hint=(s,l,n)=>n%2===0?'كل بكرة تغيّر ثلاث نبضات. احسب الفروق بترديد ٤؛ أربع دورات تعيد الحالة.':(()=>{const a=solve(s,l)?.[0];return a?`ابدأ بدورة على بكرة ${l.names[a.i]}.`:'النداء مكتمل.'})();
export {initial,valid,step,won,solve,hint};
