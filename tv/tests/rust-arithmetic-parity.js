'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {performance}=require('node:perf_hooks');
const D=require('../shared/core.js');
const original=require(path.resolve(process.argv[3]));
const bytes=fs.readFileSync(process.argv[2]);
(async()=>{
 const start=performance.now();
 const mod=await WebAssembly.compile(bytes);
 assert.deepEqual(WebAssembly.Module.imports(mod),[],'arithmetic must not access host');
 const instance=await WebAssembly.instantiate(mod,{});
 const wasm=instance.exports;
 assert.equal(wasm.abi_version(),1);
 const initMs=performance.now()-start;
 const refs={
  score_base:(e,d,s)=>400+Math.round(600*Math.max(0,Math.min(1,1-e/d)))+(s>=3?Math.min(500,100*(s-2)):0),
  bet_cap:s=>Math.max(300,Math.floor(s/2)),
  wager_loss:(b,s)=>-Math.min(b,s),
  objection_limit:(n,p)=>Math.max(1,Math.ceil(n*p/100)),
  fooled_bonus:n=>Math.min(500,100*n),
  steal_amount:s=>Math.min(300,s)
 };
 let checks=0;
 function eq(name,args){assert.equal(wasm[name](...args),refs[name](...args),name+' '+args.join(','));checks++}
 for(const d of [10000,20000,30000,45000,60000,90000]){
  for(const e of [0,1,d/3,d/2,d-1,d,d+1,-1])for(const s of [1,2,3,6,7,20])eq('score_base',[e,d,s]);
  for(const k of [0,1,299,300,599]){let e=d*(1-(k+0.5)/600);for(const x of [e-1e-9,e,e+1e-9])eq('score_base',[x,d,3])}
 }
 for(const s of [0,-0,1,299,300,599,600,601,1001,2400000,42.5,Number.MAX_SAFE_INTEGER]){
  eq('bet_cap',[s]);eq('steal_amount',[s]);
  for(const b of [0,-0,1,300,1000])eq('wager_loss',[b,s]);
 }
 for(const n of [0,1,2,3,7,20]){eq('fooled_bonus',[n]);for(const p of [0,25,30,40,50,60,75,100])eq('objection_limit',[n,p])}
 assert(Number.isNaN(wasm.score_base(1,0,1)));
 const calls={};const backend={};
 for(const name of Object.keys(refs))backend[name]=(...args)=>{calls[name]=(calls[name]||0)+1;return wasm[name](...args)};
 const R=D.withArithmetic(backend);
 const broken={};for(const name of Object.keys(refs))broken[name]=()=>{throw Error('unavailable')};
 const F=D.withArithmetic(broken);
 const bad=D.withArithmetic(Object.fromEntries(Object.keys(refs).map(k=>[k,()=>NaN])));
 function fixture(k,idx,voided,paused){
  const players=Array.from({length:20},(_,i)=>({id:'p'+i,name:'لاعب '+i,av:i%12,score:i*175,streak:i%9,right:i,order:i,team:i%2}));
  const q={id:'q',k,t:'سؤال',o:['A','B','C','D'],a:1,s:20,ex:k==='said'?'p0':undefined};
  const answers={},bets={},rh={};
  for(let i=0;i<20;i++){if(i%5!==0)answers['p'+i]={index:i%4,elapsed:1000*i};bets['p'+i]=i%3===0?300:150;if(i%4===1)rh['p'+i]=i%8===1?'double':'steal'}
  return {id:'s',name:'test',phase:'question',qIndex:idx,questions:Array.from({length:4},()=>({...q})),players,answers,bets,rh,rules:{speed:true,wager:true,objPercent:40},objections:[],rounds:[],pausedAt:paused?1:0,deadline:25000,roundStart:0};
 }
 let sessions=0;
 for(const k of ['mc','vote','who','said'])for(const idx of [0,2,3])for(const [voided,paused] of [[false,false],[true,false],[false,true]]){
  const s=fixture(k,idx,voided,paused);
  const copies=[original,D,R,F,bad].map(api=>{const x=structuredClone(s);const result=api.closeRound(x,23000,voided);return {result,state:x}});
  for(const v of copies.slice(1))assert.deepEqual(v,copies[0],k+' '+idx+' '+voided+' '+paused);
  sessions++;
 }
 const src=fixture('mc',0,false,false);
 for(const api of [D,R,F,bad]){
  const a=structuredClone(src),b=structuredClone(src);
  for(const p of src.players)assert.equal(api.objection(a,p.id,'s',0),original.objection(b,p.id,'s',0));
  assert.deepEqual(a,b);
  for(const p of src.players)assert.equal(api.betCap(p),original.betCap(p));
 }
 for(const name of Object.keys(refs))assert(calls[name]>0,'backend not exercised: '+name);
 // Small local computational sample only: 120 scores per sample; no network or pressure tests.
 function sample(fn){let total=0;const times=[];for(let j=0;j<7;j++){const t=performance.now();for(let i=0;i<120;i++)total+=fn(i*151,20000,1+i%8);times.push(performance.now()-t)}return {checksum:total,medianMs:times.sort((a,b)=>a-b)[3]}}
 const js=sample(refs.score_base),rust=sample(wasm.score_base);assert.equal(js.checksum,rust.checksum);
 console.log(JSON.stringify({passed:true,abi:wasm.abi_version(),wasmBytes:bytes.length,initMs,scalarCases:checks,roundCases:sessions,backendCalls:calls,baselineUnchanged:true,fallbackOnThrow:true,fallbackOnNaN:true,local120Scores:{jsMedianMs:js.medianMs,wasmMedianMs:rust.medianMs},note:'Node only; timings illustrative, not browser or product speedup'}));
})().catch(e=>{console.error(e);process.exitCode=1});
