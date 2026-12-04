import test from 'node:test';
import assert from 'node:assert/strict';
import {createRound,IDS,makers} from './session.mjs';
function witness(createRound,makers,id,seed,l,wrong=false,mode='practice'){
 const g=makers[id](seed,l),r=createRound(id,seed,l,mode),act=(type,args={})=>{if(!r.dispatch({type,...args}))throw Error(id+' '+type)};
 if(id!=='NG16')act('begin');
 if(id==='NG04'){act('maskComplete');for(const x of g.queries){const v=g.objects[g.locations.indexOf(x)];act('choose',{choice:wrong?(v+1)%16:v})}}
 if(id==='NG08'){for(const x of g.path.slice(1))act('move',{choice:wrong?(x+1)%(g.n*g.n):x})}
 if(id==='NG15'){for(let i=0;i<g.road.length;i++){act('steer',{choice:wrong?(g.road[i]+1)%3:g.road[i]});if((g.signals[i]===1)!==wrong)act('signal');act('tick',{elapsed:g.stepMs+10})}}
 if(id==='NG16'){for(const x of wrong?[]:g.answer)act('choose',{choice:x});act('submit')}
 if(id==='NG24'){act('exposureComplete',{elapsed:g.exposureMs+10});if('positions' in r.view())throw Error('mask leaked');act('maskComplete');act('estimate',{choice:wrong?g.n+1:g.n})}
 const v=r.view();if(v.phase!=='done'||v.result.correct===wrong||r.dispatch({type:'submit'}))throw Error('terminal '+id);return v.result
}
test('wave3: 1500 legal wins and 1500 losses',()=>{for(let s=0;s<100;s++)for(let l=1;l<=3;l++)for(const id of IDS){witness(createRound,makers,id,s,l,false,['NG15','NG24'].includes(id)?'timed':'practice');witness(createRound,makers,id,s,l,true)}});
test('late frames, cancellation, hidden study data, illegal actions',()=>{const e=createRound('NG24',17,1,'timed');assert.equal(e.dispatch({type:'estimate',choice:20}),false);e.dispatch({type:'begin'});e.dispatch({type:'exposureComplete',elapsed:9999});assert.equal(e.view().phase,'cancelled');const p=createRound('NG04',17,1);p.dispatch({type:'begin'});assert(!('pairs'in p.view()));p.dispatch({type:'maskComplete'});assert(!('pairs'in p.view()));p.dispatch({type:'cancel'});assert.equal(p.dispatch({type:'choose',choice:0}),false);const d=createRound('NG15',17,1,'timed');d.dispatch({type:'begin'});assert(d.dispatch({type:'signal'}));assert.equal(d.dispatch({type:'signal'}),false);d.dispatch({type:'tick',elapsed:0});assert.equal(d.view().phase,'cancelled')});
