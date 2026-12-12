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
  // Keep a seam copy on each side so a rotating row never pops in at the edge.
  const visible=runs.slice();
  for(const [x,n] of visible){
    if(x<Math.abs(d.speeds[y]))runs.push([x+W,n]);
    if(x+n>W-Math.abs(d.speeds[y]))runs.push([x-W,n]);
  }
  const ones=d.patterns[y].filter(Boolean).length,cap=Math.min(ones,W-ones+1);
  for(let i=0;i<cap+4;i++){const run=runs[i],start=run?.[0]??0,length=run?.[1]??1;
   out+=`<div class="root-band" style="--run:${length};left:${start/W*100}%;top:${(y+1)/(H+2)*100}%;width:${length/W*100}%;height:${100/(H+2)}%;${run?'':'display:none;'}"><img class="rootart" src="${assetBase}assets/g5/root_modular_straight.webp" alt="" style="scale:${y%2?-1:1} 1;${length>1?'':'display:none;'}"><img class="rootart" src="${assetBase}assets/g5/mangrove_root_curved.webp" alt="" style="scale:${y%2?-1:1} 1;${length===1?'':'display:none;'}"></div>`;
  }
 }return out;
}

function render(main,s){
 const d=s.definition,W=d.width,H=d.height,rows=H+2;
 const moves={w:'انتظر',u:'اصعد',l:'يسار',r:'يمين'};
 const symbols={w:'انتظر',u:'↑',l:'←',r:'→'};
 const modes=['classic','expert'];
 const toolbar=s.turn===0&&!s.won
   ? modes.map((mode,i)=>button('challenge:'+mode,i?'المحترفون':'التحدي الأصلي','',`aria-pressed="${s.mode===mode}"`)).join('')
   : `<span>${s.mode==='expert'?'المحترفون':'التحدي الأصلي'}</span><strong>الخطوة ${ar(s.turn)}</strong><span>${s.row<0?'تم العبور':s.row===H?'ضفة البداية':'الصف '+ar(s.row+1)}</span>`;
 const cells=Array.from({length:rows*W},(_,k)=>{
   const y=Math.floor(k/W)-1,x=k%W;
   const action=s.won?null:y===s.row&&x===s.col?'w':y===s.row-1&&x===s.col?'u':y===s.row&&x===s.col-1?'l':y===s.row&&x===s.col+1?'r':null;
   const safe=action&&preview(s,action).ok;
   return `<div class="rootcell" style="left:${x/W*100}%;top:${(y+1)/rows*100}%;width:${100/W}%;height:${100/rows}%">${action?button('move:'+action,symbols[action],'root-touch '+(safe?'safe':'risk'),`aria-label="${moves[action]}، ${safe?'خطوة متاحة':'خطوة غير آمنة'}"`):''}</div>`;
 }).join('');
 const currents=d.speeds.map((speed,y)=>`<span class="current" dir="ltr" style="top:${(y+1.5)/rows*100}%" aria-label="الصف ${ar(y+1)} يتحرك ${speed>0?'يمينًا':'يسارًا'} ${ar(Math.abs(speed))}">${speed>0?'→':'←'}${ar(Math.abs(speed))}</span>`).join('');
 const html=`<p class="intro">اعبر إلى زهرة اللوتس. المس سهمًا لتخطو ثم يحملك الجذر باتجاه الصف. المس ورد للانتظار، فالجذور تتحرك أيضًا.</p>
 <div class="expert-choices" role="group" aria-label="التحدي والتقدم">${toolbar}</div>
 <div class="channel">${currents}
 <div class="scene roots" style="--w:${W};--h:${rows}">
 <div class="bank top"><strong>ضفة الوصول</strong></div><div class="bank bottom"></div>
 ${rootGroups(d,s)}${cells}
 <img class="traveller" src="${assetBase}assets/ward_full.png" alt="موضع ورد" style="left:${(s.col+.5)/W*100}%;top:${(s.row+1.5)/rows*100}%">
 </div></div>
 <div class="legend">الذهبي خطوة متاحة · الرقم بجانب السهم عدد الخانات</div>`;
 renderStable(main,stage=>{stage.innerHTML=html});
 const doc=main.ownerDocument;
 if(previous&&s.turn===previous.turn+1&&!doc.hidden&&!doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)').matches&&doc.documentElement.dataset.motion!=='reduce'){
  const scene=main.querySelector('.roots'),unit=scene.clientWidth/W;
  const dx=(previous.col-s.col)*unit,dy=(previous.row-s.row)*scene.clientHeight/rows;
  const carry=-(d.speeds[s.row]??0)*unit;
  // The engine first steps onto the destination, then advects the traveller.
  main.querySelector('.traveller').animate([
   {translate:dx+'px '+dy+'px'},
   {translate:(dx+carry)/2+'px '+(dy/2-7)+'px',offset:.19},
   {translate:carry+'px 0',offset:.39,easing:'cubic-bezier(.26,.44,.35,1)'},
   {translate:'0px 0px'}
  ],{duration:460,easing:'linear'});
  main.querySelectorAll('.root-band').forEach(band=>{
   if(band.style.display==='none')return;
   const row=Math.round(parseFloat(band.style.top)*rows/100)-1;
   const start=-d.speeds[row]*unit+'px 0';
   band.animate([{translate:start},{translate:start,offset:.39,easing:'cubic-bezier(.26,.44,.35,1)'},{translate:'0px 0px'}],{duration:460});
  });
 }
 previous={row:s.row,col:s.col,turn:s.turn};
}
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
