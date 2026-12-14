import definition from './definition.mjs';
export function createView({window,document,scope,initialState,send,tone,D8Audio,assetBase}){
const E=window.Engine;
const ar=n=>n.toLocaleString('ar-SA');
function mountView(root,l,dispatch){
 let runs=[];for(const v of l.reference){if(runs.at(-1)?.v===v)runs.at(-1).n++;else runs.push({v,n:1})}
 root.innerHTML=`<header><img src="${assetBase}assets/leader.png" alt="ورد"><div><div class="eyebrow">١٢ · المنارة</div><h1>المنارة الأخيرة</h1><p>أعد إشارة المنارة كما وردت في سجل السفن.</p></div></header><div class="expert-choices" role="group" aria-label="اختر التحدي قبل اللعب"><button type="button" data-challenge="classic">التحدي الأصلي</button><button type="button" data-challenge="expert">المحترفون</button></div><section class="pattern"><strong>تسلسل الإشارة المرجعية</strong><p class="small">مع عقارب الساعة، البداية غير محددة</p><div class="strip" dir="ltr">${runs.map(r=>`<span class="${r.v?'lit':'dim'}" aria-label="${r.v?'ضوء':'ظلام'} ${r.n}">${ar(r.n)}</span>`).join('')}</div></section><section class="dial" aria-label="قرص المنارة"><img class="lens rim" src="${assetBase}assets/omega/rim.webp" alt="عدسة المنارة المرسومة"><img class="lens mount" src="${assetBase}assets/omega/mount.webp" alt=""><img class="lens glass" src="${assetBase}assets/omega/glass.webp" alt=""><div class="dialcenter"><strong>↻ مع الساعة</strong><span class="litCount">١٦ فتحة</span></div>${Array.from({length:l.n},(_,i)=>{let a=2*Math.PI*i/l.n-Math.PI/2;return `<i class="beam" aria-hidden="true" style="transform:rotate(${i*360/l.n-90}deg)"></i><button class="shutter" style="--x:${50+42*Math.cos(a)}%;--y:${50+42*Math.sin(a)}%" data-index="${i}" aria-label="الفتحة ${i+1}">${ar(i+1)}</button>`}).join('')}</section><div class="legend"><span>● مضيئة</span><span>○ مطفأة</span><span>▣ مثبتة</span></div><p>المس الفتحات الحرة لتبديل حالتها؛ لا يمكن تغيير المثبتة.</p><div class="feedback" role="status"></div><div class="toolbar"><button data-action="reset">إعادة</button><button data-action="hint">تلميح</button><button class="primary" data-action="check">اختبر الإشارة</button></div>`;
 const click=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.challenge)dispatch({type:'challenge',mode:b.dataset.challenge});else if(b.dataset.index!==undefined)dispatch({type:'toggle',index:+b.dataset.index});else dispatch({type:b.dataset.action})};root.addEventListener('click',click);
 return {render(s,kind,msg){const active=s.mode==='expert'?{...l,...l.expert}:l;const choices=root.querySelector('.expert-choices');choices.hidden=s.started||s.success;for(const b of choices.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.challenge===s.mode));root.querySelectorAll('.shutter').forEach((b,i)=>{const ray=root.querySelectorAll('.beam')[i],doc=b.ownerDocument;
 const changed=ray.hasAttribute('data-lit')&&Number(ray.dataset.lit)!==Number(s.bits[i]);
 ray.dataset.lit=s.bits[i];
 if(changed){
   ray.getAnimations().forEach(a=>a.cancel());
   if(!doc.hidden&&doc.documentElement.dataset.motion!=='reduce'&&!doc.defaultView.matchMedia('(prefers-reduced-motion:reduce)').matches){
     const beam=[{clipPath:'inset(0 100% 0 0)',opacity:.2},{clipPath:'inset(0 0% 0 0)',opacity:1}];
     ray.animate(s.bits[i]?beam:beam.reverse(),{duration:s.bits[i]?275:165,easing:'ease-out'});
   }
 }
 b.dataset.on=s.bits[i];b.dataset.fixed=Number(i in active.fixed);b.setAttribute('aria-pressed',String(!!s.bits[i]));b.disabled=s.success;b.textContent=ar(i+1);b.setAttribute('aria-label','فتحة '+ar(i+1)+(i in active.fixed?' مثبتة':' حرة'))});root.querySelector('.litCount').textContent=ar(s.bits.filter(Boolean).length)+' مضيئة';const f=root.querySelector('.feedback');f.dataset.kind=kind;f.textContent=msg||(s.mode==='expert'?'ثلاث فتحات ثابتة فقط ترشدك إلى موضع التسلسل الصحيح.':'أربع فتحات ثابتة ترشدك إلى موضع التسلسل الصحيح.');root.dataset.state=kind;root.querySelector('[data-action=check]').disabled=s.success;},dispose(){root.removeEventListener('click',click)}}
}

const view=mountView(document.querySelector('#game'),definition,send);
return {setState(v,a,error){const state=E.snapshot(v);view.render(state,error?'error':state.success?'success':a.type==='hint'?'hint':'info',error||a.engineMessage||(state.success?'استعدت المحاولة المكتملة بنجاح.':a.type==='hint'?E.hint(v):''))},dispose(){view.dispose()}};
}