import test from 'node:test';
import assert from 'node:assert/strict';
import {createRound,IDS} from './session.mjs';
import {museum,rotatedMap,swarm,causality,information,priorities,scheduleOracle,worstCost,parity} from '../R02/models.mjs';
test('six sessions reach a legal terminal state, reject repeat submission, and hide oracle fields',()=>{
 for(let seed=0;seed<100;seed++)for(let level=1;level<=3;level++)for(const id of IDS){
  const r=createRound(id,seed,level),doIt=(type,args={})=>assert.equal(r.dispatch({type,...args}),true,id);
  assert(!('answer' in r.view())&&!('hidden' in r.view()));
  if(id==='NG03'){doIt('begin');doIt('choose',{index:museum(seed,level).answer})}
  if(id==='NG07'){doIt('begin');for(const index of rotatedMap(seed,level).answer)doIt('choose',{index});doIt('submit')}
  if(id==='NG21'){doIt('begin');doIt('motionComplete');for(const index of swarm(seed,level).answer)doIt('choose',{index});doIt('submit')}
  if(id==='NG22'){const m=causality(seed,level);for(let index=0;index<m.budget;index++)doIt('observe',{index});doIt('submit',{choice:m.hidden})}
  if(id==='NG23'){
   const m=information(seed,level);while(r.view().possible.length>1){const v=r.view(),remaining=v.options.map((_,i)=>i).filter(i=>!v.observations.some(([j])=>i===j));const i=remaining.find(i=>{const c=m.clues[i],a=v.possible.filter(s=>parity(s&c.mask)===0),b=v.possible.filter(s=>parity(s&c.mask)===1),rest=remaining.filter(j=>j!==i);return a.length&&b.length&&c.cost+Math.max(worstCost(m,a,rest),worstCost(m,b,rest))<=v.budget-v.cost});assert.notEqual(i,undefined);doIt('observe',{index:i})}doIt('submit',{choice:m.hidden})
  }
  if(id==='NG25'){for(const index of scheduleOracle(priorities(seed,level)).actions)index===null?doIt('wait'):doIt('task',{index});doIt('submit')}
  assert.equal(r.view().result.correct,true,id);assert.equal(r.view().phase,'done');assert.equal(r.dispatch({type:'submit'}),false);
 }
});
test('illegal actions do not mutate state',()=>{
 const r=createRound('NG23',17,2);assert.equal(r.dispatch({type:'submit',choice:1}),false);assert.equal(r.dispatch({type:'observe',index:-1}),false);assert.equal(r.dispatch({type:'observe',index:0}),true);const before=r.view();assert.equal(r.dispatch({type:'observe',index:0}),false);assert.deepEqual(r.view(),before);
 const a=createRound('NG25',17,2);assert.equal(a.dispatch({type:'task',index:a.view().tasks.at(-1).id}),false);
 const b=createRound('NG21',17,2);assert.equal(b.dispatch({type:'motionComplete'}),false);b.dispatch({type:'begin'});b.dispatch({type:'cancel'});assert.equal(b.dispatch({type:'motionComplete'}),false);
});
test('selection bounds and cancellation',()=>{
 const r=createRound('NG07',17,1);r.dispatch({type:'begin'});assert.equal(r.dispatch({type:'submit'}),false);assert.equal(r.dispatch({type:'choose',index:0}),true);assert.equal(r.dispatch({type:'choose',index:0}),false);assert.equal(r.dispatch({type:'undo'}),true);assert.equal(r.dispatch({type:'cancel'}),true);assert.equal(r.view().phase,'cancelled');assert.equal(r.dispatch({type:'choose',index:0}),false)
});
