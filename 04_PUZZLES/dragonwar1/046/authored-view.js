const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);const img=(name,alt='')=>`<img src="${new URL("./", import.meta.url).href}assets/${name}" alt="${alt}" draggable="false">`;
export const diaryPages=Object.freeze(Array.from('abcdefgh',c=>'assets/experience/art/L03_page_'+c+'.webp'));
const rel=(c,e)=>{let [k,a,b]=c;return k==='first'?`${e[a]} أولًا`:k==='last'?`${e[a]} أخيرًا`:k==='before'?`${e[a]} قبل ${e[b]}`:k==='adjacent'?`${e[a]} ملاصق لـ${e[b]}`:`بين ${e[a]} و${e[b]} حدث آخر`};
const statement=c=>{let n=ar(c.a+1),m=ar((c.b??0)+1);switch(c.type){case 'door':return `المفتاح للباب ${n}`;case 'notDoor':return `ليس الباب ${n}`;case 'either':return `الباب ${n} أو ${m}`;case 'truth':return `التمثال ${n} صادق`;case 'lie':return `التمثال ${n} كاذب`;case 'same':return `${n} و${m} متفقان في الصدق`;case 'different':return `${n} و${m} مختلفان في الصدق`;case 'count':return `عدد الكاذبين ${ar(c.a)}`}};
function mount(root,l,s,ui,assetURL){let leader=l.kind==='testimony'?'rawaa.webp':l.kind==='statues'?'ward.webp':s.solved?'nuha_success.png':'nuha_welcome.png';let instruction=l.kind==='testimony'?'خمسة أحداث وست شهادات. رتّب الأحداث من اليمين إلى اليسار، ثم المس الشاهد الوحيد الكاذب.':l.kind==='statues'?'باب واحد صحيح. المس الباب ثم كل تمثال لتحديد صادق أو كاذب؛ يجب أن تتسق جميع الأقوال.':'استعد اليوميات بترتيب القصاصات من الأعلى للأسفل. آخر كلمتين في كل قصاصة تطابقان أول كلمتين في التالية.';let body='';const disabled=s.solved?' disabled':'';
if(l.kind==='testimony'){body=`<h2>تسلسل الأحداث</h2><div class="timeline">${s.order.map((v,i)=>`<button class="tile" data-swap="${i}" aria-pressed="${ui.selected===i}"${disabled}><b>${ar(i+1)}</b>${l.events[v]}</button>`).join('')}</div><h2>الشهادات</h2><div class="witnesses">${l.clues.map((c,i)=>`<button class="witness" data-liar="${i}" aria-pressed="${s.liar===i}"${disabled}>${img('witness'+i+'.webp')}<span><small>الشاهد ${ar(i+1)}${s.liar===i?' · كاذب':''}</small>${rel(c,l.events)}</span></button>`).join('')}</div>`}
if(l.kind==='statues'){body=`<h2>الأبواب</h2><div class="doors">${Array.from({length:l.doors},(_,i)=>`<button class="door" data-door="${i}" aria-pressed="${s.door===i}"${disabled}>${img(s.solved&&s.door===i?'door_open.webp':'door_closed.webp')}<b>${ar(i+1)}</b>${s.door===i&&!s.solved?'<img class=key-marker src=assets/key.png alt="اختيارك">':''}</button>`).join('')}</div><h2>أقوال الحراس</h2><div class="statues">${l.claims.map((c,i)=>`<button class="statue" data-truth="${i}" data-value="${s.truth[i]}" aria-label="التمثال ${ar(i+1)}، ${statement(c)}، ${['غير محدد','صادق','كاذب'][s.truth[i]]}"${disabled}>${img('guardian_'+l.guardians[i]+'.webp')}<span><b>${ar(i+1)}.</b> ${statement(c)}</span><small>${['؟','صادق','كاذب'][s.truth[i]]}</small></button>`).join('')}</div>`}
if(l.kind==='diary'){body=`<p class="sub">البداية: ${l.start} — النهاية: ${l.end}</p><div class="strips">${s.order.map((v,i)=>{let f=l.fragments[v];return `<button class="strip" style="background-image:url('${assetURL(diaryPages[v])}')" data-swap="${i}" aria-pressed="${ui.selected===i}"${disabled}><b>${ar(i+1)}</b><span><strong>${f[0]}</strong> ${f[1]} <strong>${f[2]}</strong></span></button>`}).join('')}</div>`}
root.className=l.kind;root.innerHTML=`<header><h1>${l.title}</h1><div class="tools"><button data-action="hint"${disabled}>تلميح</button><button data-action="reset">إعادة</button><button data-action="sound" aria-pressed="${ui.sound}">${ui.sound?'صوت':'صامت'}</button></div></header><div class="lead">${img(leader,l.kind==='testimony'?'رواء':l.kind==='statues'?'ورد':'نهى')}<p>${instruction}</p></div><section class="board">${body}</section>${s.solved?'':`<button class="seal" data-action="verify">${l.kind==='diary'?'اقرأ اليوميات':'تحقق'}</button>`}<div class="feedback" role="status" data-status="${ui.status}">${ui.message}</div>`}

const mounts=new WeakMap();const prop=(e,k,v)=>{if(e[k]!==v)e[k]=v};const attr=(e,k,v)=>{if(e.getAttribute(k)!==v)e.setAttribute(k,v)};const txt=(e,v)=>prop(e,'textContent',String(v));const asset=name=>new URL('./assets/'+name,import.meta.url).href;
export function render(root,l,s,ui,assetURL){
 let r=mounts.get(root);
 if(!r||!root.contains(r.feedback)){
  mount(root,l,{...s,solved:false},ui,assetURL);
  const fragments=[];
  for(const b of root.querySelectorAll('[data-swap]')){
   const i=Number(b.dataset.swap),v=s.order[i];b.dataset.fragment=v;fragments[v]=b;
  }
  r={fragments,board:root.querySelector('.strips'),hero:root.querySelector('.lead img'),hint:root.querySelector('[data-action=hint]'),sound:root.querySelector('[data-action=sound]'),seal:root.querySelector('.seal'),feedback:root.querySelector('.feedback')};mounts.set(root,r)
 }
 const focus=root.getRootNode().activeElement;
 s.order.forEach((v,i)=>{
  const b=r.fragments[v];
  if(r.board.children[i]!==b)r.board.insertBefore(b,r.board.children[i]??null);
  attr(b,'data-swap',String(i));attr(b,'aria-pressed',String(ui.selected===i));prop(b,'disabled',s.solved);
  txt(b.firstElementChild,ar(i+1));
 });
 if(focus&&r.board.contains(focus)&&!focus.disabled&&root.getRootNode().activeElement!==focus)focus.focus({preventScroll:true});
 attr(r.hero,'src',asset(s.solved?'nuha_success.png':'nuha_welcome.png'));prop(r.hint,'disabled',s.solved);attr(r.sound,'aria-pressed',String(ui.sound));txt(r.sound,ui.sound?'صوت':'صامت');prop(r.seal.style,'display',s.solved?'none':'');attr(r.feedback,'data-status',ui.status);txt(r.feedback,ui.message)
}
