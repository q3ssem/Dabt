// R12 presentation adapter only; factory model and state schema remain unchanged.
const mounts=new WeakMap();
export function render(root,l,s,message,options={}){
 let r=mounts.get(root);
 if(!r){
  root.innerHTML=`<h1></h1><p class="r12-intro"></p><div class="r12-door" role="img" aria-label="باب الكهف"></div><section class="r12-clues"><div></div></section><div class="r12-slots" dir="ltr"></div><div class="r12-torches" dir="ltr"></div><p id="notice" role="status"></p><footer class="r12-actions"><button data-action="hint">تلميح</button><button data-action="reset">إعادة البدء</button><button id="sound" data-action="sound">الصوت</button></footer>`;
  const doc=root.ownerDocument;root.querySelector('h1').textContent=l.title;root.querySelector('.r12-intro').textContent=l.intro;
  for(const clue of l.clues){const p=doc.createElement('p');p.textContent=clue;root.querySelector('.r12-clues div').append(p)}
  const slots=Array.from({length:8},(_,i)=>{const b=doc.createElement('button');b.type='button';b.dataset.action='undo:'+i;b.setAttribute('aria-label','التراجع من الخطوة '+(i+1));b.innerHTML='<span class="r12-symbol"></span><span class="r12-step"></span>';b.lastChild.textContent=i+1;root.querySelector('.r12-slots').append(b);return b});
  const picks=l.symbols.map((sym,i)=>{const b=doc.createElement('button');b.type='button';b.dataset.action='pick:'+i;b.setAttribute('aria-label',l.names[i]);b.innerHTML='<span class="r12-holder"></span><span class="r12-flame"></span><span class="r12-symbol"></span><strong></strong><small dir="ltr"></small>';b.querySelector('.r12-symbol').dataset.symbol=sym;b.querySelector('strong').textContent=l.names[i];root.querySelector('.r12-torches').append(b);return b});
  r={slots,picks,door:root.querySelector('.r12-door'),notice:root.querySelector('#notice')};mounts.set(root,r);
 }
 r.door.classList.toggle('open',s.won);r.door.setAttribute('aria-label',s.won?'باب الكهف مفتوح':'باب الكهف مغلق');
 r.slots.forEach((b,i)=>{const val=s.values[i],active=val!==undefined;b.disabled=!active||s.won;const a=b.querySelector('.r12-symbol');a.hidden=!active;if(active)a.dataset.symbol=l.symbols[val];else delete a.dataset.symbol});
 r.picks.forEach((b,i)=>{const count=s.values.filter(v=>v===i).length;const prev=Number(b.dataset.count||0);b.dataset.count=count;if(prev!==count&&count>0&&root.ownerDocument.documentElement.dataset.motion!=='reduce'&&!root.ownerDocument.defaultView.matchMedia('(prefers-reduced-motion: reduce)').matches&&typeof b.querySelector('.r12-holder').animate==='function')b.querySelector('.r12-holder').animate([{opacity:.6},{opacity:1}],{duration:135});b.disabled=s.won||count>=2||s.values.length>=8;b.querySelector('small').textContent=count+' / 2'});
 const premature=s.values.length===0&&!s.error&&message==='راجع الخانات أو عدد مرات الاختيار.';
 r.notice.textContent=s.won?'أحسنت! انفتح باب الكهف.':premature?'':message||(s.error?'راجع النقوش وتسلسل الإشعال.':'');root.dataset.won=String(s.won);
}
