// MINDLAB VI — OMEGA · SACRED LUXURY UI: back gesture from the right edge (RTL), per LUXURY_UI_R01 tokens.swipe:
// start 12–34 px inside the right edge (the outer 12 px stay with the system), activate after 10 px of mostly
// horizontal travel, the page follows the finger, release past 32% of the width commits, anything else (or a
// cancel, a lost pointer, a vertical scroll) returns the page in place. Never in protected contexts — game,
// training, search, dialog, input — and only where the page already offers a back control: the gesture presses
// that same control, so routing, saves and the session are exactly those of the visible button.
const T={inset:[12,34],activate:10,commit:0.32,back:195,release:180};
export function installEdgeBack(doc,{screen,isProtected,reduceMotion}){
 const win=doc.defaultView;let g=null,cancelSettle=null,frame=0;
 const paint=()=>{frame=0;if(g?.on&&!reduceMotion())screen.style.transform=`translateX(${g.dx}px)`};
 const clearFrame=()=>{if(frame)win.cancelAnimationFrame(frame);frame=0};
 const backControl=()=>screen.querySelector(':scope > button.back, :scope > .cr-section-back');
 const blocked=e=>isProtected()||doc.querySelector('dialog[open],[role=dialog]:not([hidden]),[aria-modal=true]')||e.target.closest?.('input,textarea,select,[contenteditable],.search,.puzzle-runtime,.runtime-mount');
 // Finish only the screen's own slide. A child transition or a late watchdog must never dispatch Back twice.
 const settle=(x,ms,done)=>{
  cancelSettle?.();
  if(reduceMotion()||!ms){screen.style.transform='';screen.style.transition='';done?.();return}
  let finished=false;
  const end=(commit=true)=>{
   if(finished)return;
   finished=true;clearTimeout(timer);screen.removeEventListener('transitionend',onEnd);
   cancelSettle=null;screen.style.transition='';screen.style.transform='';
   if(commit)done?.();
  };
  const onEnd=e=>{if(e.target===screen&&e.propertyName==='transform'&&!e.pseudoElement)end()};
  const timer=setTimeout(end,ms+40);
  cancelSettle=()=>end(false);
  screen.addEventListener('transitionend',onEnd);
  screen.style.transition=`transform ${ms}ms cubic-bezier(.2,.7,.25,1)`;screen.style.transform=x?`translateX(${x}px)`:'';
 };
 doc.addEventListener('pointerdown',e=>{
  if(e.pointerType!=='touch')return;
  cancelSettle?.();
  if(!e.isPrimary){finish(false);return}
  const fromRight=win.innerWidth-e.clientX;
  if(fromRight<T.inset[0]||fromRight>T.inset[1]||blocked(e)||!backControl())return;
  g={back:backControl(),id:e.pointerId,x0:e.clientX,y0:e.clientY,dx:0,on:false};
 },{passive:true});
 doc.addEventListener('pointermove',e=>{
  if(!g||e.pointerId!==g.id)return;const dx=e.clientX-g.x0,dy=e.clientY-g.y0;
  if(!g.on){
   // Once the initial movement clearly goes toward the system edge, this contact cannot become Back.
   if(dx>=T.activate||(Math.abs(dy)>Math.abs(dx)&&Math.abs(dy)>T.activate)){g=null;return}
   if(-dx<T.activate)return;g.on=true;screen.dataset.omegaSwipe='1'}
  g.dx=Math.min(0,dx);
  // Store every sample for the final threshold, but present at most once per display frame.
  if(!frame&&!reduceMotion())frame=win.requestAnimationFrame(paint);
 },{passive:true});
 const finish=(commit)=>{const s=g;clearFrame();g=null;if(!s?.on)return;delete screen.dataset.omegaSwipe;
  const w=win.innerWidth;if(commit&&-s.dx>=w*T.commit){settle(-w,T.back,()=>{if(!isProtected()&&s.back===backControl()&&!doc.querySelector('dialog[open],[role=dialog]:not([hidden]),[aria-modal=true]'))s.back.click()})}else settle(0,T.release)};
 doc.addEventListener('pointerup',e=>{if(g&&e.pointerId===g.id)finish(true)});
 doc.addEventListener('pointercancel',e=>{if(g&&e.pointerId===g.id)finish(false)});
 doc.addEventListener('lostpointercapture',e=>{if(g&&e.pointerId===g.id)finish(false)});
 win.addEventListener('blur',()=>{finish(false);cancelSettle?.()});
 return {active:()=>!!g?.on};
}
