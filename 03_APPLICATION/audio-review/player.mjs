// Owner-approved audio layer (new sounds are the default). Engine, Host and save contracts are unchanged.
import {interactionTone,puzzleTone} from '../../02_CORE/tone.js';
const root=new URL('../../',import.meta.url);
export function mediaSignature(src){let h=2166136261;for(let i=0;i<src.length;i++)h=Math.imul(h^src.charCodeAt(i),16777619);return src.length+':'+(h>>>0).toString(16)}

export function normalizePCMSource(src){
 try{if(!src.startsWith('data:audio/wav;base64,'))return src;const raw=atob(src.split(',')[1]),bytes=Uint8Array.from(raw,c=>c.charCodeAt(0)),v=new DataView(bytes.buffer);if(v.getUint16(20,true)!==1||v.getUint16(34,true)!==16)return src;let at=12,offset=0,size=0;while(at+8<=bytes.length){const tag=String.fromCharCode(...bytes.slice(at,at+4)),n=v.getUint32(at+4,true);if(tag==='data'){offset=at+8;size=n;break}at+=8+n+(n%2)}if(!offset||!size)return src;let sum=0,peak=0;for(let i=offset;i<offset+size;i+=2){const x=v.getInt16(i,true)/32768;sum+=x*x;peak=Math.max(peak,Math.abs(x))}const gain=Math.min(10**(-29.12/20)/Math.max(1e-12,Math.sqrt(sum/(size/2))),.23/Math.max(1e-12,peak));for(let i=offset;i<offset+size;i+=2)v.setInt16(i,Math.round(v.getInt16(i,true)*gain),true);let out='';for(let i=0;i<bytes.length;i+=8192)out+=String.fromCharCode(...bytes.subarray(i,i+8192));return 'data:audio/wav;base64,'+btoa(out)}catch{return src}
}

export function createReviewPlayer({manifest,doc=globalThis.document,settings=()=>({sound:true,effects:true}),makeAudio=src=>new Audio(src),clock=()=>performance.now()}={}){
 const bindings=new Map(manifest.items.map(r=>[r.runtimeId,r])),logs=[],signatureCache=new Map(),originals=new WeakMap(),voices=new Set(),backs=new Set(),listeners=new WeakMap();let active=null,context=null,hidden=false,serial=0;
 const last=new Map(),variants=new Map(),blobKinds=new Map(),pendingNative=new Map();let resolution=0,finishAtPanel=()=>false;
 function note(x){logs.push({...x,at:Math.round(clock())});if(logs.length>600)logs.shift()}
 function row(game){const r=bindings.get(game);return r?.status==='CANDIDATE'?r:null}
 const owns=game=>!!row(game);
 function audible(){const s=settings();return !hidden&&!doc?.hidden&&s.sound!==false&&s.effects!==false}
 function stop(reason='stop'){resolution++;pendingNative.clear();serial++;for(const a of voices){for(const [type,fn]of listeners.get(a)??[])a.removeEventListener?.(type,fn);listeners.delete(a);try{a.pause();a.currentTime=0}catch{}}voices.clear();active=null;for(const f of backs)try{f()}catch{};note({route:'stop',reason})}
 function choose(r,name){const f=r.files?.[name]??r.shared?.[name];if(!f)return null;const probe=doc?.createElement?.('audio');return f.m4a&&probe?.canPlayType?.('audio/mp4')?f.m4a:f.wav??f.m4a}
 function pick(r,value){if(!Array.isArray(value))return value;const k=r.id+':'+value.join(','),i=variants.get(k)??0;variants.set(k,i+1);return value[i%value.length]}
 function kinds(r){if(signatureCache.has(r.runtimeId))return signatureCache.get(r.runtimeId);const map=new Map();for(const kind of ['tap','error','hint','success'])for(const tone of [interactionTone(kind),puzzleTone(r.number,kind)])map.set(tone.src,kind);signatureCache.set(r.runtimeId,map);return map}
 function classify(r,src){const known=kinds(r).get(src);if(known)return known;
  if(['P09','P34','P53','P58','P62'].includes(r.id)){const m=src.match(new RegExp('/dragonwar1/'+r.number+'/assets/(?:abyssal/audio/)?(tap|turn|digit_[0-9]|place|reset|hint|success|error)\\.wav(?:\\?|$)'));if(m)return ['tap','turn','place'].includes(m[1])||m[1].startsWith('digit_')?'tap':m[1]==='reset'?'hint':m[1]}
  if(r.id==='P11'){const m=src.match(/\/(turn_0[123]|flow_confirmed|leak_confirmed|stage_finish|hint)\.(m4a|wav)(?:\?|$)/);if(m)return m[1]}
  return null; // authored recordings, frequency/note sequences, stimuli and unidentified audio stay original.
 }
 function eventFor(r,kind,c){const type=c?.action?.type??c?.action?.kind;
  if(r.id==='P11'&&r.files[kind])return kind;
  if(kind==='success')return r.defaultFinish;
  if(kind==='error')return r.defaultError;
  if(kind==='hint')return 'hint';
  if(['reset','undo','redo','hint','check'].includes(type))return type==='redo'?'undo':type;
  if(['stage','selectStage','challenge','restore','module'].includes(type))return null;
  if(r.id==='P03'&&c){let a=c.before?.value??c.before,b=c.after?.value??c.after;if(a&&b){if(!a.key&&b.key)return 'key_pickup_local_alt';if(!a.gate&&b.gate)return 'gate_open_local_alt';if(Math.floor((b.t??0)/4)>Math.floor((a.t??0)/4))return pick(r,['water_rise_01','water_rise_02_local_alt']);}return pick(r,['step_01','step_02'])}
  return pick(r,r.actions?.[type])??r.defaultMove;
 }
 function priority(name){return /finish|stage_finish|neutral_end/.test(name)?4:/error|leak/.test(name)?3:/hint|reset|undo/.test(name)?2:1}
 function mayPlay(r,name,route){if(route==='uxe'&&active?.game===r.runtimeId&&!active.media.paused&&priority(name)<4)return false;const prev=last.get(r.runtimeId),at=clock();if(prev){if(prev.priority>priority(name)&&at-prev.at<180)return false;if(route==='uxe'&&at-prev.at<180)return false;if(prev.name===name&&at-prev.at<65)return false;if(prev.priority===1&&priority(name)===1&&at-prev.at<90)return false/* one gesture, one move sound (native and dispatch routes) */}last.set(r.runtimeId,{name,route,at,priority:priority(name)});return true}
 function remember(media,r,name,route){voices.add(media);active={media,game:r.runtimeId,name,route};const token=serial;
  const ended=()=>{voices.delete(media);if(active?.media===media)active=null};
  const playing=()=>{if(token!==serial){if(active?.media!==media)try{media.pause()}catch{};return}if(!audible()){try{media.pause()}catch{};return}note({game:r.runtimeId,id:r.id,event:name,route,status:'PLAYING'})};
  listeners.set(media,[['ended',ended],['playing',playing]]);media.addEventListener?.('ended',ended,{once:true});media.addEventListener?.('playing',playing,{once:true});
 }
 function start(r,name,{media=null,play=null,route='uxe'}={}){if(!name||!audible()||!mayPlay(r,name,route))return Promise.resolve(false);const file=choose(r,name);if(!file){note({game:r.runtimeId,event:name,status:'UNMAPPED'});return Promise.resolve(false)}
  stop('replace-voice');const a=media??makeAudio(new URL(file.path,root).href);if(media)a.src=new URL(file.path,root).href;try{a.playsInline=true}catch{}remember(a,r,name,route);note({game:r.runtimeId,id:r.id,event:name,route,status:'REQUESTED'});
  try{const p=play?play(a):a.play();return Promise.resolve(p).then(ok=>{if(ok===false){voices.delete(a);if(active?.media===a)active=null;return false}return !a.paused}).catch(e=>{note({game:r.runtimeId,event:name,status:'PLAY_REJECTED',reason:e?.name??'unknown'});return false})}catch(e){return Promise.resolve(false)}
 }
 async function native(game,media,play,c){const r=row(game);let memo=originals.get(media);if(!memo){memo={src:media.src,last:null};originals.set(media,memo)}else if(media.src!==memo.last&&media.src!==memo.src)memo.src=media.src;
  if(!owns(game)){const original=row(game)&&classify(row(game),memo.src)&&memo.src.startsWith('data:')?(memo.normal??=normalizePCMSource(memo.src)):memo.src;if(media.src!==original)media.src=original;memo.last=original;return play(media)}
  const attempt=++resolution;pendingNative.set(game,attempt);let kind=classify(r,memo.src)??r.nativeAudio?.find(f=>memo.src.endsWith('/'+f.path))?.kind;
  if(!kind&&memo.src.startsWith('blob:')&&r.nativeAudio?.length){try{let known=blobKinds.get(memo.src);if(!known){const data=await (await fetch(memo.src)).arrayBuffer();const hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',data))].map(x=>x.toString(16).padStart(2,'0')).join('');known=r.nativeAudio.find(f=>f.sha256===hash)?.kind??'original';blobKinds.set(memo.src,known)}if(known!=='original')kind=known}catch{}}
  if(pendingNative.get(game)===attempt)pendingNative.delete(game);if(attempt!==resolution||!owns(game)||!audible())return false;
  if(!kind){if(media.src!==memo.src)media.src=memo.src;memo.last=null;note({game,id:r.id,route:'native',status:'ORIGINAL_CLUE_OR_AUTHORED_PRESERVED',signature:mediaSignature(memo.src)});stop('authored-original');active={media,game:r.runtimeId,name:'authored',route:'native'};voices.add(media);last.set(game,{name:'authored',route:'native',at:clock(),priority:1});return play(media)}
  const name=eventFor(r,kind,c);if(priority(name)>=4&&finishAtPanel(game))return false;/* the result panel plays the success once */
  const p=start(r,name,{media,play,route:'native'});memo.last=media.src;return p;
 }
 function attach(audio,getGame){const play=audio.play.bind(audio),stopNative=audio.stop.bind(audio);backs.add(stopNative);audio.play=media=>{const game=getGame();if(context&&context.game===game&&owns(game)){return new Promise(resolve=>context.queue.push({media,play,resolve}))}return native(game,media,play,null)};return()=>{audio.play=play;backs.delete(stopNative)}}
 function capture(game,action,before,run,after){
  const prev=context,c={game,action,before,after:null,queue:[],finish:null};context=c;let result,ok=false;
  try{result=run();c.after=after();ok=true;return result}
  finally{context=prev;
   if(!ok){for(const q of c.queue)q.resolve(false)}
   else if(c.queue.length){
    const chosen=c.queue.findLast(x=>classify(row(game),originals.get(x.media)?.src??x.media.src)==='success')??c.queue.at(-1);
    for(const q of c.queue){if(q!==chosen){q.resolve(false);continue}Promise.resolve(native(game,q.media,q.play,c)).then(q.resolve,()=>q.resolve(false))}
   }else{
    const r=row(game),type=action?.type??action?.kind;
    const controls={hint:'hint',reset:'reset',undo:'undo',redo:'undo'};
    let changed=false;try{changed=JSON.stringify(before)!==JSON.stringify(c.after)}catch{}
    const rejected=result===false||result?.accepted===false||result?.ok===false||!!result?.error;
    // Only explicit public feedback can produce an error. No answer inference.
    let name=c.finish??controls[type]??(rejected?r.defaultError:changed?eventFor(r,'tap',c):null);
    if(['stage','selectStage','challenge','restore','module'].includes(type))name=null;
    if(name&&priority(name)>=4&&finishAtPanel(game))name=null;
    if(name)void start(r,name,{route:'dispatch-result'});
   }
  }
 }
 function cue(game,name){const r=row(game);if(!owns(game))return {handled:false};if(pendingNative.has(game))return {handled:true};const aliases={engage:r.defaultMove,settle:r.defaultMove,finish:r.category==='PUZZLE'?r.defaultFinish:'neutral_end',entry:'neutral_entry',exit:'neutral_exit',oar:'cross_water',hinge:'place_01'};const ev=aliases[name]??name;if(!choose(r,ev))return {handled:false};if(r.category==='PUZZLE'&&['engage','settle','finish'].includes(name)&&context?.game===game){if(name==='finish')context.finish=ev;return {handled:true}};void start(r,ev,{route:'uxe'});return {handled:true,event:ev}}
 // The result panel's single success sound (also when reduced motion presents the panel inside the move).
 function panelFinish(game){const r=row(game);if(!r)return {handled:false};const ev=r.category==='PUZZLE'?r.defaultFinish:'neutral_end';if(!choose(r,ev))return {handled:false};void start(r,ev,{route:'panel'});return {handled:true,event:ev}}
 function phoenix(game,ev){if(!owns(game))return false;const r=row(game);const name=ev==='round-start'?'neutral_entry':['correct','wrong','round-end'].includes(ev)?'neutral_end':['move','select'].includes(ev)?r.defaultMove:null;if(!name)return false;void start(r,name,{route:'phoenix'});return true}
 doc?.addEventListener?.('visibilitychange',()=>{if(doc.hidden)stop('hidden')});doc?.defaultView?.addEventListener?.('pagehide',()=>{hidden=true;stop('pagehide')});doc?.defaultView?.addEventListener?.('pageshow',()=>{hidden=false});doc?.defaultView?.addEventListener?.('blur',()=>stop('blur'));doc?.defaultView?.addEventListener?.('hashchange',()=>stop('route-change'));
 return {manifest,logs,owns,row,stop,attach,capture,cue,phoenix,panelFinish,setFinishRoute(fn){finishAtPanel=typeof fn==='function'?fn:()=>false},sync(){if(!audible())stop('muted')},diagnostics:()=>({active:active?{game:active.game,name:active.name}:null,voices:[...voices].filter(a=>!a.paused).length})};
}
let service=null,promise=null;
export function loadReview(settings){if(service)return Promise.resolve(service);if(promise)return promise;promise=(async()=>{const r=await fetch(new URL('./manifest.json',import.meta.url));if(!r.ok)throw Error('approved audio manifest unavailable');service=createReviewPlayer({manifest:await r.json(),settings});globalThis.__MINDLAB_AUDIO_REVIEW__=service;return service})();return promise}
