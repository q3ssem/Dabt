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
 /* UXE R02 neutral hooks (legacy engine untouched): 'start' when the player starts a round — before countdown() and
    the first stimulus; 'end' when finish(r) records ANY result. Same signal for every grade; carries no score. */
 let uxe=null;import('../03_APPLICATION/experience/experience.mjs').then(m=>m.loadExperience({settings:()=>{try{const x=JSON.parse(localStorage.getItem('mindlab6:settings')||'{}');return {sound:x.sound!==false,effects:x.effects!==false}}catch{return {sound:true,effects:true}}}})).then(x=>{uxe=x}).catch(()=>{});
 const round=phase=>{try{dispatchEvent(new CustomEvent('mindlab:classic-round',{detail:{game:id,phase}}));uxe?.fromClassic(id,phase)}catch{}};
 // Silence during measurement: no entry when a game has no countdown (its stimulus starts at once), and any cue
 // is stopped when the stimulus starts (countdown = 3 × 700 ms; entry ≤ 0.35 s), i.e. when the round's run() begins.
 if(typeof countdown==='function'){const oldCountdown=countdown;countdown=function(){const g=GM[id];if(!g?.nocd)round('start');else{try{uxe?.beginMeasurement(id);uxe?.fromClassic(id,'start')}catch{}}const r=oldCountdown.apply(this,arguments);return r}}
 if(typeof runQuiz==='function'){const oldQuiz=runQuiz;runQuiz=function(){try{uxe?.beginMeasurement(id)}catch{}return oldQuiz.apply(this,arguments)}}
 {const g=GM[id];if(g&&typeof g.run==='function'){const oldRun=g.run;g.run=function(){try{uxe?.beginMeasurement(id)}catch{}return oldRun.apply(this,arguments)}}}
 if(typeof finish==='function'){const oldFinish=finish;finish=function(){const result=oldFinish.apply(this,arguments);try{uxe?.endMeasurement(id)}catch{}round('end');return result}}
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
