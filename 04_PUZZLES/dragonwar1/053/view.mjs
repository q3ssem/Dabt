import {renderStable} from '../runtime.mjs';

import level from './definition.mjs';

export function createView({window,document,scope,send,assetBase}) {
let lastSide=null,lastSelected=[],lastTrips=0;
const review=()=>[];function render(root,l,s,win){let crossing=lastSide!==null&&lastSide!==s.side&&s.trips>lastTrips&&!matchMedia('(prefers-reduced-motion:reduce)').matches,cargo=crossing?lastSelected:s.selected;let html='<p class="instruction">انقلي الجميع مع ورد. اختاري عنصرًا أو عنصرين من ضفة القارب ثم المسِي القارب للعبور. يمكن العبور فارغًا.</p><div class="conflicts">'+l.conflicts.map(([a,b])=>`<span>${l.labels[a]} + ${l.labels[b]}</span>`).join('')+'</div><p class="small">لا تتركي أي زوج أعلاه دون ورد.</p><div class="river '+(crossing?'traveling':'')+'"><div class="bank left" aria-label="ضفة البداية">';for(let side=0;side<2;side++){if(side)html+='<div class="bank right" aria-label="ضفة الوصول">';for(let i=0;i<l.items.length;i++){const visible=(s.mask>>i&1)===side;const sel=s.selected.includes(i);html+=`<button class="animal ${sel?'loaded':''} ${crossing&&cargo.includes(i)?'arriving':''}" data-act="select" data-i="${i}" style="${visible?'':'display:none;'}" aria-pressed="${sel}" ${win?'disabled':''}><img src="${assetBase}assets/${l.items[i]}.webp" alt=""><span>${l.labels[i]}</span></button>`;}html+='</div>';}html+=`<button class="raft ${s.side?'east':'west'} ${crossing?(s.side?'sailing-east':'sailing-west'):''}" data-act="sail" aria-label="اعبر بالقارب" ${win?'disabled':''}><img class="boat" src="${assetBase}assets/raft.webp" alt=""><img class="captain" src="${assetBase}assets/seated.webp" alt="ورد">${l.items.map((name,i)=>{const j=cargo.indexOf(i);return `<img class="cargo c${Math.max(0,j)} ${crossing?'transit':''}" src="${assetBase}assets/${name}.webp" alt="${l.labels[i]}" style="${j>=0?'':'display:none;'}">`}).join('')}<span>اعبري</span></button></div><p class="small">الرحلات: ${s.trips} · الحمولة: ${s.selected.length}/${l.capacity}</p>`;renderStable(root,stage=>{stage.innerHTML=html});const raft=root.querySelector('.raft');raft.onanimationend=null;if(crossing){root.querySelector('.river').setAttribute('aria-busy','true');root.querySelectorAll('.river button').forEach(b=>b.disabled=true);raft.onanimationend=()=>{root.querySelector('.river')?.classList.remove('traveling');root.querySelector('.river')?.setAttribute('aria-busy','false');if(!win)root.querySelectorAll('.river button').forEach(b=>b.disabled=false)};}lastTrips=s.trips;lastSide=s.side;lastSelected=[...s.selected];}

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
      if(action.type==='sail'&&prior?.side!==current.state.side&&!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const boat=game.querySelector('.raft');
        boat?.animate([{transform:`translateX(${current.state.side ? -42 : 42}px)`},{transform:'translateX(0)'}],{duration:280,easing:'ease-out'});
      }
    },
    dispose(){for(const animation of game.getAnimations({subtree:true}))animation.cancel();game.replaceChildren();}
  };
}
