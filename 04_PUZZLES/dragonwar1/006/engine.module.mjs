const module={exports:{}};
(function(root){'use strict';
const H=Object.freeze([3,3,3,2,1,2,4,3,4,3,2,4]), blue=Object.freeze([9,1]),amber=Object.freeze([8,2]), budget=11, goal=11, key='mindlab/D8_R01/pz_abridge';
const nodes=Object.freeze(H.map((h,i)=>Object.freeze({id:i,h,x:86+((2-i%3)*114),y:412-Math.floor(i/3)*112,kind:i===0?'start':i===goal?'goal':blue.includes(i)?'blue':amber.includes(i)?'amber':'plain'})));
const diagonals=Object.freeze([Object.freeze([4,6]),Object.freeze([5,7])]);
const orthogonal=nodes.flatMap(({id:i})=>nodes.filter(({id:j})=>j>i&&Math.abs(Math.floor(i/3)-Math.floor(j/3))+Math.abs(i%3-j%3)===1).map(({id:j})=>Object.freeze([i,j])));
const edges=Object.freeze([...orthogonal,...diagonals]);
const linked=(a,b)=>edges.some(([i,j])=>i===a&&j===b||j===a&&i===b);
const cost=(a,b)=>1+Math.max(0,H[b]-H[a]);
const energy=p=>p.slice(1).reduce((s,b,i)=>s+cost(p[i],b),0);
function seals(p){const b=p.filter(i=>blue.includes(i)),a=p.filter(i=>amber.includes(i));return {b,a,order:b.length===1&&a.length===1&&p.indexOf(b[0])<p.indexOf(a[0]),height:b.length===1&&a.length===1&&H[a[0]]===H[b[0]]+1};}
function balance(path){
  const stamps=seals(path);
  if(!stamps.order)return null;
  const first=path.indexOf(stamps.b[0]), second=path.indexOf(stamps.a[0]);
  return {toBlue:energy(path.slice(0,first+1)),between:energy(path.slice(first,second+1))};
}
function validPath(p){return Array.isArray(p)&&p.length>=1&&p.length<=nodes.length&&p[0]===0&&new Set(p).size===p.length&&p.every((v,i)=>Number.isInteger(v)&&v>=0&&v<12&&(!i||p[i-1]!==goal&&linked(p[i-1],v)));}
function solved(p){if(!validPath(p)||p.at(-1)!==goal)return false;const s=seals(p);const split=balance(p);return s.order&&s.height&&split.toBlue===split.between&&energy(p)===budget;}
const initial=()=>({v:'D8_R01',path:[0],submitted:false,hints:0});
function restore(r){if(r?.v!=='D8_R01'||!validPath(r.path))return initial();return {v:'D8_R01',path:r.path.slice(),submitted:r.submitted===true&&solved(r.path),hints:Number.isInteger(r.hints)?Math.max(0,Math.min(3,r.hints)):0};}
const won=s=>s.submitted===true&&solved(s.path);
function step(s,a){s=restore(s);if(a.type==='reset')return initial();if(won(s))return s;if(a.type==='pick'){let p=s.path,j=a.i;if(p.length>1&&j===p.at(-2))p.pop();else if(p.at(-1)!==goal&&!p.includes(j)&&linked(p.at(-1),j))p.push(j);s.submitted=false;}
 if(a.type==='submit')s.submitted=solved(s.path);if(a.type==='hint')s.hints=Math.min(3,s.hints+1);return s;}
function hint(s){let p=s.path,t=seals(p),e=energy(p),split=balance(p);if(solved(p))return 'كل الشروط متحققة؛ المس المنارة مرة ثانية لتفعيلها.';if(e>budget)return 'استهلك المسار أكثر من الشحنة. ارجع منصة أو أكثر، وفكّر في كلفة الصعود.';if(t.b.length>1||t.a.length>1||t.a.length&&!t.b.length||t.b.length&&t.a.length&&!t.height)return 'راجع ترتيب الختمين وارتفاعهما؛ ارجع إلى ما قبل الاختيار المتعارض.';if(split&&split.toBlue!==split.between)return 'جزآ المصباح غير متوازنين. غيّر الطريق قبل أحد الختمين ليصبح الصرف متساويًا.';if(s.hints===1)return 'احسب كلفة المسار قبل اختياره؛ النزول يكلف ١ مهما كان الفرق.';if(s.hints===2)return 'الأزرق ارتفاعه ٣، فابحث عن كهرماني أعلى منه بوحدة، ثم قارن كلفة الطريقين المؤديين إلى الختمين.';return 'احسب كلفة الجزء الأخير عكسيًا من المنارة. اطرحها من ١١ ثم اقسم الباقي بالتساوي على الجزأين الأولين.';}
const api={H,blue,amber,budget,goal,key,nodes,edges,linked,cost,energy,seals,balance,validPath,solved,initial,restore,won,step,hint};if(typeof module!=='undefined')module.exports=api;else root.D8=api;
})(typeof window!=='undefined'?window:globalThis);

export default module.exports;
