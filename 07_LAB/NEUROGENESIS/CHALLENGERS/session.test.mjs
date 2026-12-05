import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from './models.mjs';
import {createRound} from './session.mjs';
function witness(m,createRound,id,seed,l,wrong=false){
 const r=createRound(id,seed,l),act=(type,args={})=>{if(!r.dispatch({type,...args}))throw Error('reject '+id+' '+type)};act('begin');
 if(id==='NG02'){const g=m.dual(seed,l);for(let i=0;i<g.n;i++)act('continue');for(const mask of g.masks){const x=wrong?mask^3:mask;if('masks'in r.view())throw Error('leak');if(x&1)act('toggle',{bit:1});if(x&2)act('toggle',{bit:2});act('submit',{confirm:true})}}
 else if(wrong){for(let i=0;i<3;i++){while(m.open(r.view().ring,r.view().tick))act('step');act('cross')}}
 else {for(let i=0;i<m.rings(seed,l).rings.length;i++){while(!m.open(r.view().ring,r.view().tick))act('step');act('cross')}}
 const v=r.view();if(v.phase!=='done'||v.result.correct===wrong||r.dispatch({type:'cross'}))throw Error('terminal');
}
test('challengers 6000 sampled model cases',()=>{for(let s=0;s<1000;s++)for(let l=1;l<=3;l++)m.verify(s,l)});
test('600 wins and 600 losses',()=>{for(let s=0;s<100;s++)for(let l=1;l<=3;l++)for(const id of ['NG02','NG20']){witness(m,createRound,id,s,l);witness(m,createRound,id,s,l,true)}});
test('explicit none, cancellation and timed guards',()=>{const d=createRound('NG02',1,1);d.dispatch({type:'begin'});d.dispatch({type:'continue'});assert.equal(d.dispatch({type:'submit'}),false);assert(d.dispatch({type:'submit',confirm:true}));const r=createRound('NG20',1,1,'timed');r.dispatch({type:'begin'});assert.equal(r.dispatch({type:'step'}),false);assert(r.dispatch({type:'frame',tick:2}));assert.equal(r.dispatch({type:'frame',tick:1}),false);assert(r.dispatch({type:'cancel'}));assert.equal(r.dispatch({type:'cross'}),false)});
