import {interactionTone} from '../../02_CORE/tone.js';
const copy=x=>JSON.parse(JSON.stringify(x));
// TITAN II: the app shell zooms the 430px stage on narrower screens and publishes
// --runtime-touch = ceil(44/zoom). Every engine control gets that floor, so touch targets stay
// at least 44 CSS px on screen (previously only 6 stylesheets used the variable).
// Dense boards whose cells cannot grow without overflowing their grid keep the floor on
// toolbar controls only; their cells stay a per-puzzle small-screen design item.
// Viewport-height units are rewritten to the fixed 932px stage: inside the runtime the stage,
// not the browser window, is the puzzle's screen (a 667px-tall phone otherwise squeezed boards).
const RANGE_FLOOR='\ninput[type=range]{min-height:var(--runtime-touch,44px)!important}';
const DENSE_BOARDS=new Set(['010','015','016','060','079']);
const DENSE_SCROLL={'010':'#board','015':'.chart','016':'.echo-map','060':'#board','079':'.mapgrid'};
const CONTROL_FLOOR='\nheader button,.toolbar button,.actions button,#hint,#reset,#undo,#check,#next{min-width:var(--runtime-touch,44px)!important;min-height:var(--runtime-touch,44px)!important}';
const TOUCH_FLOOR='\nbutton,[role=button],input:not([type=hidden]):not([type=range]),select{min-width:var(--runtime-touch,44px)!important;min-height:var(--runtime-touch,44px)!important}';
export function createLegacyDriver({target,scope,signal,services,manifest},{E,createView,number,base,actionAudio}){
 const initial=()=>E.initial?E.initial():E.restore(null);let state=initial(),hints=0,view,dead=false,shadow;
 const solved=s=>number==='001'?E.win(s.ends):number==='002'?E.win(s.moves):number==='003'?E.evaluate(s.orientation).won:number==='004'?s.won===true:E.won?E.won(s):E.result(s)?.won===true;
 const valid=s=>{try{return !!s&&JSON.stringify(E.restore(s))===JSON.stringify(s)}catch{return false}};
 const validate=x=>!!x&&x.schema===1&&Number.isInteger(x.hints)&&x.hints>=0&&x.hints<=3&&valid(x.state);
 const send=a=>{if(dead||signal.aborted)return false;try{return services.dispatch(a)}catch(e){const box=shadow?.querySelector('[role=status]');if(box)box.textContent='تعذر حفظ التقدم؛ اخرج وأعد المحاولة.';throw e}};
 const tone=name=>{if(dead||!services.audio)return;services.audio.play(interactionTone(name))};
 const driver={
 async mount(){
  // TITAN II: WebKit can fail a body read ('Load failed') when puzzles are switched quickly;
  // one retry while this session is still alive, never after it was closed.
  const fetchText=async f=>{for(let i=0;;i++){try{const r=await fetch(new URL(f,base),{signal});if(!r.ok)throw Error('puzzle view unavailable');return await r.text()}catch(e){if(signal.aborted||dead||i>=1||e.message==='puzzle view unavailable')throw e}}};
  const [html,css]=await Promise.all(['template.html','style.css'].map(fetchText));if(signal.aborted||dead)return;
  target.dataset.target=number;shadow=target.attachShadow({mode:'open'});const style=target.ownerDocument.createElement('style');style.textContent=css.replace(/url\((['"]?)(assets\/[^)'"\s]+)\1\)/g,(_,q,p)=>`url("${new URL(p,base)}")`).replace(/\bhtml\b|\bbody\b|:root\b/g,':host').replace(/(\d*\.?\d+)(?:d|s|l)?vh\b/g,(_,n)=>(+n*9.32).toFixed(2)+'px')+'\n:host{display:block;width:430px;height:932px;direction:rtl;background:#f5f1e7} #sound,#mute{display:none!important}'+(DENSE_BOARDS.has(number)?TOUCH_FLOOR+'\n'+DENSE_SCROLL[number]+'{overflow:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}':TOUCH_FLOOR)+RANGE_FLOOR;shadow.append(style);
  const container=target.ownerDocument.createElement('div');container.innerHTML=html.replace(/(src|href)="(assets\/[^"\s]+)"/g,(_,a,p)=>`${a}="${new URL(p,base)}"`);shadow.append(container);
  const doc=target.ownerDocument;const body={dataset:{target:number}};
  const documentProxy=new Proxy(doc,{get(o,k){if(k==='getElementById')return id=>shadow.getElementById(id);if(k==='querySelector')return q=>shadow.querySelector(q);if(k==='querySelectorAll')return q=>shadow.querySelectorAll(q);if(k==='body')return body;if(k==='elementFromPoint')return(x,y)=>shadow.elementFromPoint(x,y);if(k==='addEventListener')return(type,fn,opt)=>type==='DOMContentLoaded'?fn():scope.listen(doc,type,fn,opt);const v=o[k];return typeof v==='function'?v.bind(o):v}});
  const win={Engine:E,D8:E,MindlabSound:{muted:true},addEventListener:(...a)=>scope.listen(window,...a),dispatchEvent:e=>window.dispatchEvent(e)};
  const audioFacade={play:tone,setMuted(){},dispose(){services.audio?.stop()}};win.D8Audio=audioFacade;
  view=createView({window:win,document:documentProxy,scope,initialState:copy(state),send,tone,D8Audio:audioFacade,audio:services.audio,signal,assetBase:base.href});view.setState(copy(state),{type:'restore',hintCount:hints});
 },
 dispatch(action){if(dead||!action||typeof action!=='object')return false;let next,error,feedback;
  if(action.type==='reset'){next=initial();hints=0}
  else if(action.type==='hint'){hints=Math.min(3,hints+1);next=E.transition?E.transition(state,action).state:E.step?E.step(state,action):E.reduce?E.reduce(state,action):state}
  else if(number==='001'||number==='002'){const r=E.transition(state,action);next=r.state;error=r.error;feedback=r}
  else if(number==='003'&&action.type==='rotate')next=E.rotate(state,action.i);
  else if(number==='004'&&action.type==='move')next=E.move(state,action.i,action.n);
  else if(number==='004'&&action.type==='undo')next=E.undo(state);
  else if(E.transition){const r=E.transition(state,action);next=r.state;error=r.error;feedback=r}
  else if(E.step)next=E.step(state,action);
  else if(E.reduce)next=E.reduce(state,action);
  if(!next){next=state;error='الحركة غير متاحة.'}if(!valid(next))throw Error('engine produced invalid state');state=copy(next);view?.setState(copy(state),{...action,hintCount:hints,engineMessage:feedback?.message,engineKind:feedback?.kind},error);const authoredAudio=services.audio&&actionAudio?.(action,state);if(authoredAudio)services.audio.play(authoredAudio);else tone(error?'error':solved(state)?'success':action.type==='hint'?'hint':'tap');return {state:copy(state),error};
 },
 snapshot(){return copy(state)},isSolved(){return solved(state)},serialize(){return {schema:1,state:copy(state),hints}},validateState:validate,
 restore(x){if(!validate(x))return false;state=copy(x.state);hints=x.hints;view?.setState(copy(state),{type:'restore',hintCount:hints});return true},
 dispose(){
  if(dead)return;
  dead=true;
  const mountedView=view;
  view=undefined;
  try{mountedView?.dispose?.()}
  finally{try{services.audio?.stop()}finally{shadow?.replaceChildren();shadow=undefined}}
 }
 };scope.add(()=>{dead=true});return driver;
}
