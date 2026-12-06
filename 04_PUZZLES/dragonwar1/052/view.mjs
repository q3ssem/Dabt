import {check} from './engine.js';
import level from './definition.mjs';

export function createView({window,document,scope,send,assetBase}) {
const review=check;
const fruitIcon=i=>`<i class=fruit-icon style="background-position:${[0,50,100][i]}% 0" aria-hidden=true></i>`;const num=['١','٢','٣','٤','٥'];function render(root,l,s,win,chosen){let html='<p class="instruction">خمسة صناديق مرتبة من اليسار إلى اليمين، وخمسة محتويات مختلفة. كل الملصقات خاطئة. افحصي العينتين ثم عيّني المحتوى الحقيقي لكل صندوق.</p><div class="clues">'+l.adjacent.map(([a,b])=>`<div>صندوق «${l.types[b]}» يقع يمين «${l.types[a]}» مباشرة.</div>`).join('')+'</div><div class="crates">';for(let i=0;i<5;i++){let sample=Object.hasOwn(l.samples,i);html+=`<div class="crate ${chosen===i?'chosen':''}"><button data-act="choose" data-i="${i}" aria-label="صندوق ${i+1}" ${win?'disabled':''}><img src="${assetBase}assets/wooden_crate_closed.png" alt=""><span>${num[i]} · ${l.types[i]}</span><strong>${s.assign[i]<0?'المحتوى؟':`<span class=fruit-pair>${l.sets[s.assign[i]].map(fruitIcon).join('')}</span><span>${l.types[s.assign[i]]}</span>`}</strong></button>${sample?`<button class="sample" data-act="sample" data-i="${i}" ${s.seen.includes(i)||win?'disabled':''}>${s.seen.includes(i)?`<span class=sample-fruit>${fruitIcon(l.samples[i])} عينة: ${l.fruit[l.samples[i]]}</span>`:'افحصي عينة'}</button>`:''}</div>`;}html+='</div><div class="choices" aria-label="تعيين المحتوى">'+l.types.map((x,i)=>`<button data-act="assign" data-i="${i}" ${chosen<0||win?'disabled':''}><span class=fruit-pair>${l.sets[i].map(fruitIcon).join('')}</span>${x}</button>`).join('')+'</div><button data-act="check" class="check" '+(win?'disabled':'')+'>تحقق من التصنيف</button>';root.innerHTML=html;}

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
  let lastHint='';scope.listen(feedback,'click',()=>{if(feedback.dataset.kind==='hint'){lastHint='';feedback.textContent='';feedback.dataset.kind=feedback.dataset.phase='interact'}});
  return {
    setState(raw,action,error) {
      const prior=current?.state;
      current=model.snapshot(raw);
      if(action.type==='reset')chosen=-1;
      for(const animation of game.getAnimations({subtree:true}))animation.cancel();
      paint();
      const invalid=action.type==='check'&&!current.won;
      if(action.type==='hint')lastHint=model.hint(raw);if(action.type==='reset'||current.won)lastHint='';/* ISS-010: a hint stays until the player dismisses it (tap) or resets */
      feedback.textContent=current.won?'أحسنت! اكتمل التحدي.':error||(invalid?'راجع: '+review(current.state,level).join('، '):lastHint);
      feedback.dataset.phase=feedback.dataset.kind=current.won?'success':error||invalid?'error':lastHint?'hint':'interact';
      if(action.type==='sail'&&prior?.side!==current.state.side&&!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const boat=game.querySelector('.raft');
        boat?.animate([{transform:`translateX(${current.state.side ? -42 : 42}px)`},{transform:'translateX(0)'}],{duration:280,easing:'ease-out'});
      }
    },
    dispose(){for(const animation of game.getAnimations({subtree:true}))animation.cancel();game.replaceChildren();}
  };
}
