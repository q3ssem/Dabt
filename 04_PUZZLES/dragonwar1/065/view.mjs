
import level from './definition.mjs';

export function createView({window,document,scope,signal,send,assetBase}) {
function draw(el,L,s,act){let sky=new Set(L.sky.map(([x,y])=>y*7+x));el.innerHTML=`<div class="sky grid" aria-label="نجوم السماء">${Array.from({length:35},(_,i)=>`<div>${sky.has(i)?`<img src="${assetBase}assets/star_gold.png">`:''}</div>`).join('')}</div><div class="shore">خط الشاطئ — مرآة الماء</div><div class="water grid" aria-label="انعكاس النجوم في الماء">${Array.from({length:35},(_,i)=>`<button data-cell="${i}" aria-label="الصف ${Math.floor(i/7)+1}، العمود ${i%7+1}" aria-pressed="${s.marks.includes(i)}" class="${s.fixed.includes(i)?'fixed':''}" ${s.fixed.includes(i)||el.closest('main').dataset.solved==='true'?'disabled':''}>${s.marks.includes(i)?`<img src="${assetBase}assets/star_gold_reflected.png">`:''}</button>`).join('')}</div><p class="sub">النجوم في الماء: ${s.marks.length} / ${s.count} — المس الخانة لإضافة أو إزالة نجمة.</p>`;el.querySelectorAll('[data-cell]').forEach(b=>b.onclick=()=>act({type:'cell',i:+b.dataset.cell}))}
  const model=window.Engine;
  const board=document.getElementById('board');
  const feedback=document.getElementById('msg');
  for(const type of ['hint','reset'])scope.listen(document.getElementById(type),'click',()=>send({type}));
  return {
    setState(raw,action,error) {
      const state=model.snapshot(raw);
      const won=model.won(raw);
      for(const animation of board.getAnimations({subtree:true}))animation.cancel();
      draw(board,level,state,send);
      const invalid=!won&&action.type!=='hint'&&(state.marks.length>=state.count);
      const kind=won?'success':error||invalid?'error':action.type==='hint'?'hint':'interact';
      feedback.textContent=won?'أحسنت! اكتمل التحدي.':error||(action.type==='hint'?model.hint(raw):invalid?'الانعكاس غير مطابق؛ راجع المسافات.':'');
      feedback.dataset.kind=feedback.dataset.phase=kind;
    },
    dispose(){for(const animation of board.getAnimations({subtree:true}))animation.cancel();board.replaceChildren();}
  };

}
