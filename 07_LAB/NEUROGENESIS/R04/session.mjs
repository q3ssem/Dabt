// Research-only state machines. No host, storage, production scoring or secret-proof claims.
import {museum,rotatedMap,swarm,causality,causalCandidates,information,infoCandidates,parity,priorities,scheduleScore,scheduleOracle} from '../R02/models.mjs';
export const IDS=['NG03','NG07','NG21','NG22','NG23','NG25'];
import {makers} from './quality-models.mjs';
const validIndex=(i,n)=>Number.isInteger(i)&&i>=0&&i<n;
const sorted=a=>[...a].sort((x,y)=>x-y);
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function createRound(id,seed,level){
 if(!IDS.includes(id)||!Number.isInteger(seed)||seed<0||seed>0xffffffff||![1,2,3].includes(level))throw Error('invalid round');
 const model=makers[id](seed,level);
 const study=['NG03','NG07','NG21'].includes(id);
 let phase=study?'study':'play', selected=[], observations=[], cost=0, actions=[], result=null;
 function finish(x){result=Object.freeze(x);phase='done';return true}
 function dispatch(a){
  if(!a||phase==='done'||phase==='cancelled')return false;
  if(a.type==='cancel'){phase='cancelled';return true}
  if(phase==='study'){
   if(a.type!=='begin')return false;
   phase=id==='NG21'?'motion':'mask';return true
  }
  if(phase==='mask'){
   if(a.type!=='maskComplete')return false;phase='play';return true
  }
  if(phase==='motion'){
   if(a.type!=='motionComplete')return false;phase='play';return true
  }
  if(phase!=='play')return false;
  if(id==='NG03'){
   if(a.type!=='choose'||!validIndex(a.index,model.after.length))return false;
   return finish({correct:a.index===model.answer,score:Number(a.index===model.answer),max:1,expected:model.answer})
  }
  if(id==='NG07'||id==='NG21'){
   const n=id==='NG07'?model.n*model.n:9,k=id==='NG07'?model.items.length:model.targets.length;
   if(a.type==='undo'){if(!selected.length)return false;selected.pop();return true}
   if(a.type==='choose'){
    if(!validIndex(a.index,n))return false;
    if(id==='NG21'&&selected.includes(a.index)){selected=selected.filter(x=>x!==a.index);return true}
    if(selected.length>=k||selected.includes(a.index))return false;
    selected.push(a.index);return true
   }
   if(a.type!=='submit'||selected.length!==k)return false;
   const score=id==='NG07'?selected.filter((p,i)=>p===model.answer[i]).length:selected.filter(p=>model.answer.includes(p)).length;
   return finish({correct:score===k,score,max:k})
  }
  if(id==='NG22'||id==='NG23'){
   const causal=id==='NG22', options=causal?model.experiments:model.clues;
   const candidates=()=>causal?causalCandidates(model,observations):infoCandidates(model,observations);
   if(a.type==='observe'){
    if(!validIndex(a.index,options.length)||observations.some(([i])=>i===a.index))return false;
    const price=causal?1:options[a.index].cost;if(cost+price>model.budget)return false;
    const y=causal?model.results[a.index]:parity(model.hidden&options[a.index].mask);
    cost+=price;observations.push([a.index,y]);return true
   }
   if(a.type==='submit'){
    const choices=causal?model.rules:model.states;
    if(!observations.length||!choices.includes(a.choice))return false;
    const supported=candidates().length===1,matched=a.choice===model.hidden,correct=supported&&matched;
    return finish({correct,score:Number(correct),max:1,cost,budget:model.budget,reason:!matched?'wrong':!supported?'insufficient':'supported',expected:model.hidden})
   }
   if(a.type==='end')return finish({correct:false,score:0,max:1,cost,budget:model.budget,reason:'abandoned',expected:model.hidden});
   return false
  }
  if(id==='NG25'){
   if(a.type==='task'||a.type==='wait'){
    const next=a.type==='wait'?null:a.index;if(next!==null&&!validIndex(next,model.tasks.length))return false;
    const proposal=[...actions,next];if(!scheduleScore(model,proposal))return false;
    actions=proposal;return true
   }
   if(a.type==='submit'){const score=scheduleScore(model,actions).score,max=scheduleOracle(model).score;return finish({correct:score===max,score,max})}
  }
  return false
 }
 function view(){
  const common={id,seed,level,phase,result};
  if(phase==='done'||phase==='cancelled'||phase==='mask')return common;
  if(id==='NG03')return {...common,items:[...(phase==='study'?model.before:model.after)]};
  if(id==='NG07')return {...common,n:model.n,count:model.items.length,kind:phase==='study'?null:model.kind,items:phase==='study'?[...model.items]:null,selected:[...selected]};
  if(id==='NG21')return {...common,count:model.targets.length,marked:phase==='study'?model.targets.map(x=>model.start.indexOf(x)):[],moves:phase==='motion'?model.moves.map(a=>[...a]):[],selected:[...selected]};
  if(id==='NG22'||id==='NG23'){
   const causal=id==='NG22';
   const options=causal?model.experiments.map(x=>({inputs:[...x],cost:1})):model.clues.map(c=>({...c}));
   return {...common,options,choices:[...(causal?model.rules:model.states)],observations:observations.map(x=>[...x]),cost,budget:model.budget}
  }
  const current=scheduleScore(model,actions);
  return {...common,horizon:model.horizon,tasks:model.tasks.map(t=>({...t})),time:current.time,score:current.score,done:actions.filter(x=>x!==null),legal:model.tasks.filter(t=>scheduleScore(model,[...actions,t.id])).map(t=>t.id)}
 }
 return Object.freeze({dispatch,view})
}
