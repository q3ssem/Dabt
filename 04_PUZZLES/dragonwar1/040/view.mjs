
import level from './definition.mjs';

export function createView({window, document, scope, signal, send, assetBase}) {
const title='قاعة الملوك السبعة';const rule='اضبط الأقراص السبعة بأرقام مختلفة من صفر إلى تسعة، وفق جميع القرائن.';
const cropStyle=i=>`background-position:${i*100/6}% 0`;
const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
function mount(board,l,send,signal){board.innerHTML=`<ul class="clues">${l.clues.map(x=>`<li>${x}</li>`).join('')}</ul><div class="dials">${Array.from({length:l.digits},(_,i)=>`<button class="royal" data-dial="${i}" aria-label="قرص الملك ${ar(i+1)}"><span class="throne-art" style="${cropStyle(i)}" aria-hidden="true"></span><img class="dial-art" src="${assetBase}assets/dial.png" alt=""><span class="digit">—</span><span class="index">الملك ${ar(i+1)}</span></button>`).join('')}</div><p class="dialInstruction">المس القرص لتزيد الرقم، أو اسحب عموديًا لضبطه بسرعة.</p>`;
let values=Array(l.digits).fill(null);const dials=[...board.querySelectorAll('.royal')];dials.forEach((el,i)=>{let start=null;const set=v=>send({type:'dial',index:i,value:((v%10)+10)%10});el.addEventListener('pointerdown',e=>{if(el.disabled||!e.isPrimary||start)return;start={y:e.clientY,id:e.pointerId};el.setPointerCapture(e.pointerId);},{signal});el.addEventListener('pointerup',e=>{if(!start||start.id!==e.pointerId)return;let delta=start.y-e.clientY;start=null;const step=Math.abs(delta)>=18?Math.sign(delta)*Math.max(1,Math.round(Math.abs(delta)/18)):1;set((values[i]??-1)+step);},{signal});const cancel=e=>{if(start&&start.id===e.pointerId)start=null};el.addEventListener('pointercancel',cancel,{signal});el.addEventListener('lostpointercapture',cancel,{signal});el.addEventListener('click',e=>{if(e.detail===0&&!el.disabled)set((values[i]??-1)+1);},{signal});});return s=>{values=s.value;dials.forEach((el,i)=>{if(el.disabled!==s.solved)el.disabled=s.solved;const digit=el.querySelector('.digit'),text=values[i]===null?'—':ar(values[i]),label=`قرص الملك ${ar(i+1)}، ${values[i]===null?'فارغ':ar(values[i])}`;if(digit.textContent!==text)digit.textContent=text;if(el.getAttribute('aria-label')!==label)el.setAttribute('aria-label',label)});};}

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
      draw(state);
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
