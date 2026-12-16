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
 const oldClose=closePlay;let leaving=false,disposed=false,measuring=false;
 closePlay=function(){if(leaving)return;leaving=true;try{oldClose.apply(this,arguments)}finally{window.mindlabClassicDispose?.();if(parent!==window)send('mindlab-classic-close');else location.replace(back)}};
 document.getElementById('quit').onclick=closePlay;
 // The classic engine listens on document for gameplay shortcuts. While paused,
 // isolate the stage and stop those shortcuts without suppressing native button activation.
 const pausePlay=DX.pause,pauseButton=document.getElementById('dxPauseBtn');
 const stage=document.getElementById('stage'),playBar=pauseButton.closest('.pbar');
 const pauseDialog=()=>document.querySelector('#play .dx-pause');
 DX.pause=function(){
  const focused=document.activeElement;
  const result=pausePlay.apply(this,arguments);
  const dialog=pauseDialog();
  if(!dialog||stage.inert)return result;
  stage.inert=playBar.inert=true;
  // Existing click handlers perform resume/exit; restore interaction only after resume.
  dialog.addEventListener('click',()=>queueMicrotask(()=>{
   if(pauseDialog()||disposed)return;
   stage.inert=playBar.inert=false;
   (focused instanceof HTMLButtonElement&&focused.isConnected&&!focused.disabled?focused:pauseButton).focus({preventScroll:true});
  }));
  return result;
 };
 pauseButton.onclick=DX.pause;
 document.addEventListener('keydown',e=>{
  const dialog=pauseDialog();
  if(!dialog)return;
  if(e.key==='Tab'){
   const buttons=[...dialog.querySelectorAll('button:not(:disabled)')];
   if(buttons.length){
    const idx=buttons.indexOf(document.activeElement),last=buttons.length-1;
    if(idx<0||(!e.shiftKey&&idx===last)||(e.shiftKey&&idx===0)){
     e.preventDefault();
     buttons[e.shiftKey?last:0].focus({preventScroll:true});
    }
   }
  }
  e.stopPropagation();
 },true);
 /* UXE R02 neutral hooks (legacy engine untouched): 'start' when the player starts a round — before countdown() and
    the first stimulus; 'end' when finish(r) records ANY result. Same signal for every grade; carries no score. */
 let uxe=null;
 const releaseUXE=x=>{if(!x)return;for(const f of [()=>x.stop(),()=>x.endMeasurement(id),()=>x.leave(id),()=>x.release(id)])try{f()}catch{}};
 const beginMeasurement=()=>{if(disposed)return;measuring=true;try{uxe?.beginMeasurement(id)}catch{}};
 const endMeasurement=()=>{measuring=false;try{uxe?.endMeasurement(id)}catch{}};
 import('../03_APPLICATION/experience/experience.mjs').then(m=>m.loadExperience({settings:()=>{
  // The classic engine also owns a persisted mute preference. Its neutral
  // entry/result clips must not bypass that preference via the shared player.
  const audible=S.st.mute!==true;
  try{const x=JSON.parse(localStorage.getItem('mindlab6:settings')||'{}');return {sound:audible&&x.sound!==false,effects:x.effects!==false}}catch{return {sound:audible,effects:true}}
 }})).then(x=>{if(disposed){releaseUXE(x);return}uxe=x;if(measuring)uxe?.beginMeasurement(id)}).catch(()=>{});
 const round=phase=>{if(disposed)return;try{dispatchEvent(new CustomEvent('mindlab:classic-round',{detail:{game:id,phase}}));uxe?.fromClassic(id,phase)}catch{}};
 // Silence during measurement: no entry when a game has no countdown (its stimulus starts at once), and any cue
 // is stopped when the stimulus starts (countdown = 3 × 700 ms; entry ≤ 0.35 s), i.e. when the round's run() begins.
 if(typeof countdown==='function'){const oldCountdown=countdown;countdown=function(){const g=GM[id];if(!g?.nocd)round('start');else{beginMeasurement();try{if(!disposed)uxe?.fromClassic(id,'start')}catch{}}const r=oldCountdown.apply(this,arguments);return r}}
 if(typeof runQuiz==='function'){const oldQuiz=runQuiz;runQuiz=function(){beginMeasurement();return oldQuiz.apply(this,arguments)}}
 {const g=GM[id];if(g&&typeof g.run==='function'){const oldRun=g.run;g.run=function(){beginMeasurement();return oldRun.apply(this,arguments)}}}
 if(typeof finish==='function'){const oldFinish=finish;finish=function(){const result=oldFinish.apply(this,arguments);if(!disposed){endMeasurement();round('end')};return result}}
 try{
  const result=startRun([id]);
  Promise.resolve(result).then(()=>{
   if(disposed)return;
   const play=document.getElementById('play');if(play.hidden||!document.getElementById('go'))throw Error('intro unavailable');
   loading.hidden=true;document.documentElement.dataset.classicReady=id;
   window.mindlabClassicDirect=Object.freeze({id,readyMs:Math.round(performance.now()-started)});send('mindlab-classic-ready');
  }).catch(()=>{if(!disposed)fail('تعذر فتح اللعبة. حاول مرة أخرى.')});
 }catch{fail('تعذر فتح اللعبة. حاول مرة أخرى.');}
 window.mindlabClassicDispose=()=>{if(disposed)return;disposed=true;measuring=false;releaseUXE(uxe);uxe=null;try{stopAll()}catch{}try{DX.hush()}catch{}try{if(typeof audioOK==='function')clearTimeout(audioOK.t)}catch{}try{if(AC&&AC.state!=='closed')AC.close().catch(()=>{})}catch{}};addEventListener('pagehide',window.mindlabClassicDispose,{once:true});
})();
