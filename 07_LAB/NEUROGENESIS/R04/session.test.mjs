import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../R02/models.mjs';
import {makers,targetExchangeStats,greedyScore,dpSchedule} from './quality-models.mjs';
import {createRound} from './session.mjs';
function infoPath(g,m){let states=g.states,remaining=g.clues.map((_,i)=>i),budget=g.budget,path=[];while(states.length>1){const i=remaining.find(i=>{const c=g.clues[i],a=states.filter(s=>m.parity(s&c.mask)===0),b=states.filter(s=>m.parity(s&c.mask)===1),rest=remaining.filter(j=>j!==i);return a.length&&b.length&&c.cost+Math.max(m.worstCost(g,a,rest),m.worstCost(g,b,rest))<=budget});if(i===undefined)throw Error('no identifying path');path.push(i);states=states.filter(s=>m.parity(s&g.clues[i].mask)===m.parity(g.hidden&g.clues[i].mask));budget-=g.clues[i].cost;remaining=remaining.filter(j=>j!==i)}return path}
function verifySession(createRound,makers,m,seed,level,id){
 const r=createRound(id,seed,level),g=makers[id](seed,level),act=(type,args={})=>{if(!r.dispatch({type,...args}))throw Error(id+" "+type)};
 const publicView=()=>{const v=r.view();for(const k of ['answer','hidden','possible'])if(k in v)throw Error('premature disclosure');return v};
 publicView();
 if(id==='NG03'||id==='NG07'){act('begin');if(r.view().phase!=='mask'||'items' in r.view()||r.dispatch({type:'choose',index:0}))throw Error('mask bypass');act('maskComplete')}
 if(id==='NG03')act('choose',{index:g.answer});
 if(id==='NG07'||id==='NG21'){if(id==='NG21'){act('begin');act('motionComplete')}for(const index of g.answer)act('choose',{index});act('submit')}
 if(id==='NG22'){for(let index=0;index<g.budget;index++)act('observe',{index});publicView();act('submit',{choice:g.hidden})}
 if(id==='NG23'){for(const index of infoPath(g,m))act('observe',{index});publicView();act('submit',{choice:g.hidden})}
 if(id==='NG25'){for(const index of m.scheduleOracle(g).actions)index===null?act('wait'):act('task',{index});act('submit')}
 if(r.view().phase!=='done'||!r.view().result.correct||r.dispatch({type:'submit'}))throw Error('bad terminal '+id)
}
test('R04 quality gates: 3000 samples and independent optimum',()=>{for(let seed=0;seed<1000;seed++)for(let level=1;level<=3;level++){const s=makers.NG21(seed,level),stats=targetExchangeStats(s);assert(stats.changed&&stats.meaningful>=s.targets.length+1);const p=makers.NG25(seed,level),best=dpSchedule(p);assert.equal(best,m.scheduleOracle(p).score);assert(best<p.tasks.reduce((sum,t)=>sum+t.value,0));assert(p.tasks.every(t=>t.release+t.duration<=Math.min(t.deadline,p.horizon)));if(level===3)assert(greedyScore(p)<best);const c=makers.NG22(seed,level);assert.equal(m.causalCandidates(c,c.results.map((y,i)=>[i,y])).length,1);const inf=makers.NG23(seed,level);assert(m.worstCost(inf)<=inf.budget)}});
test('R04 legal UI-independent session witnesses: 1800',()=>{for(let seed=0;seed<100;seed++)for(let level=1;level<=3;level++)for(const id of Object.keys(makers))verifySession(createRound,makers,m,seed,level,id)});
test('R04 wrong answers, unjustified guesses, no automatic correct option, mask cancellation',()=>{for(let seed=0;seed<100;seed++)for(let level=1;level<=3;level++){for(const id of ['NG22','NG23']){const r=createRound(id,seed,level),g=makers[id](seed,level),choices=id==='NG22'?g.rules:g.states;assert.equal(r.dispatch({type:'submit',choice:g.hidden}),false);assert(r.dispatch({type:'observe',index:0}));assert(!('possible' in r.view()));assert(r.dispatch({type:'submit',choice:choices.find(x=>x!==g.hidden)}));assert.equal(r.view().result.reason,'wrong');assert.equal(r.view().result.score,0);const s=createRound(id,seed,level);s.dispatch({type:'observe',index:0});const possible=id==='NG22'?m.causalCandidates(g,[[0,g.results[0]]]):m.infoCandidates(g,[[0,m.parity(g.hidden&g.clues[0].mask)]]);if(possible.length>1){assert(s.dispatch({type:'submit',choice:g.hidden}));assert.equal(s.view().result.reason,'insufficient');assert.equal(s.view().result.score,0)}}const r=createRound('NG03',seed,level);r.dispatch({type:'begin'});r.dispatch({type:'cancel'});assert.equal(r.dispatch({type:'maskComplete'}),false);assert.equal(r.view().phase,'cancelled')}});
