// R12 presentation adapter only. Driver actions and replay state are unchanged.
const mounts=new WeakMap();
const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const y=p=>744-22*p;
export function render(root,l,s,notice,pose){
 let r=mounts.get(root);
 if(!r){
  root.innerHTML=`<header class="r12-head"><h1></h1><p></p></header><main class="canyon" aria-label="الوادي والجسر"><div class="r12-world"></div></main><section class="r12-tray" aria-label="الألواح المتاحة"></section><footer class="r12-footer"><p class="r12-progress"></p><p id="notice" role="status"></p><div class="r12-actions"><button data-undo>تراجع</button><button data-reset>إعادة البدء</button><button data-hint>تلميح</button><button data-mute id="mute">الصوت</button></div></footer>`;
  root.querySelector('h1').textContent=l.title;root.querySelector('header p').textContent=l.instructions;
  const world=root.querySelector('.r12-world'),tray=root.querySelector('.r12-tray'),doc=root.ownerDocument;
  const make=(cls)=>{const e=doc.createElement('span');e.className=cls;return e};
  for(const p of [0,...l.supports,l.target]){const a=make('r12-pier '+((p===0||p===l.target)?'landing':''));a.style.top=y(p)+'px';world.append(a);const marker=make('r12-marker');marker.style.top=y(p)+'px';marker.textContent=ar(p);world.append(marker)}
  const slots=l.planks.map(()=>{const a=make('r12-placed');a.hidden=true;world.append(a);return a});
  const buttons=l.planks.map(len=>{const b=doc.createElement('button');b.type='button';b.dataset.place=len;b.setAttribute('aria-label','لوح '+ar(len));const art=make('r12-plank-art');art.dataset.len=len;const label=make('r12-length');label.textContent=ar(len);b.append(art,label);tray.append(b);return b});
  r={slots,buttons,prev:[],notice:root.querySelector('#notice'),progress:root.querySelector('.r12-progress'),undo:root.querySelector('[data-undo]'),hint:root.querySelector('[data-hint]')};mounts.set(root,r);
 }
 const motion=root.ownerDocument.documentElement.dataset.motion!=='reduce'&&!root.ownerDocument.defaultView.matchMedia('(prefers-reduced-motion: reduce)').matches;let p=0;r.slots.forEach((a,i)=>{const len=s.path[i];a.hidden=len===undefined;if(len!==undefined){a.dataset.len=len;a.style.width=(22*len)+'px';a.style.top=y(p+len/2)+'px';if(motion&&s.path.length===r.prev.length+1&&i===s.path.length-1&&r.prev.every((v,j)=>v===s.path[j])&&typeof a.animate==='function')a.animate([{transform:'translate(calc(-50% + 70px),-50%) rotate(-90deg)'},{transform:'translate(-50%,-50%) rotate(-90deg)'}],{duration:145,easing:'cubic-bezier(.22,.61,.36,1)'});p+=len}});
 r.prev=s.path.slice();r.buttons.forEach(b=>b.disabled=s.won||s.path.includes(Number(b.dataset.place)));r.undo.disabled=s.won||!s.path.length;r.hint.disabled=s.won;r.progress.textContent='الموضع الحالي: ';const value=root.ownerDocument.createElement('bdi');value.dir='ltr';value.textContent=ar(s.pos)+' / '+ar(l.target);r.progress.append(value);r.notice.textContent=notice||(s.won?'أحسنت! اكتمل التحدي.':'');root.dataset.won=String(s.won);
}
