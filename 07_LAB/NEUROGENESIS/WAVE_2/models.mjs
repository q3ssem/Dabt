// Wave 2 research-only rule models. No production imports, UI or clinical claims.
function rng(seed){let x=seed>>>0;return n=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return Math.floor(x/4294967296*n)}}

function shuffle(a,r){a=[...a];for(let i=a.length-1;i>0;i--){const j=r(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}

function prospective(seed,l){const r=rng(seed),n=12+4*l,targets=shuffle(Array.from({length:n-2},(_,i)=>i+2),r).slice(0,l+1).sort((a,b)=>a-b),future=1+r(3);const items=Array.from({length:n},(_,i)=>({value:1+r(9),symbol:targets.includes(i)?future:([0,1,2,3].filter(x=>x!==future))[r(3)]}));return {items,future,targets}}

function unfold(x,y,n,folds){let set=[[x,y]];for(const axis of [...folds].reverse()){set=set.flatMap(([a,b])=>axis==='x'?[[a,b],[n-1-a,b]]:[[a,b],[a,n-1-b]])}return [...new Set(set.map(([a,b])=>b*n+a))].sort((a,b)=>a-b)}

function paper(seed,l){const r=rng(seed),n=4,folds=l===1?[r(2)?'x':'y']:['x','y'],w=folds.includes('x')?2:4,h=folds.includes('y')?2:4,holes=shuffle(Array.from({length:w*h},(_,i)=>[i%w,Math.floor(i/w)]),r).slice(0,l===3?2:1);return {n,folds,holes,width:w,height:h,answer:[...new Set(holes.flatMap(q=>unfold(...q,n,folds)))].sort((a,b)=>a-b)}}
const RULES=[{name:"زيادة ثابتة",calc:(a,b,k)=> (a+k*b)%11},{name:"تناوب زيادتين",calc:(a,b,k)=> (a+Math.floor((k+1)/2)*b+Math.floor(k/2)*(b+1))%11},{name:"زيادة متنامية",calc:(a,b,k)=> (a+k*b+k*(k-1)/2)%11},{name:"تناوب شكلين",calc:(a,b,k)=>k%2?(a+b)%11:a},{name:"تضاعف دوري",calc:(a,b,k)=>(a+b*(2**k-1))%11}];
function patternCandidates(prefix,l){const out=[];for(let rule=0;rule<Math.min(RULES.length,l+2);rule++)for(let a=0;a<11;a++)for(let b=1;b<=4;b++){const f=RULES[rule].calc;if(prefix.every((v,i)=>v===f(a,b,i)))out.push({rule,a,b,next:f(a,b,prefix.length)})}return out}

function patterns(seed,l){const r=rng(seed);for(let retry=0;retry<64;retry++){const rule=r(l+2),a=r(11),b=1+r(4),len=l===1?4:5,prefix=Array.from({length:len},(_,k)=>RULES[rule].calc(a,b,k)),c=patternCandidates(prefix,l),answers=[...new Set(c.map(x=>x.next))],ruleIds=[...new Set(c.map(x=>x.rule))];if(answers.length!==1||ruleIds.length!==1)continue;return {prefix,answer:answers[0],rule,choices:shuffle([answers[0],...shuffle(Array.from({length:11},(_,i)=>i).filter(x=>x!==answers[0]),r).slice(0,3)],r),candidates:c.length}}throw Error('pattern generation exhausted')}

function hawk(seed,l){const r=rng(seed),n=8,target=r(n),targetShape=r(2),distractor=(targetShape+1)%2;return {n,target,targetShape,shapes:Array.from({length:n},(_,i)=>i===target?targetShape:distractor),exposureMs:[800,550,350][l-1]}}

function orchestra(seed,l){const r=rng(seed),len=3+2*l,sequence=[];for(let i=0;i<len;i++){const pool=[0,1,2,3,4].filter(x=>x!==sequence.at(-1));sequence.push(pool[r(pool.length)])}return {sequence,reverse:l===3,answer:l===3?[...sequence].reverse():[...sequence]}}

function switching(seed,l){const r=rng(seed),n=12+4*l;for(let attempt=0;attempt<64;attempt++){const rules=Array.from({length:n},(_,i)=>i===0?0:r(2)),items=rules.map(rule=>{const shape=r(2),texture=r(2);return {rule,shape,texture,answer:rule===0?shape:texture}});if(items.some((x,i)=>i>0&&x.rule!==items[i-1].rule)&&items.some((x,i)=>i>0&&x.rule===items[i-1].rule)&&items.some(x=>x.shape!==x.texture)&&items.some(x=>x.shape===x.texture))return {items}}throw Error('switch generation exhausted')}

function check(ok,msg){if(!ok)throw Error(msg)}

function verify(seed,l){
 const a=prospective(seed,l);check(a.targets.length===l+1&&a.items.every((x,i)=>(x.symbol===a.future)===a.targets.includes(i)),'intent targets');check(a.targets.every(i=>i>=2),'intent delay');check(a.items.some(x=>x.value%2)&&a.items.some(x=>x.value%2===0),'intent primary balance');
 const p=paper(seed,l);check(p.answer.length===p.holes.length*2**p.folds.length&&p.answer.every(x=>x>=0&&x<16),'paper cardinality');const independent=[];for(let pos=0;pos<16;pos++){let x=pos%4,y=Math.floor(pos/4);if(p.folds.includes('x'))x=Math.min(x,3-x);if(p.folds.includes('y'))y=Math.min(y,3-y);if(p.holes.some(h=>h[0]===x&&h[1]===y))independent.push(pos)}check(JSON.stringify(p.answer)===JSON.stringify(independent),'paper independent forward fold');
 const b=patterns(seed,l),c=patternCandidates(b.prefix,l);check(c.length>0&&c.every(x=>x.next===b.answer&&x.rule===b.rule),'pattern uniqueness bounded grammar');check(new Set(b.choices).size===4&&b.choices.includes(b.answer),'pattern options');
 const h=hawk(seed,l);check(h.shapes.filter(x=>x===h.targetShape).length===1&&h.shapes[h.target]===h.targetShape,'hawk unique');
 const o=orchestra(seed,l);check(o.answer.length===3+2*l&&o.sequence.every((v,i)=>i===0||v!==o.sequence[i-1])&&JSON.stringify(o.answer)===JSON.stringify(o.reverse?[...o.sequence].reverse():o.sequence),'sequence');
 const s=switching(seed,l);check(s.items.every(x=>x.answer===(x.rule===0?x.shape:x.texture)),'switch answer');check(s.items.some((x,i)=>i>0&&x.rule!==s.items[i-1].rule)&&s.items.some((x,i)=>i>0&&x.rule===s.items[i-1].rule)&&s.items.some(x=>x.shape!==x.texture)&&s.items.some(x=>x.shape===x.texture),'switch conditions')
}
export {prospective,paper,patterns,patternCandidates,hawk,orchestra,switching,verify};
