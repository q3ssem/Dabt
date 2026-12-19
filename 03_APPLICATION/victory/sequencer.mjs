// Only the shell's saved Host victory / stage checkpoint may enter this visual lane.
// The engine, save and immediately unlocked progression are intentionally not delayed.
export const ACTIVE_MS=1850;
export const REDUCED_MS=0;
const events=new Set(['stage','victory']);
const number=n=>Number.isFinite(n)?n:0;
export function createVictorySequence({doc,wait=(fn,ms)=>setTimeout(fn,ms),clear=id=>clearTimeout(id),now=()=>performance.now(),
 defer=fn=>{let id=requestAnimationFrame(fn);return ()=>cancelAnimationFrame(id)}}={}){
 let live=null;
 const clean=p=>{
  if(p.timer!=null)clear(p.timer);
  if(p.paintTimer!=null)clear(p.paintTimer);
  p.dropFrame?.();
  p.controller.abort();
  for(const a of p.animations)try{a.cancel()}catch{}
  if(p.mount.dataset.victoryPending==='true'){
   delete p.mount.dataset.victoryPending;
   p.mount.inert=p.beforeInert;
  }
 };
 function cancel(){if(!live)return false;const p=live;live=null;clean(p);return true}
 function settle(p,quiet=false){
  if(live!==p)return;
  live=null;const valid=p.mount.isConnected&&p.valid();
  clean(p);
  if(valid) p.present({silent:quiet||doc?.hidden===true,focus:doc?.hidden!==true});
 }
 function begin({mount,event,key,cue,state,valid,present,reduced=false}){
  if(!events.has(event)||!mount?.isConnected||!valid())return false;
  if(live?.key===key&&live.mount===mount)return false;
  cancel();
  if(reduced||!cue||doc?.hidden){present({silent:doc?.hidden===true,focus:doc?.hidden!==true});return true;}
  const p={mount,key,valid,present,animations:[],beforeInert:mount.inert,controller:new AbortController()};
  live=p;mount.dataset.victoryPending='true';mount.inert=true;
  const deadline=now()+ACTIVE_MS;
  // The watchdog starts at the checkpoint, not after a potentially throttled animation frame.
  p.timer=wait(()=>settle(p),ACTIVE_MS);
  const startFx=()=>{
   if(p.started)return;
   p.started=true;
   if(p.paintTimer!=null){clear(p.paintTimer);p.paintTimer=null;}
   p.dropFrame?.();p.dropFrame=null;
   if(live!==p||!mount.isConnected||!valid()){if(live===p)cancel();return;}
   const remaining=Math.max(0,Math.floor(deadline-now()));
   if(remaining<80){settle(p);return;}
   const root=mount.querySelector('.puzzle-runtime')?.shadowRoot;
   const animate=(node,frames,{duration,delay=0,easing='ease-out'}={})=>{
    if(!node?.animate||!Array.isArray(frames))return null;
    try{
     const d=Math.max(0,Math.min(remaining,number(delay))), span=Math.max(0,Math.min(remaining-d,number(duration)));
     if(!span)return null;
     const running=node.animate(frames,{duration:span,delay:d,easing,fill:'both'});
     p.animations.push(running);
     return running;
    }catch{return null;}
   };
   if(root){
    try{cue.runFx?.({root,state,signal:p.controller.signal,animate})}catch{}
    for(const t of cue.tracks??[])try{
     const list=t.all?[...root.querySelectorAll(t.selector)].slice(0,48):[root.querySelector(t.selector)];
     for(const layer of list)animate(layer,t.frames,t);
    }catch{}
   }
   if(!p.animations.length){settle(p);return;}
  };
  // WPE and hidden/occluded browser throttling can defer rAF even after an accepted gesture.
  p.paintTimer=wait(startFx,90);
  p.dropFrame=defer(startFx);
  return true;
 }
 return {begin,cancel,skip:()=>{if(live)settle(live,true);},pending:()=>live?.key??null};
}
