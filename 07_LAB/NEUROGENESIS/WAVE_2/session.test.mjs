import test from 'node:test';
import assert from 'node:assert/strict';
import {createRound,makers,IDS} from './session.mjs';
function legalWitness(createRound,makers,id,seed,l,mode='practice',wrong=false){
 const r=createRound(id,seed,l,mode),g=makers[id](seed,l),act=(type,args={})=>{if(!r.dispatch({type,...args}))throw Error(id+' rejected '+type)};
 const view=r.view();if('answer'in view||'expected'in view||'targets'in view)throw Error('oracle leak');
 if(['NG06','NG12','NG13'].includes(id))act('begin');
 if(id==='NG06'){for(const x of g.items)act('respond',{choice:wrong?((x.symbol===g.future?2:x.value%2)+1)%3:x.symbol===g.future?2:x.value%2})}
 if(id==='NG09'){for(const x of wrong?g.answer.map(i=>(i+1)%16):g.answer)act('choose',{choice:x});act('submit')}
 if(id==='NG10'){act('rule',{choice:wrong?(g.rule+1)%(l+2):g.rule});act('next',{choice:g.answer});act('submit')}
 if(id==='NG12'){act('exposureComplete',{elapsed:g.exposureMs+16});if('shapes'in r.view())throw Error('mask leak');act('maskComplete');act('choose',{choice:wrong?(g.target+1)%g.n:g.target})}
 if(id==='NG13'){act('sequenceComplete');if('sequence'in r.view())throw Error('recall leak');for(const x of wrong?g.answer.map(i=>(i+1)%5):g.answer)act('choose',{choice:x});act('submit')}
 if(id==='NG17'){for(const x of g.items)act('respond',{choice:wrong?1-x.answer:x.answer})}
 const out=r.view();if(out.phase!=='done'||out.result.correct===wrong||r.dispatch({type:'submit'}))throw Error(id+' bad terminal');
 return out.result
}
test('wave2: 1800 legal wins and 1800 losing paths',()=>{for(let seed=0;seed<100;seed++)for(let l=1;l<=3;l++)for(const id of IDS){legalWitness(createRound,makers,id,seed,l,id==='NG12'?'timed':'practice');legalWitness(createRound,makers,id,seed,l,'practice',true)}});
test('late exposure, cancellation, no early answer and repeated submit guards',()=>{const h=createRound('NG12',17,1,'timed');assert.equal(h.dispatch({type:'choose',choice:0}),false);h.dispatch({type:'begin'});h.dispatch({type:'exposureComplete',elapsed:1600});assert.equal(h.view().phase,'cancelled');assert.equal(h.dispatch({type:'maskComplete'}),false);const o=createRound('NG13',17,1,'audio-visual');o.dispatch({type:'begin'});o.dispatch({type:'cancel'});assert.equal(o.dispatch({type:'sequenceComplete'}),false);const p=createRound('NG09',17,1);assert.equal(p.dispatch({type:'submit'}),false);assert.equal(p.dispatch({type:'choose',choice:-1}),false)});
