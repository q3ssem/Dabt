
import level from './definition.mjs';

export function createView({window,document,scope,signal,send,assetBase}) {
function mount(root,l,s,act){root.innerHTML=`<div class="dragon"><img src="${assetBase}assets/dragon_head.png" alt="التنين"><div>المس البيضة ذات الرقم الذي تريد أخذه من كومة واحدة.<br>من يأخذ الأخيرة يفوز.</div></div>${s.piles.map((n,i)=>`<section class="pile"><b>الكومة ${i+1} — ${n} بيضات · الحد ${l.limits[i]}</b><div class="scales">${Array.from({length:n},(_,k)=>k<l.limits[i]?`<button class="scale-action" data-pile="${i}" data-count="${k+1}" aria-label="خذ ${k+1} من الكومة ${i+1}" ${s.status!=='playing'?'disabled':''}><img src="${assetBase}assets/dragon-egg-astra2.png" alt=""><span>${k+1}</span></button>`:`<img src="${assetBase}assets/dragon-egg-astra2.png" alt="">`).join('')}</div></section>`).join('')}`;root.querySelectorAll('[data-pile]').forEach(b=>b.addEventListener('click',()=>act({type:'take',pile:+b.dataset.pile,count:+b.dataset.count}),{signal}));}
  const prop=(e,k,v)=>{if(e[k]!==v)e[k]=v};let refs;
function draw(root,l,s,act){if(!refs){mount(root,l,{...s,piles:l.piles,status:'playing'},act);refs=[...root.querySelectorAll('.pile')].map(p=>({heading:p.querySelector('b'),eggs:[...p.querySelector('.scales').children]}))}refs.forEach((r,i)=>{const n=s.piles[i];prop(r.heading,'textContent',`الكومة ${i+1} — ${n} بيضات · الحد ${l.limits[i]}`);r.eggs.forEach((e,k)=>{prop(e.style,'display',k<n?'':'none');if(e.tagName==='BUTTON')prop(e,'disabled',s.status!=='playing'||k>=n)})})}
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
