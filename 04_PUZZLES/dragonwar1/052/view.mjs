import {check} from './engine.js';
import level from './definition.mjs';

export function createView({window,document,scope,send,assetURL}) {
const review=check;
const fruitIcon=i=>`<i class=fruit-icon data-fruit="${i}" aria-hidden=true></i>`;const num=['١','٢','٣','٤','٥'];function mount(root,l,s,win,chosen){let html='<p class="instruction">خمسة صناديق مرتبة من اليسار إلى اليمين، وخمسة محتويات مختلفة. كل الملصقات خاطئة. افحصي العينتين ثم عيّني المحتوى الحقيقي لكل صندوق.</p><div class="clues">'+l.adjacent.map(([a,b])=>`<div>صندوق «${l.types[b]}» يقع يمين «${l.types[a]}» مباشرة.</div>`).join('')+'</div><div class="crates">';for(let i=0;i<5;i++){let sample=Object.hasOwn(l.samples,i);html+=`<div class="crate ${chosen===i?'chosen':''}"><button data-act="choose" data-i="${i}" aria-label="صندوق ${i+1}" ${win?'disabled':''}><img src="${assetURL('assets/optimized-wooden_crate_closed.webp')}" alt=""><span>${num[i]} · ${l.types[i]}</span><strong>${s.assign[i]<0?'المحتوى؟':`<span class=fruit-pair>${l.sets[s.assign[i]].map(fruitIcon).join('')}</span><span>${l.types[s.assign[i]]}</span>`}</strong></button>${sample?`<button class="sample" data-act="sample" data-i="${i}" ${s.seen.includes(i)||win?'disabled':''}>${s.seen.includes(i)?`<span class=sample-fruit>${fruitIcon(l.samples[i])} عينة: ${l.fruit[l.samples[i]]}</span>`:'افحصي عينة'}</button>`:''}</div>`;}html+='</div><div class="choices" aria-label="تعيين المحتوى">'+l.types.map((x,i)=>`<button data-act="assign" data-i="${i}" ${chosen<0||win?'disabled':''}><span class=fruit-pair>${l.sets[i].map(fruitIcon).join('')}</span>${x}</button>`).join('')+'</div><button data-act="check" class="check" '+(win?'disabled':'')+'>تحقق من التصنيف</button>';root.innerHTML=html;}

 const prop=(e,k,v)=>{if(e[k]!==v)e[k]=v};const attr=(e,k,v)=>{if(e.getAttribute(k)!==v)e.setAttribute(k,v)};let refs;
 function render(root,l,s,win,chosen){
  if(!refs){mount(root,l,{...s,assign:Array(5).fill(-1),seen:[]},false,-1);
   const crates=[...root.querySelectorAll('.crate')].map((c,i)=>{
    const b=c.querySelector('[data-act=choose]'),strong=b.querySelector('strong'),doc=b.ownerDocument;
    strong.replaceChildren();const blank=doc.createTextNode('المحتوى؟'),pair=doc.createElement('span'),label=doc.createElement('span');pair.className='fruit-pair';
    const icons=Array.from({length:2},()=>{const icon=doc.createElement('i');icon.className='fruit-icon';icon.setAttribute('aria-hidden','true');pair.append(icon);return icon});strong.append(blank,pair,label);
    const sample=c.querySelector('[data-act=sample]');let sampleLabel,sampleBlank;
    if(sample){sampleBlank=sample.firstChild;sampleLabel=doc.createElement('span');sampleLabel.className='sample-fruit';sampleLabel.innerHTML=fruitIcon(l.samples[i])+' عينة: '+l.fruit[l.samples[i]];sample.append(sampleLabel)}
    return {c,b,blank,pair,label,icons,sample,sampleLabel,sampleBlank}
   });refs={crates,choices:[...root.querySelectorAll('[data-act=assign]')],check:root.querySelector('[data-act=check]')}
  }
  refs.crates.forEach((r,i)=>{const a=s.assign[i],empty=a<0;r.c.classList.toggle('chosen',chosen===i);prop(r.b,'disabled',win);attr(r.b,'aria-pressed',String(chosen===i&&!win));prop(r.blank,'nodeValue',empty?'المحتوى؟':'');prop(r.pair.style,'display',empty?'none':'');prop(r.label.style,'display',empty?'none':'');if(!empty){const set=l.sets[a];prop(r.label,'textContent',l.types[a]);r.icons.forEach((icon,j)=>{prop(icon.style,'display',j<set.length?'':'none');if(j<set.length)attr(icon,'data-fruit',String(set[j]))})}if(r.sample){const seen=s.seen.includes(i);prop(r.sample,'disabled',seen||win);prop(r.sampleBlank,'nodeValue',seen?'':'افحصي عينة');prop(r.sampleLabel.style,'display',seen?'':'none')}});
  refs.choices.forEach(b=>prop(b,'disabled',chosen<0||win));prop(refs.check,'disabled',win)
 }
  // W01 R08 authored motion on the protected engine's persistent DOM.
  const motionAllowed=()=>!document.hidden&&game.ownerDocument.documentElement.dataset.motion!=='reduce'&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
function animateNode(node,frames,options){if(!motionAllowed()||!node)return;node.getAnimations().forEach(a=>a.cancel());node.animate(frames,options);}
// Presentation only: a fruit drops into place, compresses on contact and settles.
function settle(node,delay=0){animateNode(node,[{transform:'translateY(-16px) rotate(-9deg)',opacity:.2,offset:0},{transform:'translateY(0) scale(1.10,.88)',opacity:1,offset:.58},{transform:'translateY(-3px) scale(.96,1.05)',offset:.78},{transform:'none',opacity:1,offset:1}],{duration:300,delay,easing:'cubic-bezier(.33,.02,.32,1)'});}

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
      const previous=current;
      current=model.snapshot(raw);
      if(action.type==='reset')chosen=-1;
      for(const animation of game.getAnimations({subtree:true}))animation.cancel();
      paint();
      game.closest('main').dataset.solved=String(current.won);
      if (!error && motionAllowed() && previous) {
        const i=action.i;
        if(action.type==='assign' && previous.state.assign[i]!==current.state.assign[i]){
          refs.crates[i].icons.forEach((icon,j)=>{if(!icon.style.display)settle(icon,j*35)});
        }
        if(action.type==='sample' && !previous.state.seen.includes(i) && current.state.seen.includes(i)){
          const crate=refs.crates[i];
          animateNode(crate.b.querySelector('img'),[{transform:'none'},{transform:'translateY(-5px) rotate(-3deg)',offset:.27},{transform:'translateY(0) rotate(2deg) scale(1.04,.96)',offset:.62},{transform:'translateY(-1px) rotate(-.5deg)',offset:.82},{transform:'none'}],{duration:290,easing:'ease-out'});
          settle(crate.sampleLabel.querySelector('.fruit-icon'),60);
        }
      }
      const invalid=action.type==='check'&&!current.won;
      if(action.type==='hint')lastHint=model.hint(raw);if(action.type==='reset'||current.won)lastHint='';/* ISS-010: a hint stays until the player dismisses it (tap) or resets */
      feedback.textContent=current.won?'أحسنت! اكتمل التحدي.':error||(invalid?'راجع: '+review(current.state,level).join('، '):lastHint);
      feedback.dataset.phase=feedback.dataset.kind=current.won?'success':error||invalid?'error':lastHint?'hint':'interact';
    },
    dispose(){for(const animation of game.getAnimations({subtree:true}))animation.cancel();game.replaceChildren();}
  };
}
