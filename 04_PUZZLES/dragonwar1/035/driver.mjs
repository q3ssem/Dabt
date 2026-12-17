import {createView} from './view.mjs';
import {createLegacyDriver} from '../runtime.mjs';
import {createEngine} from './engine.js';
import {factoryModel} from '../factory-model.mjs';
const model = factoryModel({
  createEngine(){
    const engine = createEngine();
    return {...engine, isSolved:()=>engine.snapshot().won,
      dispatch:action=>({ok:engine.dispatch(action),error:'أكمل المدخلات المطلوبة أولًا.'})};
  }
});
const base = new URL('./',import.meta.url);

// W01 R14: the owner-approved, unmodified AAC cues belong exclusively to this driver.
// Preserve host SaveStore and engine; route all playback through the session audio lease.
const names=['escapement_01','escapement_02','escapement_03','bell_neutral','finish_accent'];
const pathFor=name=>'assets/w01-r14/audio/'+name+'.m4a';
export const createDriver = options => {
 const {target,scope,signal,services,verifiedResources}=options;
 const doc=target.ownerDocument,win=doc.defaultView,audio=services.audio;
 const urls=new Map();let voice=null,timer=null,epoch=0,variant=0,lastCue=-Infinity,disposed=false;
 const legacy=createLegacyDriver({...options,services:{dispatch:services.dispatch}}, {E:model,createView,number:'035',base});
 function stop(){
  epoch++;if(timer!==null){win.clearTimeout(timer);timer=null}
  const prior=voice;voice=null;audio?.stop?.();
  if(prior){try{prior.pause();prior.removeAttribute('src');prior.load()}catch{}}
 }
 function live(token){return !disposed&&!signal.aborted&&!doc.hidden&&epoch===token}
 function play(name,token,finish=false){
  if(!audio||!live(token))return;
  const old=voice;voice=null;
  if(old){try{old.pause();old.removeAttribute('src');old.load()}catch{}}
  const media=new win.Audio(urls.get(name)??new URL(pathFor(name),base).href);voice=media;
  const started=win.performance.now();let ended=false,accepted=false,scheduled=false;
  function maybeFinish(){
   if(!finish||!accepted||!ended||scheduled||voice!==media||!live(token))return;
   scheduled=true;timer=win.setTimeout(()=>{timer=null;if(voice===media&&live(token))play('finish_accent',token)},Math.max(0,1220-(win.performance.now()-started)));
  }
  if(finish)media.addEventListener('ended',()=>{ended=true;maybeFinish()},{once:true,signal});
  Promise.resolve(audio.play(media)).then(ok=>{accepted=ok===true;maybeFinish()}).catch(()=>{});
 }
 scope.listen(doc,'visibilitychange',()=>{if(doc.hidden)stop()});
 scope.listen(win,'pagehide',stop);
 scope.add(stop);
 return {...legacy,
  async mount(){
   for(const name of names){if(signal.aborted||disposed)return;const url=new URL(pathFor(name),base);urls.set(name,verifiedResources?await verifiedResources.url(url,signal):url.href)}
   if(!signal.aborted&&!disposed)await legacy.mount();
  },
  dispatch(action){
   const result=legacy.dispatch(action);if(result===false||result?.error)return result;
   stop();if(action.type==='turn'){
    const name=names[variant++%3],now=win.performance.now();
    if(now-lastCue>=100){lastCue=now;play(name,epoch)}
   }else if(action.type==='bell'){lastCue=win.performance.now();play('bell_neutral',epoch,legacy.isSolved())}
   return result;
  },
  restore(value){stop();return legacy.restore(value)},
  dispose(){if(disposed)return;disposed=true;stop();legacy.dispose()}
 };
};
