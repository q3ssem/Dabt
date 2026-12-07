function claim(c,E){let a=`«${E[c.a]}»`,b=`«${E[c.b]}»`,d=`«${E[c.c]}»`;switch(c.t){case'before':return `${a} قبل ${b}.`;case'first':return `${a} أول الأحداث.`;case'last':return `${a} آخر الأحداث.`;case'next':return `${b} بعد ${a} مباشرة.`;case'apart':return `بين ${a} و${b} حدث واحد على الأقل.`;case'gap':return `عدد الأحداث بين ${a} و${b}: ${c.d-1}.`;case'between':return `${b} بين ${a} و${d} بأي اتجاه.`;case'offset':return `${b} بعد ${a} بفاصل ${c.d-1} من الأحداث.`}}
function mount(board,L,s,ui){let w=L.witnesses[ui.active??0];const ev=i=>`<img src="${new URL("./", import.meta.url).href}assets/event${i}.webp" alt=""><span>${L.events[i]}</span>`;board.innerHTML=`<h2>الشهود · اضغطي لقراءة الشهادة</h2><div class="grid witnesses">${L.labels.map((n,i)=>`<button class="tile ${s.liar===i?'accused':''}" data-witness="${i}" aria-pressed="${w.id===i}"><img src="${new URL("./", import.meta.url).href}assets/witness${i}.webp" alt=""><span>${n}${s.liar===i?' · متهم':''}</span></button>`).join('')}</div><section class="doc"><h2>${L.labels[w.id]}</h2>${w.claims.map(c=>`<p>${claim(c,L.events)}</p>`).join('')}<button data-accuse="${w.id}" ${s.liar===w.id?'disabled':''}>${s.liar===w.id?'متهم حاليًا':'اتهام هذا الشاهد'}</button><button data-pin aria-pressed="${ui.pin===w.id}">${ui.pin===w.id?'إلغاء التثبيت':'ثبّت للمقارنة'}</button></section>${ui.pin!=null&&ui.pin!==w.id?`<section class="doc compare"><h2>${L.labels[ui.pin]} · مرجع المقارنة</h2>${L.witnesses[ui.pin].claims.map(c=>`<p>${claim(c,L.events)}</p>`).join('')}</section>`:''}<h2>التسلسل · من الأقدم إلى الأحدث</h2><div class="grid timeline">${s.order.map((i,p)=>`<button class="slot" data-slot="${p}" aria-label="الموضع ${p+1}"><b>${p+1}</b>${i===null?'—':ev(i)}</button>`).join('')}</div><h2>الوقائع · اختاري أو اسحبي</h2><div class="grid events">${L.events.map((n,i)=>`<button class="tile" data-piece="${i}" aria-pressed="${ui.selected===i}">${ev(i)}</button>`).join('')}</div><button class="check" data-check>تحقق من الشهادات</button>`;}

const mounts=new WeakMap();
const prop=(e,k,v)=>{if(e[k]!==v)e[k]=v};
const attr=(e,k,v)=>{if(e.getAttribute(k)!==v)e.setAttribute(k,v)};
const txt=(e,v)=>prop(e,'textContent',String(v));
const asset=name=>new URL('./assets/'+name,import.meta.url).href;
export function render(board,L,s,ui){
 let r=mounts.get(board);
 if(!r||!board.contains(r.doc)){
  mount(board,L,s,{...ui,pin:null});
  const doc=board.querySelector('.doc'),compare=doc.ownerDocument.createElement('section');compare.className='doc compare';doc.after(compare);
  const max=Math.max(...L.witnesses.map(w=>w.claims.length));
  const initDoc=(node)=>{const h=node.ownerDocument.createElement('h2');node.append(h);const lines=Array.from({length:max},()=>{const p=node.ownerDocument.createElement('p');node.append(p);return p});return {h,lines}};
  const h=doc.querySelector('h2'),lines=[...doc.querySelectorAll('p')],accuse=doc.querySelector('[data-accuse]'),pin=doc.querySelector('[data-pin]');
  while(lines.length<max){const p=doc.ownerDocument.createElement('p');doc.insertBefore(p,accuse);lines.push(p)}
  const slots=[...board.querySelectorAll('[data-slot]')].map(b=>{let image=b.querySelector('img'),label=b.querySelector('span');if(!image){image=b.ownerDocument.createElement('img');image.alt='';label=b.ownerDocument.createElement('span');b.replaceChildren(b.querySelector('b'),image,label)}const blank=b.ownerDocument.createTextNode('—');b.append(blank);return {b,image,label,blank}});
  r={doc,compare,main:{h,lines},other:initDoc(compare),accuse,pin,slots,witnesses:[...board.querySelectorAll('[data-witness]')],pieces:[...board.querySelectorAll('[data-piece]')]};mounts.set(board,r);
 }
 const w=L.witnesses[ui.active??0],show=ui.pin!=null&&ui.pin!==w.id;
 function updateDoc(ref,w,extra){txt(ref.h,L.labels[w.id]+extra);ref.lines.forEach((p,i)=>{prop(p.style,'display',i<w.claims.length?'':'none');if(i<w.claims.length)txt(p,claim(w.claims[i],L.events))})}
 updateDoc(r.main,w,'');prop(r.compare.style,'display',show?'':'none');if(show)updateDoc(r.other,L.witnesses[ui.pin],' · مرجع المقارنة');
 attr(r.accuse,'data-accuse',String(w.id));prop(r.accuse,'disabled',s.liar===w.id);txt(r.accuse,s.liar===w.id?'متهم حاليًا':'اتهام هذا الشاهد');
 attr(r.pin,'aria-pressed',String(ui.pin===w.id));txt(r.pin,ui.pin===w.id?'إلغاء التثبيت':'ثبّت للمقارنة');
 r.witnesses.forEach((b,i)=>{const accused=s.liar===i;if(b.classList.contains('accused')!==accused)b.classList.toggle('accused',accused);attr(b,'aria-pressed',String(w.id===i));txt(b.querySelector('span'),L.labels[i]+(accused?' · متهم':''))});
 r.slots.forEach(({image,label,blank},p)=>{const i=s.order[p],empty=i===null;if(!empty){attr(image,'src',asset('event'+i+'.webp'));txt(label,L.events[i])}prop(image.style,'display',empty?'none':'');prop(label.style,'display',empty?'none':'');prop(blank,'nodeValue',empty?'—':'')});
 r.pieces.forEach((b,i)=>attr(b,'aria-pressed',String(ui.selected===i)));
}
