import {complete} from './engine.js';
const rune=(n)=>n===null?'؟':`<img src="${new URL("./", import.meta.url).href}assets/art/rune_${n}.png" alt="الرمز ${n+1}"><span class="num">${n+1}</span>`;
function mount(root,l,s,ui){const i=ui.row||0,a=s.answers[i],row=l.rows[i];root.innerHTML=`<nav class="dragons" dir="ltr">${l.rows.map((_,j)=>`<button data-action="row" data-value="${j}" class="${j===i?'selected':''}" aria-label="التنين ${j+1}"><img src="${new URL("./", import.meta.url).href}assets/art/dragon_${j}.png" alt=""><span>${j+1}${complete(s.answers[j])?' ✓':''}</span></button>`).join('')}</nav><div class="dragonfocus"><img src="${new URL("./", import.meta.url).href}assets/art/dragon_${i}.png" alt="التنين ${i+1}"><div><strong>رسالة ${i+1} من ${l.rows.length}</strong><p>اختر الرمز المخالف إن وجد، ثم التصحيح والرمز السابع.</p></div></div><div class="runes" dir="ltr">${row.map((v,j)=>`<button data-action="bad" data-value="${j}" class="${a.bad===j?'selected':''}" aria-label="موضع ${j+1}" ${s.won?'disabled':''}>${rune(v)}</button>`).join('')}<button data-action="slot" data-value="next" class="${ui.slot==='next'?'selected':''}" aria-label="الرمز السابع">${rune(a.next)}</button></div><div class="choices"><button data-action="bad" data-value="-1" class="${a.bad===-1?'selected':''}" ${s.won?'disabled':''}>لا مخالف</button><button data-action="slot" data-value="correct" class="${ui.slot==='correct'?'selected':''}" ${a.bad===null||a.bad===-1||s.won?'disabled':''}>التصحيح ${a.correct===null?'؟':a.correct+1}</button><button data-action="slot" data-value="next" class="${ui.slot==='next'?'selected':''}">السابع ${a.next===null?'؟':a.next+1}</button></div><div class="palette" dir="ltr">${Array.from({length:6},(_,j)=>`<button data-action="rune" data-value="${j}" aria-label="رمز ${j+1}" ${s.won?'disabled':''}>${rune(j)}</button>`).join('')}</div><details class="p60-rules"><summary>قواعد لغة التنانين</summary><p>دورة من رمزين أو ثلاثة؛ قفزة ثابتة (الترتيب ١ إلى ٦ ثم يعود إلى ١)؛ تناوب: المواضع الفردية تتقدم بقفزة ثابتة والزوجية ثابتة عند البداية +٣؛ نمو: القفزات ١،٢،٣… مع الالتفاف. إذا طابقت الرسالة قاعدة بلا خطأ تُقبل دون تصحيح. وإلا فمخالف واحد فقط.</p></details><button class="check" data-action="check" ${s.won?'disabled':''}>تحقق من الرسائل الست</button>`}
export function action(el,ui){let t=el.dataset.action,v=el.dataset.value;if(t==='row'){ui.row=+v;ui.slot='next';return null}if(t==='slot'){ui.slot=v;return null}if(t==='bad'){ui.slot=+v===-1?'next':'correct';return {type:'bad',row:ui.row||0,value:+v}}if(t==='rune')return {type:ui.slot||'next',row:ui.row||0,value:+v};return {type:'check'}}
export function message(l,s){if(s.won)return 'فُهمت لغة التنانين وفتح الممر!';if(s.submitted)return 'إحدى الرسائل على الأقل لا توافق القواعد.';return 'أكمل الرسائل الست؛ رسالتان فيهما رمز دخيل.'}

/* R13.1: fixed DOM identities for the six messages, runes and controls. */
const mounted=new WeakMap();
const url=n=>new URL('./assets/art/'+n+'.png',import.meta.url).href;
function attr(el,k,v){if(el.getAttribute(k)!==v)el.setAttribute(k,v)}
function prop(el,k,v){if(el[k]!==v)el[k]=v}
function selected(el,v){if(el.classList.contains('selected')!==v)el.classList.toggle('selected',v)}
function setupRune(button){
  let image=button.querySelector('img'),number=button.querySelector('.num');
  if(!image){image=button.ownerDocument.createElement('img');number=button.ownerDocument.createElement('span');number.className='num';button.replaceChildren(image,number)}
  const placeholder=button.ownerDocument.createElement('span');placeholder.textContent='؟';button.append(placeholder);
  return {button,image,number,placeholder,value:undefined};
}
function updateRune(ref,n){
  if(ref.value===n)return;
  const empty=n===null;
  if(!empty){attr(ref.image,'src',url('rune_'+n));attr(ref.image,'alt','الرمز '+(n+1));prop(ref.number,'textContent',String(n+1))}
  prop(ref.image.style,'display',empty?'none':'');prop(ref.number.style,'display',empty?'none':'');prop(ref.placeholder.style,'display',empty?'':'none');
  ref.value=n;
}
function init(root,l,s,ui){
  mount(root,l,s,ui);
  const all=q=>Array.from(root.querySelectorAll(q)),one=q=>root.querySelector(q);
  const refs={nav:all('.dragons button'),focus:one('.dragonfocus img'),heading:one('.dragonfocus strong'),runes:all('.runes button').map(setupRune),choices:all('.choices button'),palette:all('.palette button'),check:one('.check'),row:-1};
  mounted.set(root,refs);return refs;
}
export function render(root,l,s,ui){
  let r=mounted.get(root);
  if(!r||!root.contains(r.check))r=init(root,l,s,ui);
  const i=ui.row||0,a=s.answers[i],row=l.rows[i];
  r.nav.forEach((b,j)=>{selected(b,j===i);prop(b.querySelector('span'),'textContent',String(j+1)+(complete(s.answers[j])?' ✓':''))});
  if(r.row!==i){attr(r.focus,'src',url('dragon_'+i));attr(r.focus,'alt','التنين '+(i+1));prop(r.heading,'textContent','رسالة '+(i+1)+' من '+l.rows.length);r.row=i}
  row.forEach((v,j)=>{const n=r.runes[j];updateRune(n,v);selected(n.button,a.bad===j);prop(n.button,'disabled',s.won)});
  const next=r.runes[row.length];updateRune(next,a.next);selected(next.button,ui.slot==='next');
  const [none,correct,seventh]=r.choices;
  selected(none,a.bad===-1);prop(none,'disabled',s.won);
  selected(correct,ui.slot==='correct');prop(correct,'disabled',a.bad===null||a.bad===-1||s.won);const correctionLabel='التصحيح '+(a.correct===null?'؟':a.correct+1);if(correct.firstChild?.nodeType===3){if(correct.firstChild.nodeValue!==correctionLabel)correct.firstChild.nodeValue=correctionLabel;}else correct.prepend(correct.ownerDocument.createTextNode(correctionLabel));
  selected(seventh,ui.slot==='next');prop(seventh,'textContent','السابع '+(a.next===null?'؟':a.next+1));
  const correction=r.choices.find(button=>button.dataset.value==='correct');
  if(correction&&a.correct!==null&&a.bad>=0){
    let icon=correction.querySelector('img');
    if(!icon){icon=correction.ownerDocument.createElement('img');icon.alt='';correction.append(icon);}
    attr(icon,'src',url('rune_'+a.correct));icon.hidden=false;
  }else if(correction?.querySelector('img'))correction.querySelector('img').hidden=true;
  r.palette.forEach(b=>prop(b,'disabled',s.won));prop(r.check,'disabled',s.won);
}
