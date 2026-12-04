// Research only; five distinct mechanics. Driver is a discrete time-step baseline, not continuous control.
function rng(seed){let x=seed>>>0;return n=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return Math.floor(x/4294967296*n)}}
function shuffle(a,r){a=[...a];for(let i=a.length-1;i>0;i--){const j=r(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
function palace(seed,l){const r=rng(seed),n=4+2*l,locations=shuffle(Array.from({length:12},(_,i)=>i),r).slice(0,n),objects=shuffle(Array.from({length:16},(_,i)=>i),r).slice(0,n);return {locations,objects,route:[...locations],queries:shuffle(locations,r)}}
const directions=[[0,-1],[1,0],[0,1],[-1,0]];
function neighbor(pos,d,n){const x=pos%n+directions[d][0],y=Math.floor(pos/n)+directions[d][1];return x<0||y<0||x>=n||y>=n?-1:y*n+x}

function city(seed,l){const r=rng(seed),n=l===3?5:4,length=3+l;for(let a=0;a<64;a++){let start=r(n*n),heading=r(4),pos=start,path=[start],commands=[],headings=[heading],h=heading;for(let i=0;i<length;i++){const choices=[0,1,3].filter(turn=>{const q=neighbor(pos,(h+turn)%4,n);return q>=0&&!path.includes(q)});if(!choices.length)break;const turn=choices[r(choices.length)];h=(h+turn)%4;pos=neighbor(pos,h,n);commands.push(turn);path.push(pos);headings.push(h)}if(commands.length===length&&new Set(commands).size>=2)return {n,start,heading,commands,path,headings}}throw Error('city generation exhausted')}

function driver(seed,l){const r=rng(seed),n=18+6*l,center=1,road=[],signals=[];let lane=center;for(let i=0;i<n;i++){const choices=[lane-1,lane,lane+1].filter(x=>x>=0&&x<3);lane=choices[r(choices.length)];road.push(lane);signals.push(r(5)===0?1:r(4)===0?2:0)}if(!signals.includes(1))signals[3]=1;if(!signals.includes(2))signals[5]=2;return {road,signals,startLane:center,stepMs:[1000,850,700][l-1],weights:road.map((_,i)=>Math.floor(i/6)%2===0?'road':'signal')}}

function radar(seed,l){const r=rng(seed),n=12+4*l,targetCount=2+l,shape=r(3),texture=r(3),indices=shuffle(Array.from({length:n},(_,i)=>i),r).slice(0,targetCount),targets=new Set(indices),cells=Array.from({length:n},(_,i)=>{if(targets.has(i))return {shape,texture};const options=[];for(let s=0;s<3;s++)for(let t=0;t<3;t++)if((s!==shape||t!==texture)&&(l===1||s===shape||t===texture))options.push({shape:s,texture:t});return options[r(options.length)]});return {cells,shape,texture,answer:[...indices].sort((a,b)=>a-b)}}

function estimate(seed,l){const r=rng(seed),n=12+r(10)+l*8,positions=shuffle(Array.from({length:64},(_,i)=>i),r).slice(0,n);return {n,positions,exposureMs:[1400,1000,700][l-1],min:1,max:64}}

function verify(seed,l){
 const p=palace(seed,l);if(new Set(p.locations).size!==p.locations.length||new Set(p.objects).size!==p.objects.length||[...p.queries].sort().join()!==[...p.locations].sort().join())throw Error('palace');
 const c=city(seed,l);let pos=c.start,h=c.heading;for(let i=0;i<c.commands.length;i++){h=(h+c.commands[i])%4;pos=neighbor(pos,h,c.n);if(pos!==c.path[i+1]||h!==c.headings[i+1])throw Error('city route')}if(new Set(c.path).size!==c.path.length)throw Error('city repeats');
 const d=driver(seed,l);if(!d.signals.includes(1)||!d.signals.includes(2)||d.road.some((x,i)=>Math.abs(x-(i?d.road[i-1]:d.startLane))>1)||d.road.length!==d.signals.length||!d.weights.includes('road')||!d.weights.includes('signal'))throw Error('driver');
 const a=radar(seed,l);if(JSON.stringify(a.cells.map((x,i)=>x.shape===a.shape&&x.texture===a.texture?i:-1).filter(i=>i>=0))!==JSON.stringify(a.answer))throw Error('radar');
 const e=estimate(seed,l);if(e.positions.length!==e.n||new Set(e.positions).size!==e.n||e.positions.some(x=>x<0||x>=64))throw Error('estimate');
}
export {palace,city,driver,radar,estimate,neighbor,verify};
