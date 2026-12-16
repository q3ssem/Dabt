import level from './definition.mjs';
import {createView} from './view.mjs';
import {createLegacyDriver} from '../runtime.mjs';
import {createEngine} from './engine.js';
import {factoryModel} from '../factory-model.mjs';
const model = factoryModel({
  createEngine(){
    const engine = createEngine(level);
    return {...engine, isSolved:()=>engine.snapshot().won,
      dispatch:action=>({ok:engine.dispatch(action),error:'أكمل المدخلات المطلوبة أولًا.'})};
  }
});
const base = new URL('./',import.meta.url);
const variants=Object.freeze({select:2,assign:2,reject:2,hint:2,won:1});
const pathFor=(role,n)=>'assets/w03-r26/audio/'+role+'_0'+n+'.m4a';
const refs=Object.entries(variants).flatMap(([role,count])=>Array.from({length:count},(_,i)=>pathFor(role,i+1)));
// Keep the protected A mapping verbatim, including shared generated 037 error/success.
function originalAction(action, raw, resolve) {
  const snapshot=model.snapshot(raw);
  const key = action.type==='hint' ? 'hint' : snapshot.won ? 'win' : snapshot.submitted ? 'error' : 'press';
  const filename = level.sounds[key];
  if(filename){const src=resolve('assets/audio/'+filename+'.wav');if(src)return new Audio(src)}
}
export function createDriver(options) {
  const {services,target,signal,verifiedResources}=options,doc=target.ownerDocument,audio=services.audio;
  const canAAC=Boolean(audio&&doc.createElement('audio').canPlayType('audio/mp4; codecs="mp4a.40.2"'));
  const counts=Object.create(null),voices=new Map(),verifiedB=new Map(),verifiedA=new Map();
  let useB=canAAC&&!verifiedResources;
  function audible(){
    if(!audio||signal.aborted||audio.muted||doc.hidden)return false;
    const control=target.closest('[data-cr-page=puzzle]')?.querySelector('[data-audio-toggle]');
    return control?.getAttribute('aria-pressed')==='true'&&control.dataset.cueEffects!=='off';
  }
  const absolute=path=>new URL(path,base);
  const fallback=path=>verifiedResources?verifiedA.get(path):absolute(path);
  const route={get muted(){return useB||!audible()},play:clip=>!useB&&audible()?audio.play(clip):undefined,stop:()=>audio?.stop()};
  const driver=createLegacyDriver({...options,services:{...services,audio:route}},{
    E:model,createView,number:'037',base,actionAudio:(action,raw)=>!useB&&audible()?originalAction(action,raw,fallback):undefined
  });
  async function mount(){
    if(verifiedResources){
      if(canAAC&&refs.every(path=>verifiedResources.has(absolute(path)))){
        try{
          for(const path of refs)verifiedB.set(path,await verifiedResources.url(absolute(path),signal));
          useB=true;
        }catch(error){verifiedB.clear();if(signal.aborted)return}
      }
      if(!useB&&audio){
        // A remains possible after an optional B pin/codec/byte failure. Never fall back
        // to an unverified HTTP request when a verified native transport is offered.
        for(const path of [...new Set(Object.values(level.sounds))].map(name=>'assets/audio/'+name+'.wav')){
          if(signal.aborted)return;
          if(verifiedResources.has(absolute(path))){
            try{verifiedA.set(path,await verifiedResources.url(absolute(path),signal))}
            catch(error){if(signal.aborted)return}
          }
        }
      }
    }
    if(!signal.aborted)return driver.mount();
  }
  function play(role){
    if(!audible())return;
    const i=(counts[role]??0)%variants[role]+1,path=pathFor(role,i);
    let clip=voices.get(path);
    if(!clip){
      const src=verifiedResources?verifiedB.get(path):absolute(path).href;
      if(!src)return;
      clip=doc.createElement('audio');clip.preload='none';clip.src=src;voices.set(path,clip);
    }
    counts[role]=i;
    void audio.play(clip);
  }
  const sameAnswer=(a,b)=>a?.bad===b?.bad&&a?.correct===b?.correct&&a?.next===b?.next;
  return {...driver,mount,
    dispatch(action){
      if(!useB||!action||typeof action!=='object')return driver.dispatch(action);
      const before=model.snapshot(driver.snapshot());
      if(action.type==='reset')audio?.stop();
      const r=driver.dispatch(action);
      if(!r||before.won||action.type==='reset')return r;
      const after=model.snapshot(r.state);
      if(after.won)play('won');
      else if(action.type==='check')play('reject');
      else if(action.type==='hint')play('hint');
      else if(!r.error&&!sameAnswer(before.answers[action.row],after.answers[action.row])){
        if(action.type==='bad')play('select');
        else if(action.type==='correct'||action.type==='next')play('assign');
      }
      return r;
    },
    restore(saved){audio?.stop();return driver.restore(saved)},
    dispose(){
      try{driver.dispose()}
      finally{
        for(const clip of voices.values()){clip.pause();clip.removeAttribute('src');clip.load()}
        voices.clear();verifiedB.clear();verifiedA.clear();
      }
    }
  };
}
