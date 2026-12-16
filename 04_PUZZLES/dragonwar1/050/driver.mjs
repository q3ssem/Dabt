import level from './definition.mjs';
import {createLegacyDriver} from '../runtime.mjs';
import * as rules from './engine.js';
import {createView} from './view.mjs';
import {replayModel} from '../replay-model.mjs';
const active=s=>s.mode==='expert'?{...level,...level.expert}:level;
const fresh=mode=>({value:rules.initial(mode==='expert'?{...level,...level.expert}:level),mode,started:false});
const replay=replayModel({
 create:()=>fresh('classic'),hint:s=>rules.hint(active(s),s.value),
 act(s,a){
  if(a?.type==='challenge'){if(s.started||!['classic','expert'].includes(a.mode))return {accepted:false,message:'اختر التحدي قبل أول حركة'};return {accepted:true,state:fresh(a.mode)}}
  if(a?.type!=='source')return {accepted:false,message:'هذه الحركة غير ممكنة في الوضع الحالي.'};
  const next=rules.act(active(s),s.value,a.command);
  return {accepted:next!==null,state:next!==null&&{value:next,mode:s.mode,started:true},message:'هذه الحركة غير ممكنة في الوضع الحالي.'};
 }
},level);
export const model={...replay,snapshot(raw){const s=replay.snapshot(raw);return s&&{...s,won:rules.won(active(s),s.value)}},won:raw=>{const s=replay.snapshot(raw);return !!s&&rules.won(active(s),s.value)}};

// P55: approved R26 event decision only (module exports made private).
// Presentation-only contract; not a replacement driver or AudioService.
// before/after are public snapshots from the existing driver. No solution input.
function classify(action,before,after,error){
 if(!action||['restore','reset','exit','background','dispose','cancel','undo'].includes(action.type))return 'silent';
 if(action.type==='hint')return 'original_hint';
 if(action.type==='challenge')return error?'reject':'silent';
 if(action.type!=='source')return 'original';
 if(error)return before?.won?'silent':'reject';
 if(!before||!after||before.won)return 'silent';
 if(after.won)return 'won';
 if(before.value.join(',')===after.value.join(','))return 'silent';
 return action.command?.rotate===true?'rotate':'slide';
}
function makeRouter({debounceMs=60}={}){
 const counts={slide:0,rotate:0,reject:0,won:0};const variants={slide:3,rotate:3,reject:2,won:1};
 let last=-Infinity,live=false,muted=false,hidden=false,closed=false;
 return {event(action,before,after,error,now){
  let kind=classify(action,before,after,error);
  if(['restore','reset','exit','background','dispose','cancel','undo'].includes(action?.type)){
   live=false;last=-Infinity;if(action.type==='dispose'||action.type==='exit')closed=true;if(action.type==='background')hidden=true;return {kind:'silent',stop:true};
  }
  if(closed||muted||hidden)return {kind:'silent',stop:live};
  if(!Object.hasOwn(variants,kind))return {kind,stop:kind==='original_hint'&&live};
  if(kind!=='won'&&now-last<debounceMs)return {kind:'silent',stop:false};
  const sample=kind+'_'+String(1+(counts[kind]++%variants[kind])).padStart(2,'0');
  const stop=live;live=true;last=now;return {kind,sample,stop};
 },mute(v){muted=v;if(v)live=false;return {stop:v}},visible(v){hidden=!v;if(!v)live=false;return {stop:!v}},ended(){live=false}};
}

const base=new URL('./',import.meta.url);
const presentation=['assets/'+level.portrait,'assets/star_blue_glow.png','assets/star_gold_glow.png','assets/g5/copper_corner_grip.webp'];
const cue=name=>'assets/royal_audio/'+name+'.m4a';
const sounds=['rotate_01','rotate_02','rotate_03','slide_01','slide_02','slide_03','reject_01','reject_02','won_01'].map(cue);
export function createDriver(options){
 const {target,signal,scope,services,verifiedResources}=options;
 const doc=target?.ownerDocument,audio=services.audio;
 const supported=audio&&doc?.createElement?.('audio')?.canPlayType?.('audio/mp4; codecs="mp4a.40.2"')&&
  (!verifiedResources||sounds.every(p=>verifiedResources.has(new URL(p,base))));
 const config={E:model,number:'050',base,offlineAssets:presentation,createView};
 // Keep the original route intact if the playback format or pins are unavailable.
 if(!supported)return createLegacyDriver(options,config);
 const router=makeRouter(),channels=new Map();
 let url,original=false;
 function audible(){
   if(signal.aborted||doc.hidden||audio.muted)return false;
   const b=target.closest('[data-cr-page=puzzle]')?.querySelector('[data-audio-toggle]');
   return b?.getAttribute('aria-pressed')==='true'&&b.dataset.cueEffects!=='off';
 }
 function stop(type){
   router.event({type});audio.stop();
 }
 const route={get muted(){return !original||!audible()},play:a=>audio.play(a),stop:()=>audio.stop()};
 const driver=createLegacyDriver({...options,services:{...services,audio:route}},{
   ...config,offlineAssets:[...presentation,...sounds],
   createView:ctx=>{url=ctx.assetURL;return createView(ctx)}
 });
 scope.listen(doc,'visibilitychange',()=>{router.visible(!doc.hidden);if(doc.hidden)stop('background')});
 scope.listen(target,'pointercancel',()=>stop('cancel'),true);
 scope.listen(doc.defaultView,'blur',()=>stop('cancel'));
 return {...driver,
  dispatch(action){
   if(!action||typeof action!=='object')return driver.dispatch(action);
   const before=model.snapshot(driver.snapshot());
   if(action.type==='reset'||action.type==='undo'||action.type==='cancel')stop(action.type);
   original=action.type==='hint'||action.type==='reset';
   let result;
   try{result=driver.dispatch(action)}finally{original=false}
   if(!result||!url||!['challenge','source'].includes(action.type))return result;
   router.mute(!audible());
   const decision=router.event(action,before,model.snapshot(result.state),result.error,performance.now());
   if(!decision.sample||!audible())return result;
   let a=channels.get(decision.sample);
   if(!a){a=doc.createElement('audio');a.preload='none';a.src=url(cue(decision.sample));channels.set(decision.sample,a)}
   // Existing AudioService owns interruption, mute and the active playback voice.
   void audio.play(a);
   return result;
  },
  restore(saved){stop('restore');return driver.restore(saved)},
  dispose(){
   try{stop('dispose');driver.dispose()}finally{
    for(const a of channels.values()){a.pause();a.removeAttribute('src');a.load()}
    channels.clear();
   }
  }
 };
}
