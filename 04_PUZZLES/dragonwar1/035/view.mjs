import {LEVEL} from './engine.js';

export function createView({window, document, scope, signal, send, assetBase}) {
  const engine = window.Engine;
  const board = document.getElementById('board');
  const fb = document.getElementById('feedback');
  const ar = n => (n || 12).toLocaleString('ar-SA');
function paint(s, notice){board.innerHTML=`<div class="clocks"><img class="tower-shell" src="${assetBase}assets/art/tower-astra2.png" alt="هيكل برج الساعات">${s.hands.map((h,i)=>`<section class="clock"><div class="face"><img src="${assetBase}assets/art/clock_${i+1}.png" alt="ساعة ${i+1}"><img class="hand" src="${assetBase}assets/art/hand.png" style="left:${LEVEL.start&&[.50192,.50211,.50082][i]*100}%;top:${[.48266,.50624,.49563][i]*100}%;transform:rotate(${h*30-90}deg)"></div><strong>ساعة ${i+1}: ${ar(h)}</strong></section>`).join('')}<button id="bell" class="bell" ${s.won?'disabled':''}><img src="${assetBase}assets/art/bell.png">اقرع الجرس</button></div><div class="gears">${LEVEL.gears.map((g,i)=>`<button data-gear="${i}" aria-label="ترس ${i+1}" ${s.won?'disabled':''}><img src="${assetBase}assets/art/gear_teal.png" style="transform:rotate(${s.turns[i]*30}deg)"><span>ترس ${(i+1).toLocaleString('ar-SA')}</span><small>${g.map((v,j)=>v?['الأولى','الثانية','الثالثة'][j]+' <bdi dir="ltr">+'+v.toLocaleString('ar-SA')+'</bdi>':'').filter(Boolean).join('<br>')}</small></button>`).join('')}</div>`;fb.textContent=notice||(s.won?'تزامنت الساعات!':s.submitted?'لم تتزامن الساعات الثلاث.':'استنتج مجموع أثر التروس؛ اللفّ في الاتجاهين مسموح.');fb.className=s.won?'success':s.submitted?'error':'';document.querySelector('#hint').disabled=s.won}
  let drag = null;
board.addEventListener('pointerdown',ev=>{let b=ev.target.closest('[data-gear]');if(b&&!b.disabled)drag={gear:+b.dataset.gear,x:ev.clientX,id:ev.pointerId}},{signal});
board.addEventListener('pointermove',ev=>{if(drag&&Math.abs(ev.clientX-drag.x)>12&&!board.hasPointerCapture(ev.pointerId))board.setPointerCapture(ev.pointerId)},{signal});
board.addEventListener('pointerup',ev=>{if(!drag||drag.id!==ev.pointerId)return;const d=drag;drag=null;let steps=Math.round((ev.clientX-d.x)/24);if(steps)for(let i=0;i<Math.min(11,Math.abs(steps));i++)send({type:'turn',gear:d.gear,dir:Math.sign(steps)})},{signal});
board.addEventListener('pointercancel',()=>drag=null,{signal});
board.addEventListener('keydown',ev=>{const b=ev.target.closest('[data-gear]');if(b&&!b.disabled&&['ArrowLeft','ArrowRight'].includes(ev.key)){ev.preventDefault();send({type:'turn',gear:+b.dataset.gear,dir:ev.key==='ArrowLeft'?-1:1})}},{signal});
  scope.listen(board,'click',event=>{
    const button = event.target.closest('button');
    if (!button || button.disabled) return;
    if (button.id === 'bell') send({type:'bell'});
    else if (button.dataset.gear !== undefined) send({type:'turn',gear:Number(button.dataset.gear),dir:1});
  });
  for (const type of ['hint','reset']) {
    scope.listen(document.getElementById(type),'click',()=>send({type}));
  }
  return {
    setState(raw, action, error) {
      const state = engine.snapshot(raw);
      paint(state,error || (action.type === 'hint' ? engine.hint(raw) : ''));
      fb.dataset.phase = state.won ? 'success' : error || state.submitted ? 'error' : action.type === 'hint' ? 'hint' : 'interact';
    },
    dispose() {drag=null;board.replaceChildren();}
  };
}
