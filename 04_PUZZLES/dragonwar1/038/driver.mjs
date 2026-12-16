import level from './definition.mjs';
import {createView} from './view.mjs';
import {createLegacyDriver} from '../runtime.mjs';
import {createEngine} from './engine.js';
const initial=()=>({schema:1,actions:[]});
function load(raw) {
  if (raw?.schema!==1 || !Array.isArray(raw.actions) || raw.actions.length>20000) return null;
  const engine=createEngine(level);
  return engine.restore(raw.actions)?engine:null;
}
const model={
  initial,
  restore:raw=>load(raw)?{schema:1,actions:structuredClone(raw.actions)}:initial(),
  snapshot:raw=>load(raw).snapshot(),
  won:raw=>load(raw)?.snapshot().solved===true,
  hint:raw=>load(raw).hint(),
  transition(raw, action) {
    const engine=load(raw);
    if (action.type==='hint') return {state:raw};
    if (!engine || raw.actions.length>=20000 || !engine.dispatch(action)) return {state:raw,error:'الحركة غير متاحة.'};
    return {state:{...raw,actions:[...raw.actions,action]}};
  }
};
const base = new URL('./',import.meta.url);

// W03 X1 R26, P56 SOUND_EVENTS. The 75 ms cooldown affects only the
// authored tick sound, after the original engine has accepted a time change.
const variants={tick:3,check:2,reject:2,won:1};
const cue=(name,i)=>'assets/w03-r26/audio/'+name+'_0'+i+'.m4a';
const offlineAssets=['witness.png','dial.png','hand.png','star.png','workbench.webp'].map(name=>'assets/'+name);
const approvedAAC=[];
for(const [name,count] of Object.entries(variants))for(let i=1;i<=count;i++)approvedAAC.push(cue(name,i));
export function createDriver(options){
 const {services,target,signal,verifiedResources}=options;
 const audio=services.audio,doc=target.ownerDocument,channels=new Map(),counts=Object.create(null);
 let assetURL,original=false,lastTick=-Infinity;
 // Source SOUND_EVENTS fallback: a missing verified AAC role keeps the original
 // shared tone, never an unverified URL. Only the authored cue bank is optional.
 const verifiedCues=new Map();
 let canAAC=Boolean(audio&&doc.createElement('audio').canPlayType('audio/mp4; codecs="mp4a.40.2"')&&
   (!verifiedResources||approvedAAC.every(path=>verifiedResources.has(new URL(path,base)))));
 async function mount(){
   if(canAAC&&verifiedResources){
     try{
       for(const path of approvedAAC){
         if(signal.aborted)return;
         verifiedCues.set(path,await verifiedResources.url(new URL(path,base),signal));
       }
     }catch(error){
       verifiedCues.clear();
       if(signal.aborted)return;
       canAAC=false;
     }
   }
   if(!signal.aborted)return driver.mount();
 }
 function audible(){
   if(!audio||signal.aborted||audio.muted||doc.hidden)return false;
   const b=target.closest('[data-cr-page=puzzle]')?.querySelector('[data-audio-toggle]');
   return b?.getAttribute('aria-pressed')==='true'&&b.dataset.cueEffects!=='off';
 }
 const route={get muted(){return !original||!audible()},play:a=>audio?.play(a),stop:()=>audio?.stop()};
 const driver=createLegacyDriver({...options,services:{...services,audio:route}},{
   E:model,number:'038',base,offlineAssets,
   createView:ctx=>{
     assetURL=ctx.assetURL;
     if(doc.documentElement.dataset.contrast==='high')ctx.document.getElementById('app').dataset.plain='';
     return createView(ctx);
   }
 });
 function play(kind){
   if(!audible()||!assetURL)return;
   if(kind==='tick'){
     const now=performance.now();
     if(now-lastTick<75)return;
     lastTick=now;
   }
   const i=counts[kind]=(counts[kind]??0)%variants[kind]+1;
   const path=cue(kind,i);
   let a=channels.get(path);
   if(!a){
     const src=verifiedResources?verifiedCues.get(path):assetURL(path);
     if(!src)return;
     a=doc.createElement('audio');a.preload='none';a.src=src;channels.set(path,a);
   }
   void audio.play(a);
 }
 return {...driver,mount,
  dispatch(action){
   if(!action||typeof action!=='object')return driver.dispatch(action);
   const before=model.snapshot(driver.snapshot());
   if(action.type==='reset'){lastTick=-Infinity;audio?.stop()}
   original=!canAAC||action.type==='reset'||action.type==='hint';
   let result;
   try{result=driver.dispatch(action)}finally{original=false}
   if(!result||!canAAC||before.solved||!['time','check'].includes(action.type))return result;
   const after=model.snapshot(result.state);
   if(after.solved)play('won');
   else if(result.error){
     const duplicate=action.type==='check'?before.checked:before.value===action.value;
     if(!duplicate)play('reject');
   }else if(action.type==='check')play('check');
   else if(before.value!==after.value)play('tick');
   return result;
  },
  restore(saved){lastTick=-Infinity;audio?.stop();return driver.restore(saved)},
  dispose(){
   try{driver.dispose()}finally{
    for(const a of channels.values()){a.pause();a.removeAttribute('src');a.load()}
    channels.clear();verifiedCues.clear();
   }
  }
 };
}
