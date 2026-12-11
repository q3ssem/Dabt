import {renderStable} from '../runtime.mjs';
import{bind,button,ar}from'./ui.js';import{occupied,preview}from'./engine.js';
export function createView({window, document, scope, send, assetBase, signal}) {

let previous=null;
function rootGroups(d,s){
 const W=d.width,H=d.height;let out='';
 for(let y=0;y<H;y++){
  let x=0;const runs=[];
  while(x<W){if(!occupied(d,y,x,s.turn)){x++;continue}
   const start=x;while(x<W&&occupied(d,y,x,s.turn))x++;
   runs.push([start,x-start]);}
  const ones=d.patterns[y].filter(Boolean).length,cap=Math.min(ones,W-ones+1);
  for(let i=0;i<cap;i++){const run=runs[i],start=run?.[0]??0,length=run?.[1]??1;
   out+=`<div class="root-band" style="left:${start/W*100}%;top:${(y+1)/(H+2)*100}%;width:${length/W*100}%;height:${100/(H+2)}%;${run?'':'display:none;'}"><img class="rootart" src="${assetBase}assets/g5/mangrove_root_straight.webp" alt="" style="scale:${y%2?-1:1} 1;${length>1?'':'display:none;'}"><img class="rootart" src="${assetBase}assets/g5/mangrove_root_curved.webp" alt="" style="scale:${y%2?-1:1} 1;${length===1?'':'display:none;'}"></div>`;
  }
 }return out;
}

function render(main,s){const d=s.definition,W=d.width,H=d.height;const html=`<p class="intro">اصعد عبر الجذور إلى الضفة العليا. المس موضعًا ملاصقًا يسارًا أو يمينًا أو فوقك؛ المس ورد للانتظار. اتجاه كل صف يبيّن انتقاله بعد الخطوة.</p>${s.turn===0&&!s.won?`<div class="expert-choices" role="group" aria-label="اختر التحدي قبل اللعب">${button('challenge:classic','التحدي الأصلي','',`aria-pressed="${s.mode==='classic'}"`)}${button('challenge:expert','المحترفون','',`aria-pressed="${s.mode==='expert'}"`)}</div>`:''}<div class="scene roots" style="--w:${W};--h:${H+2}"><div class="bank top"></div><div class="bank bottom"></div>${rootGroups(d,s)}${Array.from({length:H},(_,y)=>`<span class="current" style="top:${(y+1.25)/(H+2)*100}%">${d.speeds[y]>0?'→':'←'}${ar(Math.abs(d.speeds[y]))}</span>`).join('')}${Array.from({length:(H+2)*W},(_,k)=>{const y=Math.floor(k/W)-1,x=k%W,root=y>=0&&y<H&&occupied(d,y,x,s.turn);let action=y===s.row&&x===s.col?'w':y===s.row-1&&x===s.col?'u':y===s.row&&x===s.col-1?'l':y===s.row&&x===s.col+1?'r':null;return`<div class="rootcell" style="left:${x/W*100}%;top:${(y+1)/(H+2)*100}%;width:${100/W}%;height:${100/(H+2)}%">${action?button('move:'+action,action==='w'?'انتظر':action==='u'?'↑':action==='l'?'←':'→','root-touch '+(preview(s,action).ok?'safe':'risk'),`aria-label="${action==='u'?'اصعد':action==='l'?'يسار':action==='r'?'يمين':'انتظر'}"`):''}</div>`}).join('')}<img class="traveller" src="${assetBase}assets/ward_full.png" alt="موضع ورد" style="left:${(s.col+.5)/W*100}%;top:${(s.row+1.5)/(H+2)*100}%"></div><div class="row spread small"><span>↑ الضفة المقصودة</span><span>الخطوات: ${ar(s.turn)}</span><span>الجذور تتحرك فعلًا</span></div>`;renderStable(main,stage=>{stage.innerHTML=html});if(previous&&s.turn===previous.turn+1&&!main.ownerDocument.hidden&&!main.ownerDocument.defaultView.matchMedia('(prefers-reduced-motion: reduce)').matches&&main.ownerDocument.documentElement.dataset.motion!=='reduce'){const x=(previous.col-s.col)*main.querySelector('.roots').clientWidth/W,y=(previous.row-s.row)*main.querySelector('.roots').clientHeight/(H+2);main.querySelector('.traveller').animate([{translate:x+'px '+y+'px'},{translate:(x*.45)+'px '+(y*.45-4)+'px',offset:.55},{translate:'0px 0px'}],{duration:340,easing:'cubic-bezier(.25,.55,.3,1)'});main.querySelectorAll('.rootart').forEach(el=>{if(el.style.display==='none'||el.parentElement.style.display==='none')return;const row=Math.round(parseFloat(el.parentElement.style.top)*(H+2)/100)-1;el.animate([{translate:(-d.speeds[row]*main.querySelector('.roots').clientWidth/W)+'px 0'},{translate:'0px 0px'}],{duration:340,easing:'cubic-bezier(.25,.55,.3,1)'})})}previous={row:s.row,col:s.col,turn:s.turn};}

const model = window.Engine;
const area = document.querySelector('main');
const feedback = document.querySelector('#feedback');
const undo = document.querySelector('#undo');
const check = document.querySelector('#check');
bind(area, send, signal);
scope.listen(area.ownerDocument,'visibilitychange',()=>{if(area.ownerDocument.hidden)for(const a of area.getAnimations({subtree:true}))a.cancel()});
for (const type of ['check', 'hint', 'undo', 'reset']) {
  const control = document.getElementById(type);
  if (control) scope.listen(control, 'click', () => send({ type }));
}
return {
  setState(raw, action, error) {
    const state = model.snapshot(raw);
    for (const animation of area.getAnimations({ subtree: true })) animation.cancel();
    if(action.type==='reset'||action.type==='restore')previous=null;
    render(area, state);
    feedback.textContent = action.type === 'hint' ? model.hint(raw) : error || state.message;
    feedback.dataset.phase = error ? 'error' : action.type === 'hint' ? 'hint' : state.phase;
    undo.disabled = raw.actions.length === 0;
    if (check) check.disabled = state.won;
  },
  dispose() {
    for (const animation of area.getAnimations({ subtree: true })) animation.cancel();
    area.replaceChildren();
  }
};

}
