import level from './definition.mjs';
import {render, disposeRender, action as actionFor, message} from './authored-view.js';

export function createView({window, document, scope, send}) {
  const model = window.Engine;
  const board = document.getElementById('board');
  const feedback = document.getElementById('feedback');
  const ui = {row:0, slot:'next'};
  let current;
  let stroke;
  let suppressClick = false;
  function clearPreview() { for (const button of board.querySelectorAll('.stroke-preview')) button.classList.remove('stroke-preview'); }
  function paint() {render(board,level,current,ui);}
  scope.listen(board,'click',event=>{
    const button = event.target.closest('button[data-action]');
    if (!button || button.disabled) return;
    if (suppressClick) {suppressClick=false;if(event.detail!==0)return;}
    const command=actionFor(button,ui);
    if (command) send(command);
    else paint();
  });
  if (level.id === 'pz_pcrypt') {
    scope.listen(board,'pointerdown',event=>{
      suppressClick=false;
      if (stroke) return;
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
      clearPreview();
      if (!finished.moved) return;
      suppressClick=true;
      for (const record of finished.cells.values()) send({type:'cell',...record,value:finished.value});
    });
    const cancelStroke=event=>{if(stroke && stroke.id===event.pointerId){stroke=null;suppressClick=false;clearPreview();}};
    scope.listen(board,'pointercancel',cancelStroke);
    scope.listen(board,'lostpointercapture',event=>{
      // Implicit touch capture transfers from the cell to the board after
      // the drag threshold. A child's loss during that transfer isn't a cancel.
      if (event.target===board || !board.hasPointerCapture(event.pointerId)) cancelStroke(event);
    });
  }
  for (const type of ['hint','reset']) scope.listen(document.getElementById(type),'click',()=>send({type}));
  return {
    setState(raw, command, error) {
      current=model.snapshot(raw);
      if (command.type==='reset') {stroke=null;suppressClick=false;clearPreview();ui.row=0;ui.slot='next';}
      paint();
      feedback.textContent=error || (command.type==='hint' ? model.hint(raw) : message(level,current));
      feedback.dataset.phase=current.won?'success':error||current.submitted?'error':command.type==='hint'?'hint':'interact';
      feedback.className=feedback.dataset.phase;
    },
    dispose(){stroke=null;clearPreview();disposeRender(board);board.replaceChildren();}
  };
}
