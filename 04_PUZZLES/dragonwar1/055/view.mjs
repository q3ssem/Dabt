
import level from './definition.mjs';

export function createView({window,document,scope,signal,send,assetBase}) {
function mount(root,dispatch,opts){let e,start,last=null,grid,counter,undo,player,boxes=[],cells=[];
function initialize(x){
 counter=document.createElement('div');counter.className='counter';
 grid=document.createElement('div');grid.className='soko';grid.style.position='relative';
 const image=(src,alt)=>{const im=document.createElement('img');im.src=assetBase+'assets/'+src;im.alt=alt;im.draggable=false;return im};
 for(let y=1;y<x.l.h-1;y++)for(let col=1;col<x.l.w-1;col++){
  const i=y*x.l.w+col,b=document.createElement('button');b.className='cell '+(x.l.wall[i]?'wall':'')+' '+(x.l.goals.includes(i)?'goal-spot':'');b.dataset.i=i;b.setAttribute('aria-label','خانة '+y+'،'+col);
  if(x.l.goals.includes(i)){const goal=image('goal.png','هدف');goal.className='goal';b.append(goal)}
  grid.append(b);cells.push([b,i]);
 }
 const token=(src,alt,who)=>{const im=image(src,alt);Object.assign(im.style,{position:'absolute',left:who?'12.5%':'4%',top:who?'0':'4%',width:who?'75%':'92%',height:who?'100%':'92%',objectFit:'contain',pointerEvents:'none',zIndex:who?3:2,filter:'drop-shadow(0 1px 1px #5c3c25)'});if(who)im.dataset.player='';grid.append(im);return im};
 player=token('shibl.webp','الشبل',true);boxes=x.boxes.map(()=>token('crate.webp','صندوق',false));
 undo=document.createElement('button');undo.id='undo';undo.textContent='تراجع';root.append(counter,grid,undo);
}
function render(x){e=x;if(!grid)initialize(x);
 counter.textContent='الدفعات: '+e.pushes+' · الصناديق في مواضعها: '+e.boxes.filter(b=>e.l.goals.includes(b)).length+'/'+e.boxes.length;
 cells.forEach(([b,i])=>b.disabled=e.l.wall[i]||e.solved);undo.disabled=e.solved;
 const cellpx=grid.clientWidth/6;
 function place(im,to,from){im.style.gridColumnStart=String(to%e.l.w);im.style.gridColumnEnd='span 1';im.style.gridRowStart=String(Math.floor(to/e.l.w));im.style.gridRowEnd='span 1';if(from!=null&&from!==to&&!matchMedia('(prefers-reduced-motion: reduce)').matches)im.animate([{transform:'translate('+((from%e.l.w-to%e.l.w)*cellpx)+'px,'+((Math.floor(from/e.l.w)-Math.floor(to/e.l.w))*cellpx)+'px)'},{transform:'translate(0,0)'}],{duration:150,easing:'ease-out'});}
 boxes.forEach((im,i)=>place(im,e.boxes[i],last?.boxes[i]));place(player,e.player,last?.player);
 last={player:e.player,boxes:[...e.boxes]};
}root.addEventListener('pointerdown',ev=>{if(ev.target.closest('.soko'))start={x:ev.clientX,y:ev.clientY,i:+ev.target.closest('.cell')?.dataset.i}},opts);root.addEventListener('pointercancel',()=>start=null,opts);root.addEventListener('pointerup',ev=>{if(!start)return;let s=start;start=null;let dx=ev.clientX-s.x,dy=ev.clientY-s.y;if(Math.max(Math.abs(dx),Math.abs(dy))>18){dispatch({type:'move',d:Math.abs(dx)>Math.abs(dy)?dx>0?'r':'l':dy>0?'d':'u'});return}let d=['u','d','l','r'].find(d=>e.step(e.player,d)===s.i);if(d)dispatch({type:'move',d})},opts);root.addEventListener('click',ev=>{if(ev.target.id==='undo')dispatch({type:'undo'});else if(ev.detail===0&&ev.target.closest('.cell')){let i=+ev.target.closest('.cell').dataset.i,d=['u','d','l','r'].find(d=>e.step(e.player,d)===i);if(d)dispatch({type:'move',d})}},opts);return {render}}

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
