export function initial(l){return Array(l.n).fill(0)}
export function facts(l,s){return l.clues.map(({t,a,b,c,k})=>{switch(t){case'gt':return s[a]-s[b]===k;case'lt':return s[a]<s[b];case'dbl':return s[a]===2*s[b];case'sum':return s[a]+s[b]===s[c];case'odd':return s[a]%2===1;case'even':return s[a]%2===0;case'eq':return s[a]===k;case'tot':return s.reduce((a,b)=>a+b,0)===k;default:return false}})}
export function won(l,s){return s.every(x=>x>0)&&facts(l,s).every(Boolean)}
export function act(l,s,a){if(won(l,s)||!Number.isInteger(a)||a<0||a>=l.n)return null;return s.map((x,i)=>i===a?x%l.mx+1:x)}
export function hint(l,s){return 'ابدأ بالعلاقات التي تربط الأقفال نفسها؛ اجمع شرط الفردية مع شرط الضعف قبل تعويض المجاميع.'}
export function solve(l){let count=0,witness;function search(s){if(s.length===l.n){if(won(l,s)){count++;witness=s}return}for(let i=1;i<=l.mx;i++)search([...s,i])}search([]);return {count,witness}}
