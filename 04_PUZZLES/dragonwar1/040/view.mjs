
import level from './definition.mjs';

export function createView({window, document, scope, signal, send, assetURL}) {
const title='قاعة الملوك السبعة';const rule='اضبط الأقراص السبعة بأرقام مختلفة من صفر إلى تسعة، وفق جميع القرائن.';
const elements=["الأرض","الماء","الهواء","النار","الجليد","البرق","الظلام"];
const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
function mount(board,l,send,signal){board.innerHTML=`<ul class="clues">${l.clues.map(x=>`<li>${x}</li>`).join('')}</ul><div class="dials">${Array.from({length:l.digits},(_,i)=>`<button class="royal" data-dial="${i}" aria-label="قرص الملك ${ar(i+1)}"><span class="throne-art" aria-hidden="true"></span><img class="dial-art" src="${assetURL("assets/w03-elemental/dial.webp")}" alt=""><span class="digit">—</span><span class="index">${ar(i+1)} · ${elements[i]}</span></button>`).join('')}</div><p class="dialInstruction">المس القرص لتزيد الرقم، أو اسحب عموديًا لضبطه بسرعة.</p>`;
let values=Array(l.digits).fill(null);const dials=[...board.querySelectorAll('.royal')];dials.forEach((el,i)=>{let start=null;const set=v=>send({type:'dial',index:i,value:((v%10)+10)%10});el.addEventListener('pointerdown',e=>{if(el.disabled||!e.isPrimary||start)return;start={y:e.clientY,id:e.pointerId};el.setPointerCapture(e.pointerId);},{signal});el.addEventListener('pointerup',e=>{if(!start||start.id!==e.pointerId)return;let delta=start.y-e.clientY;start=null;const step=Math.abs(delta)>=18?Math.sign(delta)*Math.max(1,Math.round(Math.abs(delta)/18)):1;set((values[i]??-1)+step);},{signal});const cancel=e=>{if(start&&start.id===e.pointerId)start=null};el.addEventListener('pointercancel',cancel,{signal});el.addEventListener('lostpointercapture',cancel,{signal});el.addEventListener('click',e=>{if(e.detail===0&&!el.disabled)set((values[i]??-1)+1);},{signal});});return s=>{values=s.value;dials.forEach((el,i)=>{if(el.disabled!==s.solved)el.disabled=s.solved;const digit=el.querySelector('.digit'),text=values[i]===null?'—':ar(values[i]),label=`قرص الملك ${ar(i+1)} ${elements[i]}، ${values[i]===null?'فارغ':ar(values[i])}`;if(digit.textContent!==text)digit.textContent=text;if(el.getAttribute('aria-label')!==label)el.setAttribute('aria-label',label)});};}

  document.getElementById('title').textContent=title;
  document.getElementById('rule').textContent=rule;
  const model=window.Engine;
  const board=document.getElementById('board');
  const draw=mount(board,level,send,signal);
  const reader=document.createElement('details'),summary=document.createElement('summary');
  reader.className='clue-reader';
  summary.textContent='قرائن الملوك السبعة';
  reader.append(summary,board.querySelector('.clues'));
  document.querySelector('nav').append(reader);
  const dials=[...board.querySelectorAll('.dial-art')];
  const stop=()=>{for(const dial of dials)for(const a of dial.getAnimations())a.cancel()};
  const doc=board.ownerDocument, win=doc.defaultView;
  const motion=win.matchMedia('(prefers-reduced-motion: reduce)');
  const reduced=()=>doc.hidden||motion.matches||doc.documentElement.dataset.motion==='reduce';
  const respectMotion=()=>{if(reduced())stop()};
  scope.listen(doc,'visibilitychange',respectMotion);
  scope.listen(win,'pagehide',stop);
  scope.listen(motion,'change',respectMotion);
  scope.observe(new win.MutationObserver(respectMotion),doc.documentElement,{attributes:true,attributeFilter:['data-motion']});
  const close=()=>{reader.open=false;summary.focus({preventScroll:true})};
  scope.listen(reader,'toggle',()=>{
    summary.textContent=reader.open?'العودة إلى العروش':'قرائن الملوك السبعة';
    board.inert=reader.open;
    document.querySelector('footer').inert=reader.open;
    if(reader.open)stop();
  });
  scope.listen(reader,'keydown',e=>{if(reader.open&&e.key==='Escape'){e.preventDefault();close()}});
  let previous=[];
  const hint=document.getElementById('hint');
  const check=document.getElementById('check');
  const feedback=document.getElementById('feedback');
  for (const type of ['check','hint','reset']) scope.listen(document.getElementById(type),'click',()=>send({type}));
  return {
    setState(raw, action, error) {
      const state=model.snapshot(raw);
      if(action.type==='restore'||action.type==='reset'||state.solved){stop();reader.open=false}
      draw(state);
      dials.forEach((dial,i)=>{
        const end=(state.value[i]??0)*36;
        dial.style.setProperty('--turn',end+'deg');
        if(error||action.type!=='dial'||action.index!==i||previous[i]===state.value[i]||state.solved)return;
        for(const a of dial.getAnimations())a.cancel();
        const start=(previous[i]??0)*36,delta=(end-start+540)%360-180;
        if(!delta||reduced())return;
        const frame=angle=>({transform:`translateX(-50%) rotate(${angle}deg)`});
        dial.animate([frame(start),frame(start+delta)],{duration:120,easing:'cubic-bezier(.22,.72,.32,1)'});
      });
      previous=state.value.slice();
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
