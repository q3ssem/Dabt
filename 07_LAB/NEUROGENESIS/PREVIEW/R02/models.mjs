// NEUROGENESIS R02 research-only pure rule models. No UI, timers, host or persistence.
function rng(seed){let x=seed>>>0;return n=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return Math.floor(x/4294967296*n)}}

function shuffle(a,r){a=[...a];for(let i=a.length-1;i>0;i--){let j=r(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}

function museum(seed,level=1){const r=rng(seed),n=3+level,objects=shuffle(Array.from({length:16},(_,i)=>i),r),before=objects.slice(0,n),at=r(n),after=[...before];after[at]=objects[n];return {before,after,answer:at}}

function transform(p,n,k){const x=p%n,y=Math.floor(p/n);switch(k){case 0:return x*n+n-1-y;case 1:return (n-1-y)*n+n-1-x;case 2:return (n-1-x)*n+y;case 3:return y*n+n-1-x;default:throw Error('transform')}}

function rotatedMap(seed,level=1){const r=rng(seed),n=level===3?4:3,items=shuffle(Array.from({length:n*n},(_,i)=>i),r).slice(0,level+2),kind=r(level===1?2:4);return {n,items,kind,answer:items.map(p=>transform(p,n,kind))}}

function swarm(seed,level=1){const r=rng(seed),start=shuffle(Array.from({length:9},(_,i)=>i),r),targets=shuffle(start,r).slice(0,level+1),pos=[...start],moves=[];for(let t=0;t<5+level*3;t++){const pairs=[];for(let i=0;i<9;i++){if(i%3<2)pairs.push([i,i+1]);if(i<6)pairs.push([i,i+3])}const [a,b]=pairs[r(pairs.length)];moves.push([a,b]);[pos[a],pos[b]]=[pos[b],pos[a]]}return {start,targets,moves,answer:targets.map(x=>pos.indexOf(x)).sort((a,b)=>a-b)}}

function output(rule,a,b){return [a,b,a&b,a|b,a^b][rule]}

function causality(seed,level=1){const r=rng(seed),rules=shuffle(Array.from({length:level===1?4:5},(_,i)=>i),r),hidden=rules[r(rules.length)],experiments=[[1,0],[0,1],[1,1]];return {rules,hidden,baseline:[0,0,0],experiments,budget:level===1?2:3,results:experiments.map(([a,b])=>output(hidden,a,b))}}

function causalCandidates(g,observations){return g.rules.filter(rule=>observations.every(([i,y])=>output(rule,...g.experiments[i])===y))}

function information(seed,level=1){const r=rng(seed),bits=level===1?2:3,states=Array.from({length:1<<bits},(_,i)=>i),hidden=r(states.length),clues=Array.from({length:bits},(_,i)=>({mask:1<<i,cost:1+r(2)}));clues.push({mask:3,cost:1});return {states,hidden,clues:shuffle(clues,r),budget:clues.slice(0,bits).reduce((s,c)=>s+c.cost,0)}}

function parity(x){let p=0;while(x){p^=x&1;x>>>=1}return p}

function infoCandidates(g,observations){return g.states.filter(s=>observations.every(([i,y])=>parity(s&g.clues[i].mask)===y))}

function worstCost(g,states=g.states,remaining=g.clues.map((_,i)=>i)){if(states.length<=1)return 0;let best=Infinity;for(const i of remaining){const c=g.clues[i],a=states.filter(s=>parity(s&c.mask)===0),b=states.filter(s=>parity(s&c.mask)===1);if(!a.length||!b.length)continue;const rest=remaining.filter(j=>j!==i);best=Math.min(best,c.cost+Math.max(worstCost(g,a,rest),worstCost(g,b,rest)))}return best}

function priorities(seed,level=1){const r=rng(seed),horizon=5+level,n=3+level,tasks=Array.from({length:n},(_,id)=>({id,duration:1+r(2),release:id===n-1?2:0,deadline:3+r(horizon-2),value:1+r(5)}));return {horizon,tasks}}

function scheduleScore(g,actions){let time=0,score=0;const done=new Set();for(const id of actions){if(id===null){time++;if(time>g.horizon)return null;continue}const task=g.tasks.find(t=>t.id===id);if(!task||done.has(id)||time<task.release||time+task.duration>Math.min(task.deadline,g.horizon))return null;time+=task.duration;score+=task.value;done.add(id)}return {score,time}}

function scheduleOracle(g){let best={score:0,actions:[]};function visit(time,done,score,actions){if(score>best.score)best={score,actions};if(time>=g.horizon)return;visit(time+1,done,score,[...actions,null]);for(const t of g.tasks){if(!done.includes(t.id)&&time>=t.release&&time+t.duration<=Math.min(g.horizon,t.deadline))visit(time+t.duration,[...done,t.id],score+t.value,[...actions,t.id])}}visit(0,[],0,[]);return best}

function check(ok,msg){if(!ok)throw Error(msg)}

function verify(seed,level){
const m=museum(seed,level);check(m.before.length===m.after.length&&m.before.filter((v,i)=>v!==m.after[i]).length===1&&m.before[m.answer]!==m.after[m.answer]&&new Set(m.after).size===m.after.length,'museum');
const map=rotatedMap(seed,level);check(new Set(map.answer).size===map.items.length&&map.answer.every(p=>p>=0&&p<map.n*map.n),'map');for(let i=0;i<map.items.length;i++){let p=map.items[i];const times=map.kind===0||map.kind===2?4:2;for(let j=0;j<times;j++)p=transform(p,map.n,map.kind);check(p===map.items[i],'map inverse cycle')}
const s=swarm(seed,level),positions=new Map(s.start.map((v,i)=>[v,i]));for(const [a,b] of s.moves){check(Math.abs(a%3-b%3)+Math.abs(Math.floor(a/3)-Math.floor(b/3))===1,'swarm adjacent');for(const [id,p] of positions){if(p===a)positions.set(id,b);else if(p===b)positions.set(id,a)}}check(JSON.stringify(s.targets.map(id=>positions.get(id)).sort((a,b)=>a-b))===JSON.stringify(s.answer),'swarm tracking');check(new Set(s.answer).size===s.targets.length,'swarm unique');
const c=causality(seed,level),observations=c.results.slice(0,c.budget).map((y,i)=>[i,y]);check(JSON.stringify(causalCandidates(c,observations))===JSON.stringify([c.hidden]),'causal distinguish');
const info=information(seed,level);check(worstCost(info)<=info.budget,'information budget');const obs=info.clues.map((cl,i)=>[i,parity(info.hidden&cl.mask)]);check(JSON.stringify(infoCandidates(info,obs))===JSON.stringify([info.hidden]),'information identity');
const g=priorities(seed,level),solution=scheduleOracle(g),played=scheduleScore(g,solution.actions);check(played&&played.score===solution.score&&solution.score>0,'priority witness');check(scheduleScore(g,[g.tasks.at(-1).id])===null,'priority release');
}
export {museum,rotatedMap,swarm,causality,causalCandidates,information,infoCandidates,worstCost,parity,priorities,scheduleScore,scheduleOracle,verify};
