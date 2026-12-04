// Research-only candidates. No clinical claims.
function rng(seed){let x=seed>>>0;return n=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return Math.floor(x/4294967296*n)}}
function shuffle(a,r){a=[...a];for(let i=a.length-1;i>0;i--){const j=r(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
export function dual(seed,l){
 const r=rng(seed),n=l,scored=16+4*(l-1),items=Array.from({length:n},()=>({place:r(9),symbol:r(5)})),masks=shuffle(Array.from({length:scored},(_,i)=>i%4),r);
 for(const mask of masks){const prev=items[items.length-n],other=(size,x)=>(x+1+r(size-1))%size;items.push({place:mask&1?prev.place:other(9,prev.place),symbol:mask&2?prev.symbol:other(5,prev.symbol)})}
 return {n,items,masks,scored}
}
export function rings(seed,l){const r=rng(seed);return {rings:Array.from({length:2+l},()=>({period:24+2*r(7),offset:r(24),direction:r(2)?1:-1,half:[3,2,1][l-1],tickMs:[140,110,90][l-1]})),strikes:3}}
export function position(r,t){return ((r.offset+r.direction*t)%r.period+r.period)%r.period}
export function open(r,t){const a=position(r,t);return Math.min(a,r.period-a)<=r.half}
export function witnessTick(r){for(let t=0;t<r.period;t++)if(open(r,t))return t;throw Error('no window')}
export function verify(seed,l){const d=dual(seed,l),hist=[0,0,0,0];for(let i=d.n;i<d.items.length;i++){const a=d.items[i],b=d.items[i-d.n],mask=Number(a.place===b.place)+2*Number(a.symbol===b.symbol);if(mask!==d.masks[i-d.n])throw Error('oracle');hist[mask]++}if(hist.some(x=>x!==d.scored/4))throw Error('balance');for(const r of rings(seed,l).rings){let count=0;for(let t=0;t<r.period;t++)count+=Number(open(r,t));if(count!==2*r.half+1||!open(r,witnessTick(r))||position(r,0)!==position(r,r.period))throw Error('window')}}
