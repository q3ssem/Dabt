// Independent analysis of preserved R02/R03 models. Run: node audit-r03.mjs
import * as models from '../R02/models.mjs';
import {createRound} from '../R03/session.mjs';
function audit(m,createRound,n=1000){
 const choose=(n,k)=>{let v=1;for(let i=1;i<=k;i++)v=v*(n-i+1)/i;return v};
 const report={seedsPerLevel:n,levels:[],findings:[]};
 for(let level=1;level<=3;level++){
  const c={level,n,museum:{changedPosition:{},newObjectsDistinct:0,randomHitRate:0},map:{transformCounts:{},allOnOriginal:0,singleOrMoreUnmoved:0},swarm:{totalSwaps:0,targetDistractorSwaps:0,noTargetDistractorSwaps:0,sameFinalTargetSet:0,randomExactChance:0},causal:{seedsWithDeadEnd:0,totalLegalTerminalPaths:0,ambiguousPaths:0,uniqueBeforeAnyTest:0,wrongGuessRejected:0,forcedOnlyAnswer:0},information:{seedsWithDeadEnd:0,totalLegalTerminalPaths:0,ambiguousPaths:0,redundantCluePaths:0,forcedOnlyAnswer:0,minimumBudget:Infinity,maxBudget:0},priorities:{allTaskValueAchievable:0,impossibleTaskRounds:0,greedyOptimal:0,greedyRatioSum:0,optimumValueSum:0}};
  for(let seed=0;seed<n;seed++){
   const a=m.museum(seed,level);c.museum.changedPosition[a.answer]=(c.museum.changedPosition[a.answer]||0)+1;c.museum.newObjectsDistinct+=Number(!a.before.includes(a.after[a.answer]));c.museum.randomHitRate+=1/a.before.length/n;
   const b=m.rotatedMap(seed,level);c.map.transformCounts[b.kind]=(c.map.transformCounts[b.kind]||0)+1;c.map.allOnOriginal+=Number(b.items.every((p,i)=>p===b.answer[i]));c.map.singleOrMoreUnmoved+=Number(b.items.some((p,i)=>p===b.answer[i]));
   const s=m.swarm(seed,level),pos=[...s.start],initial=s.targets.map(x=>pos.indexOf(x)).sort((a,b)=>a-b);let crosses=0;
   for(const [i,j] of s.moves){c.swarm.totalSwaps++;if(s.targets.includes(pos[i])!==s.targets.includes(pos[j])){crosses++;c.swarm.targetDistractorSwaps++}[pos[i],pos[j]]=[pos[j],pos[i]]}
   c.swarm.noTargetDistractorSwaps+=Number(crosses===0);c.swarm.sameFinalTargetSet+=Number(JSON.stringify(initial)===JSON.stringify(s.answer));c.swarm.randomExactChance+=1/choose(9,s.targets.length)/n;
   for(const [id,model,metric] of [["NG22",m.causality(seed,level),c.causal],["NG23",m.information(seed,level),c.information]]){
    const causal=id==="NG22",options=causal?model.experiments.map(()=>({cost:1})):model.clues,initial=causal?model.rules:model.states,filter=obs=>causal?m.causalCandidates(model,obs):m.infoCandidates(model,obs);
    if(!causal){metric.minimumBudget=Math.min(metric.minimumBudget,model.budget);metric.maxBudget=Math.max(metric.maxBudget,model.budget)}
    let dead=false,redundant=false;
    function visit(obs,spent){
     const possible=filter(obs);
     if(possible.length===1){metric.totalLegalTerminalPaths++;return}
     const next=options.map((_,i)=>i).filter(i=>!obs.some(([j])=>i===j)&&spent+options[i].cost<=model.budget);
     if(!next.length){metric.totalLegalTerminalPaths++;metric.ambiguousPaths++;dead=true;return}
     for(const i of next){const val=causal?model.results[i]:m.parity(model.hidden&options[i].mask),after=[...obs,[i,val]];if(filter(after).length===possible.length)redundant=true;visit(after,spent+options[i].cost)}
    }
    visit([],0);metric.seedsWithDeadEnd+=Number(dead);if(!causal)metric.redundantCluePaths+=Number(redundant);
    const round=createRound(id,seed,level);let v=round.view();if(causal){metric.uniqueBeforeAnyTest+=Number(v.possible.length===1);metric.wrongGuessRejected+=Number(!round.dispatch({type:'submit',choice:initial.find(x=>x!==model.hidden)}))}
    // follow a guaranteed identifying path (causal first two/three, information basis clues)
    const inds=causal?options.map((_,i)=>i).slice(0,model.budget):options.map((x,i)=>[x,i]).filter(([x])=>(x.mask&(x.mask-1))===0).map(([,i])=>i);
    for(const i of inds)round.dispatch({type:"observe",index:i});
    v=round.view();metric.forcedOnlyAnswer+=Number(v.possible.length===1&&v.choices.filter(x=>v.possible.includes(x)).length===1);
   }
   const g=m.priorities(seed,level),optimal=m.scheduleOracle(g).score,total=g.tasks.reduce((sum,t)=>sum+t.value,0);c.priorities.optimumValueSum+=optimal;c.priorities.allTaskValueAchievable+=Number(optimal===total);c.priorities.impossibleTaskRounds+=Number(g.tasks.some(t=>t.release+t.duration>Math.min(t.deadline,g.horizon)));
   let actions=[];while(true){const now=m.scheduleScore(g,actions);if(now.time>=g.horizon)break;const legal=g.tasks.filter(t=>m.scheduleScore(g,[...actions,t.id]));legal.sort((a,b)=>b.value/b.duration-a.value/a.duration||a.deadline-b.deadline||a.id-b.id);actions.push(legal.length?legal[0].id:null)}
   const score=m.scheduleScore(g,actions).score;c.priorities.greedyOptimal+=Number(score===optimal);c.priorities.greedyRatioSum+=score/optimal;
  }
  c.priorities.greedyMeanRatio=+(c.priorities.greedyRatioSum/n).toFixed(4);delete c.priorities.greedyRatioSum;
  c.museum.randomHitRate=+c.museum.randomHitRate.toFixed(4);c.swarm.randomExactChance=+c.swarm.randomExactChance.toFixed(4);
  report.levels.push(c)
 }
 return report;
}
console.log(JSON.stringify(audit(models,createRound),null,2));
