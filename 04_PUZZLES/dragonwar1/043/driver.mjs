import level from './definition.mjs';
import {render} from './authored-view.js';
import {createLegacyDriver} from '../runtime.mjs';
import {createEngine} from './engine.js';
import {actionLogModel} from '../action-log-model.mjs';
const model=actionLogModel(()=>createEngine(level));

const base=new URL('./',import.meta.url);
function actionAudio(action, raw, error) {
  const state=model.snapshot(raw);
  const name=state.solved?'success':action.type==='hint'?'hint':action.type==='check'?'error':'place';
  return new Audio(new URL('assets/'+name+'.wav',base));
}

export const createDriver=options=>createLegacyDriver(options,{
  E:model,number:'043',base,actionAudio,
  createView: context=>createView(context,{render,level})
});

// Local stable renderer; shared views untouched.
function createView({ window, document, scope, send, assetBase }, { render, level }) {
  const board = document.getElementById('board');
  board.getRootNode().host.dataset.puzzle=String(level.number);
  document.getElementById('title').textContent=level.name;
  document.getElementById('instruction').textContent=level.instruction;
  const hero=document.getElementById('hero');
  hero.src=new URL(level.number===43?'assets/hero.webp':'assets/hero.png',assetBase).href;
  hero.alt=level.hero;
  const feedback = document.getElementById('message');
  const model = window.Engine;
  const ui = { selected:null, active:0, pin:null };
  let state;
  let drag;
  let suppress = false;
  let prepared=false;
  const moves=new Set();
  const stopMoves=()=>{for(const a of moves)a.cancel();moves.clear()};
  const paint = () => {
    render(board, level, state, ui);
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
      paint();
    } else if (data.witness!==undefined) {
      ui.active=Number(data.witness);
      paint();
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
    if (button && event.isPrimary!==false && event.target.closest('.study-drag-handle') && !state.solved) drag={i:Number(button.dataset.piece),x:event.clientX,y:event.clientY,id:event.pointerId};
  });
  window.addEventListener('pointerup',event=>{
    if (!drag || drag.id!==event.pointerId) return;
    const start=drag;
    drag=null;
    if (Math.hypot(event.clientX-start.x,event.clientY-start.y)<12) return;
    const slot=document.elementFromPoint(event.clientX,event.clientY)?.closest('[data-slot]');
    if (!slot) return;
    suppress=true;
    send({type:'place',i:start.i,p:Number(slot.dataset.slot)});
  });
  window.addEventListener('pointercancel',()=>{drag=null;suppress=false;});
  for (const type of ['hint','reset']) scope.listen(document.getElementById(type),'click',()=>send({type}));

  return {
    setState(raw, action, error) {
      const before=state?.order?.slice();
      stopMoves();
      const move=before && action.type==='place' && !error &&
        !board.ownerDocument.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
      const slots=move?[...board.querySelectorAll('[data-slot]')]:[];
      const src=slots.map(b=>b.getBoundingClientRect());
      const tiles=move?[...board.querySelectorAll('[data-piece]')].map(b=>b.getBoundingClientRect()):[];
      state=model.snapshot(raw);
      if (action.type==='reset') {ui.active=0;ui.pin=null;drag=null;}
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
    dispose(){stopMoves();drag=null;board.replaceChildren();}
  };
}
