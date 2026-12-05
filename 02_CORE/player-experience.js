// R04.27–R04.29 — tutorial sessions, local statistics, resume & favourites (TITAN).
// Everything is local to the device. No network, no analytics, no identifiers beyond the
// puzzle/game ids the app already uses.
const PREFIX='mindlab6:';
const read=(s,k,d)=>{try{const r=s.getItem(k);return r===null?d:JSON.parse(r)}catch{return d}};
const write=(s,k,v)=>{try{s.setItem(k,JSON.stringify(v));return true}catch{return false}};

// R04.27 — tutorial: separate storage namespace, skippable, replayable, never an achievement.
export function createTutorials({storage}){
 const key=PREFIX+'tutorial:v1';const st=()=>read(storage,key,{seen:{},skipped:{}});
 return Object.freeze({
  shouldShow(mechanic){const s=st();return !s.seen[mechanic]&&!s.skipped[mechanic]},
  complete(mechanic){const s=st();s.seen[mechanic]=true;return write(storage,key,s)},
  skip(mechanic){const s=st();s.skipped[mechanic]=true;return write(storage,key,s)},
  replay(mechanic){const s=st();delete s.seen[mechanic];delete s.skipped[mechanic];return write(storage,key,s)},
  // Progress facade handed to a tutorial session: records nothing, by construction.
  progressFacade:Object.freeze({record:()=>false,list:()=>[]}),
  saveKey:(mechanic)=>PREFIX+'tutorial-session:'+mechanic
 });
}

// R04.28 — local statistics. Play time definition (documented): time while a session is
// mounted AND the document is visible, counting at most idleCapMs after the last interaction.
export const PLAYTIME_DEFINITION='mounted and visible, capped at idleCapMs after the last interaction';
export function createLocalStats({storage,now=()=>Date.now(),idleCapMs=60000}){
 const key=PREFIX+'stats:v1';const blank=()=>({version:1,items:{},journeys:{}});
 let data=read(storage,key,blank());if(data?.version!==1)data=blank();
 const item=id=>data.items[id]??=({attempts:0,completions:0,hints:0,playMs:0,best:null});
 let active=null;
 const flush=t=>{if(!active)return;const until=Math.min(t,active.lastInput+idleCapMs);if(active.visible&&until>active.from)item(active.id).playMs+=until-active.from;active.from=t;};
 return Object.freeze({
  start(id){flush(now());active={id,from:now(),lastInput:now(),visible:true};item(id).attempts++;write(storage,key,data)},
  input(){if(!active)return;const t=now();flush(t);active.lastInput=t;},
  visibility(visible){if(!active)return;flush(now());active.visible=visible;active.from=now();if(visible)active.lastInput=now();},
  hint(){if(active)item(active.id).hints++},
  complete({moves,ms}={}){if(!active)return;flush(now());const it=item(active.id);it.completions++;const score={moves:moves??null,ms:ms??null};if(!it.best||(moves??Infinity)<(it.best.moves??Infinity))it.best=score;write(storage,key,data)},
  stop(){flush(now());active=null;write(storage,key,data)},
  journey(id,completed,total){data.journeys[id]={completed,total};write(storage,key,data)},
  summary(){const v=Object.values(data.items);return {puzzles:Object.keys(data.items).length,completed:v.filter(x=>x.completions>0).length,attempts:v.reduce((a,x)=>a+x.attempts,0),hints:v.reduce((a,x)=>a+x.hints,0),playMs:v.reduce((a,x)=>a+x.playMs,0),journeys:{...data.journeys}}},
  item:id=>structuredClone(data.items[id]??null)
 });
}

// R04.29 — resume, recents and favourites, with a per-game resume policy.
// restore: state restored as it was (untimed reasoning). pause: timers frozen while hidden.
// restart-round: a timed/memory round interrupted by leaving the app is voided and restarted
// (session progress kept; no score from the interrupted round). none: start fresh.
export const RESUME_POLICIES=Object.freeze(['restore','pause','restart-round','none']);
export function resumeDecision(policy,{hiddenDuringPhase=null,timedPhases=[]}={}){
 if(!RESUME_POLICIES.includes(policy))throw Error('unknown resume policy');
 if(policy==='restore')return {action:'restore'};
 if(policy==='pause')return {action:'restore-paused'};
 if(policy==='restart-round')return hiddenDuringPhase&&timedPhases.includes(hiddenDuringPhase)?{action:'void-round',scoreCounted:false,sessionKept:true}:{action:'restore'};
 return {action:'fresh'};
}
export function createResume({storage,now=()=>Date.now(),maxRecent=12}){
 const key=PREFIX+'resume:v1';let d=read(storage,key,{version:1,last:null,recent:[],favorites:[]});if(d?.version!==1)d={version:1,last:null,recent:[],favorites:[]};
 const id=x=>{if(typeof x!=='string'||!/^[a-z0-9_]{2,60}$/i.test(x))throw Error('invalid id');return x};
 return Object.freeze({
  opened(kind,itemId,{journey=null,station=null}={}){id(itemId);d.last={kind,id:itemId,journey,station,at:now()};d.recent=[itemId,...d.recent.filter(x=>x!==itemId)].slice(0,maxRecent);return write(storage,key,d)},
  last:()=>d.last?{...d.last}:null,recent:()=>d.recent.slice(),
  toggleFavorite(itemId){id(itemId);d.favorites=d.favorites.includes(itemId)?d.favorites.filter(x=>x!==itemId):[...d.favorites,itemId];write(storage,key,d);return d.favorites.includes(itemId)},
  favorites:()=>d.favorites.slice()
 });
}
