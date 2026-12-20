/* Compatibility boundary: authored games keep their rules and visuals; the standalone host owns navigation. */
(() => {
  'use strict';
  const params = new URLSearchParams(location.search), id = params.get('game');
  const send = (type,extra) => parent.postMessage({ type, game: id, ...(extra||{}) }, location.origin);
  let disposed = false, introObserver=null;
  let settingsPaused=false,exitPaused=false;
  // R04 play settings, applied inside the game frame.
  const play={volume:['low','mid','high'].includes(params.get('volume'))?params.get('volume'):'high',intro:params.get('intro')==='first'?'first':'always',haptics:params.get('haptics')!=='0'};
  const VOLUME={low:.35,mid:.65,high:1};
  const applyVolume=()=>{try{if(typeof MASTER!=='undefined'&&MASTER&&MASTER.gain)MASTER.gain.value=.9*VOLUME[play.volume];}catch{}};
  const busy=()=>{try{return DX.inRound()||!!document.querySelector('#stage .cd');}catch{return false;}};
  const applyPreferences=pref=>{
    document.documentElement.dataset.shellTheme=pref.theme==='dark'?'dark':'light';
    document.documentElement.dataset.textSize=['normal','large','xlarge'].includes(pref.textSize)?pref.textSize:'normal';
    document.documentElement.dataset.motion=pref.reducedMotion?'reduce':'full';
    if(typeof pref.muted==='boolean'){S.st.mute=pref.muted;S.save();if(pref.muted)try{DX.hush()}catch{}}
    if(['low','mid','high'].includes(pref.volume)){play.volume=pref.volume;applyVolume();}
    if(['always','first'].includes(pref.intro))play.intro=pref.intro;
    if(typeof pref.haptics==='boolean')play.haptics=pref.haptics;
  };
  applyPreferences({theme:params.get('theme'),textSize:params.get('textSize'),reducedMotion:params.get('motion')==='reduce'});
  addEventListener('message',event=>{
    if(event.source!==parent||event.origin!==location.origin)return;
    const data=event.data;
    if(data?.type==='classic:preferences')applyPreferences(data);
    if(data?.type==='classic:settings-open')document.documentElement.dataset.shellDialog='settings';
    if(data?.type==='classic:settings-close')delete document.documentElement.dataset.shellDialog;
    if(data?.type==='classic:settings-open'&&!DX.clock.paused()&&(DX.inRound()||document.querySelector('#stage .cd'))){
      DX.pause();settingsPaused=!!document.querySelector('#dxResume');
    }
    if(data?.type==='classic:settings-close'&&settingsPaused){settingsPaused=false;document.querySelector('#dxResume')?.click();}
    if(data?.type==='classic:exit-ask'){const inRound=busy();if(inRound&&!DX.clock.paused()){DX.pause();exitPaused=!!document.querySelector('#dxResume');}send('classic:exit-reply',{inRound});}
    if(data?.type==='classic:exit-cancel'&&exitPaused){exitPaused=false;document.querySelector('#dxResume')?.click();}
  });
  window.classicDispose = () => {
    if (disposed) return; disposed = true;introObserver?.disconnect();
    try { stopAll(); } catch {} try { DX.hush(); } catch {}
    try { if (AC && AC.state !== 'closed') AC.close().catch(() => {}); } catch {}
  };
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

  const close = closePlay;
  closePlay = function () { try { close.apply(this, arguments); } finally { window.classicDispose(); send('classic:close'); } };
  document.getElementById('quit').onclick = closePlay;
  addEventListener('message', event => { if (event.origin !== location.origin || event.source !== parent || event.data?.type !== 'classic:mute') return; S.st.mute = event.data.muted === true; S.save(); if (S.st.mute) try { DX.hush(); } catch {} });
  addEventListener('pagehide', window.classicDispose, { once: true });
  try {
    if (!window.__ML_CLASSIC_IDS.includes(id) || !GM[id] || GM[id].hidden || GM[id].puz || GM[id].kid) throw Error('Invalid classic game');
    S.st.mute = params.get('muted') === '1';
    // This app has local progress only. It never connects to the original application's cloud record.
    S.connect = async () => {};
    // Simplify every pre-round form, including the personal-cards setup.
    const cleanIntro=()=>{
      const intro=document.querySelector('#stage>.intro');
      if(intro)for(const decoration of intro.querySelectorAll('.hero,.arthero,.la-intro-art,img,canvas,svg:not(.la-token>svg)'))decoration.remove();
    };
    const originalIntro=showIntro;
    showIntro=function(){const result=originalIntro.apply(this,arguments);cleanIntro();return result;};
    if(typeof MutationObserver!=='undefined'){introObserver=new MutationObserver(cleanIntro);introObserver.observe(document.getElementById('stage'),{childList:true});}
    // Volume: the engine creates its audio graph on first sound; set the master level whenever it does.
    if(typeof acInit==='function'){const init=acInit;acInit=function(){const a=init.apply(this,arguments);applyVolume();return a;};}
    // Haptics on right/wrong feedback; sound and scoring are untouched.
    if(typeof sfx==='object'&&sfx){const buzz=pattern=>{try{if(play.haptics&&navigator.vibrate)navigator.vibrate(pattern);}catch{}};
      const ok=sfx.ok,bad=sfx.bad;if(typeof ok==='function')sfx.ok=function(){buzz(12);return ok.apply(this,arguments);};if(typeof bad==='function')sfx.bad=function(){buzz([28,40,28]);return bad.apply(this,arguments);};}
    // Instructions «first time only»: after a finished round of this game, start straight into the countdown.
    // Games whose first screen is a setup form (inputs) always show it.
    if(typeof showIntro==='function'){const intro=showIntro;showIntro=function(){const result=intro.apply(this,arguments);
      try{const st=document.getElementById('stage'),go=document.getElementById('go');
        if(play.intro==='first'&&S.st.best&&S.st.best[id]!=null&&go&&!st.querySelector('input,textarea,select'))queueMicrotask(()=>{if(!disposed&&go.isConnected)go.click();});}catch{}
      return result;};}
    startRun([id]);
    if (document.getElementById('play').hidden || !document.getElementById('go')) throw Error('Game introduction unavailable');
    document.getElementById('classic-loading').hidden = true;
    document.documentElement.dataset.classicReady = id;
    send('classic:ready');
  } catch (error) { document.getElementById('classic-loading').querySelector('h1').textContent = 'تعذّر تجهيز اللعبة'; send('classic:error'); }
})();
