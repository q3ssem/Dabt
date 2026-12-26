// boards for the ladder of the tide: node steps.mjs seed seconds least most rafts
import * as R from '../../app/beta/curse/parts/steps/rules.js';
const [seed,secs,lo,hi,RF]=process.argv.slice(2).map(Number);let a=seed*7919|0;const rnd=()=>{a=a+0x6d2b79f5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},ri=n=>rnd()*n|0;
const {W,H,A}=R;
// fast solver over cells: D[w][p][q]
function solve(st,full){
  const N=[];// adjacency per w per kind
  const hh=new Int8Array(A);
  const comp=[];// comp[w][kind] = array of lists
  for(let w=0;w<4;w++){for(let c=0;c<A;c++)hh[c]=st.land[c]==='r'?w+1:+st.land[c];comp.push([0,1].map(k=>{const id=new Int16Array(A).fill(-1),L=[];for(let s=0;s<A;s++){if(id[s]>=0||hh[s]<=w||(!k&&st.narrow.includes(s)))continue;const l=[s];id[s]=L.length;for(const c of l){const x=c%W,y=c/W|0;for(let d=0;d<4;d++){const u=x+R.DX[d],v=y+R.DY[d],n=v*W+u;if(u<0||v<0||u>=W||v>=H||id[n]>=0||hh[n]<=w||Math.abs(hh[n]-hh[c])>1||(!k&&st.narrow.includes(n)))continue;id[n]=L.length;l.push(n)}}L.push(l)}return{id,L}}))}
  const dr=(c,w)=>st.land[c]==='r'||+st.land[c]>w;
  const K=(w,p,q)=>(w*A+p)*A+q,D=new Int16Array(4*A*A).fill(-1),P=full?new Int32Array(4*A*A).fill(-1):null;
  const s0=K(st.w,st.at[0],st.at[1]);D[s0]=0;const Q=[s0];const wh=new Uint8Array(A);for(const c of st.wheels)wh[c]=1;let end=-1,ways=0;
  for(let i=0;i<Q.length;i++){const z=Q[i],q=z%A,p=(z/A|0)%A,w=z/(A*A)|0,d=D[z];if(p===st.goal[0]&&q===st.goal[1]){end=z;break}
    const go=n=>{if(D[n]<0){D[n]=d+1;if(P)P[n]=z;Q.push(n)}};
    const c0=comp[w][0],c1=comp[w][1];if(c0.id[p]>=0)for(const c of c0.L[c0.id[p]])if(c!==q)go(K(w,c,q));if(c1.id[q]>=0)for(const c of c1.L[c1.id[q]])if(c!==p)go(K(w,p,c));
    if(wh[p]||wh[q])for(let v=0;v<4;v++)if(v!==w&&dr(p,v)&&dr(q,v))go(K(v,p,q))}
  if(end<0)return{par:0,n:Q.length};const r={par:D[end],n:Q.length};if(full){const o=[];for(let z=end;P[z]>=0;z=P[z]){const y=P[z],f=v=>[v/(A*A)|0,(v/A|0)%A,v%A],[w,p,q]=f(z),[w2,p2,q2]=f(y);o.unshift(w!==w2?['w',w]:p!==p2?[0,p]:[1,q])}r.sol=o}return r}
const ok=st=>{const h=c=>st.land[c]==='r'?1:+st.land[c];for(let y=0;y<H-1;y++)for(let x=0;x<W;x++){const c=y*W+x;if(h(c+W)-h(c)>2)return false}const S=[...st.wheels,...st.goal,...st.at];if(new Set(S).size!==S.length)return false;if(S.some(c=>st.land[c]==='r'||st.land[c]==='0'))return false;if(st.narrow.some(c=>st.land[c]==='r'||st.land[c]==='0')||st.narrow.includes(st.at[0])||st.narrow.includes(st.goal[0]))return false;return[0,1].every(i=>+st.land[st.at[i]]>st.w)};
const smooth=st=>{let n=0;for(let c=0;c<A;c++){const x=c%W;if(x<W-1&&st.land[c]===st.land[c+1])n++;if(c+W<A&&st.land[c]===st.land[c+W])n++}return n/97};
function fresh(){for(;;){const land=Array(A).fill(0).map(()=>'0');for(let k=0;k<16;k++){const x=ri(W),y=ri(H),w=1+ri(3),h=1+ri(3),v=''+(ri(6));for(let j=y;j<Math.min(H,y+h);j++)for(let i=x;i<Math.min(W,x+w);i++)land[j*W+i]=v}for(let k=0;k<RF;k++)land[ri(A)]='r';const st={land,narrow:[ri(A),ri(A),ri(A)],wheels:[ri(A),ri(A)],w:ri(4),at:[ri(A),ri(A)],goal:[ri(A),ri(A)],small:1};if(ok(st))return st}}
const cp=s=>({...s,land:s.land.slice(),narrow:s.narrow.slice(),wheels:s.wheels.slice(),at:s.at.slice(),goal:s.goal.slice()});
function mut(s){for(let t=0;t<60;t++){const n=cp(s);for(let k=1+ri(3);k--;){const q=ri(10);if(q<4){const x=ri(W),y=ri(H),w=1+ri(2),h=1+ri(2),v=''+ri(6);for(let j=y;j<Math.min(H,y+h);j++)for(let i=x;i<Math.min(W,x+w);i++)if(n.land[j*W+i]!=='r')n.land[j*W+i]=v}else if(q<5){const l=n.land.flatMap((v,i)=>v==='r'?[i]:[]);if(l.length){const f=l[ri(l.length)],to=ri(A);if(n.land[to]!=='r'){n.land[f]=n.land[to];n.land[to]='r'}}}else if(q<6)n.narrow[ri(n.narrow.length)]=ri(A);else if(q<7)n.wheels[ri(n.wheels.length)]=ri(A);else if(q<8)n.at[ri(2)]=ri(A);else if(q<9)n.goal[ri(2)]=ri(A);else n.w=ri(4)}if(ok(n))return n}return s}
const look=st=>{const n={};for(const v of st.land)n[v]=(n[v]||0)+1;const sh=Math.max(...Object.values(n))/A;return smooth(st)*12-Math.max(0,sh-.3)*45+Object.values(n).filter(x=>x>2).length*.8-Math.abs((n['0']||0)-10)*.15};
const val=s=>{const r=solve(s);return r.par?Math.min(r.par,hi)+look(s):-1+smooth(s)};
const t1=Date.now()+secs*1000;const out=[];
while(Date.now()<t1){let s=fresh(),v=val(s),T=1.2;for(let i=0;i<5000&&Date.now()<t1;i++){const n=mut(s),u=val(n);if(u>=v||rnd()<Math.exp((u-v)/T)){s=n;v=u}T=Math.max(.12,T*.999)}for(const k of ['narrow','wheels'])for(let i=s[k].length;i--;){if(k==='wheels'&&s[k].length<2)break;const n=cp(s);n[k].splice(i,1);if(solve(n).par===solve(s).par&&ok(n))s=n}const r=solve(s,true);if(r.par>=lo)out.push({par:r.par,n:r.n,sm:+look(s).toFixed(2),w:r.sol.filter(m=>m[0]==='w').length,st:{par:r.par,land:s.land.join(''),narrow:[...new Set(s.narrow)],wheels:s.wheels,w:s.w,at:s.at,goal:s.goal,small:1,sol:r.sol}})}
for(const o of out)console.log(JSON.stringify(o));
