import {renderStable} from '../runtime.mjs';
import {drawShadows} from './shadow-view.js';
import{bind,button,ar}from'./ui.js';import{shade}from'./engine.js';
export function createView({window, document, scope, send, assetBase, signal}) {
function render(main,s){const d=s.definition,n=d.size,sh=s.hour===null?[]:shade(d,d.clues[s.hour]);const html=`<p class="intro">المدخل موضع واحد يوافق القرائن الثلاث. ارتفاع كل عمود مكتوب عليه. المس ساعة لرسم ظلها، ثم المس الرمل لاختيار موضع الحفر.</p><div class="tabs">${d.clues.map((c,i)=>button('hour:'+i,`${ar(c.hour)} · ${c.shadow?'ظل':'شمس'}<small dir="ltr">${c.dx>0?'→':'←'} × ${ar(c.scale)}</small>`,s.hour===i?'active':'', 'aria-pressed="'+(s.hour===i)+'"')).join('')}</div><div class="scene shade-board"><div class="grid" style="grid-template-columns:repeat(${n},1fr)">${Array.from({length:n*n},(_,k)=>{const p=d.pillars.find(([x,y])=>y*n+x===k);return button('pick:'+k,p?`<img src="${assetBase}assets/g5/${p[2]>=3?'sundial_obelisk_tall':'sundial_pillar_med'}.webp" alt="عمود"><b>${ar(p[2])}</b>`:`<span>${ar(Math.floor(k/n)+1)}·${ar(k%n+1)}</span>`,'tile '+(sh.includes(k)?'shadow ':'')+(s.selected===k?'selected':''),`aria-label="صف ${Math.floor(k/n)+1} عمود ${k%n+1}${p?' ارتفاع '+p[2]:''}"`)}).join('')}</div><canvas class="shadow-overlay" aria-hidden="true"></canvas></div><p class="small panel">${d.clues.map(c=>`${ar(c.hour)}: ${c.dx>0?'يمينًا':'يسارًا'} · ${c.scale===2?'ضعف ارتفاع العمود':'بطول العمود'} · المطلوب ${c.shadow?'ظل':'شمس'}`).join('<br>')}<br>الأعمدة لا تحجب ظلال الأعمدة الأخرى.</p><p class="small">الخانات الملوّنة تعرض ظل الساعة المختارة. القرائن تبقى كلها مطلوبة.</p>`;const oldCanvas=main.querySelector('.shadow-overlay');renderStable(main,stage=>{stage.innerHTML=html;if(oldCanvas){const next=stage.querySelector('.shadow-overlay');for(const a of oldCanvas.attributes)next.setAttribute(a.name,a.value)}});drawShadows(main.querySelector('.shade-board'),d,s.hour===null?null:d.clues[s.hour]);}

const model = window.Engine;
const area = document.querySelector('main');
const feedback = document.querySelector('#feedback');
const undo = document.querySelector('#undo');
const check = document.querySelector('#check');
bind(area, send, signal);
for (const type of ['check', 'hint', 'undo', 'reset']) {
  const control = document.getElementById(type);
  if (control) scope.listen(control, 'click', () => send({ type }));
}
return {
  setState(raw, action, error) {
    const state = model.snapshot(raw);
    for (const animation of area.getAnimations({ subtree: true })) animation.cancel();
    render(area, state);
    const doc=area.ownerDocument;
    if(action.type==='hour'&&state.hour!==null&&!doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)').matches&&doc.documentElement.dataset.motion!=='reduce'){
      const overlay=area.querySelector('.shadow-overlay');
      overlay.getAnimations().forEach(a=>a.cancel());
      const {scale,dx}=state.definition.clues[state.hour];
      overlay.animate([{opacity:.3,translate:(-4*scale*dx)+'px 0'},{opacity:1,translate:'0 0'}],{duration:210});
    }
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
