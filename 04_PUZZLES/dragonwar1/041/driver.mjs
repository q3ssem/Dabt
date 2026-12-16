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
  E:model,number:'041',base,actionAudio,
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
  const paint = () => render(board, level, state, ui);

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
  const clearPreview=()=>board.querySelectorAll('.drop-preview').forEach(el=>el.remove());
  scope.listen(board,'pointermove',event=>{
    if(!drag||drag.id!==event.pointerId)return;
    const hook=document.elementFromPoint(event.clientX,event.clientY)?.closest('[data-slot]');
    if(hook?.querySelector('.drop-preview'))return;
    clearPreview();
    if(!hook||hook.disabled)return;
    const ghost=board.ownerDocument.createElement('img');ghost.className='drop-preview';ghost.alt='';
    ghost.src=board.querySelector('[data-piece="'+drag.i+'"] img').src;
    hook.append(ghost);
  });
  scope.listen(board,'pointerdown',event=>{
    suppress=false;
    const button=event.target.closest('[data-piece]');
    if(button&&event.isPrimary&&!state.solved){
      button.setPointerCapture(event.pointerId);
      drag={i:Number(button.dataset.piece),x:event.clientX,y:event.clientY,id:event.pointerId};}
  });
  window.addEventListener('pointerup',event=>{
    if (!drag || drag.id!==event.pointerId) return;
    clearPreview();const start=drag;
    drag=null;
    if (Math.hypot(event.clientX-start.x,event.clientY-start.y)<12) return;
    const slot=document.elementFromPoint(event.clientX,event.clientY)?.closest('[data-slot]');
    if (!slot||slot.disabled) return;
    suppress=true;
    send({type:'place',i:start.i,p:Number(slot.dataset.slot)});
  });
  window.addEventListener('pointercancel',event=>{if(!drag||drag.id!==event.pointerId)return;clearPreview();drag=null;suppress=false;});
  for (const type of ['hint','reset']) scope.listen(document.getElementById(type),'click',()=>send({type}));

  return {
    setState(raw, action, error) {
      state=model.snapshot(raw);
      if (action.type==='reset') {ui.active=0;ui.pin=null;drag=null;}
      ui.selected=null;
      ui.lastAction=action;
      paint();
      ui.lastAction=null;
      const kind=state.solved?'success':error||action.type==='check'?'error':action.type==='hint'?'hint':'interact';
      feedback.textContent=state.solved?'أحسنتِ! اكتمل التحدي.':error||
        (kind==='hint'?model.hint(raw):kind==='error'?'أكملي الشروط والتوزيع ثم تحققي.':action.type==='reset'?'أعيدت البداية.':'');
      feedback.dataset.kind=feedback.dataset.phase=kind;
    },
    dispose(){clearPreview();drag=null;board.replaceChildren();}
  };
}
