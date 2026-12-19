import {loadReview} from '../audio-review/player.mjs';
// MINDLAB VI — Unified Experience Engine (UXE), runtime side.
//
// One intake point for the art, motion and sound that Work delivers for the 133 games (77 library puzzles,
// 16 NEUROGENESIS games, 40 classic brain games). It is a thin layer on seams that already exist:
//   • library puzzles: the host's onCheckpoint (every accepted dispatch; 'victory' once per completion);
//   • NEUROGENESIS: PHOENIX III's own decisions (round start before any stimulus; one neutral result);
//   • art: the per-game index.json contract of NEUROGENESIS/art.mjs, and CSS custom properties on the puzzle
//     host element (inherited into the engine's shadow root) for engines that opt in, role by role.
// It never touches an engine, a rule, a timer, a stage id, SaveStore or a reward.
//
// Only APPROVED bindings ever reach the runtime (03_APPLICATION/experience/runtime.json, written by
// TITAN/tools/experience-intake.mjs --approve with an owner approval record). Candidates stay in staging and are
// never fetched. With no approvals the layer is silent and invisible: behaviour is byte-for-byte the current one.

export const CUES=Object.freeze(['entry','engage','settle','finish']);
export const ENGAGE_GAP_MS=100;          // register guard: «فاصلة 100ms»
export const SETTLE_WINDOW_MS=100;       // «استبدل engage في الحركات القصيرة ولا تجمعهما»
export const MAX_GAMES_WARM=2;           // resource budget: cue media kept for the current and the previous game
export const SETTLE_MAX_MS=1500;         // longest visual settle watched after an accepted action
// Was the action accepted? Engines answer true / {accepted} / {ok}; anything else (false, undefined, a denied
// stage, a rejected move) counts as not accepted, so an unclear answer stays silent instead of misleading.
// Acceptance of a move. Drivers that report it (true / {accepted|ok:true}) decide; drivers that return nothing
// (legacy runtime) are judged by the host's public snapshot: accepted = the game state changed. false / {accepted:false}
// / {ok:false} are always rejections. 'hint' is a help request, not a move: never a cue.
export const accepted=(r,before,after,action)=>{if(action?.type==='hint')return false;if(r===true)return true;if(r===false)return false;
 if(r&&typeof r==='object'&&('accepted' in r||'ok' in r))return r.accepted===true||r.ok===true;
 if(before===undefined||after===undefined)return false;try{return JSON.stringify(before)!==JSON.stringify(after)}catch{return false}};

// Pure decision. Every guard of the acoustic register that can be checked from the shell lives here, so it is
// unit-tested without a browser. Returns {cue, reason} or {cue:null, reason}.
export function decide(state,req){
 const g=state.bindings?.[req.game];
 if(!state.enabled)return {cue:null,reason:'disabled'};
 if(!g)return {cue:null,reason:'not-approved'};
 if(state.muted)return {cue:null,reason:'muted'};
 if(state.hidden)return {cue:null,reason:'hidden'};
 if(state.measuring?.has(req.game))return {cue:null,reason:'measurement-silence'};
 let cue=req.cue;
 if(g.replace?.[cue])cue=g.replace[cue];                                // e.g. pz_pclock engage→escapement, pz_scale settle→hinge
 if(!g.cues?.[cue])return {cue:null,reason:'cue-not-approved'};
 const last=state.last?.get(req.game)??{};
 if(req.cue==='engage'&&req.at-(last.engage??-Infinity)<ENGAGE_GAP_MS)return {cue:null,reason:'engage-gap'};
 if(req.cue==='engage'&&req.at-(last.settle??-Infinity)<SETTLE_WINDOW_MS)return {cue:null,reason:'settle-replaces-engage'};
 if((req.cue==='finish'||req.cue==='exit')&&last.finishFor===req.completion)return {cue:null,reason:'finish-once'};
 return {cue,reason:'ok'};
}

// Media format: Opus where the browser declares it, otherwise WAV (Safari/WebKit without Ogg Opus).
export function pickFormat(canPlay){
 const ok=t=>{try{return /^(probably|maybe)$/.test(canPlay(t))}catch{return false}};
 return ok('audio/ogg; codecs="opus"')?'opus':ok('audio/wav')||ok('audio/wave')?'wav':null;
}

export function createExperience({runtime,doc=globalThis.document,base,now=()=>performance.now(),makeAudio=src=>new Audio(src),onCueStart=null,settings=()=>({sound:true,effects:true}),fetchJson=null}={}){
 let review=null;loadReview(settings).then(x=>{review=x}).catch(()=>{});
 const bindings=Object.create(null);
 for(const b of runtime?.games??[])bindings[b.game]=b;
 const state={enabled:runtime?.enabled!==false,bindings,muted:false,hidden:false,measuring:new Set(),last:new Map()};
 const fmt=doc?pickFormat(t=>doc.createElement('audio').canPlayType(t)):null;
 const warm=new Map();                    // game -> Map(cue -> media); LRU by insertion order
 let current=null,pending=null,suspended=false;
 function cancelSettle(){
  const old=pending;pending=null;
  if(old)old.cancel(old.id);
 }
 function schedule(game,run){
  const raf=typeof globalThis.requestAnimationFrame==='function'&&typeof globalThis.cancelAnimationFrame==='function';
  const token={game,cancel:raf?id=>globalThis.cancelAnimationFrame(id):clearTimeout};
  pending=token;
  const frame=()=>{if(pending!==token)return;pending=null;run()};
  token.id=raf?globalThis.requestAnimationFrame(frame):setTimeout(frame,16);
 }
 const rounds=new Map(),menuVisits=new Map();
 const history=[];
 const url=p=>new URL(p,base).href;
 function mediaFor(game,cue){
  const files=bindings[game]?.cues?.[cue];if(!files||!fmt)return null;const f=files[fmt]??files.wav;if(!f)return null;
  let m=warm.get(game);if(!m){m=new Map();warm.set(game,m);while(warm.size>MAX_GAMES_WARM){const [old]=warm.keys();release(old)}}
  else{warm.delete(game);warm.set(game,m)}
  if(!m.has(cue)){const a=makeAudio(url(f.path));try{a.preload='auto'}catch{}m.set(cue,a)}
  return m.get(cue);
 }
 function release(game){
  // A named settle can be queued before its first media object exists.
  // Evicting a different game must not cancel that queued sound.
  if(pending?.game===game)cancelSettle();
  const m=warm.get(game);if(!m)return;
  warm.delete(game);
  for(const a of m.values()){
   if(current===a)current=null;
   try{a.pause()}catch{}
   try{a.removeAttribute?.('src');a.load?.()}catch{}
  }
 }
 function stop(){review?.stop('uxe-stop');cancelSettle();if(current){try{current.pause();current.currentTime=0}catch{}current=null}}
 function sync(){const s=settings();state.muted=!(s?.sound&&s?.effects);state.hidden=suspended||!!doc?.hidden;if(state.muted||state.hidden)stop()}
 function cue(game,name,{completion=null}={}){
  sync();const at=now();const d=decide(state,{game,cue:name,at,completion});
  history.push({game,cue:name,played:d.cue,reason:d.reason,at:Math.round(at)});if(history.length>256)history.shift();
  if(!d.cue)return null;
  const last=state.last.get(game)??{};
  if(name==='engage')last.engage=at;if(name==='settle')last.settle=at;if(name==='finish'||name==='exit')last.finishFor=completion;state.last.set(game,last);
  const candidate=review?.cue(game,d.cue);if(candidate?.handled)return d.cue;
  const a=mediaFor(game,d.cue);if(!a)return null;
  stop();current=a;try{a.currentTime=0;const p=a.play();p?.catch?.(()=>{});onCueStart?.(game,d.cue)}catch{}
  return d.cue;
 }
 // Art: approved roles of a game as CSS custom properties (--uxe-<role>) on the element that hosts the
 // engine; custom properties inherit into its shadow root, so an engine opts in with var(--uxe-board, <current>).
 function applyVisual(game,el){
  if(!el?.style)return 0;
  for(const p of [...el.style])if(p.startsWith('--uxe-'))el.style.removeProperty(p);
  const v=bindings[game]?.visual??{};let n=0;
  for(const [role,f] of Object.entries(v)){el.style.setProperty('--uxe-'+role,`url("${url(f.path)}")`);n++}
  if(n)el.dataset.uxe=game;else delete el.dataset?.uxe;
  return n;
 }
 const api={
  get review(){return review},history,state,format:fmt,bound:game=>!!bindings[game],
  approved:game=>!!bindings[game],
  cue,stop,release,applyVisual,sync,
  // Library puzzles. onAction: after host.dispatch returned (the shell wraps the call; engines untouched).
  //  • not accepted → nothing (register guard «بعد قبول الفعل فقط»); cue never depends on whether the move was right;
  //  • a named action (pz_river sail → oar, pz_pclock bell → bell) plays its own cue instead of engage;
  //  • settle (if approved): once the engine's own animations have finished; a short move (nothing animating)
  //    plays settle INSTEAD of engage, a long one plays engage now and settle at rest — never both at once;
  //  • policy 'menu-only' (the 37 games whose contract is audio=false in play): nothing during play.
  onAction(game,action,ok,root){
   const b=bindings[game];
   if(!b||!ok||b.policy==='menu-only'){history.push({game,route:'action',type:action?.type??null,accepted:!!ok,played:null,reason:!b?'not-approved':!ok?'not-accepted':'menu-only'});if(history.length>256)history.shift();return null}
   cancelSettle();sync();
   if(state.hidden||state.muted||state.measuring.has(game))return null;
   if(game==='pz_plib'&&b.paperSwap){
    if(action?.type!=='swap')return null;
    stop();
    const at=now(),last=state.last.get(game)??{};
    if(at-(last.paperAt??-Infinity)<ENGAGE_GAP_MS)return null;
    const n=(last.paperIndex??0)%3;
    last.paperAt=at;last.paperIndex=n+1;state.last.set(game,last);
    return cue(game,'paper_0'+(n+1));
   }
   const named=b.actions?.[action?.type];
   if(named&&named!=='engage'&&named!=='settle')return cue(game,named);
   const wantsSettle=named==='settle'||!!(b.cues?.settle||b.replace?.settle);
   if(!wantsSettle)return cue(game,'engage');
   const running=()=>{try{return (root?.getAnimations?.()??[]).some(a=>a.playState==='running')}catch{return false}};
   const t0=now();
   const wait=()=>{if(running()&&now()-t0<SETTLE_MAX_MS){schedule(game,wait);return}cue(game,'settle')};
   if(!running()&&named!=='settle'){cue(game,'settle');return 'settle'}
   const first=named==='settle'?null:cue(game,'engage');schedule(game,wait);return first;
  },
  // host.onCheckpoint: only the completion. 'victory' produces finish once per completion; stage notices: none.
  onCheckpoint(game,info){
   if(!info||info.denied)return null;
   if(info.event)stop();
   const b=bindings[game];if(info.event==='victory'&&b?.policy!=='menu-only')return cue(game,'finish',{completion:info.completion??'victory'});
   return null;
  },
  // Menu-only contract: entry when the puzzle is opened from the menu, finish when the player returns to it.
  openPuzzle(game){stop();const b=bindings[game];if(b?.policy==='menu-only')return cue(game,'entry');return null},
  closePuzzle(game){const b=bindings[game];stop();let r=null;if(b?.policy==='menu-only')r=cue(game,b.cues?.exit?'exit':'finish',{completion:'menu-'+(menuVisits.get(game)??0)});menuVisits.set(game,(menuVisits.get(game)??0)+1);state.last.delete(game);rounds.delete(game);return r},
  // Classic brain games (legacy engine): neutral hooks from classic-play.js — 'start' when the player starts the
  // round (before the countdown and the first stimulus), 'end' when finish(r) records ANY result.
  fromClassic(game,phase){
   if(!bindings[game]){history.push({game,route:'classic',phase,played:null,reason:'not-approved'});if(history.length>256)history.shift();return false}
   if(phase==='start'){rounds.set(game,(rounds.get(game)??0)+1);cue(game,'entry');return true}
   if(phase==='end'){cue(game,'finish',{completion:'r'+(rounds.get(game)??0)});return true}
   return false;
  },
  // NEUROGENESIS: mapped from PHOENIX III decisions, which already exclude encoding, exposure and timed phases.
  // A game with approved Work cues uses them; any other keeps PHOENIX's shared effects (return false).
  fromPhoenix(game,ev,roundId){
   if(review?.owns(game)&&state.measuring.has(game))return true;
   if(review?.phoenix(game,ev))return true;
   if(!bindings[game])return false;
   if(ev==='round-start'){rounds.set(game,(rounds.get(game)??0)+1);cue(game,'entry');return true}
   if(ev==='correct'||ev==='wrong'||ev==='round-end'){cue(game,'finish',{completion:roundId??'r'+(rounds.get(game)??0)});return true} // same finish for every grade, once per round
   return false;  // events without a Work cue keep PHOENIX's shared effect
  },
  beginMeasurement(game){state.measuring.add(game);stop()},
  endMeasurement(game){state.measuring.delete(game)},
  leave(game){stop();state.last.delete(game);rounds.delete(game)},
 };
 if(doc){
  doc.addEventListener?.('visibilitychange',()=>{if(doc.hidden)stop()});
  // pagehide can precede visibilitychange. Block late cues until an explicit
  // pageshow, and shed decoder/network resources while the page is cached.
  doc.defaultView?.addEventListener?.('pagehide',()=>{
   suspended=true;state.hidden=true;stop();
   for(const game of warm.keys())release(game);
  });
  doc.defaultView?.addEventListener?.('pageshow',()=>{suspended=false;state.hidden=!!doc.hidden});
 }
 return Object.freeze(api);
}

// The app's instance. runtime.json is small (approved bindings only) and part of the boot generation.
let shared=null,loading=null;
export async function loadExperience(opts={}){
 if(shared)return shared;
 if(loading)return loading;
 loading=(async()=>{
 const base=new URL('../../',import.meta.url);
 let runtime={enabled:true,games:[]};
 try{const r=await fetch(new URL('./runtime.json',import.meta.url));if(r.ok)runtime=await r.json()}catch{}
 shared=createExperience({runtime,base,...opts});return shared;
 })();
 try{return await loading}finally{loading=null}
}
