import {rotated} from './engine.js';
import level from './definition.mjs';

export function createView({window, document, scope, signal, send, assetURL}) {

const title='اختبار مهندس الساعات';const rule='اضبط الدقات حتى تشير الساعات الأربع إلى ١٢ وتطابق الكوكبة النموذج.';
const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
function mount(board,l,send,signal){board.innerHTML=`<div class="witness"><img src="${assetURL('assets/witness.png')}" alt="الحارس"><span>الشهادة: وقع الرصد بين الدقة ${ar(l.window[0])} و${ar(l.window[1])}. تدور السماء ربع دورة كل ${ar(l.skyCadence)} دقات.</span></div><div class="clockRow">${l.cadences.map((c,i)=>`<div class="clock"><button class="dialFace" data-clock="${i}" aria-label="تقدم بإيقاع الساعة ${i+1}"><img class="face" src="${assetURL('assets/dial.png')}" alt=""><img class="hand" src="${assetURL('assets/hand.png')}" alt=""></button><b data-hour="${i}"></b><small>كل ${ar(c)} دقات</small><small>بدأت ${ar(l.offsets[i]||12)}</small></div>`).join('')}</div><div class="skyrow"><div class="skyitem">الرصد<div id="observed" class="sky"></div></div><div class="skyitem">النموذج<div id="target" class="sky"></div></div></div><div class="timebar"><label for="time">الدقات المنقضية</label><output id="ticks" for="time"></output><input id="time" type="range" min="${l.min}" max="${l.max}" step="1" aria-label="عدد الدقات"></div><img class="workbench" src="${assetURL('assets/workbench.webp')}" alt="">`;
const slider=board.querySelector('#time');slider.addEventListener('input',()=>send({type:'time',value:Number(slider.value)}),{signal});
const makeStars=(el)=>{for(let i=0;i<l.stars.length;i++){const im=document.createElement('img');im.className='star';im.src=assetURL('assets/star.png');im.alt='';el.append(im);}};const a=board.querySelector('#observed'),b=board.querySelector('#target');makeStars(a);makeStars(b);function show(el,r){rotated(l.stars,r).forEach(([x,y],i)=>{el.children[i].style.left=(12.5+x*25)+'%';el.children[i].style.top=(12.5+y*25)+'%'});}show(b,l.skyTarget);
let current=l.min;[...board.querySelectorAll('[data-clock]')].forEach((b,i)=>{b.addEventListener('click',()=>send({type:'time',value:Math.min(l.max,current+l.cadences[i])}),{signal});b.addEventListener('keydown',ev=>{if(ev.key==='ArrowLeft'){ev.preventDefault();send({type:'time',value:Math.max(l.min,current-l.cadences[i])})}},{signal})});return s=>{current=s.value;board.querySelectorAll('[data-clock]').forEach(b=>b.disabled=s.solved);slider.value=s.value;slider.disabled=s.solved;board.querySelector('#ticks').textContent=ar(s.value);s.facts.hours.forEach((h,i)=>{board.querySelector(`[data-hour="${i}"]`).textContent=ar(h||12);// The displayed hour is modulo 12; CSS needs the continuous pose so 11→12
// rotates forward 30° instead of rewinding 330°. Engine facts stay authoritative.
const turns=Math.floor((l.offsets[i]+Math.floor(s.value/l.cadences[i]))/12);
board.querySelectorAll('.hand')[i].style.transform=`rotate(${(h+12*turns)*30}deg)`});show(a,s.facts.sky);};}

  document.getElementById('title').textContent=title;
  document.getElementById('rule').textContent=rule;
  const model=window.Engine;
  const board=document.getElementById('board');
  const draw=mount(board,level,send,signal);
  const hint=document.getElementById('hint');
  const check=document.getElementById('check');
  const feedback=document.getElementById('feedback');
  for (const type of ['check','hint','reset']) scope.listen(document.getElementById(type),'click',()=>send({type}));
  return {
    setState(raw, action, error) {
      const state=model.snapshot(raw);
      const instant=action.type==='reset'||action.type==='restore';
      board.toggleAttribute('data-instant',instant);
      draw(state);
      if(instant){
        // Commit the restored pose before re-enabling motion for real user input.
        void board.offsetWidth;
        board.removeAttribute('data-instant');
      }
      hint.disabled=check.disabled=state.solved;
      const note=action.type==='hint' ? model.hint(raw) : '';
      feedback.textContent=error || (state.solved?'نجحت! فُتح الطريق.':note||
        (state.checked?'لم تتوافق الشروط جميعها؛ راجع اللوحة.':'جرّب العلاقات ثم تحقّق.'));
      feedback.dataset.phase=state.solved?'success':error||state.checked?'error':note?'hint':'interact';
      feedback.dataset.kind=feedback.dataset.phase;
    },
    dispose(){for (const effect of board.getAnimations({subtree:true})) effect.cancel();board.replaceChildren();}
  };
}
