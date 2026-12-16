import level from './definition.mjs';
import {render} from './authored-view.js';
import {createLegacyDriver} from '../runtime.mjs';
import {createEngine} from './engine.js';
import {actionLogModel} from '../action-log-model.mjs';
const model=actionLogModel(()=>createEngine(level));

const base=new URL('./',import.meta.url);
function originalAction(action, raw, error) {
  const state=model.snapshot(raw);
  const name=state.solved?'success':action.type==='hint'?'hint':action.type==='check'?'error':'place';
  return new Audio(new URL('assets/'+name+'.wav',base));
}


// W03 X1 R26 P54 INSTALL. Use the existing service and verified resource map.
// One approved cue per visible event. Original hint, reset and no-op error stay intact.
const variants={read:2,pin:2,accuse:2,place:2,reject:2,won:1};
const file=(key,n)=>'assets/royal_audio/'+key+'_0'+n+'.m4a';
const offlineAssets=['assets/hero.webp'];
for(let i=0;i<6;i++)for(const part of ['witness','event'])offlineAssets.push('assets/'+part+i+'.webp');
for(const [key,count]of Object.entries(variants))for(let i=1;i<=count;i++)offlineAssets.push(file(key,i));
export function createDriver(options){
 const {target,services,signal}=options,doc=target.ownerDocument,audio=services.audio;
 const canAAC=Boolean(audio&&doc.createElement('audio').canPlayType('audio/mp4; codecs="mp4a.40.2"'));
 const channels=new Map(),counts=Object.create(null);
 let url,stale=false;
 function audible(){
   if(stale||!audio||signal.aborted||audio.muted||doc.hidden)return false;
   const b=target.closest('[data-cr-page=puzzle]')?.querySelector('[data-audio-toggle]');
   return b?.getAttribute('aria-pressed')==='true'&&b.dataset.cueEffects!=='off';
 }
 const route={get muted(){return !audible()},stop:()=>audio?.stop(),play:a=>{if(a&&audible())return audio.play(a)}};
 function sample(kind){
   const n=counts[kind]=(counts[kind]??0)%variants[kind]+1,path=file(kind,n);
   let a=channels.get(path);
   if(!a){a=doc.createElement('audio');a.preload='none';a.src=url(path);channels.set(path,a)}
   return a;
 }
 const uiCue=kind=>{
   if(!canAAC||!url||!audible()||(kind!=='read'&&kind!=='pin'))return;
   const cue=sample(kind);
   // UI-only read/pin cannot call dispatch: it must not checkpoint or mutate the engine.
   target.dispatchEvent(new doc.defaultView.CustomEvent('mindlab:p54-before-cue',{bubbles:true,detail:kind}));
   route.play(cue);
 };
 function actionAudio(action,raw){
   if(!audible())return null;
   if(!canAAC||!url||!['accuse','place','check'].includes(action.type))return originalAction(action,raw);
   if(model.won(raw))return sample('won');
   return sample(action.type==='check'?'reject':action.type);
 }
 const driver=createLegacyDriver({...options,services:{...services,audio:route}},{
  E:model,number:'043',base,actionAudio,offlineAssets,
  createView:ctx=>{url=ctx.assetURL;return createView(ctx,{render,level,uiCue})}
 });
 return {...driver,
  dispatch(action){
   stale=action?.type==='check'&&driver.isSolved();
   if(action?.type==='reset')route.stop();
   try{return driver.dispatch(action)}finally{stale=false}
  },
  restore(x){route.stop();return driver.restore(x)},
  dispose(){try{driver.dispose()}finally{
   for(const a of channels.values()){a.pause();a.removeAttribute('src');a.load()}
   channels.clear();
  }}
 };
}
// Local stable renderer; shared views untouched.
function createView({ window, document, scope, send, assetURL }, { render, level, uiCue }) {
  const board = document.getElementById('board');
  board.getRootNode().host.dataset.puzzle=String(level.number);
  document.getElementById('title').textContent=level.name;
  document.getElementById('instruction').textContent=level.instruction;
  const hero=document.getElementById('hero');
  hero.src=assetURL('assets/hero.webp');
  hero.alt=level.hero;
  const feedback = document.getElementById('message');
  const model = window.Engine;
  const ui = { selected:null, active:0, pin:null };
  let state;
  let drag;
  let suppress = false;
  let prepared=false;
  const moves=new Set();
  const actualDocument=board.ownerDocument;
  const reducedMotion=()=>actualDocument.documentElement?.dataset.motion==='reduce'||
    actualDocument.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches===true;
  const stopMoves=()=>{for(const a of moves)a.cancel();moves.clear()};
  const paint = () => {
    render(board, level, state, ui, assetURL);
    if(!prepared){
      for(const b of board.querySelectorAll('[data-piece]')){
        const handle=board.ownerDocument.createElement('span');
        handle.className='study-drag-handle';handle.textContent='⋮';
        handle.setAttribute('aria-hidden','true');b.append(handle);
      }
      prepared=true;
    }
  };

  scope.listen(board, 'click', event => {
    if (suppress) {suppress=false;return;}
    const button=event.target.closest('button');
    if (!button || button.disabled) return;
    const data=button.dataset;
    if (button.hasAttribute('data-check')) {send({type:'check'});return;}
    if (state.solved) return;
    if (button.hasAttribute('data-pin')) {
      ui.pin=ui.pin===ui.active?null:ui.active;
      paint();uiCue('pin');
    } else if (data.witness!==undefined) {
      const changed=ui.active!==Number(data.witness);
      ui.active=Number(data.witness);
      paint();if(changed)uiCue('read');
    } else if (data.accuse!==undefined) {
      send({type:'accuse',i:Number(data.accuse)});
    } else if (data.rotate!==undefined) {
      send({type:'rotate',i:Number(data.rotate)});
    } else if (data.piece!==undefined) {
      ui.selected=Number(data.piece);
      paint();
    } else if (data.slot!==undefined && ui.selected!==null) {
      send({type:'place',i:ui.selected,p:Number(data.slot)});
    }
  });
  scope.listen(board,'pointerdown',event=>{
    suppress=false;
    const button=event.target.closest('[data-piece]');
    if (button && event.isPrimary!==false && event.target.closest('.study-drag-handle') && !state.solved) drag={button,i:Number(button.dataset.piece),x:event.clientX,y:event.clientY,id:event.pointerId};
  });

  // The preview is an inert clone of the chosen event. No model action during drag.
  let ghost;
  function endDrag(){
    ghost?.remove();ghost=null;drag=null;suppress=false;
  }
  window.addEventListener('pointermove',event=>{
    if(!drag||drag.id!==event.pointerId)return;
    if(!ghost){
      if(Math.hypot(event.clientX-drag.x,event.clientY-drag.y)<12)return;
      ghost=drag.button.cloneNode(true);
      ghost.removeAttribute('data-piece');ghost.removeAttribute('aria-pressed');
      ghost.setAttribute('aria-hidden','true');ghost.inert=true;ghost.tabIndex=-1;
      ghost.querySelector('.study-drag-handle')?.remove();
      ghost.classList.add('study-drag-ghost');
      ghost.style.width=drag.button.offsetWidth+'px';
      board.getRootNode().append(ghost);
      // The host can be scaled: translate screen CSS pixels back to local units.
      const r=ghost.getBoundingClientRect();
      drag.preview={x:r.left+r.width/2,y:r.top+r.height/2,scale:r.width/ghost.offsetWidth||1};
    }
    const p=drag.preview;
    ghost.style.transform='translate('+((event.clientX-p.x)/p.scale)+'px,'+((event.clientY-p.y)/p.scale)+'px)';
  });
  window.addEventListener('blur',endDrag);
  window.addEventListener('resize',endDrag);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)endDrag()});
  window.addEventListener('pointerup',event=>{
    if (!drag || drag.id!==event.pointerId) return;
    const start=drag;
    endDrag();
    if (Math.hypot(event.clientX-start.x,event.clientY-start.y)<12) return;
    const slot=document.elementFromPoint(event.clientX,event.clientY)?.closest('[data-slot]');
    if (!slot) return;
    suppress=true;
    send({type:'place',i:start.i,p:Number(slot.dataset.slot)});
  });
  window.addEventListener('pointercancel',endDrag);
  for (const type of ['hint','reset']) scope.listen(document.getElementById(type),'click',()=>send({type}));

  return {
    setState(raw, action, error) {
      const before=state?.order?.slice();
      stopMoves();
      const move=before && action.type==='place' && !error &&
        !reducedMotion();
      const slots=move?[...board.querySelectorAll('[data-slot]')]:[];
      const src=slots.map(b=>b.getBoundingClientRect());
      const tiles=move?[...board.querySelectorAll('[data-piece]')].map(b=>b.getBoundingClientRect()):[];
      state=model.snapshot(raw);
      if (action.type==='reset'||action.type==='restore')endDrag();
      if (action.type==='reset') {ui.active=0;ui.pin=null;}
      ui.selected=null;
      ui.lastAction=action;
      paint();
      ui.lastAction=null;
      if(move) slots.forEach((slot,p)=>{
        const id=state.order[p]; if(id==null||before[p]===id)return;
        const old=before.indexOf(id),a=old<0?tiles[id]:src[old],b=slot.getBoundingClientRect();
        const img=slot.querySelector('img');if(!a||!img?.animate)return;
        const x=a.left-b.left+(a.width-b.width)/2,y=a.top-b.top+(a.height-b.height)/2;
        const anim=img.animate([{transform:`translate(${x}px,${y}px)`,opacity:.75},{transform:'none',opacity:1}],{duration:100,easing:'ease-out'});
        moves.add(anim);anim.onfinish=anim.oncancel=()=>moves.delete(anim);
      });
      const kind=state.solved?'success':error||action.type==='check'?'error':action.type==='hint'?'hint':'interact';
      feedback.textContent=state.solved?'أحسنتِ! اكتمل التحدي.':error||
        (kind==='hint'?model.hint(raw):kind==='error'?'أكملي الشروط والتوزيع ثم تحققي.':action.type==='reset'?'أعيدت البداية.':'');
      feedback.dataset.kind=feedback.dataset.phase=kind;
    },
    dispose(){stopMoves();endDrag();board.replaceChildren();}
  };
}
