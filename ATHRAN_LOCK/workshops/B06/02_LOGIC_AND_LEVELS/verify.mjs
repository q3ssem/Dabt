import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const report={scope:'level design proof only; not production drivers or browser QA',cases:[]};
function test(name,fn){try{let details=fn();report.cases.push({name,status:'PASS',details})}catch(e){report.cases.push({name,status:'FAIL',error:String(e)});process.exitCode=1}}
const periods=[5,7,8]; const at=(offset,t)=>offset.map((o,i)=>(o+t)%periods[i]);
const c=[{t:4,kind:'sum',a:0,b:1,value:6},{t:9,kind:'sum',a:0,b:2,value:4},{t:13,kind:'diff',a:1,b:2,value:1}];
const checks=(x,k)=>{let v=at(x,k.t);return (k.kind==='sum'?v[k.a]+v[k.b]:v[k.a]-v[k.b])===k.value};
const offsets=[];for(let a=0;a<5;a++)for(let b=0;b<7;b++)for(let c=0;c<8;c++)offsets.push([a,b,c]);
const clockSolutions=offsets.filter(x=>c.every(k=>checks(x,k)));
const tideTimes=Array.from({length:70},(_,t)=>t).filter(t=>{let [a,b]=at(clockSolutions[0],t);return a===2&&b===4});
const clockWins=tideTimes.filter(t=>at(clockSolutions[0],t)[2]===3);
test('ml10_17 exhaustive phase enumeration',()=>{assert.deepEqual(clockSolutions,[[1,2,3]]);return {enumerated:offsets.length,solutions:clockSolutions,withoutEachClue:c.map((_,i)=>offsets.filter(x=>c.every((k,j)=>j===i||checks(x,k))).length)}});
test('ml10_17 tide window and independent testimony',()=>{assert.deepEqual(tideTimes,[16,51]);assert.deepEqual(clockWins,[16]);assert(!tideTimes.includes(9));assert(!c.every(k=>checks([0,0,0],k)));return {window: [0,69],tideTimes,independentSeal:clockWins,claimTime:9}});
const rows=[['anchor','feather','moon','lamp'],['wax','reed','fiber','ink'],['note','gap','pen','seal']];
const clues=[['adj','ink','pen'],['adj','reed','pen'],['one','reed','feather','anchor'],['before','wax','gap'],['one','pen','moon','feather'],['adj','reed','note'],['one','ink','lamp','feather'],['one','seal','lamp','moon'],['one','wax','anchor','lamp']];
function perms(xs){if(!xs.length)return [[]];return xs.flatMap((x,i)=>perms(xs.filter((_,j)=>j!==i)).map(p=>[x,...p]))}
const col=(s,x)=>s.indexOf(x)%4;
function archivalCheck(s,[kind,x,y,z]){let a=col(s,x),b=col(s,y);return kind==='one'?a===b||a===col(s,z):kind==='adj'?Math.abs(a-b)===1:a<b}
const archiveStates=[];for(let a of perms(rows[0]))for(let b of perms(rows[1]))for(let c of perms(rows[2]))archiveStates.push([...a,...b,...c]);
const archiveSolutions=archiveStates.filter(s=>clues.every(c=>archivalCheck(s,c)));
test('ml10_18 enumerate all legal complete layer arrangements',()=>{assert.equal(archiveStates.length,13824);assert.deepEqual(archiveSolutions,[rows.flat()]);return {enumerated:archiveStates.length,solutions:archiveSolutions,withoutEachClue:clues.map((_,i)=>archiveStates.filter(s=>clues.every((c,j)=>i===j||archivalCheck(s,c))).length)}});
function archiveValid(s){return Array.isArray(s)&&s.length===12&&s.every((x,i)=>x===null||rows[Math.floor(i/4)].includes(x))&&new Set(s.filter(x=>x!==null)).size===s.filter(x=>x!==null).length}
function archiveSolved(s){return archiveValid(s)&&s.every(x=>x!==null)&&clues.every(c=>archivalCheck(s,c))}
test('ml10_18 empty start, duplicate, wrong layer, missing gap',()=>{let s=Array(12).fill(null);assert(archiveValid(s));assert(!archiveSolved(s));s[0]='wax';assert(!archiveValid(s));s=rows.flat();assert(archiveSolved(s));s[9]=null;assert(!archiveSolved(s));s=rows.flat();s[1]='anchor';assert(!archiveValid(s));return {gap:'logical designation only; no fabricated correction'}});
// Mechanical state model: two weights (1 & 3), pulley A fixed, pulley B on a rail.
// Attach only supported loads. Exact counterweight for lift. Secure before disconnecting.
const initial={crate:'ground',stone:'block',A:null,B:null,rail:'shelf',w1:'rack',w3:'rack'};
const locs=['rack','A','B'];const rails=['shelf','block','dock','park'];const adjacent={shelf:['block'],block:['shelf','dock','park'],dock:['block'],park:['block']};
const force=(s,p)=>(s.w1===p?1:0)+(s.w3===p?3:0);
const loadPos=(s,p)=>s[p]?s[s[p]]:null;
function move(s,a){let n={...s};const [op,p,x]=a;const load=s[p];const pos=loadPos(s,p);
 if(op==='weight'){if(!['w1','w3'].includes(p)||!locs.includes(x)||s[p]===x)return null;for(let q of [s[p],x])if(q!=='rack'&&s[q]!==null)return null;n[p]=x;return n}
 if(op==='rail'){if(!adjacent[s.rail].includes(p))return null;if(s.B&&loadPos(s,'B')!=='airB')return null;if(s.stone==='block'&&s.rail==='block'&&p!=='shelf')return null;n.rail=p;return n}
 if(!['A','B'].includes(p))return null;
 if(op==='attach'){if(load!==null||!['crate','stone'].includes(x)||s.A===x||s.B===x)return null;if(p==='A'&&!(x==='crate'&&s.crate==='ground'))return null;if(p==='B'&&!(s[x]===s.rail&&((x==='stone'&&s.rail==='block'&&s.crate==='shelf'&&s.A===null)||(x==='crate'&&s.rail==='shelf'&&s.stone==='park'&&s.B===null))))return null;n[p]=x;return n}
 if(op==='lift'){if(!load||pos.startsWith('air')||force(s,p)!==(load==='crate'?4:1))return null;n[load]='air'+p;return n}
 if(op==='secure'){if(!load||pos!=='air'+p)return null;const dest=p==='A'?'shelf':s.rail;if((p==='A'&&load!=='crate')||(p==='B'&&load==='stone'&&dest!=='park')||(p==='B'&&load==='crate'&&dest!=='dock'))return null;n[load]=dest;return n}
 if(op==='detach'){if(!load||pos.startsWith('air'))return null;n[p]=null;return n}return null}
const craneSolved=s=>s.crate==='dock'&&s.stone==='park'&&s.A===null&&s.B===null;
const actions=[...['w1','w3'].flatMap(w=>locs.map(l=>['weight',w,l])),...rails.map(r=>['rail',r]),...['A','B'].flatMap(p=>[...['crate','stone'].map(x=>['attach',p,x]),['lift',p],['secure',p],['detach',p]])];
const key=s=>JSON.stringify(s);const visited=new Map([[key(initial),{state:initial,prev:null,action:null}]]);const queue=[initial];let win=null;for(let i=0;i<queue.length;i++){let s=queue[i];if(craneSolved(s)&&!win)win=s;for(let a of actions){let n=move(s,a);if(n&&!visited.has(key(n))){visited.set(key(n),{state:n,prev:key(s),action:a});queue.push(n)}}}
let witness=[];for(let k=win&&key(win);k&&visited.get(k).prev;k=visited.get(k).prev)witness.unshift(visited.get(k).action);
test('ml10_19 exhaustive reachable states and shortest safe witness',()=>{assert(win);assert(!craneSolved(initial));let s=initial;for(let a of witness){s=move(s,a);assert(s)}assert(craneSolved(s));return {reachable:visited.size,winning:[...visited.values()].filter(x=>craneSolved(x.state)).length,shortestMoves:witness.length,witness}});
test('ml10_19 interlocks: no premature stone, no release in air, no weight swap under load',()=>{assert.equal(move(initial,['attach','B','stone']),null);let s=move(initial,['weight','w1','A']);s=move(s,['weight','w3','A']);s=move(s,['attach','A','crate']);s=move(s,['lift','A']);assert(s);assert.equal(move(s,['detach','A']),null);assert.equal(move(s,['weight','w1','B']),null);assert.equal(move(s,['secure','B']),null);return {unsafeActionsRejected:4}});
test('ml10_19 safety invariant for every reachable state',()=>{for(const {state:s} of visited.values()){for(const [load,weight] of [['crate',8],['stone',2]]){let pos=s[load];if(pos.startsWith('air')){let pulley=pos.slice(3);assert.equal(s[pulley],load);assert.equal(force(s,pulley),weight/2)}}assert(!(s.A&&s.A===s.B));for(const pad of ['shelf','dock','park'])assert((s.crate===pad?8:0)+(s.stone===pad?2:0)<=10)}return {statesChecked:visited.size}});
report.summary={passed:report.cases.filter(x=>x.status==='PASS').length,failed:report.cases.filter(x=>x.status==='FAIL').length};
writeFileSync(fileURLToPath(new URL('../09_TEST_REPORTS/LEVEL_PROOF.json',import.meta.url)),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
