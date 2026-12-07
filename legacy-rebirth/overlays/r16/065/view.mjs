
import level from './definition.mjs';

export function createView({window,document,scope,signal,send,assetBase}) {
function mount(el,L,s,act){let sky=new Set(L.sky.map(([x,y])=>y*7+x));el.innerHTML=`<div class="sky grid" aria-label="نجوم السماء">${Array.from({length:35},(_,i)=>`<div>${sky.has(i)?`<img src="${assetBase}assets/star_gold.png">`:''}</div>`).join('')}</div><div class="shore">خط الشاطئ — مرآة الماء</div><div class="water grid" aria-label="انعكاس النجوم في الماء">${Array.from({length:35},(_,i)=>`<button data-cell="${i}" aria-label="الصف ${Math.floor(i/7)+1}، العمود ${i%7+1}" aria-pressed="${s.marks.includes(i)}" class="${s.fixed.includes(i)?'fixed':''}" ${s.fixed.includes(i)||el.closest('main').dataset.solved==='true'?'disabled':''}>${s.marks.includes(i)?`<img src="${assetBase}assets/star_gold_reflected.png">`:''}</button>`).join('')}</div><p class="sub">النجوم في الماء: ${s.marks.length} / ${s.count} — المس الخانة لإضافة أو إزالة نجمة.</p>`;el.querySelectorAll('[data-cell]').forEach(b=>b.addEventListener('click',()=>act({type:'cell',i:+b.dataset.cell}),{signal}))}
  const prop=(e,k,v)=>{if(e[k]!==v)e[k]=v};let refs;
function draw(el,L,s,act,won){if(!refs){mount(el,L,s,act);refs={cells:[...el.querySelectorAll('[data-cell]')].map(b=>{let im=b.querySelector('img');if(!im){im=b.ownerDocument.createElement('img');im.src=assetBase+'assets/star_gold_reflected.png';b.append(im)}return {b,im}}),status:el.querySelector('.sub')}}refs.cells.forEach(({b,im},i)=>{const active=s.marks.includes(i);if(b.getAttribute('aria-pressed')!==String(active))b.setAttribute('aria-pressed',String(active));prop(b,'disabled',won||s.fixed.includes(i));prop(im.style,'display',active?'':'none')});prop(refs.status,'textContent',`النجوم في الماء: ${s.marks.length} / ${s.count} — المس الخانة لإضافة أو إزالة نجمة.`)}
  const model=window.Engine;
  const board=document.getElementById('board');
  const feedback=document.getElementById('msg');
  for(const type of ['hint','reset'])scope.listen(document.getElementById(type),'click',()=>send({type}));
  return {
    setState(raw,action,error) {
      const state=model.snapshot(raw);
      const won=model.won(raw);
      for(const animation of board.getAnimations({subtree:true}))animation.cancel();
      draw(board,level,state,send,won);
      const invalid=!won&&action.type!=='hint'&&(state.marks.length>=state.count);
      const kind=won?'success':error||invalid?'error':action.type==='hint'?'hint':'interact';
      feedback.textContent=won?'أحسنت! اكتمل التحدي.':error||(action.type==='hint'?model.hint(raw):invalid?'الانعكاس غير مطابق؛ راجع المسافات.':'');
      feedback.dataset.kind=feedback.dataset.phase=kind;
    },
    dispose(){for(const animation of board.getAnimations({subtree:true}))animation.cancel();board.replaceChildren();}
  };

}
