import {facts} from './engine.js';
import level from './definition.mjs';

export function createView({window, document, scope, signal, send, assetBase}) {
const names=['أ','ب','ج','د','هـ'];function setup(){document.querySelector('#guide').textContent='نهى • اقرأ النقوش';document.querySelector('#instructions').textContent='اضغط كل قفل لتغيير رقمه من ١ إلى ٩. افتح البوابة بتحقيق جميع العلاقات.'}const ar=x=>String(x).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);function clue({t,a,b,c,k}){const A=names[a],B=names[b],C=names[c];return ({gt:()=>`${A} أكبر من ${B} بمقدار ${ar(k)}`,lt:()=>`${A} أصغر من ${B}`,dbl:()=>`${A} ضعف ${B}`,sum:()=>`${C} يساوي مجموع ${A} و${B}`,odd:()=>`${A} عدد فردي`,even:()=>`${A} عدد زوجي`,eq:()=>`${A} يساوي ${ar(k)}`,tot:()=>`مجموع الأقفال ${ar(k)}`})[t]()}
function mount(l,s,send){const play=document.querySelector('#play');play.replaceChildren();const locks=document.createElement('div');locks.className='locks';const gate=document.createElement('img');gate.className='gate-art';gate.src=assetBase+'assets/gate-astra2.png';gate.alt='بوابة الأقفال الخمسة';locks.append(gate);s.forEach((v,i)=>{let b=document.createElement('button');b.dataset.lock=i;b.className='hanging-lock';b.style.left=(26.3+i*11.85)+'%';b.setAttribute('aria-label',`قفل ${names[i]}، ${v?ar(v):'فارغ'}`);b.disabled=s.every(x=>x>0)&&facts(l,s).every(Boolean);b.innerHTML=`<small>${names[i]}</small><img src="${assetBase}assets/padlock-astra2.png" alt=''><strong>${v?ar(v):'—'}</strong>`;scope.listen(b,'click',()=>send(i));locks.append(b)});const cs=document.createElement('div');cs.className='clues';l.clues.forEach(c=>{let d=document.createElement('div');d.textContent=clue(c);cs.append(d)});play.append(locks,cs)}

  const prop=(e,k,v)=>{if(e[k]!==v)e[k]=v};const attr=(e,k,v)=>{if(e.getAttribute(k)!==v)e.setAttribute(k,v)};let refs;
  function render(l,s,send){if(!refs){mount(l,s,send);refs=[...document.querySelectorAll('[data-lock]')]}const win=s.every(x=>x>0)&&facts(l,s).every(Boolean);refs.forEach((b,i)=>{prop(b,'disabled',win);attr(b,'aria-label',`قفل ${names[i]}، ${s[i]?ar(s[i]):'فارغ'}`);prop(b.querySelector('strong'),'textContent',s[i]?ar(s[i]):'—')})}
  const model=window.Engine;
  const play=document.getElementById('play');
  const feedback=document.getElementById('feedback');
  const doc=play.ownerDocument;
  const allowMotion=()=>!doc.hidden&&!doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)').matches&&doc.documentElement.dataset.motion!=='reduce';
  scope.listen(doc,'visibilitychange',()=>{if(doc.hidden)for(const a of play.getAnimations({subtree:true}))a.cancel()});
  let previousValues=null;
  document.getElementById('title').textContent=level.title;
  document.getElementById('hero').src=new URL('assets/'+level.portrait,assetBase).href;
  setup(level);
  for (const type of ['hint','reset']) scope.listen(document.getElementById(type),'click',()=>send({type}));
  return {
    setState(raw, action, error) {
      const snapshot=model.snapshot(raw);
      for (const animation of play.getAnimations({subtree:true})) animation.cancel();
      render(level,snapshot.value,command=>send({type:'source',command}),signal);
      if(previousValues&&action.type==='source'&&allowMotion())refs.forEach((b,i)=>{if(previousValues[i]!==snapshot.value[i]&&typeof b.animate==='function')b.animate([{rotate:'0deg'},{rotate:'4deg',offset:.25},{rotate:'-1.5deg',offset:.65},{rotate:'0deg'}],{duration:260,easing:'ease-out'});});previousValues=snapshot.value.slice();
      const message=action.type==='hint'?model.hint(raw):'';
      const wrong=level.number===47&&snapshot.value.every(x=>x>0)||
        level.number===49&&!snapshot.won&&beam(level,snapshot.value).lit.length===0;
      feedback.textContent=snapshot.won?'أحسنت! اجتزت التحدي.':error||message||
        (wrong?'راجع اختيارك مع القرائن.':action.type==='restore'?'ابدأ من عناصر اللعب.':'تابع الاستدلال.');
      feedback.dataset.state=feedback.dataset.phase=snapshot.won?'success':error||wrong&&!message?'error':message?'hint':'interact';
    },
    dispose(){for (const animation of play.getAnimations({subtree:true})) animation.cancel();play.replaceChildren();}
  };
}
