const pieceArt=name=>({key:'r05/key.webp',gear:'r05/gear.webp',crown:'r05/crown.webp',seal:'r05/stamp.webp'})[name]??name+'.png';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
function mount(board,L,s,ui){const names=L.labels;const piece=i=>`<img src="${new URL("./", import.meta.url).href}assets/${pieceArt(L.pieces[i])}" alt=""><span>${names[i]} · ${L.weights[i]}</span>`;const ctext=c=>c.type==='empty'?`الموضع ${c.p<0?'يسار':'يمين'} ${Math.abs(c.p)} فارغ.`:c.type==='farther'?`${names[c.i]} أبعد عن المحور من ${names[c.j]}.`:c.type==='fixed'?`${names[c.i]} مثبت في ${c.p}.`:'راجعي مواضع القطع.';
 board.innerHTML=`<div class="stats"><span>يمين: ${s.right}</span><span>المطلوب: ${L.target}</span><span>يسار: ${s.left}</span></div><div class="balance-scene"><img class="balance-stand" src="${new URL("./", import.meta.url).href}assets/g5/balance_fulcrum_stand.webp" alt="محور الميزان"><div class="balance-moving" style="transform:rotate(${Math.max(-7,Math.min(7,(s.right-s.left)*.25))}deg)"><img class="balance-bar" src="${new URL("./", import.meta.url).href}assets/g5/balance_beam_notched.webp" alt="عارضة الميزان">${L.slots.map(p=>{let i=s.placement.indexOf(p),empty=L.clues.some(c=>c.type==='empty'&&c.p===p);return `<button class="balance-hook" data-slot="${p}" style="left:calc(50% + ${p*44-22}px)" ${empty||s.solved?'disabled':''} aria-label="${p<0?'يسار':'يمين'} ${Math.abs(p)}${i>=0?' '+names[i]:''}"><b>${p<0?'يسار':'يمين'} ${Math.abs(p)}</b><img class="hook-art" src="${new URL("./", import.meta.url).href}assets/hook.png" alt="">${i>=0?`<img class="weight-art" src="${new URL("./", import.meta.url).href}assets/${pieceArt(L.pieces[i])}" alt=""><span>${L.weights[i]}</span>`:`<span>${empty?'فارغ':'—'}</span>`}</button>`}).join('')}</div></div><h2>القرائن</h2><ul class="clues">${L.clues.map(c=>`<li>${ctext(c)}</li>`).join('')}</ul><h2>القطع · اضغطي ثم اختاري الموضع، أو اسحبي</h2><div class="grid weights">${L.pieces.map((p,i)=>`<button class="tile" ${s.solved?'disabled':''} data-piece="${i}" aria-pressed="${ui.selected===i}" aria-label="${names[i]} ${L.weights[i]}">${piece(i)}<span>${s.placement[i]===null?'غير معلّقة':'معلّقة'}</span></button>`).join('')}</div><button class="check" data-check>تحقق من التوازن</button>`;
}

const mounts=new WeakMap();
const prop=(e,k,v)=>{if(e[k]!==v)e[k]=v};
const attr=(e,k,v)=>{if(e.getAttribute(k)!==v)e.setAttribute(k,v)};
const txt=(e,v)=>prop(e,'textContent',String(v));
const asset=name=>new URL('./assets/'+name,import.meta.url).href;
export function render(board,L,s,ui){
 let r=mounts.get(board);
 if(!r||!board.contains(r.moving)){
  mount(board,L,s,ui);
  const slots=[...board.querySelectorAll('[data-slot]')].map(b=>{
   let image=b.querySelector('.weight-art');if(!image){image=b.ownerDocument.createElement('img');image.className='weight-art';image.alt='';b.insertBefore(image,b.querySelector('span'))}
   return {b,image,text:b.querySelector('span'),p:Number(b.dataset.slot)};
  });
  r={stats:[...board.querySelectorAll('.stats span')],moving:board.querySelector('.balance-moving'),slots,pieces:[...board.querySelectorAll('[data-piece]')]};mounts.set(board,r);
 }
 txt(r.stats[0],'يمين: '+s.right);txt(r.stats[2],'يسار: '+s.left);
 const doc=board.ownerDocument;
 const settle=!doc.hidden&&doc.documentElement.dataset.motion!=='reduce'&&!doc.defaultView.matchMedia('(prefers-reduced-motion:reduce)').matches;
 const tilt=Math.max(-7,Math.min(7,(s.right-s.left)*.25));
 r.moving.style.transition=settle?'transform '+(330+Math.abs(tilt)*14)+'ms cubic-bezier(.35,.14,.37,1.14)':'none';
 prop(r.moving.style,'transform',`rotate(${tilt}deg)`);
 r.slots.forEach(({b,image,text,p})=>{const i=s.placement.indexOf(p),empty=L.clues.some(c=>c.type==='empty'&&c.p===p);prop(b,'disabled',empty||s.solved);attr(b,'aria-label',`${p<0?'يسار':'يمين'} ${Math.abs(p)}${i>=0?' '+L.labels[i]:''}`);if(i>=0)attr(image,'src',asset(pieceArt(L.pieces[i])));
 if(image.dataset.slotPiece!==String(i)){
   image.getAnimations().forEach(a=>a.cancel());
   if(settle&&i>=0&&image.hasAttribute('data-slot-piece'))image.animate([{rotate:'-8deg'},{rotate:'5deg',offset:.38},{rotate:'-2deg',offset:.7},{rotate:'0deg'}],{duration:390+Math.min(180,L.weights[i]*15),easing:'ease-out'});
   image.dataset.slotPiece=String(i);
 }
 prop(image.style,'display',i<0?'none':'');txt(text,i>=0?L.weights[i]+'×'+Math.abs(p)+'='+Math.abs(p)*L.weights[i]:empty?'فارغ':'—');b.classList.toggle('occupied',i>=0);b.classList.toggle('available',ui.selected!==null&&!empty&&!s.solved)});
 r.pieces.forEach((b,i)=>{prop(b,'disabled',s.solved);attr(b,'aria-pressed',String(ui.selected===i));txt(b.lastElementChild,s.placement[i]===null?'غير معلّقة':'معلّقة')});
}
