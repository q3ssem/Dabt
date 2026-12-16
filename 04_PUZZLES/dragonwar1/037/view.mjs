import level from './definition.mjs';
import {render, action as actionFor, message} from './authored-view.js';

export function createView({window, document, scope, send}) {
  const model = window.Engine;
  const board = document.getElementById('board');
  const feedback = document.getElementById('feedback');
  const ui = {row:0, slot:'next'};
  let current;
  let stroke, flight, origin;
  function cancelFlight(){flight?.cancel();flight=null;}
  const doc=board.ownerDocument, win=doc.defaultView;
  const motion=win.matchMedia('(prefers-reduced-motion: reduce)');
  const reduced=()=>doc.hidden||motion.matches||doc.documentElement.dataset.motion==='reduce';
  const respectMotion=()=>{if(reduced())cancelFlight()};
  scope.listen(doc,'visibilitychange',respectMotion);
  scope.listen(win,'pagehide',cancelFlight);
  scope.listen(motion,'change',respectMotion);
  scope.observe(new win.MutationObserver(respectMotion),doc.documentElement,{attributes:true,attributeFilter:['data-motion']});
  function assignFlight(command, prior, from){
    if(!from||!prior||command.row!==ui.row||
       prior.answers[command.row][command.type]===current.answers[command.row][command.type])return;
    const rune=command.type==='next'?board.querySelector('.runes button:last-child img'):
      board.querySelector('.choices [data-value=correct]>img');
    if(!rune||typeof rune.animate!=='function'||reduced())return;
    const t=rune.getBoundingClientRect(),zoom=t.width/(rune.offsetWidth||1);
    if(!Number.isFinite(zoom)||zoom<=0)return;
    const dx=(from.x+from.width/2-t.x-t.width/2)/zoom,dy=(from.y+from.height/2-t.y-t.height/2)/zoom;
    flight=rune.animate([{transform:'translate('+dx+'px,'+dy+'px)'},{transform:'translate(0,0)'}],{duration:105,easing:'ease-out'});
  }
  let suppressClick = false;
  function paint() {render(board,level,current,ui);}
  scope.listen(board,'click',event=>{
    const button = event.target.closest('button[data-action]');
    if (!button || button.disabled) return;
    if (suppressClick) {suppressClick=false;return;}
    const command=actionFor(button,ui);
    cancelFlight();
    origin=((command?.type==='correct'||command?.type==='next')&&button.querySelector('img'))?button.querySelector('img').getBoundingClientRect():null;
    if (command) send(command);
    else paint();
  });
  if (level.id === 'unused') {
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
      const prior=current,from=origin;
      origin=null;
      cancelFlight();
      current=model.snapshot(raw);
      if (command.type==='reset') {ui.row=0;ui.slot='next';}
      paint();
      feedback.textContent=error || (command.type==='hint' ? model.hint(raw) : message(level,current));
      feedback.dataset.phase=current.won?'success':error||current.submitted?'error':command.type==='hint'?'hint':'interact';
      feedback.className=feedback.dataset.phase;
      if(!error&&(command.type==='correct'||command.type==='next'))assignFlight(command,prior,from);
    },
    dispose(){cancelFlight();origin=null;stroke=null;board.replaceChildren();}
  };
}
