import {check} from './engine.js';
import level from './definition.mjs';

export function createView({window,document,scope,send,assetBase}) {
const review=check;
function mount(root,l,s,win){let html='<p class="instruction">أكملي انعكاس اللوحة يمين المحور. الخانات المجهولة مخفية، والأرقام تحدد عدد الجواهر البنفسجية في الصفوف والأعمدة.</p><div class="mirror"><div class="mirror-label">الأصل</div><div></div><div class="mirror-label">الانعكاس</div><div></div><div class="mirror-grid">';for(let r=0;r<l.rows;r++){for(let c=0;c<l.half;c++){const v=l.given[r*l.half+c];html+=v===null?'<span class="tile unknown">؟</span>':`<span class="tile"><img src="${assetBase}assets/${v?'purple_gem_tile':'cream_mirror_tile'}.png" alt="${v?'جوهرة':'مرآة'}"></span>`;}html+='<span class="axis"></span>';for(let c=0;c<l.half;c++){const i=r*l.half+c,v=s.cells[i];html+=`<button class="tile" data-act="flip" data-i="${i}" aria-label="صف ${r+1} عمود ${c+1}" aria-pressed="${!!v}" ${win?'disabled':''}><img src="${assetBase}assets/${v?'purple_gem_tile':'cream_mirror_tile'}.png" alt=""></button>`;}html+=`<b class="count">${l.rowCounts[r]}</b>`;}html+='<span></span><span></span><span></span><span></span>'+l.colCounts.map(n=>`<b class="count">${n}</b>`).join('')+'<span></span></div></div><button class="check" data-act="check" '+(win?'disabled':'')+'>تحقق من الانعكاس</button>';root.innerHTML=html;}

 const prop=(e,k,v)=>{if(e[k]!==v)e[k]=v};const attr=(e,k,v)=>{if(e.getAttribute(k)!==v)e.setAttribute(k,v)};let refs;
 function render(root,l,s,win){if(!refs){mount(root,l,s,win);refs={cells:[...root.querySelectorAll('[data-act=flip]')],check:root.querySelector('[data-act=check]')}}refs.cells.forEach((b,i)=>{const val=s.cells[i];attr(b,'aria-pressed',String(!!val));prop(b,'disabled',win);attr(b.querySelector('img'),'src',assetBase+'assets/'+(val?'purple_gem_tile':'cream_mirror_tile')+'.png')});prop(refs.check,'disabled',win)}
  const model=window.Engine;
  const game=document.getElementById('game');
  const feedback=document.getElementById('feedback');
  document.querySelector('h1').textContent=level.title;
  document.getElementById('leader').textContent=level.leader;
  let chosen=-1;
  let current;
  const paint=()=>render(game,level,current.state,current.won,chosen);
  scope.listen(game,'click',event=>{
    const button=event.target.closest('[data-act]');
    if(!button||current.won)return;
    const {act,i}=button.dataset;
    const index=Number(i);
    if(act==='choose'){chosen=index;paint();return;}
    if(act==='assign'){
      if(chosen<0)return;
      const piece=chosen;
      chosen=-1;
      send({type:act,i:piece,value:index});
      return;
    }
    send({type:act,i:index});
  });
  for(const type of ['hint','reset'])scope.listen(document.getElementById(type),'click',()=>send({type}));
  return {
    setState(raw,action,error) {
      const prior=current?.state;
      current=model.snapshot(raw);
      if(action.type==='reset')chosen=-1;
      for(const animation of game.getAnimations({subtree:true}))animation.cancel();
      paint();
      const invalid=action.type==='check'&&!current.won;
      feedback.textContent=current.won?'أحسنت! اكتمل التحدي.':error||
        (action.type==='hint'?model.hint(raw):invalid?'راجع: '+review(current.state,level).join('، '):'');
      feedback.dataset.phase=feedback.dataset.kind=current.won?'success':error||invalid?'error':action.type==='hint'?'hint':'interact';
      // A committed tile flip, not a boat move. Leave the hit target stationary
      // and never animate during restore, an invalid action or reduced motion.
      if(action.type==='flip'&&!error&&prior&&prior.cells[action.i]!==current.state.cells[action.i]){
        const doc=game.ownerDocument;
        if(!doc.hidden&&doc.documentElement.dataset.motion!=='reduce'&&
           !doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)').matches){
          const img=refs.cells[action.i]?.querySelector('img');
          img?.animate?.([{transform:'scaleX(.84)'},{transform:'scaleX(1)'}],
            {duration:115,easing:'cubic-bezier(.2,.75,.3,1)'});
        }
      }
    },
    dispose(){for(const animation of game.getAnimations({subtree:true}))animation.cancel();game.replaceChildren();}
  };
}
