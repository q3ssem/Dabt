// QA-only generate valid solution journals from actual mechanics; never shipped.
import fs from 'node:fs';import assert from 'node:assert/strict';import {pathToFileURL} from 'node:url';import path from 'node:path';
const root='SEVEN_SEAS/07_LAB/seven-seas-host/workshop/';
const range=n=>Array.from({length:n},(_,i)=>i),pairs=n=>range(n).flatMap(from=>range(n).filter(to=>from!==to).map(to=>({from,to})));
function* perms(a){if(!a.length)yield [];else for(const x of a)for(const p of perms(a.filter(y=>x!==y)))yield [x,...p]}
function* digits(n,b){for(let k=0;k<b**n;k++)yield range(n).map(i=>Math.floor(k/b**i)%b)}
function swaps(s,g,f){s=[...s];let a=[];for(let i=0;i<s.length;i++)if(s[i]!==g[i]){let j=s.indexOf(g[i]);a.push(f(i,j));[s[i],s[j]]=[s[j],s[i]]}return a}
function bfs(s,win,step,actions,key=JSON.stringify){let q=[[s,[]]],seen=new Set([key(s)]);for(let k=0;k<q.length;k++){const [v,p]=q[k];if(win(v))return p;for(const a of actions){let t=step(v,a);if(!t)continue;let h=key(t);if(!seen.has(h)){seen.add(h);q.push([t,[...p,a]])}}if(q.length>500000)throw Error('search bound')}throw Error('no path')}
function grid(l,runs){const n=l.n??l.size??7,eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),rows=l.rows.map((r,i)=>[...digits(n,2)].map(a=>a.map(x=>x?1:2)).filter(a=>eq(runs(a),r)&&(l.void===undefined||Math.floor(l.void/n)!==i||a[l.void%n]===2)));function rec(a){if(a.length===n)return l.cols.every((r,j)=>eq(runs(a.map(x=>x[j])),r))?a.flat():null;for(const row of rows[a.length]){const t=rec([...a,row]);if(t)return t}return null}return rec([])}
const plans={};
for(let i=0;i<21;i++){const b='B0'+(Math.floor(i/3)+1),d=root+b+'/03_PUZZLE_PACKAGES/'+b+'/sea7_'+i+'/',l=JSON.parse(fs.readFileSync(d+'level.json')),e=await import(pathToFileURL(path.resolve(d+'engine.js')));let a=[];
try{
 if(i===0)a=e.solve(e.initial());
 if(i===1){const s=e.initial(),g=e.solutions()[0];a=[...swaps(s.order,g.order,(i,j)=>({type:'order',i,j})),...swaps(s.marks,g.marks,(i,j)=>({type:'marks',i,j})),{type:'accuse',i:g.accused}]}
 if(i===2){const s=e.initial(),g=[...digits(12,3)].find(rot=>rot.filter(Boolean).length===8&&e.won({rot,shutter:1}));a=['shutter',...g.flatMap((x,j)=>Array((x-s.rot[j]+3)%3).fill(j))]}
 if(i===3)a=e.solve();
 if(i===4){const o=[...perms(range(7))].find(o=>e.orderChecks(o).every(Boolean)),g=[...digits(6,3)].map(a=>a.map(x=>x+1)).find(g=>e.gapChecks(g).every(Boolean));a=[...o.map(id=>({type:'bell',id})),...g.flatMap((x,index)=>Array.from({length:x},()=>({type:'gap',index}))),{type:'verify'}]}
 if(i===5)a=[...grid(l,e.runs).map((value,index)=>({type:'cell',index,value})),{type:'verify'}];
 if(i===6){const E=e.default;a=bfs(E.initial(l),s=>E.win(s,l),(s,a)=>E.step(s,a,l).state,pairs(4).map(a=>({type:'pour',...a})))}
 if(i===7){const E=e.default,s=E.initial(l),g=[...digits(8,4)].find(s=>E.valid(s,l)&&E.win(s,l));a=[...s.flatMap((x,item)=>x>=0?[{type:'assign',item,bin:-1}]:[]),...g.map((bin,item)=>({type:'assign',item,bin}))]}
 if(i===8){const E=e.default,s=E.initial(l),g=[...digits(7,3)].map(x=>x.map(y=>y+1)).find(s=>E.win(s,l));a=g.flatMap((x,index)=>Array.from({length:(x-s[index]+3)%3},()=>({type:'turn',index})))}
 if(i===9)a=bfs(e.initial(l),s=>s.won,(s,a)=>e.act(s,a,l).state,range(25).map(to=>({to})),s=>JSON.stringify([s.pos,s.phase,s.stage,s.rope]));
 if(i===10)a=bfs(e.initial(l),s=>s.won,(s,a)=>e.act(s,a,l).state,range(l.links.length).map(index=>({index})),s=>JSON.stringify(s.values));
 if(i===11){const g=[...perms(range(8))].find(s=>l.clues.every(c=>e.matches(s,c)));a=swaps(l.start,g,(from,to)=>({from,to}))}
 if(i===12||i===13)a=bfs(e.create(l),s=>s.won,(s,a)=>{let r=e.step(l,s,a);return r.accepted?r.state:null},range(i===12?l.n*l.n:5).map(cell=>({cell})),s=>JSON.stringify(i===12?[s.p,s.t,s.flag]:[s.v,s.last]));
 if(i===14){const g=grid(l,e.runs);a=g.flatMap((x,cell)=>cell===l.void?[]:Array.from({length:x},()=>({cell})))}
 if(i===15){let nodes=range(l.w*l.h).filter(x=>!l.blocks.includes(x)),adj=(a,b)=>Math.abs(a%l.w-b%l.w)+Math.abs(Math.floor(a/l.w)-Math.floor(b/l.w))===1;function search(i,paths,used){if(i===3)return used.size===nodes.length?paths:null;function walk(p){let x=p.at(-1);if(x===l.ends[i]){if(!p.includes(l.checks[i]))return null;return search(i+1,[...paths,p],new Set([...used,...p]))}for(let y of nodes){if(!adj(x,y)||used.has(y)||p.includes(y)||l.starts.some((x,j)=>i!==j&&x===y)||l.ends.some((x,j)=>i!==j&&x===y)||l.checks.some((x,j)=>i!==j&&x===y))continue;let t=walk([...p,y]);if(t)return t}return null}return walk([l.starts[i]])}let g=search(0,[],new Set());a=g.flatMap((p,boat)=>p.slice(1).map(cell=>({boat,cell})))}
 if(i===16){const s=e.initial(),g=[...digits(l.mirrors.length,2)].find(bits=>e.won({bits}));a=g.flatMap((x,j)=>x!==s.bits[j]?[{cell:l.mirrors[j]}]:[])}
 if(i===17){let order,types;outer:for(let o of perms(range(6)))for(let t of digits(6,3)){if(e.won({order:o,types:t})){order=o;types=t;break outer}}a=[...swaps(e.initial().order,order,(a,b)=>({kind:'swap',a,b})),...types.flatMap((x,item)=>Array.from({length:x+1},()=>({kind:'type',item})))]}
 if(i>=18)a=e.solve(e.initial(l),l);
 // Check every transition and truncate upon real win (some move sequences can win early).
 let s=i<=5?e.initial():i<=8?e.default.initial(l):i<=11?e.initial(l):i<=14?e.create(l):e.initial(l);
 let won=s=>i<=2||i>=15?e.won(s,l):i<=5||i>=9?s.won:e.default.win(s,l);
 let valid=[];for(const x of a){if(won(s))break;let t;if(i<=2)t=e.step(s,x);else if(i<=5){const r=e.reduce(s,x);assert.ok(!r.error,r.error);t=r.state}else if(i<=8)t=e.default.step(s,x,l).state;else if(i<=11)t=e.act(s,x,l).state;else if(i<=14){const r=e.step(l,s,x);assert.ok(r.accepted,r.message);t=r.state}else if(i<=17)t=e.act(s,x).state;else t=e.step(s,x,l);assert.ok(t,'illegal transition '+JSON.stringify(x));s=t;valid.push(i<=2?{type:'move',value:x}:x)}
 assert.ok(won(s),'not solved');plans['sea7_'+i]=valid;console.log('PASS',i,valid.length);
 }catch(e){console.log('FAIL',i,String(e))}
}
fs.writeFileSync('/tmp/g207-sea-plans.json',JSON.stringify(plans));console.log('PLANS',Object.keys(plans).length);
