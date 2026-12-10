/* MINDLAB VI — single direct entry, no polling, no legacy menu navigation. */
(function(){
 'use strict';
 const loading=document.getElementById('classic-loading'),id=new URLSearchParams(location.search).get('game');
 const send=type=>{if(parent!==window)parent.postMessage({type,game:id},location.origin)};
 const back=new URL('../NEUROGENESIS/index.html#family-classic',document.baseURI).href;
 const fail=message=>{loading.hidden=false;loading.querySelector('h1').textContent=message;document.getElementById('play').hidden=true;const retry=document.createElement('button');retry.type='button';retry.textContent='إعادة المحاولة';retry.onclick=()=>location.reload();loading.append(retry);send('mindlab-classic-error');};
 if(!window.__ML_CLASSIC_IDS.includes(id)){fail('هذه اللعبة غير متاحة.');return;}
 if(typeof startRun!=='function'||typeof GM==='undefined'||!GM[id]||GM[id].kid||GM[id].puz||GM[id].hidden){fail('تعذر تجهيز محرك اللعبة.');return;}
 const started=performance.now();
 const oldClose=closePlay;let leaving=false;
 closePlay=function(){if(leaving)return;leaving=true;try{oldClose.apply(this,arguments)}finally{if(parent!==window)send('mindlab-classic-close');else location.replace(back)}};
 document.getElementById('quit').onclick=closePlay;
 try{
  const result=startRun([id]);
  Promise.resolve(result).then(()=>{
   const play=document.getElementById('play');if(play.hidden||!document.getElementById('go'))throw Error('intro unavailable');
   loading.hidden=true;document.documentElement.dataset.classicReady=id;
   window.mindlabClassicDirect=Object.freeze({id,readyMs:Math.round(performance.now()-started)});send('mindlab-classic-ready');
  }).catch(()=>fail('تعذر فتح اللعبة. حاول مرة أخرى.'));
 }catch{fail('تعذر فتح اللعبة. حاول مرة أخرى.');}
 let disposed=false;window.mindlabClassicDispose=()=>{if(disposed)return;disposed=true;try{stopAll()}catch{}try{DX.hush()}catch{}try{if(AC&&AC.state!=='closed')AC.close().catch(()=>{})}catch{}};addEventListener('pagehide',window.mindlabClassicDispose,{once:true});
})();
