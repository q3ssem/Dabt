import level from './definition.mjs';
import {render, action as actionFor, message} from './authored-view.js';

export function createView({window, document, scope, send}) {
  const model = window.Engine;
  const board = document.getElementById('board');
  const feedback = document.getElementById('feedback');
  const ui = {row:0, slot:'next'};
  let current;
  let stroke;
  let suppressClick = false;
  function paint() {render(board,level,current,ui);}
  scope.listen(board,'click',event=>{
    const button = event.target.closest('button[data-action]');
    if (!button || button.disabled) return;
    if (suppressClick) {suppressClick=false;return;}
    const command=actionFor(button,ui);
    if (command) send(command);
    else paint();
  });
  if (level.id === 'pz_pcrypt') {
    scope.listen(board,'pointerdown',event=>{
      suppressClick=false;
      const button=event.target.closest('[data-action=cell]');
      if (!button || button.disabled) return;
      const record={r:Number(button.dataset.r),c:Number(button.dataset.c)};
      stroke={id:event.pointerId,x:event.clientX,y:event.clientY,value:Number(button.dataset.value),
        cells:new Map([[record.r+','+record.c,record]]),moved:false};
    });
    scope.listen(board,'pointermove',event=>{
      if (!stroke || stroke.id!==event.pointerId) return;
      if (Math.hypot(event.clientX-stroke.x,event.clientY-stroke.y)>12) stroke.moved=true;
      if (!stroke.moved) return;
      if (!board.hasPointerCapture(event.pointerId)) board.setPointerCapture(event.pointerId);
      const button=document.elementFromPoint(event.clientX,event.clientY)?.closest('[data-action=cell]');
      if (!button || button.disabled) return;
      const record={r:Number(button.dataset.r),c:Number(button.dataset.c)};
      stroke.cells.set(record.r+','+record.c,record);
      button.classList.add('stroke-preview');
    });
    scope.listen(board,'pointerup',event=>{
      if (!stroke || stroke.id!==event.pointerId) return;
      const finished=stroke;
      stroke=null;
      if (!finished.moved) return;
      suppressClick=true;
      for (const record of finished.cells.values()) send({type:'cell',...record,value:finished.value});
    });
    scope.listen(board,'pointercancel',()=>{stroke=null;paint();});
  }
  for (const type of ['hint','reset']) scope.listen(document.getElementById(type),'click',()=>send({type}));
  return {
    setState(raw, command, error) {
      current=model.snapshot(raw);
      if (command.type==='reset') {ui.row=0;ui.slot='next';}
      paint();
      feedback.textContent=error || (command.type==='hint' ? model.hint(raw) : message(level,current));
      feedback.dataset.phase=current.won?'success':error||current.submitted?'error':command.type==='hint'?'hint':'interact';
      feedback.className=feedback.dataset.phase;
    },
    dispose(){stroke=null;board.replaceChildren();}
  };
}
