
import level from './definition.mjs';

export function createView({window,document,scope,signal,send,assetBase,assetURL}) {
const $=(tag,cls='',txt='')=>{const e=document.createElement(tag);e.className=cls;e.textContent=txt;return e};const picture=(src,alt='')=>{const e=$('img');e.src=assetURL('assets/'+src);e.alt=alt;e.draggable=false;e.decoding='async';return e};
function mount(main,L,api,signal){let sel=-1,shape=-1,state=null,drag=null,suppressUntil=0,animations=new Map(),previous=[],lastWon=null,target=-1,frame=0,pending=null;const header=$('header'),text=$('div'),eyebrow=$('div','eyebrow','أختام المنطق'),title=$('h1','',L.name),rule=$('p','',L.rule);text.append(eyebrow,title,rule);header.append(picture('nuha-runtime.webp',L.leaderName),text);const meta=$('div','meta'),count=$('strong'),hint=$('span','','المعطيات الثابتة لا تتغير');meta.append(count,hint);const board=$('div');board.id='board';board.setAttribute('aria-label','شبكة سودوكو ٦ في ٦');const tray=$('div','tray'),status=$('div');status.id='status';status.setAttribute('aria-live','polite');const tools=$('div','tools'),save=$('div','save');save.id='save';const buttons={};function tool(id,label,fn){let b=$('button','',label);b.id=id;b.addEventListener('click',fn,{signal});tools.append(b);buttons[id]=b}tool('hint','تلميح',api.hint);tool('undo','تراجع',()=>{cancelDrag();api.undo()});tool('reset','إعادة',()=>{cancelDrag();api.reset()});tool('erase','مسح',()=>{if(sel>=0&&!state.won)api.action({i:sel,x:-1})});tool('mute','صامت',api.mute);main.append(header,meta,board,tray,status,tools,save);
const cells=[],symbols=[];for(let i=0;i<L.n*L.n;i++){let b=$('button');b.type='button';b.dataset.cell=i;const fixed=L.givens[i]>=0;b.classList.toggle('fixed',fixed);b.classList.toggle('region',(Math.floor(i/12)+Math.floor((i%6)/3))%2===1);let im=picture(L.symbols[0]);im.hidden=true;b.append(im);cells.push({b,im});board.append(b)}for(let x=0;x<L.symbols.length;x++){let b=$('button');b.type='button';b.dataset.symbol=x;b.setAttribute('aria-label',L.labels[x]);b.append(picture(L.symbols[x],L.labels[x]));symbols.push(b);tray.append(b)}
const peer=(i,j)=>Math.floor(i/6)===Math.floor(j/6)||i%6===j%6||Math.floor(i/12)===Math.floor(j/12)&&Math.floor(i%6/3)===Math.floor(j%6/3);
function highlight(){cells.forEach(({b},i)=>{b.classList.toggle('chosen',sel===i);b.classList.toggle('conflict',shape>=0&&sel<0&&L.givens[i]<0&&state?.cells.some((v,j)=>j!==i&&v===shape&&peer(i,j)));b.setAttribute('aria-pressed',String(sel===i))});symbols.forEach((b,x)=>{b.classList.toggle('chosen',shape===x);b.setAttribute('aria-pressed',String(shape===x))});buttons.erase.disabled=sel<0||!!state?.won||state?.cells[sel]<0}
function attempt(i,x){if(L.givens[i]>=0){api.action({i,x});return}sel=i;shape=-1;api.action({i,x})}
board.addEventListener('click',e=>{if(!state||state.won)return;const b=e.target.closest('[data-cell]');if(!b)return;let i=+b.dataset.cell;if(L.givens[i]>=0){api.action({i,x:0});return}if(shape>=0){attempt(i,shape)}else{sel=i;highlight();api.select?.()}},{signal});tray.addEventListener('click',e=>{if(performance.now()<suppressUntil||!state||state.won)return;const b=e.target.closest('[data-symbol]');if(!b)return;const x=+b.dataset.symbol;if(sel>=0)attempt(sel,x);else{shape=shape===x?-1:x;highlight();api.select?.()}},{signal});
function hit(e){const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-cell]');return b&&board.contains(b)?Number(b.dataset.cell):-1}function setTarget(i){if(i===target)return;if(target>=0)cells[target].b.classList.remove('target');target=i;if(i>=0)cells[i].b.classList.add('target')}function cleanTarget(){setTarget(-1)}function cancelDrag(){if(frame)cancelAnimationFrame(frame);frame=0;pending=null;const d=drag;drag=null;if(d){d.ghost?.remove();d.b.classList.remove('drag-source');try{if(d.b.hasPointerCapture(d.id))d.b.releasePointerCapture(d.id)}catch{}}cleanTarget()}
tray.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-symbol]');if(!b||!state||state.won||drag||!e.isPrimary||e.button!==0)return;drag={id:e.pointerId,b,x:+b.dataset.symbol,sx:e.clientX,sy:e.clientY,ghost:null};b.setPointerCapture(e.pointerId)},{signal});function updateDrag(){frame=0;if(!drag||!pending)return;const e=pending;pending=null;if(!drag.ghost){drag.ghost=picture(L.symbols[drag.x]);drag.ghost.className='drag-ghost';main.append(drag.ghost);drag.b.classList.add('drag-source')}const box=main.getBoundingClientRect(),scale=box.width/main.offsetWidth||1;drag.ghost.style.transform=`translate3d(${(e.clientX-box.left)/scale}px,${(e.clientY-box.top)/scale}px,0) translate(-50%,-65%)`;const i=hit(e);setTarget(i>=0&&L.givens[i]<0?i:-1)}
tray.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;if(!drag.moved&&Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)<7)return;drag.moved=true;pending={clientX:e.clientX,clientY:e.clientY};if(!frame)frame=requestAnimationFrame(updateDrag)},{signal});tray.addEventListener('pointerup',e=>{if(!drag||drag.id!==e.pointerId)return;const moved=!!drag.moved,x=drag.x,i=hit(e);cancelDrag();if(moved){suppressUntil=performance.now()+400;if(i>=0&&L.givens[i]<0)attempt(i,x)}},{signal});tray.addEventListener('pointercancel',e=>{if(drag?.id===e.pointerId){suppressUntil=performance.now()+400;cancelDrag()}},{signal});tray.addEventListener('lostpointercapture',e=>{if(drag?.id===e.pointerId)cancelDrag()},{signal});main.ownerDocument.addEventListener('visibilitychange',()=>{if(document.hidden)cancelDrag()},{signal});main.ownerDocument.defaultView.addEventListener('blur',cancelDrag,{signal});
function motion(im,i){animations.get(i)?.cancel();if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;let a=im.animate([{transform:'translateY(-9px) scale(.90)',opacity:.6},{transform:'translateY(2px) scale(1.05)',opacity:1,offset:.67},{transform:'translateY(0) scale(1)',opacity:1}],{duration:135,easing:'cubic-bezier(.22,.7,.32,1)'});animations.set(i,a);a.onfinish=a.oncancel=()=>{if(animations.get(i)===a)animations.delete(i)}}function clearAnimations(){for(const a of animations.values())a.cancel();animations.clear()}
return {draw(s,n,k,m,storage,canUndo){state=s;for(let i=0;i<cells.length;i++){let {b,im}=cells[i],x=s.cells[i];if(previous[i]!==x){animations.get(i)?.cancel();animations.delete(i);im.hidden=x<0;if(x>=0){im.src=assetURL('assets/'+L.symbols[x]);im.alt=L.labels[x];if(previous.length&&L.givens[i]<0)motion(im,i)}b.setAttribute('aria-label',`صف ${Math.floor(i/6)+1} عمود ${i%6+1}${x>=0?'، '+L.labels[x]: '، فارغ'}${L.givens[i]>=0?'، ثابت':''}`)}if(lastWon!==s.won)b.disabled=s.won}if(lastWon!==s.won)symbols.forEach(b=>b.disabled=s.won);lastWon=s.won;previous=s.cells.slice();if(s.won){sel=-1;shape=-1;cancelDrag()}board.dataset.won=String(s.won);main.dataset.solved=String(s.won);count.textContent=`${s.cells.filter(x=>x>=0).length} من 36`;status.textContent=n||'اختر خانة ثم شكلًا، أو اسحب الشكل إليها.';status.className=k;save.textContent=storage;buttons.mute.textContent=m?'صامت':'صوت';buttons.mute.setAttribute('aria-pressed',String(!m));buttons.undo.disabled=!canUndo;buttons.hint.disabled=s.won;highlight()},reset(){sel=-1;shape=-1;cancelDrag();clearAnimations()},cancelInteraction(){cancelDrag();clearAnimations()},dispose(){cancelDrag();clearAnimations()}}}

  const main=document.querySelector('main');
  const model=window.Engine;
  let view,mode,controller,choices,feedback;
  signal.addEventListener('abort',()=>controller?.abort(),{once:true});
  function build(nextMode){
   view?.dispose?.();controller?.abort();main.replaceChildren();controller=new AbortController();mode=nextMode;
   const activeSignal=controller.signal;
   choices=$('div','expert-choices');choices.setAttribute('role','group');choices.setAttribute('aria-label','اختر التحدي قبل اللعب');
   for(const [id,label] of [['classic','التحدي الأصلي'],['expert','المحترفون']]){const b=$('button','',label);b.type='button';b.dataset.challenge=id;b.setAttribute('aria-pressed',String(mode===id));b.addEventListener('click',()=>send({type:'challenge',mode:id}),{signal:activeSignal});choices.append(b);}
   main.append(choices);
   view=mount(main,mode==='expert'?{...level,...level.expert}:level,{
    action:command=>send({type:'source',command}),hint:()=>send({type:'hint'}),reset:()=>send({type:'reset'}),undo:()=>send({type:'undo'}),mute:()=>{}
   },activeSignal);
   feedback=document.getElementById('status');
  }
  return {
   setState(raw,action,error){
    const state=model.snapshot(raw);
    if(!view||mode!==state.mode)build(state.mode);
    if(action.type==='reset'||action.type==='undo')view.reset?.();
    const won=model.won(raw);
    choices.hidden=state.started||won;
    const kind=won?'success':error?'error':action.type==='hint'?'hint':'interact';
    view.draw(state,won?'أحسنت! اكتمل التحدي.':error||(action.type==='hint'?model.hint(raw):action.engineMessage||''),kind,true,'',raw.actions.some(a=>a.type==='source'));
    feedback.dataset.phase=kind;
   },
   dispose(){view?.dispose?.();controller?.abort();main.replaceChildren();view=undefined;}
  };
}
