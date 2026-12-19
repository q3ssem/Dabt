import {puzzleTone} from '../../02_CORE/tone.js';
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
export function createLegacyDriver({target,scope,signal,services,manifest,verifiedResources},{E,createView,number,base,actionAudio,offlineAssets=[]}){
 const initial=()=>E.initial?E.initial():E.restore(null);let state=initial(),hints=0,view,dead=false,shadow;
 const solved=s=>number==='001'?E.win(s.ends):number==='002'?E.win(s.moves):number==='003'?E.evaluate(s.orientation).won:number==='004'?s.won===true:E.won?E.won(s):E.result(s)?.won===true;
 const valid=s=>{try{return !!s&&JSON.stringify(E.restore(s))===JSON.stringify(s)}catch{return false}};
 // Stage banks: a model with stages appended after an original single level may offer upgrade(old):
 // an old save is accepted only through it, and becomes that model's own state on restore.
 const upgraded=s=>{try{const u=E.upgrade?.(s);return u&&valid(u)?u:null}catch{return null}};
 const validate=x=>!!x&&x.schema===1&&Number.isInteger(x.hints)&&x.hints>=0&&x.hints<=3&&(valid(x.state)||!!upgraded(x.state));
 const send=a=>{if(dead||signal.aborted)return false;try{return services.dispatch(a)}catch(e){const box=shadow?.querySelector('[role=status]');if(box)box.textContent='تعذر حفظ التقدم؛ اخرج وأعد المحاولة.';throw e}};
 const tone=name=>{if(dead||!services.audio||services.audio.muted)return;services.audio.play(puzzleTone(number,name))};
 const driver={
 async mount(){
  // TITAN II: WebKit can fail a body read ('Load failed') when puzzles are switched quickly;
  // one retry while this session is still alive, never after it was closed.
  const fetchText=async f=>{if(verifiedResources)return verifiedResources.text(new URL(f,base),signal);for(let i=0;;i++){try{const r=await fetch(new URL(f,base),{signal});if(!r.ok)throw Error('puzzle view unavailable');return await r.text()}catch(e){if(signal.aborted||dead||i>=1||e.message==='puzzle view unavailable')throw e}}};
  const [html,css]=await Promise.all(['template.html','style.css'].map(fetchText));if(signal.aborted||dead)return;
  // Native WebKit offline may reject ordinary HTTP resource URLs despite a populated
  // worker cache. Materialize only the presentation references needed by this session.
  const localURLs=new Map();
  const assetURL=p=>localURLs.get(p)??new URL(p,base).href;
  if(verifiedResources){
   const refs=new Set(offlineAssets);
   for(const m of css.matchAll(/url\((['"]?)(assets\/[^)'"\s]+)\1\)/g))refs.add(m[2]);
   for(const m of html.matchAll(/(?:src|href)="(assets\/[^"\s]+)"/g))refs.add(m[1]);
   for(const p of refs){
    if(signal.aborted||dead)return;
    const url=new URL(p,base);
    // Some historical styles contain selectors for other engines; ignore an
    // unlisted reference here rather than loading an unverified file as data.
    if(verifiedResources.has(url))localURLs.set(p,await verifiedResources.url(url,signal));
   }
  }
  if(signal.aborted||dead)return;
  target.dataset.target=number;shadow=target.attachShadow({mode:'open'});const style=target.ownerDocument.createElement('style');style.textContent=css.replace(/url\((['"]?)(assets\/[^)'"\s]+)\1\)/g,(_,q,p)=>`url("${assetURL(p)}")`).replace(/(url\(\s*(?:"[^"\\]*(?:\\.[^"\\]*)*"|'[^'\\]*(?:\\.[^'\\]*)*'|[^)\\]*(?:\\.[^)\\]*)*)\s*\)|\/\*[\s\S]*?\*\/|"[^"\\]*(?:\\.[^"\\]*)*"|'[^'\\]*(?:\\.[^'\\]*)*')|\bhtml\b|\bbody\b|:root\b|(\d*\.?\d+)(?:d|s|l)?vh\b/g,(_,literal,n)=>literal!==undefined?literal:n!==undefined?(+n*9.32).toFixed(2)+'px':':host')+'\n:host{display:block;width:430px;height:932px;direction:rtl;background:#f5f1e7} #sound,#mute{display:none!important}'+(DENSE_BOARDS.has(number)?TOUCH_FLOOR+'\n'+DENSE_SCROLL[number]+'{overflow:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}':TOUCH_FLOOR)+RANGE_FLOOR;shadow.append(style);
  const container=target.ownerDocument.createElement('div');container.innerHTML=html.replace(/(src|href)="(assets\/[^"\s]+)"/g,(_,a,p)=>`${a}="${assetURL(p)}"`);shadow.append(container);
  const doc=target.ownerDocument;const body={dataset:{target:number}};
  const documentProxy=new Proxy(doc,{get(o,k){if(k==='getElementById')return id=>shadow.getElementById(id);if(k==='querySelector')return q=>shadow.querySelector(q);if(k==='querySelectorAll')return q=>shadow.querySelectorAll(q);if(k==='body')return body;if(k==='elementFromPoint')return(x,y)=>shadow.elementFromPoint(x,y);if(k==='addEventListener')return(type,fn,opt)=>type==='DOMContentLoaded'?fn():scope.listen(doc,type,fn,opt);const v=o[k];return typeof v==='function'?v.bind(o):v}});
  const win={Engine:E,D8:E,MindlabSound:{muted:true},addEventListener:(...a)=>scope.listen(window,...a),dispatchEvent:e=>window.dispatchEvent(e)};
  const audioFacade={play:tone,setMuted(){},dispose(){services.audio?.stop()}};win.D8Audio=audioFacade;
  // Stage banks: stage-scoped art. loadAsset(p) resolves one presentation file only when a view asks
  // for it (the active stage and the shared set), through the verified offline store when present.
  const loadAsset=async p=>{if(localURLs.has(p))return localURLs.get(p);const url=new URL(p,base);if(verifiedResources?.has(url)){const u=await verifiedResources.url(url,signal);localURLs.set(p,u);return u}return url.href};
  view=createView({window:win,document:documentProxy,scope,initialState:copy(state),send,tone,D8Audio:audioFacade,audio:services.audio,signal,assetBase:base.href,assetURL,loadAsset});view.setState(copy(state),{type:'restore',hintCount:hints});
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
  if(!next){next=state;error='الحركة غير متاحة.'}if(!valid(next))throw Error('engine produced invalid state');state=copy(next);view?.setState(copy(state),{...action,hintCount:hints,engineMessage:feedback?.message,engineKind:feedback?.kind},error);const authoredAudio=!error&&services.audio&&actionAudio?.(action,state);if(authoredAudio)services.audio.play(authoredAudio);else tone(error?'error':solved(state)?'success':action.type==='hint'?'hint':'tap');return {state:copy(state),error};
 },
 snapshot(){return copy(state)},isSolved(){return solved(state)},serialize(){return {schema:1,state:copy(state),hints}},validateState:validate,
 restore(x){if(!validate(x))return false;state=copy(valid(x.state)?x.state:upgraded(x.state));hints=x.hints;view?.setState(copy(state),{type:'restore',hintCount:hints});return true},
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

// MINDLAB VI PURIFICATION — stable rendering for views that rebuild their board from an HTML string.
// renderStable(target, paint): the view paints into a detached element of the same tag, then the live
// tree is patched in place: nodes with the same tag at the same position are kept (an <img> with the
// same src keeps its identity and decoded bitmap), only changed attributes and text are written, and
// extra/missing nodes are removed/inserted. Rules, actions and saved state are untouched; listeners must
// be delegated on the target (the shared views do this), so no listener is duplicated or lost.
const stages=new WeakMap();
function syncAttributes(a,b){
  for(const {name} of [...a.attributes])if(!b.hasAttribute(name))a.removeAttribute(name);
  for(const {name,value} of b.attributes)if(a.getAttribute(name)!==value)a.setAttribute(name,value);
  if(a.tagName==='INPUT'){if(b.hasAttribute('value')&&a.value!==b.getAttribute('value'))a.value=b.getAttribute('value');a.checked=b.hasAttribute('checked');}
}
function sameKind(a,b){return a.nodeType===b.nodeType&&(a.nodeType!==1||(a.tagName===b.tagName&&a.getAttribute('data-key')===b.getAttribute('data-key')));}
export function patchChildren(live,next){
  let a=live.firstChild,b=next.firstChild;
  while(b){
    const nb=b.nextSibling;
    if(a&&sameKind(a,b)){
      if(a.nodeType===1){syncAttributes(a,b);patchChildren(a,b);}
      else if(a.nodeValue!==b.nodeValue)a.nodeValue=b.nodeValue;
      a=a.nextSibling;
    }else live.insertBefore(b,a);
    b=nb;
  }
  while(a){const na=a.nextSibling;a.remove();a=na;}
}
export function renderStable(target,paint){
  let stage=stages.get(target);
  if(!stage){stage=target.ownerDocument.createElement(target.tagName);stages.set(target,stage);}
  stage.replaceChildren();for(const {name} of [...stage.attributes])stage.removeAttribute(name);
  paint(stage);
  // what the painter put on its root (attributes, expando state such as main.__state) belongs to the live root
  for(const {name,value} of stage.attributes)if(target.getAttribute(name)!==value)target.setAttribute(name,value);
  for(const k of Object.keys(stage))target[k]=stage[k];
  patchChildren(target,stage);
}
