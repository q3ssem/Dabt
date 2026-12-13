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
 if(cue==='engage'&&g.replace?.engage)cue=g.replace.engage;             // e.g. pz_pclock escapement, pz_scale hinge
 if(!g.cues?.[cue])return {cue:null,reason:'cue-not-approved'};
 const last=state.last?.get(req.game)??{};
 if(req.cue==='engage'&&req.at-(last.engage??-Infinity)<ENGAGE_GAP_MS)return {cue:null,reason:'engage-gap'};
 if(req.cue==='engage'&&req.at-(last.settle??-Infinity)<SETTLE_WINDOW_MS)return {cue:null,reason:'settle-replaces-engage'};
 if(req.cue==='finish'&&last.finishFor===req.completion)return {cue:null,reason:'finish-once'};
 return {cue,reason:'ok'};
}

// Media format: Opus where the browser declares it, otherwise WAV (Safari/WebKit without Ogg Opus).
export function pickFormat(canPlay){
 const ok=t=>{try{return /^(probably|maybe)$/.test(canPlay(t))}catch{return false}};
 return ok('audio/ogg; codecs="opus"')?'opus':ok('audio/wav')||ok('audio/wave')?'wav':null;
}

export function createExperience({runtime,doc=globalThis.document,base,now=()=>performance.now(),makeAudio=src=>new Audio(src),settings=()=>({sound:true,effects:true}),fetchJson=null}={}){
 const bindings=Object.create(null);
 for(const b of runtime?.games??[])bindings[b.game]=b;
 const state={enabled:runtime?.enabled!==false,bindings,muted:false,hidden:false,measuring:new Set(),last:new Map()};
 const fmt=doc?pickFormat(t=>doc.createElement('audio').canPlayType(t)):null;
 const warm=new Map();                    // game -> Map(cue -> media); LRU by insertion order
 let current=null;
 const rounds=new Map();
 const history=[];
 const url=p=>new URL(p,base).href;
 function mediaFor(game,cue){
  const files=bindings[game]?.cues?.[cue];if(!files||!fmt)return null;const f=files[fmt]??files.wav;if(!f)return null;
  let m=warm.get(game);if(!m){m=new Map();warm.set(game,m);while(warm.size>MAX_GAMES_WARM){const [old]=warm.keys();release(old)}}
  else{warm.delete(game);warm.set(game,m)}
  if(!m.has(cue)){const a=makeAudio(url(f.path));try{a.preload='auto'}catch{}m.set(cue,a)}
  return m.get(cue);
 }
 function release(game){const m=warm.get(game);if(!m)return;for(const a of m.values()){try{a.pause();a.removeAttribute?.('src');a.load?.()}catch{}}warm.delete(game)}
 function stop(){if(current){try{current.pause();current.currentTime=0}catch{}current=null}}
 function sync(){const s=settings();state.muted=!(s?.sound&&s?.effects);state.hidden=!!doc?.hidden;if(state.muted||state.hidden)stop()}
 function cue(game,name,{completion=null}={}){
  sync();const at=now();const d=decide(state,{game,cue:name,at,completion});
  history.push({game,cue:name,played:d.cue,reason:d.reason,at:Math.round(at)});if(history.length>256)history.shift();
  if(!d.cue)return null;
  const last=state.last.get(game)??{};
  if(name==='engage')last.engage=at;if(name==='settle')last.settle=at;if(name==='finish')last.finishFor=completion;state.last.set(game,last);
  const a=mediaFor(game,d.cue);if(!a)return null;
  stop();current=a;try{a.currentTime=0;const p=a.play();p?.catch?.(()=>{})}catch{}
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
  history,state,format:fmt,
  approved:game=>!!bindings[game],
  cue,stop,release,applyVisual,
  // Library puzzles: called from the host's onCheckpoint. Every accepted action may produce engage (never tied
  // to whether it was right); the single 'victory' produces finish once. Denied actions and stage notices: none.
  onCheckpoint(game,info){
   if(!info||info.denied)return null;
   if(info.event==='victory')return cue(game,'finish',{completion:info.completion??'victory'});
   if(info.event==='stage')return null;
   return cue(game,'engage');
  },
  // NEUROGENESIS: mapped from PHOENIX III decisions, which already exclude encoding, exposure and timed phases.
  // A game with approved Work cues uses them; any other keeps PHOENIX's shared effects (return false).
  fromPhoenix(game,ev,roundId){
   if(!bindings[game])return false;
   if(ev==='round-start'){rounds.set(game,(rounds.get(game)??0)+1);cue(game,'entry');return true}
   if(ev==='correct'||ev==='wrong'||ev==='round-end'){cue(game,'finish',{completion:roundId??'r'+(rounds.get(game)??0)});return true} // same finish for every grade, once per round
   return false;  // events without a Work cue keep PHOENIX's shared effect
  },
  beginMeasurement(game){state.measuring.add(game);stop()},
  endMeasurement(game){state.measuring.delete(game)},
  leave(game){stop();state.last.delete(game);rounds.delete(game)},
 };
 if(doc){doc.addEventListener?.('visibilitychange',()=>{if(doc.hidden)stop()});doc.defaultView?.addEventListener?.('pagehide',stop)}
 return Object.freeze(api);
}

// The app's instance. runtime.json is small (approved bindings only) and part of the boot generation.
let shared=null;
export async function loadExperience(opts={}){
 if(shared)return shared;
 const base=new URL('../../',import.meta.url);
 let runtime={enabled:true,games:[]};
 try{const r=await fetch(new URL('./runtime.json',import.meta.url));if(r.ok)runtime=await r.json()}catch{}
 shared=createExperience({runtime,base,...opts});return shared;
}
