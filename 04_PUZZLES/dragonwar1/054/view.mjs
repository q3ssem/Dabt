
import level from './definition.mjs';

export function createView({window,document,scope,signal,send,assetBase}) {
function mount(root,dispatch,opts){let e,guess=false,selected=1,dragCoin=null,suppressClick=false;const b=(id,t)=>`<button id="${id}">${t}</button>`;let refs;function init(x){e=x;guess=true;root.innerHTML=`<div class="counter">الوزنات المتبقية: ${e.l.budget-e.history.length} · الاحتمالات: ${e.candidates.length}</div><div class="scale"><img class="pillar" src="${assetBase}assets/pillar.png" alt=""><img class="beam" style="transform:rotate(${e.result*-7}deg)" src="${assetBase}assets/beam.png" alt=""><div class="pan left" style="transform:translateY(${e.result*16}px)" aria-label="الكفة اليسرى">${e.places.map((p,i)=>p==='L'?`<span>${i+1}</span>`:'').join('')}</div><div class="pan right" style="transform:translateY(${-e.result*16}px)" aria-label="الكفة اليمنى">${e.places.map((p,i)=>p==='R'?`<span>${i+1}</span>`:'').join('')}</div></div><p class="counter">المس القطعة: صينية ← يسار ← يمين</p><div class="coins">${e.places.map((p,i)=>`<button class="coin" data-i="${i+1}" data-place="${p}" aria-label="قطعة ${i+1} ${p==='T'?'صينية':p==='L'?'يسار':'يمين'}">${i+1}</button>`).join('')}</div><div class="actions">${b('weigh','زِن')}${b('identify','تحديد المزيفة')}</div>${guess?`<div class="actions"><select id="pick" aria-label="رقم القطعة" style="min-height:44px;flex:1;font:inherit">${e.places.map((_,i)=>`<option value="${i+1}" ${selected===i+1?'selected':''}>${i+1}</option>`).join('')}</select>${b('heavy','أثقل')}${b('light','أخف')}</div>`:''}<div class="history">${e.history.map((h,i)=>`وزنة ${i+1}: يسار ${h.p.map((p,j)=>p==='L'?j+1:null).filter(Boolean).join('،')} | يمين ${h.p.map((p,j)=>p==='R'?j+1:null).filter(Boolean).join('،')} — ${h.r===0?'تعادل':h.r>0?'اليسار أثقل':'اليمين أثقل'}`).join('<br>')}</div>`;refs={counter:root.querySelector('.counter'),beam:root.querySelector('.beam'),left:root.querySelector('.pan.left'),right:root.querySelector('.pan.right'),coins:[...root.querySelectorAll('.coin')],pick:root.querySelector('#pick'),history:root.querySelector('.history'),controls:[...root.querySelectorAll('button,select')]};
 refs.guess=refs.pick.parentElement;
 refs.pan=[refs.left,refs.right].map(p=>{p.replaceChildren();return x.places.map((_,i)=>{const span=p.ownerDocument.createElement('span');span.textContent=String(i+1);span.dataset.weight=String(i+1);p.append(span);return span})});
 refs.history.replaceChildren();refs.lines=Array.from({length:x.l.budget},(_,i)=>{const span=root.ownerDocument.createElement('span'),br=root.ownerDocument.createElement('br');refs.history.append(span,br);return {span,br}});
 guess=false}
 const prop=(el,k,v)=>{if(el[k]!==v)el[k]=v};const attr=(el,k,v)=>{if(el.getAttribute(k)!==v)el.setAttribute(k,v)};
 function render(x){if(!refs)init(x);if(e&&e!==x){guess=false;selected=1}e=x;
 prop(refs.counter,'textContent',`الوزنات المتبقية: ${e.l.budget-e.history.length} · الاحتمالات: ${e.candidates.length}`);
 prop(refs.beam.style,'transform',`rotate(${e.result*-7}deg)`);prop(refs.left.style,'transform',`translateY(${e.result*16}px)`);prop(refs.right.style,'transform',`translateY(${-e.result*16}px)`);
 refs.coins.forEach((b,i)=>{const p=e.places[i];attr(b,'data-place',p);attr(b,'aria-label',`قطعة ${i+1} ${p==='T'?'صينية':p==='L'?'يسار':'يمين'}`);refs.pan.forEach((spans,j)=>prop(spans[i].style,'display',p===(j===0?'L':'R')?'':'none'))});
 prop(refs.guess.style,'display',guess?'':'none');prop(refs.pick,'value',String(selected));
 refs.lines.forEach(({span,br},i)=>{const h=e.history[i];prop(span.style,'display',h?'':'none');prop(br.style,'display',h&&i<e.history.length-1?'':'none');if(h)prop(span,'textContent',`وزنة ${i+1}: يسار ${h.p.map((p,j)=>p==='L'?j+1:null).filter(Boolean).join('،')} | يمين ${h.p.map((p,j)=>p==='R'?j+1:null).filter(Boolean).join('،')} — ${h.r===0?'تعادل':h.r>0?'اليسار أثقل':'اليمين أثقل'}`)});
 refs.controls.forEach(n=>prop(n,'disabled',e.solved))}
 root.addEventListener('click',ev=>{if(suppressClick){suppressClick=false;if(ev.detail!==0)return}let t=ev.target.closest('button');if(!t||t.disabled||e.solved)return;if(t.dataset.i){let i=+t.dataset.i;dispatch({type:'place',i,p:{T:'L',L:'R',R:'T'}[e.places[i-1]]})}else if(t.id==='weigh')dispatch({type:'weigh'});else if(t.id==='identify'){guess=!guess;render(e)}else if(t.id==='heavy'||t.id==='light'){selected=+root.querySelector('#pick').value;dispatch({type:'guess',i:selected,s:t.id==='heavy'?1:-1})}},opts);root.addEventListener('pointerdown',ev=>{suppressClick=false;let b=ev.target.closest('.coin');if(b&&!e.solved&&!dragCoin)dragCoin={i:+b.dataset.i,x:ev.clientX,y:ev.clientY,id:ev.pointerId}},opts);window.addEventListener('pointercancel',ev=>{if(dragCoin?.id===ev.pointerId){dragCoin=null;suppressClick=false}},opts);window.addEventListener('pointerup',ev=>{if(!dragCoin||dragCoin.id!==ev.pointerId)return;let d=dragCoin;dragCoin=null;if(Math.hypot(ev.clientX-d.x,ev.clientY-d.y)<14)return;let target=document.elementFromPoint(ev.clientX,ev.clientY),pan=target?.closest('.pan'),tray=target?.closest('.coins');if(!root.contains(target)||(!pan&&!tray))return;suppressClick=true;dispatch({type:'place',i:d.i,p:pan?(pan.classList.contains('left')?'L':'R'):'T'})},opts);return {render,reset(){dragCoin=null;suppressClick=false;guess=false;selected=1},dispose(){dragCoin=null;refs=undefined;e=undefined}}}

  const board=document.getElementById('board');
  const feedback=document.getElementById('status');
  const model=window.Engine;
  const view=mount(board,command=>send({type:'source',command}),{signal});
  for(const type of ['hint','reset'])scope.listen(document.getElementById(type),'click',()=>send({type}));
  return {
    setState(raw,action,error) {
      if(action.type==='reset')view.reset();
      const state=model.snapshot(raw);
      for(const animation of board.getAnimations({subtree:true}))animation.cancel();
      view.render(state);
      feedback.textContent=state.solved?'أحسنت!':error||(action.type==='hint'?model.hint(raw):action.engineMessage||'');
      feedback.dataset.phase=state.solved?'success':error?'error':action.type==='hint'?'hint':'interact';
    },
    dispose(){for(const animation of board.getAnimations({subtree:true}))animation.cancel();view.dispose?.();board.replaceChildren();}
  };
}
