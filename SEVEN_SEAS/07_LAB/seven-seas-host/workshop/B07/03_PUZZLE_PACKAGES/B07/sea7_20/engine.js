const initial=l=>l.start.slice();const valid=(s,l)=>Array.isArray(s)&&s.length===7&&s.every(v=>Number.isInteger(v)&&v>=0&&v<7)&&new Set(s).size===7;
function checks(s){const p=Array.from({length:7},(_,i)=>s.indexOf(i)+1);return [p[0]+p[1]===6,p[2]-p[5]===3,p[3]+p[4]===6,p[0]<p[4]&&p[4]<p[2],p[6]-p[1]===5];}
const won=(s,l)=>valid(s,l)&&checks(s).every(Boolean);
function step(s,a,l){const {from:i,to:j}=a;if(!Number.isInteger(i)||!Number.isInteger(j)||i<0||j<0||i>6||j>6||i===j)return null;const t=s.slice();[t[i],t[j]]=[t[j],t[i]];return t;}
function candidates(l){const out=[];function walk(p,rem){if(!rem.length){if(won(p,l))out.push(p);return;}for(const x of rem)walk([...p,x],rem.filter(y=>y!==x));}walk([],Array.from({length:7},(_,i)=>i));return out;}
function solve(s,l){const goal=candidates(l)[0],p=[],t=s.slice();for(let i=0;i<7;i++)if(t[i]!==goal[i]){const j=t.indexOf(goal[i]);p.push({from:i,to:j});[t[i],t[j]]=[t[j],t[i]];}return p;}
const hint=(s,l,n)=>n%2===0?'ابدأ بفرق الفجر والصدى: الفرق خمسة في سبعة مواضع فقط.':(()=>{const a=solve(s,l)[0];return a?`راجع موضع ${l.names[s[a.from]]} و${l.names[s[a.to]]}.`:'الأختام متوافقة.'})();
export {initial,valid,step,won,solve,hint,candidates,checks};
