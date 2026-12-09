/* MINDLAB VI — single direct entry, no polling, no legacy menu navigation. */
(function(){
 'use strict';
 const loading=document.getElementById('classic-loading'),id=new URLSearchParams(location.search).get('game');
 const back=new URL('../NEUROGENESIS/index.html#family-classic',document.baseURI).href;
 const fail=message=>{loading.hidden=false;loading.querySelector('h1').textContent=message;document.getElementById('play').hidden=true;const retry=document.createElement('button');retry.type='button';retry.textContent='إعادة المحاولة';retry.onclick=()=>location.reload();loading.append(retry);};
 if(!window.__ML_CLASSIC_IDS.includes(id)){fail('هذه اللعبة غير متاحة.');return;}
 if(typeof startRun!=='function'||typeof GM==='undefined'||!GM[id]||GM[id].kid||GM[id].puz){fail('تعذر تجهيز محرك اللعبة.');return;}
 const started=performance.now();
 const oldClose=closePlay;let leaving=false;
 closePlay=function(){if(leaving)return;leaving=true;try{oldClose.apply(this,arguments)}finally{location.replace(back)}};
 document.getElementById('quit').onclick=closePlay;
 try{
  const result=startRun([id]);
  Promise.resolve(result).then(()=>{
   const play=document.getElementById('play');if(play.hidden||!document.getElementById('go'))throw Error('intro unavailable');
   loading.hidden=true;document.documentElement.dataset.classicReady=id;
   window.mindlabClassicDirect=Object.freeze({id,readyMs:Math.round(performance.now()-started)});
  }).catch(()=>fail('تعذر فتح اللعبة. حاول مرة أخرى.'));
 }catch{fail('تعذر فتح اللعبة. حاول مرة أخرى.');}
 addEventListener('pagehide',()=>{try{stopAll();DX.hush()}catch{}},{once:true});
})();
