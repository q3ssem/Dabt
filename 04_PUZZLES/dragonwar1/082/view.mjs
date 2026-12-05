
import level from './definition.mjs';

export function createView({window,document,scope,signal,send,assetBase}) {
function draw(root,l,s,act){root.innerHTML=`<div class="dragon"><img src="${assetBase}assets/dragon_head.png" alt="التنين"><div>المس البيضة ذات الرقم الذي تريد أخذه من كومة واحدة.<br>من يأخذ الأخيرة يفوز.</div></div>${s.piles.map((n,i)=>`<section class="pile"><b>الكومة ${i+1} — ${n} بيضات · الحد ${l.limits[i]}</b><div class="scales">${Array.from({length:n},(_,k)=>k<l.limits[i]?`<button class="scale-action" data-pile="${i}" data-count="${k+1}" aria-label="خذ ${k+1} من الكومة ${i+1}" ${s.status!=='playing'?'disabled':''}><img src="${assetBase}assets/dragon-egg-astra2.png" alt=""><span>${k+1}</span></button>`:`<img src="${assetBase}assets/dragon-egg-astra2.png" alt="">`).join('')}</div></section>`).join('')}`;root.querySelectorAll('[data-pile]').forEach(b=>b.onclick=()=>act({type:'take',pile:+b.dataset.pile,count:+b.dataset.count}));}
  const model=window.Engine;
  const board=document.getElementById('board');
  const message=document.getElementById('msg');
  for(const type of ['hint','reset'])scope.listen(document.getElementById(type),'click',()=>send({type}));
  return {
    setState(raw,action,error){
      const state=model.snapshot(raw);
      const won=model.won(raw);
      draw(board,level,state,send);
      const kind=won?'success':error||['error','lost'].includes(state.status)&&action.type!=='hint'?'error':action.type==='hint'?'hint':'interact';
      message.textContent=won?'أحسنت! نجحت في التحدي.':error||(kind==='hint'?model.hint(raw):kind==='error'?'راجع ترتيب المحاولة.':'');
      message.dataset.state=message.dataset.phase=kind;
    },
    dispose(){for(const effect of board.getAnimations({subtree:true}))effect.cancel();board.replaceChildren();}
  };
}
