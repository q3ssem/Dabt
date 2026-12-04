// R04 quality-gated candidate generators. R02/R03 preserved for comparison.
import * as m from '../R02/models.mjs';
function targetExchangeStats(g){
 const pos=[...g.start],targets=new Set(g.targets),start=g.targets.map(x=>pos.indexOf(x)).sort((a,b)=>a-b);
 let meaningful=0;
 for(const [a,b] of g.moves){if(targets.has(pos[a])!==targets.has(pos[b]))meaningful++;[pos[a],pos[b]]=[pos[b],pos[a]]}
 return {meaningful,changed:start.some((x,i)=>x!==g.answer[i])}
}

function greedyScore(g){
 const actions=[];
 while(true){
  const now=m.scheduleScore(g,actions);if(now.time>=g.horizon)break;
  const legal=g.tasks.filter(t=>m.scheduleScore(g,[...actions,t.id])).sort((a,b)=>b.value/b.duration-a.value/a.duration||a.deadline-b.deadline||a.id-b.id);
  actions.push(legal.length?legal[0].id:null)
 }
 return m.scheduleScore(g,actions).score
}

function dpSchedule(g){
 const memo=new Map();
 function visit(time,mask){
  if(time>=g.horizon)return 0;
  const key=time+":"+mask;if(memo.has(key))return memo.get(key);
  let best=visit(time+1,mask);
  for(const t of g.tasks)if(!(mask&(1<<t.id))&&time>=t.release&&time+t.duration<=Math.min(t.deadline,g.horizon))best=Math.max(best,t.value+visit(time+t.duration,mask|(1<<t.id)));
  memo.set(key,best);return best
 }
 return visit(0,0)
}

function mix(seed,attempt){
 // Independent deterministic stream for bounded rejection; original models remain immutable.
 let x=(seed+Math.imul(attempt+1,0x9e3779b9))>>>0;
 x=Math.imul(x^(x>>>16),0x21f0aaad)>>>0;x=Math.imul(x^(x>>>15),0x735a2d97)>>>0;
 return (x^(x>>>15))>>>0
}

function qualitySwarm(seed,level){
 for(let i=0;i<64;i++){const g=m.swarm(mix(seed,i),level),s=targetExchangeStats(g);if(s.changed&&s.meaningful>=g.targets.length+1)return {...g,attempts:i+1}}
 throw Error("swarm quality gate exhausted")
}

function qualityPriorities(seed,level){
 for(let i=0;i<64;i++){
  const g=m.priorities(mix(seed,i),level),total=g.tasks.reduce((s,t)=>s+t.value,0);
  if(g.tasks.some(t=>t.release+t.duration>Math.min(g.horizon,t.deadline)))continue;
  const optimum=dpSchedule(g);if(optimum<=0||optimum>=total)continue;
  if(level===3&&greedyScore(g)===optimum)continue;
  return {...g,attempts:i+1}
 }
 throw Error("priority quality gate exhausted")
}

function qualityCausality(seed,level){
 const g=m.causality(mix(seed,0),level);
 return {...g,budget:g.experiments.length}
}

function qualityInformation(seed,level){
 const g=m.information(mix(seed,0),level);
 if(level===3){const cost=1+((mix(seed,1)>>>8)%2);g.clues.push({mask:5,cost});g.clues.push({mask:6,cost:1+((mix(seed,2)>>>8)%2)})}
 // Easy round permits every clue. Advanced rounds guarantee a worst-case strategy but permit inefficient choices to lose.
 g.budget=level===1?g.clues.reduce((s,c)=>s+c.cost,0):m.worstCost(g);
 if(!Number.isFinite(g.budget))throw Error("unidentifiable clues");
 return g
}

function qualityMuseum(seed,level){return m.museum(mix(seed,0),level)}

function qualityMap(seed,level){return m.rotatedMap(mix(seed,0),level)}
export const makers={NG03:qualityMuseum,NG07:qualityMap,NG21:qualitySwarm,NG22:qualityCausality,NG23:qualityInformation,NG25:qualityPriorities};
export {targetExchangeStats,greedyScore,dpSchedule};
