import {renderStable} from '../runtime.mjs';

import level from './definition.mjs';

export function createView({window,document,scope,signal,send,assetBase}) {
function mount(root,dispatch,opts){let e,gesture=null;const pos=(i,l)=>[9+(i%l.c)*82/(l.c-1),9+Math.floor(i/l.c)*82/(l.r-1)];function render(x){e=x;let lines=e.l.edges.map(([u,v],j)=>{let [a,b]=pos(u,e.l),[c,d]=pos(v,e.l);return `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="${e.used.has(j)?'#248477':'#a87547'}" stroke-width="${e.used.has(j)?1.8:1.05}" stroke-linecap="round"/>`}).join('');const html=`<div class="counter">الخطوط: ${e.used.size} من ${e.l.edges.length}</div><div class="stroke"><svg viewBox="0 0 100 100" aria-hidden="true">${lines}</svg>${e.nodes.map(i=>{let [x,y]=pos(i,e.l);return `<button class="node ${e.path.at(-1)===i?'current':''}" data-i="${i}" ${e.solved?'disabled':''} style="left:${x}%;top:${y}%" aria-label="نقطة ${i+1}">${i+1}</button>`}).join('')}</div>`;renderStable(root,stage=>{stage.innerHTML=html})}const tryNode=i=>{if(e.path.at(-1)!==i)dispatch({type:'node',i})};root.addEventListener('pointerdown',ev=>{let b=ev.target.closest('.node');if(!b||e.solved)return;gesture={id:ev.pointerId,i:+b.dataset.i,x:ev.clientX,y:ev.clientY,moving:false,last:null};root.setPointerCapture(ev.pointerId)},opts);window.addEventListener('pointermove',ev=>{if(!gesture||ev.pointerId!==gesture.id)return;let g=gesture;if(!g.moving&&Math.hypot(ev.clientX-g.x,ev.clientY-g.y)>8){g.moving=true;tryNode(g.i);g.last=g.i}if(!g.moving)return;let b=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('.node');if(b&&root.contains(b)&&+b.dataset.i!==g.last){g.last=+b.dataset.i;tryNode(g.last)}},opts);window.addEventListener('pointerup',ev=>{if(!gesture||ev.pointerId!==gesture.id)return;let g=gesture;gesture=null;if(!g.moving)dispatch({type:'node',i:g.i});if(root.hasPointerCapture(ev.pointerId))root.releasePointerCapture(ev.pointerId)},opts);window.addEventListener('pointercancel',()=>gesture=null,opts);root.addEventListener('click',ev=>{if(ev.detail!==0)return;let t=ev.target.closest('.node');if(t)dispatch({type:'node',i:+t.dataset.i})},opts);return {render}}
  const board=document.getElementById('board');
  const feedback=document.getElementById('status');
  const model=window.Engine;
  const view=mount(board,command=>send({type:'source',command}),{signal});
  for(const type of ['hint','reset'])scope.listen(document.getElementById(type),'click',()=>send({type}));
  return {
    setState(raw,action,error) {
      const state=model.snapshot(raw);
      view.render(state);
      feedback.textContent=state.solved?'أحسنت!':error||(action.type==='hint'?model.hint(raw):action.engineMessage||'');
      feedback.dataset.phase=state.solved?'success':error?'error':action.type==='hint'?'hint':'interact';
    },
    dispose(){view.dispose?.();board.replaceChildren();}
  };

}
