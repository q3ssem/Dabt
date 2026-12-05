export function createEngine(L){
 const fixed=new Map(L.clues.filter(c=>c.type==='fixed').map(c=>[c.i,c.p])),empty=new Set(L.clues.filter(c=>c.type==='empty').map(c=>c.p));
 let p;const reset=()=>{p=L.weights.map((_,i)=>fixed.get(i)??null)};reset();
 function evaluate(a){let left=0,right=0;for(let i=0;i<a.length;i++){if(a[i]<0)left-=a[i]*L.weights[i];if(a[i]>0)right+=a[i]*L.weights[i]}
 const violations=L.clues.filter(c=>{if(c.type==='empty')return a.includes(c.p);if(c.type==='fixed')return a[c.i]!==c.p;let x=a[c.i],y=a[c.j];if(x===null||(c.j!==undefined&&y===null))return false;switch(c.type){case'farther':return Math.abs(x)<=Math.abs(y);case'sameSide':return Math.sign(x)!==Math.sign(y);case'oppositeSide':return Math.sign(x)===Math.sign(y);case'side':return Math.sign(x)!==c.side;default:throw Error('unknown clue')}});
 const complete=a.every(x=>x!==null);return {left,right,complete,violations:violations.length,solved:complete&&left===right&&left===L.target&&violations.length===0}}
 function dispatch(a){if(!a||a.type!=='place'||!Number.isInteger(a.i)||a.i<0||a.i>=p.length||fixed.has(a.i)||!(a.p===null||L.slots.includes(a.p))||empty.has(a.p)||evaluate(p).solved||p[a.i]===a.p)return false;let j=a.p===null?-1:p.indexOf(a.p);if(j>=0&&fixed.has(j))return false;let old=p[a.i];p[a.i]=a.p;if(j>=0)p[j]=old;return true}
 function snapshot(){return {placement:[...p],...evaluate(p)}}
 function hint(){let s=snapshot();if(s.left!==s.right)return 'قارني العزم لا مجموع الأوزان؛ ابدئي بالجهة الأقل عزمًا وفكّري في نقل قطعة أبعد عن المحور.';if(s.violations)return 'التوازن وحده لا يكفي. راجعي قرائن الفراغ والمسافة قبل اعتماد التوزيع.';return 'احسبي حاصل ضرب الوزن في المسافة لكل قطعة، ثم قارني كل جانب بالعزم المطلوب.'}
 return {dispatch,snapshot,reset,hint,evaluate};
}
