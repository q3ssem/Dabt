
import level from './definition.mjs';

export function createView({window,document,scope,signal,send,assetBase}) {
function mount(root,dispatch,opts){let e,start,last=null;function render(x){e=x;const prior=last;const cellpx=root.getBoundingClientRect().width/6;const moveStyle=(from,to)=>from==null||from===to?'':`style="--dx:${(from%e.l.w-to%e.l.w)*cellpx}px;--dy:${(Math.floor(from/e.l.w)-Math.floor(to/e.l.w))*cellpx}px" class="moving-piece"`;let cells=[];for(let y=1;y<e.l.h-1;y++)for(let x=1;x<e.l.w-1;x++){let i=y*e.l.w+x;cells.push(`<button class="cell ${e.l.wall[i]?'wall':''} ${e.l.goals.includes(i)?'goal-spot':''}" data-i="${i}" aria-label="خانة ${y}،${x}" ${e.l.wall[i]||e.solved?'disabled':''}>${e.l.goals.includes(i)?`<img class="goal" src="${assetBase}assets/goal.png" alt="هدف">`:''}${e.boxes.includes(i)?`<img src="${assetBase}assets/crate.webp" alt="صندوق" ${moveStyle(prior?.boxes[e.boxes.indexOf(i)],i)}>`:''}${e.player===i?`<img src="${assetBase}assets/shibl.webp" alt="الشبل" ${moveStyle(prior?.player,i)} data-player>`:''}</button>`)}root.innerHTML=`<div class="counter">الدفعات: ${e.pushes} · الصناديق في مواضعها: ${e.boxes.filter(b=>e.l.goals.includes(b)).length}/${e.boxes.length}</div><div class="soko">${cells.join('')}</div><button id="undo" ${e.solved?'disabled':''}>تراجع</button>`;last={player:e.player,boxes:[...e.boxes]}}root.addEventListener('pointerdown',ev=>{if(ev.target.closest('.soko'))start={x:ev.clientX,y:ev.clientY,i:+ev.target.closest('.cell')?.dataset.i}},opts);root.addEventListener('pointercancel',()=>start=null,opts);root.addEventListener('pointerup',ev=>{if(!start)return;let s=start;start=null;let dx=ev.clientX-s.x,dy=ev.clientY-s.y;if(Math.max(Math.abs(dx),Math.abs(dy))>18){dispatch({type:'move',d:Math.abs(dx)>Math.abs(dy)?dx>0?'r':'l':dy>0?'d':'u'});return}let d=['u','d','l','r'].find(d=>e.step(e.player,d)===s.i);if(d)dispatch({type:'move',d})},opts);root.addEventListener('click',ev=>{if(ev.target.id==='undo')dispatch({type:'undo'});else if(ev.detail===0&&ev.target.closest('.cell')){let i=+ev.target.closest('.cell').dataset.i,d=['u','d','l','r'].find(d=>e.step(e.player,d)===i);if(d)dispatch({type:'move',d})}},opts);return {render}}

  const board=document.getElementById('board');
  const feedback=document.getElementById('status');
  const model=window.Engine;
  const view=mount(board,command=>send({type:'source',command}),{signal});
  for(const type of ['hint','reset'])scope.listen(document.getElementById(type),'click',()=>send({type}));
  return {
    setState(raw,action,error) {
      const state=model.snapshot(raw);
      for(const animation of board.getAnimations({subtree:true}))animation.cancel();
      view.render(state);
      feedback.textContent=state.solved?'أحسنت!':error||(action.type==='hint'?model.hint(raw):action.engineMessage||'');
      feedback.dataset.phase=state.solved?'success':error?'error':action.type==='hint'?'hint':'interact';
    },
    dispose(){for(const animation of board.getAnimations({subtree:true}))animation.cancel();view.dispose?.();board.replaceChildren();}
  };
}
