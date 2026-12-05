// R04.30 — seeded level generator (TITAN).
// Contract for a generator: {id, generate(rng,params), solve(level,{limit})->{count,minMoves},
// canonical(level)->string, check(level)->boolean}. The runner reproduces from a seed, proves
// solvability (and uniqueness when required), bands difficulty by minimum moves, rejects
// impossible or duplicate levels, and never marks a generated level as a story level:
// story use needs an independent review record (approvedFor:'story' is refused here).
export function mulberry32(seed){let a=seed>>>0;return ()=>{a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296}}
export function seedFrom(text){let h=2166136261;for(const c of String(text))h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return h}
export function generateLevels(gen,{seed,count=10,params={},minMoves=1,maxMoves=Infinity,unique=false,maxAttempts=2000,mode='free'}){
 if(mode!=='free')throw Error('generated levels are free-play only; story levels need independent review');
 for(const k of ['generate','solve','canonical','check'])if(typeof gen?.[k]!=='function')throw Error('generator missing '+k);
 const rng=mulberry32(typeof seed==='number'?seed:seedFrom(seed)),seen=new Set(),levels=[],rejected={impossible:0,ambiguous:0,difficulty:0,duplicate:0,invalid:0};
 let attempts=0;
 while(levels.length<count&&attempts<maxAttempts){
  attempts++;const level=gen.generate(rng,params);
  if(!gen.check(level)){rejected.invalid++;continue}
  const key=gen.canonical(level);if(seen.has(key)){rejected.duplicate++;continue}
  const s=gen.solve(level,{limit:unique?2:1});
  if(!s.count){rejected.impossible++;continue}
  if(unique&&s.count>1){rejected.ambiguous++;continue}
  if(s.minMoves<minMoves||s.minMoves>maxMoves){rejected.difficulty++;continue}
  seen.add(key);levels.push({index:levels.length,level,minMoves:s.minMoves,key});
 }
 return {generator:gen.id,seed,params,levels,attempts,rejected,complete:levels.length===count};
}

// Concrete generator: Lights Out (toggle a cell and its orthogonal neighbours) on n×n.
// Solved exactly over GF(2); solution count = 2^(nullity). Minimum presses by enumerating the null space.
export const lightsOut={
 id:'lights_out',
 generate(rng,{n=3,presses=4}={}){const b=Array(n*n).fill(0);for(let i=0;i<presses;i++)toggle(b,n,Math.floor(rng()*n*n));return {n,board:b}},
 check:l=>Number.isInteger(l?.n)&&l.n>=2&&l.n<=7&&Array.isArray(l.board)&&l.board.length===l.n*l.n&&l.board.every(x=>x===0||x===1)&&l.board.some(x=>x===1),
 canonical:l=>l.n+':'+l.board.join(''),
 solve(l){
  const n=l.n,N=n*n,rows=[];
  for(let i=0;i<N;i++){const r=Array(N+1).fill(0);for(const j of [i,...nb(i,n)])r[j]=1;rows.push(r)}
  // Column j of the press matrix = effect of pressing j; matrix is symmetric, so rows serve.
  for(let i=0;i<N;i++)rows[i][N]=l.board[i];
  const pivots=[];let r=0;
  for(let c=0;c<N&&r<N;c++){let p=-1;for(let k=r;k<N;k++)if(rows[k][c]){p=k;break}if(p<0)continue;[rows[r],rows[p]]=[rows[p],rows[r]];for(let k=0;k<N;k++)if(k!==r&&rows[k][c])for(let j=c;j<=N;j++)rows[k][j]^=rows[r][j];pivots.push(c);r++}
  for(let k=r;k<N;k++)if(rows[k][N])return {count:0,minMoves:Infinity};
  const free=[...Array(N).keys()].filter(c=>!pivots.includes(c)),best={m:Infinity};
  for(let mask=0;mask<1<<free.length;mask++){const x=Array(N).fill(0);free.forEach((c,i)=>x[c]=mask>>i&1);for(let i=pivots.length-1;i>=0;i--){const c=pivots[i];let v=rows[i][N];for(let j=c+1;j<N;j++)if(rows[i][j])v^=x[j];x[c]=v}const m=x.reduce((a,b)=>a+b,0);if(m<best.m){best.m=m;best.x=x}}
  return {count:2**free.length,minMoves:best.m,presses:best.x.flatMap((v,i)=>v?[i]:[])};
 }
};
function nb(i,n){const r=Math.floor(i/n),c=i%n,o=[];if(r>0)o.push(i-n);if(r<n-1)o.push(i+n);if(c>0)o.push(i-1);if(c<n-1)o.push(i+1);return o}
export function toggle(b,n,i){for(const j of [i,...nb(i,n)])b[j]^=1;return b}
