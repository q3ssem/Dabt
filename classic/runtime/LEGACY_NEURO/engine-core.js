
(()=>{const vp=document.querySelector('meta[name=viewport]');const c='width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover';if(vp)vp.content=c;else{const m=document.createElement('meta');m.name='viewport';m.content=c;document.head.appendChild(m)}
  const stop=e=>e.preventDefault();['gesturestart','gesturechange','gestureend'].forEach(t=>document.addEventListener(t,stop,{passive:false}));
  document.addEventListener('touchmove',e=>{if(e.touches.length>1||(e.scale!==undefined&&e.scale!==1))e.preventDefault()},{passive:false});
  document.addEventListener('wheel',e=>{if(e.ctrlKey)e.preventDefault()},{passive:false})})();

/* ================= utilities ================= */
const $=s=>document.querySelector(s);
const rnd=n=>Math.floor(Math.random()*n);
const pick=a=>a[rnd(a.length)];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const AW={times:['مرة واحدة','مرتين','مرات','مرة'],min:['دقيقة واحدة','دقيقتين','دقائق','دقيقة'],sec:['ثانية واحدة','ثانيتين','ثوانٍ','ثانية'],cyc:['دورة واحدة','دورتين','دورات','دورة'],step:['خطوة واحدة','خطوتين','خطوات','خطوة'],wrong:['اختيار خاطئ واحد','اختياران خاطئان','اختيارات خاطئة','اختيارًا خاطئًا']};
const arN=(n,w)=>n===1?w[0]:n===2?w[1]:n>=3&&n<=10?n+' '+w[2]:n+' '+w[3];
const fmtDur=s=>{s=Math.max(1,Math.round(s));const m=Math.floor(s/60),r=s%60;return m?arN(m,AW.min)+(r?' و'+arN(r,AW.sec):''):arN(r,AW.sec)};

const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let cleanup=[],keyH=null;
const later=(f,ms)=>{const t=setTimeout(f,ms);cleanup.push(()=>clearTimeout(t));return t};
const every=(f,ms)=>{const t=setInterval(f,ms);cleanup.push(()=>clearInterval(t));return t};
function stopAll(){cleanup.forEach(f=>f());cleanup=[];keyH=null}
document.addEventListener('keydown',e=>{if(keyH)keyH(e)});
const dayKey=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const addDays=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};

/* ================= sound ================= */
let AC=null,MASTER=null;const SB={};let SB_READY=false;
/* sound bank: every effect is synthesised inside the app once, stored as an AudioBuffer, and replayed — no files, no network */
function acInit(){if(AC)return AC;const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;AC=new C();const comp=AC.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=4;comp.attack.value=.003;comp.release.value=.15;MASTER=AC.createGain();MASTER.gain.value=.9;MASTER.connect(comp);comp.connect(AC.destination);buildBank();return AC}
function audioOK(){if(document.hidden||!acInit())return false;if(AC.state==='suspended')AC.resume().catch(()=>{});clearTimeout(audioOK.t);audioOK.t=setTimeout(()=>{try{if(AC&&AC.state==='running')AC.suspend()}catch(e){}},5000);return true}
function voice(ctx,out,f,t,d,{type='sine',v=.2,att=.005,harm=[[1,1]],bend=0}={}){harm.forEach(([m,a])=>{const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f*m,t);if(bend)o.frequency.exponentialRampToValueAtTime(Math.max(30,f*m*bend),t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*a,t+att);g.gain.exponentialRampToValueAtTime(.0006,t+d);o.connect(g);g.connect(out);o.onended=()=>{o.disconnect();g.disconnect()};o.start(t);o.stop(t+d+.03)})}
const MAR=[[1,1],[4,.28],[10,.06]],BELL=[[1,1],[2.76,.35],[5.4,.12]];
const SB_DEF={ok1:c=>voice(c,c.destination,784,0,.22,{harm:MAR,v:.32}),ok2:c=>voice(c,c.destination,880,0,.22,{harm:MAR,v:.32}),ok3:c=>voice(c,c.destination,988,0,.22,{harm:MAR,v:.32}),ok4:c=>voice(c,c.destination,1175,0,.24,{harm:MAR,v:.32}),
  bad:c=>{voice(c,c.destination,220,0,.26,{type:'triangle',v:.28,bend:.55});voice(c,c.destination,233,0,.26,{type:'triangle',v:.16,bend:.55})},
  tick:c=>voice(c,c.destination,1320,0,.06,{harm:[[1,1]],v:.18,att:.002}),lit:c=>voice(c,c.destination,523,0,.3,{harm:BELL,v:.26}),
  go:c=>{voice(c,c.destination,660,0,.16,{harm:MAR,v:.26});voice(c,c.destination,990,.09,.3,{harm:MAR,v:.3})},
  lvl:c=>[784,1047,1319].forEach((f,i)=>voice(c,c.destination,f,i*.07,.32,{harm:BELL,v:.22})),
  win:c=>[523,659,784,1047,1319].forEach((f,i)=>voice(c,c.destination,f,i*.09,.55,{harm:BELL,v:.22})),
  flip:c=>voice(c,c.destination,1400,0,.07,{type:'triangle',v:.16,att:.002,bend:.6}),pop:c=>voice(c,c.destination,600,0,.12,{harm:[[1,1],[2,.3]],v:.24,att:.003,bend:1.8}),nav:c=>voice(c,c.destination,1760,0,.045,{v:.1,att:.002})};
function buildBank(){const O=window.OfflineAudioContext||window.webkitOfflineAudioContext;if(!O||SB_READY)return;const sr=AC.sampleRate||44100;
  Promise.all(Object.entries(SB_DEF).map(([k,fn])=>{try{const duration={ok1:.26,ok2:.26,ok3:.26,ok4:.28,bad:.30,tick:.10,lit:.34,go:.43,lvl:.50,win:.95,flip:.11,pop:.16,nav:.085}[k]||1.1;const c=new O(1,Math.ceil(sr*duration),sr);fn(c);return c.startRendering().then(b=>{SB[k]=b})}catch(e){return Promise.resolve()}})).then(()=>{SB_READY=Object.keys(SB).length>0}).catch(()=>{})}
function playBuf(k,delay=0,rate=1){if(S.st.mute||!audioOK())return false;const b=SB[k];if(!b)return false;try{const s=AC.createBufferSource();s.buffer=b;s.playbackRate.value=rate;s.connect(MASTER);s.onended=()=>s.disconnect();s.start(AC.currentTime+.01+delay);return true}catch(e){return false}}
function tone(f,d=.09,type='sine',v=.07,delay=0){if(S.st.mute)return;try{if(!audioOK())return;voice(AC,MASTER,f,AC.currentTime+.01+delay,Math.max(.05,d*1.3),{type,v:Math.min(.35,v*2.6),harm:type==='sine'?MAR:[[1,1]]})}catch(e){}}
const sfx={ok:m=>{const k='ok'+clamp(m|0||1,1,4);if(!playBuf(k))tone(660+m*110,.1,'triangle')},bad:()=>{if(!playBuf('bad'))tone(180,.2,'triangle',.05)},tick:()=>{if(!playBuf('tick'))tone(520,.07)},
  go:()=>{if(!playBuf('go'))tone(990,.18,'triangle')},lit:()=>{if(!playBuf('lit'))tone(440,.12)},win:()=>{if(!playBuf('win'))[523,659,784,1047].forEach((f,i)=>tone(f,.18,'triangle',.07,i*.11))},lvl:()=>{if(!playBuf('lvl'))[784,1175].forEach((f,i)=>tone(f,.12,'triangle',.06,i*.08))},flip:()=>{if(!playBuf('flip'))tone(1400,.05)},pop:()=>{if(!playBuf('pop'))tone(600,.08)},nav:()=>{if(!playBuf('nav'))tone(1760,.03,'sine',.03)}};
/* iOS/Safari: sound stays inside the app — 'ambient' session (no Now Playing, mixes with other audio), suspended when the app is left, woken by the next tap */
function unlockAudio(){try{if(!acInit())return;if(AC.state==='running')return;AC.resume();const b=AC.createBuffer(1,1,22050),src=AC.createBufferSource();src.buffer=b;src.connect(AC.destination);src.start(0)}catch(e){}}
try{if(navigator.audioSession)navigator.audioSession.type='ambient'}catch(e){}
['pointerdown','touchend','keydown'].forEach(ev=>document.addEventListener(ev,unlockAudio,{capture:true,passive:true}));
const sleepAudio=()=>{try{if(AC&&AC.state==='running')AC.suspend()}catch(e){}};
document.addEventListener('visibilitychange',()=>{if(document.hidden)sleepAudio()});window.addEventListener('pagehide',sleepAudio);window.addEventListener('blur',sleepAudio);

/* ================= storage: per-person db, localStorage fallback ================= */
const S={
  st:{v:1,hist:[],best:{},lv:{},days:{},wdone:{},wk:null,life:{},assess:[],enc:null,mylist:null,coach:null,plan:null,mute:false},ref:null,cloud:false,timer:null,
  loadLocal(){try{const v=localStorage.getItem('classic-brain:v1:progress');if(v)Object.assign(this.st,JSON.parse(v))}catch(e){}},
  merge(r){if(!r)return;const st=this.st,ids=new Set(st.hist.map(h=>h.id));(r.hist||[]).forEach(h=>{if(!ids.has(h.id))st.hist.push(h)});st.hist.sort((a,b)=>a.ts-b.ts);if(st.hist.length>400)st.hist=st.hist.slice(-400);
    for(const[k,v]of Object.entries(r.best||{}))st.best[k]=Math.max(st.best[k]||0,v);
    {const newer=(r.savedAt||0)>(st.savedAt||0);for(const[k,v]of Object.entries(r.lv||{}))if(newer||st.lv[k]==null)st.lv[k]=v;st.savedAt=Math.max(st.savedAt||0,r.savedAt||0)}
    for(const[k,v]of Object.entries(r.days||{}))st.days[k]=Math.max(st.days[k]||0,v);
    st.wdone=st.wdone||{};for(const[k,v]of Object.entries(r.wdone||{}))st.wdone[k]=1;if(r.wk&&(!st.wk||r.wk.d>st.wk.d))st.wk=r.wk;
    st.life=st.life||{};for(const[d,o]of Object.entries(r.life||{})){const m={...(st.life[d]||{})};for(const[k,v]of Object.entries(o||{}))m[k]=m[k]||v;st.life[d]=m}
    const at=new Set((st.assess||[]).map(a=>a.ts));st.assess=[...(st.assess||[]),...(r.assess||[]).filter(a=>!at.has(a.ts))].sort((a,b)=>a.ts-b.ts);
    const newer=(a,b,f)=>!a?b:!b?a:(f(b)>f(a)?b:a);st.enc=newer(st.enc,r.enc,x=>x.ts||0);st.mylist=newer(st.mylist,r.mylist,x=>(x.ts||0)+(x.reviews||0));st.coach=newer(st.coach,r.coach,x=>x.d||'');st.plan=newer(st.plan,r.plan,x=>x.w||'');
    if(typeof r.mute==='boolean')st.mute=r.mute;if(r.skin)st.skin=r.skin;if(r.look)st.look=r.look;st.chal=st.chal||{};for(const[k,v]of Object.entries(r.chal||{}))if(v)st.chal[k]=1;st.boost=newer(st.boost,r.boost,x=>x.w||'');st.boostAt=Math.max(st.boostAt||0,r.boostAt||0)||undefined;if(typeof r.move==='boolean')st.move=r.move;
    if(r.puz){const p=st.puz=st.puz||{};p.pts=Math.max(p.pts||0,r.puz.pts||0);p.rid={...(r.puz.rid||{}),...(p.rid||{})};p.n=p.n||{};for(const[k,v]of Object.entries(r.puz.n||{}))p.n[k]=Math.max(p.n[k]||0,v);if((r.puz.daily||'')>(p.daily||''))p.daily=r.puz.daily}
    if(r.kids&&(!st.kids||(r.kids.ts||0)>(st.kids.ts||0)))st.kids=r.kids;},
  prune(){if(typeof GM==='undefined')return;const st=this.st;['path','corsi','set','rot','draw','wcst','story','pal','trans','explore','pz_pic','pz_keys','pz_slide','pz_akari','pz_queen','pz_peg','pz_knight','sweep','breath','emo','ideas','mst','freeze','hawk','symbol','time','rhythm','pinball','audio','stroop'].forEach(k=>{if(!GM[k])delete st.lv[k]});
    for(const k of Object.keys(st.best||{}))if(!GM[k])delete st.best[k];if(st.wk&&!(st.wk.ids||[]).every(id=>GM[id]))st.wk=null;if(st.plan&&!(st.plan.ids||[]).every(GOK))st.plan=null;
    if(st.boost&&st.boost.ids)st.boost.ids=st.boost.ids.filter(id=>GM[id]);if(st.coach&&Array.isArray(st.coach.plan))st.coach.plan=st.coach.plan.filter(p=>p&&GOK(p.id))},
  mergeX(r){const st=this.st,del=new Set([...(st.cardsDel||[]),...(r.cardsDel||[])]);st.cardsDel=[...del].slice(-300);const m=new Map();[...(st.cards||[]),...(r.cards||[])].forEach(c=>{if(!c||del.has(c.id))return;const o=m.get(c.id);if(!o||(c.ts||0)>(o.ts||0))m.set(c.id,c)});st.cards=[...m.values()];
    st.badges=[...new Set([...(st.badges||[]),...(r.badges||[])])];if(r.challenge&&(!st.challenge||r.challenge.at>st.challenge.at))st.challenge=r.challenge},
  save(){this.st.savedAt=Date.now();try{localStorage.setItem('classic-brain:v1:progress',JSON.stringify(this.st))}catch(e){}
    if(this.ref){clearTimeout(this.timer);this.timer=setTimeout(()=>{this.ref.set(JSON.parse(JSON.stringify(this.st))).catch(()=>{})},600)}},
  async connect(){ return; /* standalone: local progress only */
    for(let i=0;i<24&&!window.claude;i++)await sleep(250);
    if(!window.claude||!window.claude.use)return;
    try{const[db,user]=await Promise.all([claude.use('db'),claude.use('user')]);if(!db||!user)return;
      const id=await user.id();if(!id)return;
      this.ref=db.doc('data/users/'+id+'/progress/main');
      const snap=await this.ref.get();if(snap.exists){this.merge(snap.data());this.mergeX(snap.data())}this.prune();
      this.cloud=true;this.save();applySkin();renderAll()}catch(e){this.ref=null}
  }
};
S.loadLocal();
const applySkin=()=>{document.documentElement.dataset.skin=S.st.skin||'dark'};applySkin();

/* ================= catalogue ================= */
const CATS={
  mem:{n:'الذاكرة',c:'var(--mem)',hex:'#3FD0E8',d:'تخزين المعلومة واسترجاعها'},
  spa:{n:'المكان',c:'var(--spa)',hex:'#A595FF',d:'التصور والتوجه والملاحة'},
  log:{n:'المنطق',c:'var(--log)',hex:'#8BE36A',d:'الاستدلال والتخطيط'},
  spd:{n:'السرعة',c:'var(--spd)',hex:'#FF6B5A',d:'سرعة الإدراك والمعالجة'},
  foc:{n:'الانتباه',c:'var(--foc)',hex:'#FFB547',d:'التركيز ومقاومة التشتت'},
  flx:{n:'المرونة',c:'var(--flx)',hex:'#FF5FA8',d:'التنقل بين القواعد'}
};
const I={ /* game glyphs, drawn on a 48 grid */
 sw:'<svg viewBox="0 0 48 48" fill="none" stroke="#0A0E1C" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M8 16h28l-7-7M40 32H12l7 7"/></svg>',
};

/* ---------- normalisers: raw metric -> 0..1000 brain index ---------- */
const up=x=>m=>Math.round(clamp(1000*m/x,0,1000));

const pct=m=>Math.round(clamp(m,0,1)*1000);

/* ---------- Research-informed additions v1: inhibition, reverse span, deduction ---------- */
function makeBrake(){
 const C=[['أحمر','#FF5F6D'],['أزرق','#4C8DFF'],['أخضر','#48C78E'],['أصفر','#F5C84C']];
 return lv=>{const ink=pick(C),match=lv===1||rnd(100)<(lv<=3?35:15),word=match?ink:pick(C.filter(c=>c[0]!==ink[0])),shown=word,opts=shuffle(C.slice());
 return {prompt:`<div class="sub">اختر <b>لون الحبر</b> ولا تقرأ معنى الكلمة.</div><div style="font-size:clamp(38px,10vw,64px);font-weight:900;padding:22px;color:${ink[1]}">${shown[0]}</div>`,
 opts:opts.map(c=>({html:`<span style="display:inline-flex;align-items:center;gap:9px"><i style="width:18px;height:18px;border-radius:50%;background:${c[1]};display:inline-block"></i>${c[0]}</span>`})),
 ans:opts.findIndex(c=>c[0]===ink[0]),cols:2};};
}
function makeReverseSpan(){
 const D=['١','٢','٣','٤','٥','٦','٧','٨','٩'];
 return lv=>{const len=Math.min(7,2+Math.floor((lv-1)*.9)),seq=Array.from({length:len},()=>pick(D)),answer=seq.slice().reverse().join(' ');
 const candidates=[answer];for(let shift=1;shift<=3;shift++)candidates.push(seq.slice().reverse().map(v=>D[(D.indexOf(v)+shift)%D.length]).join(' '));
 const opts=shuffle(candidates),correct=opts.indexOf(answer);let digits=[],locked=false,update,submit;
 return {prompt:`<div class="sub">احفظ السلسلة، ثم ابنِ الإجابة من الأخير إلى الأول.</div><div class="span-model" dir="ltr">${seq.map(v=>`<b>${v}</b>`).join('')}</div><div class="span-editor"></div>`,
 opts:opts.map(v=>({html:v})),ans:correct,cols:2,
 mount(host,api){const box=host.querySelector('.span-editor');box.innerHTML=`<div class="span-slots" dir="ltr" aria-label="إجابتك"></div><div class="span-pad">${D.map(v=>`<button type="button" data-digit="${v}">${v}</button>`).join('')}</div><div class="span-actions"><button type="button" data-delete>احذف الأخير</button><button type="button" data-submit disabled>تحقق من الإجابة</button></div><p class="span-status" role="status"></p>`;
 const slots=box.querySelector('.span-slots'),check=box.querySelector('[data-submit]'),status=box.querySelector('.span-status');
 update=()=>{slots.innerHTML=Array.from({length:len},(_,i)=>`<b>${digits[i]||'—'}</b>`).join('');check.disabled=locked||digits.length!==len;box.querySelectorAll('[data-digit]').forEach(b=>b.disabled=locked||digits.length===len);status.textContent='اخترت '+digits.length+' من '+len;};
 const add=v=>{if(!locked&&digits.length<len){digits.push(v);update();}};
 box.querySelectorAll('[data-digit]').forEach(b=>b.onclick=()=>add(b.dataset.digit));
 const del=()=>{if(!locked){digits.pop();update();}};box.querySelector('[data-delete]').onclick=del;
 submit=()=>{if(locked||digits.length!==len)return;locked=true;update();api.answer(digits.join(' ')===answer?correct:(correct+1)%opts.length);};check.onclick=submit;
 this.inputKey=e=>{if(e.repeat)return;let v=/^[1-9]$/.test(e.key)?D[+e.key-1]:D.includes(e.key)?e.key:null;if(v){e.preventDefault();add(v);}else if(e.key==='Backspace'){e.preventDefault();del();}else if(e.key==='Enter'){e.preventDefault();submit();}};update();
 },
 onAns(good){const status=$('#qp .span-status');if(status){status.textContent=good?'ترتيب صحيح':'الترتيب الصحيح: '+answer;status.classList.add(good?'good':'bad');}}
 };};
}
function makeDeduction(){
 const Q=[
 ['كل النوارس طيور. وكل الطيور لها أجنحة.','كل النوارس لها أجنحة.',['كل ما له أجنحة نورس.','بعض النوارس لا تطير.','كل الطيور نوارس.']],
 ['إذا أضاء المصباح فالبطارية موصولة. المصباح مضاء.','البطارية موصولة.',['البطارية ممتلئة تماماً.','كل البطاريات تشغّل المصابيح.','المصباح سيبقى مضاءً دائماً.']],
 ['إذا كان الشكل مربعاً فهو رباعي الأضلاع. هذا الشكل ليس رباعي الأضلاع.','هذا الشكل ليس مربعاً.',['هذا الشكل دائرة.','كل رباعي الأضلاع مربع.','الشكل له ثلاثة أضلاع.']],
 ['كل الرسائل المختومة سرية. هذه الرسالة مختومة.','هذه الرسالة سرية.',['كل الرسائل سرية.','كل الرسائل السرية مختومة.','هذه الرسالة طويلة.']],
 ['إذا هطل المطر ابتل الطريق. الطريق غير مبتل.','لم يهطل المطر.',['هطل المطر ثم جف الطريق.','الطقس مشمس بالضرورة.','كل الطرق مغطاة.']],
 ['بعض الكتب مصورة. وكل كتاب مصور مناسب للأطفال.','بعض الكتب مناسبة للأطفال.',['كل الكتب مناسبة للأطفال.','لا كتاب مصور مناسب للكبار.','كل ما يناسب الأطفال كتاب.']]
 ];
 return lv=>{const q=Q[rnd(Math.min(Q.length,2+lv))],opts=shuffle([q[1],...q[2]]);return {prompt:`<div class="sub">اختر الاستنتاج الذي <b>يلزم منطقياً فقط</b>.</div><div class="deduction-facts">${q[0].split('.').map(t=>t.trim()).filter(Boolean).map((t,i)=>`<article class="deduction-fact"><span class="fact-index">${i+1}</span><p>${esc(t)}</p></article>`).join('')}</div><div class="deduction-question">أي بطاقة استنتاج تتبع هذه المعطيات؟</div>`,
 opts:opts.map(v=>({html:`<span style="font-size:16px;line-height:1.6">${v}</span>`})),ans:opts.indexOf(q[1]),cols:1};};
}

const G=[
 {id:'dual',cat:'mem',ev:1,col:['#00E0B8','#2F9BFF'],name:'الثنائي N-Back',lab:'Dual N-Back',why:'في تجربة جونز هوبكنز تحسنت الذاكرة العاملة 30% مع هذا التمرين، أي ضعف التمرين المنافس.',how:['يظهر حرف في مربع كل ثانيتين ونصف.','«الموقع» إذا تكرر المكان قبل N خطوات، و«الحرف» إذا تكرر الحرف.','قد يتكرر الاثنان، فاضغط الزرين.'],norm:up(3.5),run:runDual},
 {id:'juggle',cat:'mem',ev:1,col:['#7FE7FF','#B07BFF'],name:'الأرقام الطائرة',lab:'Juggle Factor',why:'تتبّع دوائر متحركة وتحفظ أين ظهر كل رقم في الوقت نفسه: هذا «مدى معقد»، وهو النوع الذي انتقل أثره لمهام ذاكرة أخرى في دراسة Harrison 2013.',how:['تظهر الأرقام داخل الدوائر المتحركة واحدًا تلو الآخر.','عندما تتوقف الدوائر، المسها بترتيب الأرقام.','مع التقدم: دوائر أكثر وأسرع، ثم ترتيب عكسي، ثم أرقام عشوائية.'],norm:up(9),run:runJuggle},
 {id:'crash',cat:'mem',col:['#FFB3D9','#7A9BFF'],name:'الدخيل',lab:'Scene Crasher',why:'يدرّب الذاكرة البصرية العاملة: الاحتفاظ بتفاصيل مشهد كامل ثم اكتشاف ما تغيّر فيه.',how:['احفظ الأشياء المعروضة.','يغطيها تشويش لحظة.','تعود ومعها شيء جديد: المسه. عدد الأشياء يزيد كلما أصبت.'],norm:m=>Math.round(clamp((m-3)/9*1000,0,1000)),run:runCrash},
 {id:'loci',cat:'mem',ev:1,col:['#7AF0D2','#22B6C9'],name:'قصر الذاكرة',lab:'Method of Loci',why:'طريقة أبطال الذاكرة: بعد 40 يومًا قفز التذكر من 26 كلمة إلى 62، وبقي الأثر بعد 4 أشهر.',how:['تمشي في بيت من 9 أماكن، وفي كل مكان شيء.','تخيّل كل شيء في مكانه بصورة غريبة ومبالغ فيها.','ثم امشِ نفس الطريق وتذكر ما وضعته.'],norm:up(9),run:runLoci},
 {id:'faces',cat:'mem',ev:1,col:['#FFB3C7','#FF6FA0'],name:'الأسماء والوجوه',lab:'Face-Name Association',why:'ربط الاسم بميزة لافتة في الوجه تفوّق في تجربة عشوائية على كبار السن، وبقي أثره بعد شهر.',how:['تتعرف على أشخاص: اسم ومهنة وميزة لافتة.','اربط الاسم بالميزة بصورة ذهنية.','ثم تذكّر الأسماء مرتين بترتيب مختلف.'],norm:pct,run:runFaces},
 {id:'cards',cat:'mem',ev:1,manual:1,col:['#9BF6C9','#4FA8FF'],name:'بطاقاتي',lab:'Spaced Cards',why:'المراجعة المتباعدة من أقوى طرق الحفظ: في دراسة 2024 حسّن تطبيق مراجعة متباعدة حفظ المعلومات حتى لدى كبار السن ومرضى الضعف الإدراكي البسيط، ولم تُنسَ بعد أسبوع.',how:['اكتب بطاقات لما تريد حفظه فعلًا: آيات، أرقام، أسماء، معلومات عمل.','راجعها: حاول التذكر ثم اكشف الجواب.','ما تذكرته يتباعد (1، 2، 4، 7، 15، 30، 60 يومًا)، وما نسيته يعود قريبًا.'],norm:pct,run:runCards,nocd:1},
 {id:'mylist',cat:'mem',manual:1,noIndex:1,nocd:1,col:['#9BF6C9','#2FC0A0'],name:'قصر ذاكرتك',lab:'Your List + Spaced Retrieval',why:'تطبيق «قصر الذاكرة» على قائمتك الحقيقية، ثم مراجعات متباعدة: الاختبار يثبت الذاكرة أكثر من إعادة القراءة (56% مقابل 42% بعد أسبوع).',how:['اكتب قائمتك: مقاضي، مهام، أفكار.','نوزعها على أماكن البيت وتتخيل كل شيء في مكانه.','ثم نذكّرك بمراجعتها بعد يوم، ثم 3 أيام، ثم أسبوع.'],norm:pct,run:runMyList},
 {id:'pm',cat:'mem',ev:1,col:['#FFE27A','#FFA23D'],name:'لا تنسَ!',lab:'Prospective Memory',why:'تدريب «ذاكرة المستقبل» في لعبة Virtual Week ضاعف عدد المهام التي تذكّرها كبار السن، وامتد أثره لمهام يومية مثل تعليمات الدواء.',how:['صنّف الأرقام: زوجي أم فردي.','إذا ظهر الرقم داخل إطار ذهبي: اضغط ★ بدل التصنيف.','واضغط ⏱ عند مرور 30 ثانية ثم 60. الوقت مخفي، وزر 👁 يريك ما مضى.'],norm:pct,run:runPM},
 {id:'mmap',cat:'spa',col:['#B9A6FF','#5FE3C0'],name:'الخريطة المقلوبة',lab:'Mental Map',why:'تحفظ مواقع الأشياء ثم تبنيها بعد أن تدور الشبكة أو تنقلب أو تنزاح: ذاكرة مكانية مع تدوير ذهني، كما في تمارين الملاحة لدى BrainHQ.',how:['احفظ مكان كل شيء في الشبكة.','تتحرك الشبكة (دوران، مرآة، أو إزاحة) ويبقى شيء ثابت كمرجع.','ضع الباقي في أماكنه الجديدة. من المستوى 6 لا نخبرك بالحركة.'],norm:up(7),run:runMMap},
 {id:'compass',cat:'spa',col:['#9FD6FF','#FFC75A'],name:'البوصلة',lab:'True North',why:'تحفظ مسارًا من الاتجاهات ثم تنفّذه، وتعيد توجيه نفسك في كل محطة دون بوصلة: تدريب على تحويل الاتجاه المطلق (شمال/شرق) إلى اتجاه بالنسبة لك.',how:['احفظ التعليمات: قطار شمالًا ثم شرقًا…','في كل محطة اختر القطار المتجه للاتجاه المطلوب.','بعد المحطة الأولى تختفي البوصلة: اتجاه وصولك هو أعلى الشاشة.'],norm:up(7),run:runCompass},
 {id:'nav',cat:'spa',col:['#7AE6C8','#4C8DFF'],name:'الملّاح',lab:'Wayfinding',why:'سائقو تاكسي لندن الذين حفظوا خريطة المدينة كبُر لديهم الجزء الخلفي من الحُصين بعد 3-4 سنوات تدريب، ولم يكبر عند من فشلوا.',how:['احفظ الخريطة: بدايتك والنقاط المرقّمة.','تختفي الخريطة إلا ما مشيت فيه: تنقّل بالأسهم أو بالسحب.','زر النقاط بالترتيب بأقصر طريق. لديك نظرة واحدة للخريطة.'],norm:pct,run:runNav},
 {id:'delay',cat:'mem',hidden:1,ev:1,col:['#7AF0D2','#3FD0E8'],name:'التذكر المؤجل',lab:'Delayed Recall',why:'التذكر بعد فاصل زمني كان أقوى مؤشر عصبي نفسي لتحول ضعف الذاكرة البسيط إلى زهايمر.',how:[],norm:pct},
 {id:'fold',cat:'spa',ev:1,col:['#FFD9A0','#FF8FB1'],name:'طيّ الورق',lab:'Paper Folding',why:'تمرين «التصوّر المكاني»: في دراسة Wright 2008 تمرّن المشاركون 21 يومًا على طيّ الورق ذهنيًا، فتحسّن أيضًا الدوران الذهني الذي لم يتدربوا عليه، ومع أشكال جديدة لم يروها.',how:['تُطوى الورقة خطوة خطوة ثم تُثقب.','تخيّل فتحها، واختر شكلها بعد الفتح.','من المستوى 4 تظهر أسئلة المكعب: أي شكل يقابل الشكل المحاط بعد طيّ الشبكة؟'],norm:up(14),quiz:{dur:120,gen:genFold,max:6}},
 {id:'matrix',cat:'log',col:['#A6F05A','#2FD6A0'],name:'المصفوفات',lab:'Matrix Reasoning',why:'مصفوفات رافن أشهر مقياس للذكاء السائل، أي حل مشكلات لم ترها من قبل.',how:['شبكة 3×3 تتغير وفق قواعد.','حلّل الصفوف والأعمدة.','اختر الخانة الناقصة.'],norm:up(14),quiz:{dur:90,gen:genMatrix,max:5}},
 {id:'series',cat:'log',ev:1,col:['#C6F36B','#2FD6A0'],name:'سلاسل الأنماط',lab:'Letter & Shape Series',why:'هذا نوع تدريب الاستدلال في دراسة ACTIVE: بقي أثره 10 سنوات، وقلّت معه صعوبة المهام اليومية.',how:['تظهر سلسلة حروف أو أشكال بينها نمط.','اكتشف القاعدة: تكرار، أو قفز في الحروف الهجائية، أو تناوب.','اختر التالي. لا حساب، منطق فقط.'],norm:up(18),quiz:{dur:75,make:makeSeries,max:6}},
 {id:'xw',cat:'log',ev:1,manual:1,col:['#F7E27A','#9BE36A'],name:'الكلمات المتقاطعة',lab:'Daily Arabic Crossword',why:'في تجربة على مصابين بضعف إدراكي بسيط تفوّقت الكلمات المتقاطعة على ألعاب Lumosity في الذاكرة والوظائف اليومية بعد 78 أسبوعًا، مع ضمور أقل في الدماغ.',how:['المس خانة لتختار كلمتها، والمسها مرة ثانية لتبديل الاتجاه.','اكتب بلوحة الحروف؛ الأفقي يُقرأ من اليمين.','«كشف حرف» يساعدك لكنه يخصم من نتيجتك.'],norm:pct,run:runXW,nocd:1},
 {id:'hawk',cat:'spd',ev:1,col:['#FFB86B','#FF5E7E'],name:'عين الصقر',lab:'Hawk Eye · Visual Speed',why:'من عائلة تدريب السرعة الإدراكية التي خفّضت خطر الخرف في ACTIVE: يدرّب دقة الرؤية في أجزاء من الثانية.',how:['قبل كل سرب نعرض لك الطائر المختلف وشبيهه.','تومض الطيور حول المنتصف لحظة: المس مكان المختلف.','العرض يقصر كلما أصبت، ويطول إذا أخطأت.'],norm:m=>Math.round(clamp(1000*(1200-m)/1100,0,1000)),run:runHawk},
 {id:'piano',cat:'mem',ev:1,sound:1,col:['#FFE08A','#FF7AA8'],name:'العازف',lab:'Melody Memory',why:'تحليل 2025 جمع 9 تجارب على 625 شخصًا فوق الستين: التدريب الموسيقي حسّن الوظائف التنفيذية والذاكرة. هنا تتعلم ألحانًا وتعزفها من ذاكرتك، وهي أقرب تجربة لتعلّم آلة داخل لعبة.',how:['استمع إلى لحن قصير (وراقب المفاتيح في البداية).','اعزفه بنفس الترتيب على البيانو.','اللحن يطول مع كل نجاح. من المستوى 7 تعزف بالأذن فقط. تحتاج صوتًا.'],norm:m=>Math.round(clamp((m-2)/8*1000,0,1000)),run:runPiano},
 {id:'scene',cat:'mem',col:['#9FE8FF','#FFB86B'],name:'التفاصيل الدقيقة',lab:'Episodic Specificity',why:'مستوحاة من تدريب «التحديد العرضي» (SPECTRA 2023): استرجاع المشهد بتفاصيله (المكان، الأشخاص، الأفعال) حسّن التذكر، وظهر أثره في حل المشكلات والإبداع. الدراسة أولية وصغيرة.',how:['راقب مشهدًا قصيرًا: من دخل، بأي لون، ماذا يحمل، ماذا مرّ في السماء.','أغمض عينيك واسترجعه لثوانٍ.','أجب عن أسئلة التفاصيل. المشاهد تزداد ازدحامًا وسرعة مع المستوى.'],norm:pct,run:runScene},
 {id:'symspan',cat:'mem',ev:1,col:['#FF9DE2','#9B7BFF'],name:'المرآة والمواقع',lab:'Symmetry Span',why:'تدريب «المدى المعقد»: تحفظ وأنت منشغل بمهمة ثانية. في دراسة Harrison 2013 كان هذا النوع وحده الذي انتقل أثره لاختبارات ذاكرة عاملة أخرى.',how:['احكم: هل الشكل متماثل يمينًا ويسارًا؟','بعدها يضيء مربع في الشبكة: احفظ مكانه.','بعد عدة أشكال المس المربعات بنفس الترتيب.'],norm:up(24),run:runSymSpan},
 {id:'glance',cat:'spd',ev:1,col:['#FFE27A','#FF6B5A'],name:'لمحة العين',lab:'Eye for Detail',why:'من ألعاب السرعة الإدراكية المستخدمة في دراسة US POINTER (مجلة JAMA 2025): تدرّب سرعة حركة العين والبحث البصري في أطراف المجال.',how:['ثبّت نظرك على المنتصف.','تومض أشكال في الأطراف واحدًا تلو الآخر.','المس الموضعين اللذين ظهر فيهما الشكلان المتطابقان. الومضات تقصر كلما أصبت.'],norm:m=>Math.round(clamp(1000*(700-m)/620,0,1000)),run:runGlance},
 {id:'dd',cat:'spd',ev:1,col:['#FF6B5A','#FFB547'],name:'القرار المزدوج',lab:'Double Decision',why:'التمرين الوحيد الذي خفّض خطر الخرف بنحو 29% على مدى 10 سنوات في دراسة ACTIVE.',how:['ثبّت نظرك على المنتصف: ستومض مركبة ولافتة في الأطراف.','اختر المركبة: سيارة أم شاحنة.','ثم المس مكان اللافتة. العرض يتسارع كلما أصبت.'],norm:m=>Math.round(clamp(1000*(450-m)/400,0,1000)),run:runDD},
 {id:'racer',cat:'foc',ev:1,col:['#FFB347','#FF5E62'],name:'السائق اليقظ',lab:'NeuroRacer-style',why:'مستوحاة من NeuroRacer (مجلة Nature): كبار السن تفوقوا بعدها على شباب العشرينات في تعدد المهام.',how:['ابقَ على الطريق بأزرار ◀ ▶ أو بسحب إصبعك، واضغط «إشارة!» فقط عند الدائرة الخضراء.','الأولوية تتغير كل 20 ثانية: مرة الطريق ومرة الإشارات، والنقاط تتبعها.','تدريب الأولوية المتغيرة نقل أثره لمهام مزدوجة جديدة لدى من هم بين 55 و65 عامًا.'],norm:pct,run:runRacer},
 {id:'steps',cat:'foc',manual:1,col:['#A8FFCF','#FFB547'],name:'الخطوات الذكية',lab:'Step & Think',why:'تدريب يجمع الخطوات مع التفكير (Schoene 2015) حسّن لدى كبار السن الانتباه والوظائف التنفيذية المرتبطة بخطر السقوط. هنا تقف وتخطو مع كل قرار.',how:['قف والجوال بيدك.','مع كل رقم: اخطُ بقدمك ثم المس الجهة (القاعدة في الأعلى).','الرقم 5: اثبت مكانك. القاعدة تنقلب كل 25 ثانية.'],norm:pct,run:runSteps},
 {id:'radar',cat:'foc',ev:1,col:['#7CFFB2','#FF4D6D'],name:'الرادار',lab:'Action Attention',why:'مبنية على خصائص ألعاب الأكشن: سرعة ومشتتات وتبديل بين التركيز الضيق والمسح الواسع. تحليل 22 دراسة تدريب (Bediou 2018) وجد أنها تحسّن التحكم بالانتباه والمهارات المكانية.',how:['اضغط المعيّن الأحمر بسرعة، واترك المعيّن الشبيه والدوائر الخضراء.','كل 12 ثانية يتبدل الوضع: تركيز في الدائرة الوسطى، أو مسح للشاشة كلها.','كلما أتقنت زادت السرعة والمشتتات وصار الشبيه أقرب لونًا.'],norm:pct,run:runRadar},
 {id:'mot',cat:'foc',col:['#FFC34D','#FF7A45'],name:'تتبع الكرات',lab:'Multiple Object Tracking',why:'تتبع عدة أجسام معًا يدرب الانتباه الموزع، ويستخدمه رياضيون محترفون.',how:['تضيء بعض الكرات ثم تتشابه كلها وتتحرك.','تابع الكرات المضيئة بعينك.','عند التوقف المسها.'],norm:up(40),run:runMOT},
 {id:'conf',cat:'flx',ev:1,col:['#9FF5C8','#5BA8FF'],name:'متأكد؟',lab:'Metacognition · Confidence',why:'تدريب «ما وراء المعرفة»: أن تعرف متى تكون مصيبًا. في دراسة Carpenter 2019 حسّنت 8 جلسات من تقييم الثقة دقةَ الحكم على النفس، وانتقل الأثر لمهمة ذاكرة لم يُتدرَّب عليها.',how:['قارن بسرعة: أي مربع فيه نقاط أكثر؟ أو أي خط أطول؟','حدد ثقتك من 50% إلى 100%.','الثقة الزائدة في خطأ تخصم كثيرًا، والشك في جواب صحيح يفوّت النقاط. المهم أن تطابق ثقتُك دقتَك.'],norm:pct,run:runConf},
 {id:'sw',cat:'flx',col:['#FF7AC6','#FF5F6D'],name:'القاعدة المتغيرة',lab:'Task Switching',why:'تدريب التبديل بين المهام انتقل أثره للذكاء السائل والذاكرة العاملة حتى لدى كبار السن، والتنويع في القواعد زاد الانتقال لدى البالغين. لذلك تتغير مجموعة القواعد كل جلسة.',how:['يظهر شيء ومعه سؤال بلون مميز.','القواعد تتغير كل جلسة: أرقام، أو أشكال وألوان، أو أسهم.','السؤال يتبدل عشوائيًا، فانتبه للونه.'],norm:up(36),quiz:{dur:45,make:makeSwitch,max:6}},
 {id:'brake',cat:'foc',ev:1,col:['#FF6B6B','#F5C84C'],name:'مكبح الاستجابة',lab:'Stroop Inhibition',why:'مهمة تعارض الكلمة واللون تستهدف التحكم في التداخل وكبح الاستجابة التلقائية. التحسن المتوقع هنا إتقان المهمة القريبة، لا ادعاء تحسن عام في ضبط النفس.',how:['المطلوب لون الحبر لا معنى الكلمة.','اختر لون الحبر حتى عندما تقول الكلمة لوناً آخر.','تزداد المحاولات غير المتطابقة مع تقدم المستوى.'],norm:pct,quiz:{dur:90,make:makeBrake,max:6}},
 {id:'revspan',cat:'mem',ev:1,col:['#7FE7FF','#9B7BFF'],name:'الذاكرة العكسية',lab:'Backward Digit Span',why:'استدعاء سلسلة أرقام بترتيب عكسي مهمة مباشرة للذاكرة العاملة اللفظية. تُسجل دقة المهمة وطول السلسلة، ولا تُفسر كقياس سريري معياري.',how:['احفظ سلسلة الأرقام.','اخترها بترتيب عكسي من الأخير إلى الأول.','يزداد طول السلسلة تدريجياً حتى سبعة أرقام.'],norm:up(7),quiz:{dur:90,make:makeReverseSpan,max:6}},
 {id:'deduce',cat:'log',ev:1,col:['#B5E48C','#5A9B72'],name:'محقق القواعد',lab:'Deductive Reasoning',why:'تدريب على الاستدلال الاستنباطي: التمييز بين ما يلزم من المقدمات وما يبدو محتملاً لكنه غير لازم. لكل سؤال استنتاج محدد وفق مقدماته.',how:['اقرأ المقدمات بعناية.','اختر الاستنتاج الذي يلزم عنها فقط.','لا تضف معلومات من خارج نص السؤال.'],norm:pct,quiz:{dur:100,make:makeDeduction,max:6}},

];
const GM=Object.fromEntries(G.map(g=>[g.id,g]));S.prune();readChallenge();

/* ================= derived stats ================= */
function GOK(id){const g=typeof GM!=='undefined'&&GM[id];return!!(g&&!g.kid)}
function gameIndex(id){const xs=S.st.hist.filter(h=>h.g===id).slice(-10).map(h=>h.idx).sort((a,b)=>b-a).slice(0,3);return xs.length?Math.round(xs.reduce((a,b)=>a+b)/xs.length):null}
function catIndex(c){const xs=G.filter(g=>g.cat===c&&!g.noIndex).map(g=>gameIndex(g.id)).filter(v=>v!=null);return xs.length?Math.round(xs.reduce((a,b)=>a+b)/xs.length):null}
function brainIndex(){const xs=Object.keys(CATS).map(catIndex).filter(v=>v!=null);return xs.length?Math.round(xs.reduce((a,b)=>a+b)/xs.length):null}
const starsOf=i=>i==null?0:i>=850?3:i>=600?2:i>=350?1:0;
function streak(){let n=0,d=new Date();if(!S.st.days[dayKey(d)])d=addDays(d,-1);while(S.st.days[dayKey(d)]){n++;d=addDays(d,-1)}return n}
function seeded(seed){let a=seed;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function workout(){const k=dayKey();if(boostActive()){if(!S.st.wk||S.st.wk.d!==k||S.st.wk.ids.join()!==S.st.boost.ids.join()){S.st.wk={d:k,ids:S.st.boost.ids.slice()};S.save()}return S.st.wk.ids}if(planActive()){if(!S.st.wk||S.st.wk.d!==k||S.st.wk.ids.join()!==S.st.plan.ids.join()){S.st.wk={d:k,ids:S.st.plan.ids.slice()};S.save()}return S.st.wk.ids}if(S.st.wk&&S.st.wk.d===k&&S.st.wk.ids.every(id=>GM[id]))return S.st.wk.ids;
  let h=0;for(const ch of k)h=(h*31+ch.charCodeAt(0))|0;const r=seeded(h);const others=['spa','log','foc','flx'];for(let i=others.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[others[i],others[j]]=[others[j],others[i]]}
  const plays=id=>S.st.hist.filter(x=>x.g===id).length;
  const ids=['mem','spd',...others.slice(0,2)].map(c=>{const gs=G.filter(g=>g.cat===c&&(c!=='spd'||['dd','hawk','glance'].includes(g.id))&&!g.hidden&&!g.manual&&!(g.sound&&S.st.mute)),m=Math.min(...gs.map(g=>plays(g.id))),f=gs.filter(g=>plays(g.id)===m);return f[Math.floor(r()*f.length)].id});
  S.st.wk={d:k,ids};S.save();return ids}
function doneToday(id){const k=dayKey();return S.st.hist.some(h=>h.g===id&&h.d===k)}

/* ================= small render helpers ================= */
const STAR=on=>`<svg viewBox="0 0 24 24"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z" fill="${on?'var(--gold)':'var(--line)'}"/></svg>`;
const stars=n=>`<span class="stars">${[0,1,2].map(i=>STAR(i<n)).join('')}</span>`;
const icoBox=(g,cls='ico')=>`<div class="${cls}" style="--c:${g.col[0]};background:linear-gradient(140deg,${g.col[0]},${g.col[1]});color:${g.col[0]}">${I[g.id]}</div>`;
function greet(){const h=new Date().getHours();return h<5?'سهرانين؟':h<12?'صباح الخير':h<17?'نهارك سعيد':'مساء الخير'}
const hijri=()=>{try{const d=new Date(),h=d.toLocaleDateString('ar-SA-u-ca-islamic-umalqura-nu-latn',{weekday:'long',day:'numeric',month:'long',year:'numeric'}),g=d.toLocaleDateString('ar-SA-u-ca-gregory-nu-latn',{day:'numeric',month:'long',year:'numeric'});return`<span class="dh">${h}</span><span class="dg">${g}م</span>`}catch(e){return''}};
const catTxt=h=>`color:color-mix(in srgb,${h} var(--catmix),var(--ink))`;
const FLAME='<svg viewBox="0 0 24 24"><path d="M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3-1-3 0-6 1-9.5z" fill="var(--spd)"/></svg>';

/* ================= views ================= */
const CHECK='<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const PLAY='<svg viewBox="0 0 24 24"><path d="M15.5 6l-7 6 7 6z" fill="currentColor"/></svg>';
function weekInfo(){const now=new Date(),s=addDays(now,-now.getDay()),days=[...Array(7)].map((_,i)=>dayKey(addDays(s,i)));return{done:days.filter(d=>S.st.wdone&&S.st.wdone[d]).length,days}}
function brainRing(){const keys=Object.keys(CATS),cx=100,cy=100,R=80,seg=360/keys.length,gap=5;
  const P=(a,r)=>[cx+r*Math.cos((a-90)*Math.PI/180),cy+r*Math.sin((a-90)*Math.PI/180)];
  const arc=(a0,a1)=>{const[x0,y0]=P(a0,R),[x1,y1]=P(a1,R);return`M${x0.toFixed(2)} ${y0.toFixed(2)}A${R} ${R} 0 ${a1-a0>180?1:0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`};
  let s='';keys.forEach((k,i)=>{const a0=i*seg+gap/2,a1=(i+1)*seg-gap/2,v=catIndex(k)??0;s+=`<path d="${arc(a0,a1)}" style="stroke:rgba(var(--tint),.1)" stroke-width="15" fill="none"/>`;if(v>0)s+=`<path d="${arc(a0,a0+(a1-a0)*Math.max(.03,v/1000))}" stroke="${CATS[k].hex}" stroke-width="15" fill="none"/>`});
  const bi=brainIndex();
  return`<svg viewBox="0 0 200 200" class="bring" role="img" aria-label="مؤشر العقل">${s}<circle cx="100" cy="100" r="62" style="fill:rgba(var(--tint),.05)"/><text x="100" y="110" text-anchor="middle" font-family="Tajawal,sans-serif" font-weight="800" font-size="46" style="fill:var(--ink)">${bi??'—'}</text><text x="100" y="132" text-anchor="middle" font-family="Tajawal,sans-serif" font-size="11.5" font-weight="700" style="fill:var(--muted)">مؤشر العقل · من 1000</text></svg>`}
const evBadge=g=>g.ev?'<span class="badge ev">مثبت علميًا</span>':'';
function railCard(g){const gi=gameIndex(g.id);return`<button class="rcard" data-g="${g.id}" style="--c:${g.col[0]}">${icoBox(g)}${evBadge(g)}<b>${g.name}</b><span class="rmeta"><span style="${catTxt(CATS[g.cat].hex)}">${CATS[g.cat].n}</span>${gi!=null?stars(starsOf(gi)):'<span class="new">جديدة</span>'}</span></button>`}
function renderHome(){
  const wk=workout(),done=wk.filter(doneToday).length,w=weekInfo(),fresh=G.filter(g=>!g.hidden&&!S.st.hist.some(h=>h.g===g.id)),allDone=wk.every(doneToday);
  $('#v-home').innerHTML=`
  <div class="top"><div class="hello"><span class="eyebrow">${hijri()} · <button class="swlink" id="swm2">تغيير الملف</button></span><h1>${greet()} ${streakChip()}</h1></div>
   <div class="wkgoal" title="هدف الأسبوع"><span class="dots3">${[0,1,2].map(i=>`<i class="${i<w.done?'on':''}"></i>`).join('')}</span><span><b class="num">${Math.min(w.done,3)}/3</b> هذا الأسبوع</span></div></div>
  <section class="hero-card"><div class="bring-wrap">${brainRing()}</div>
   <div class="legend">${Object.entries(CATS).map(([k,c])=>`<span><i style="background:${c.hex}"></i>${c.n}<b class="num">${catIndex(k)??'—'}</b></span>`).join('')}</div></section>
  <section class="workout"><div class="wk-head"><div><span class="eyebrow">${boostActive()?'<span class="badge">أسبوع التعزيز</span> ':planActive()?'<span class="badge">خطة المدرب</span> ':''}تمرين اليوم · 4 ألعاب + تذكر مؤجل</span><h2>${done===4?'أنهيت تمرين اليوم':done?`باقي ${arN(4-done,['لعبة واحدة','لعبتان','ألعاب','لعبة'])}`:'تمرينك جاهز'}</h2></div><span class="wk-count num">${done}/4</span></div>
   <div class="wk-list">${wk.map(id=>{const g=GM[id],d=doneToday(id);return`<button class="wk-row ${d?'done':''}" data-g="${id}" style="--c:${g.col[0]}">${icoBox(g)}<span class="wk-txt"><b>${g.name}</b><span style="${catTxt(CATS[g.cat].hex)}">${CATS[g.cat].n}</span></span><span class="wk-state">${d?CHECK:PLAY}</span></button>`}).join('')}</div>
   <button class="cta ${done===4?'done':''}" id="wkgo">${done===4?'العب لعبة إضافية':done?'تابع التمرين':'ابدأ التمرين'}</button></section>
  ${encPending()&&allDone?`<button class="card due" id="recallgo" style="--c:#7AF0D2">${icoBox(GM.delay)}<span><b>التذكر المؤجل بانتظارك</b><small>ماذا حفظت في بداية التمرين؟</small></span><span class="go">‹</span></button>`:''}
  ${listDue()?`<button class="card due" id="reviewgo" style="--c:#9BF6C9">${icoBox(GM.mylist)}<span><b>حان وقت مراجعة قائمتك</b><small>اختبار سريع يثبّتها في ذاكرتك (المراجعة المتباعدة)</small></span><span class="go">‹</span></button>`:''}
  ${!lastAssess()?`<button class="card due" data-assess="1" style="--c:#C9CFF0"><span class="ico" style="background:linear-gradient(140deg,#EEF1FF,#8E97C4)"><svg viewBox="0 0 48 48" fill="none" stroke="#0A0E1C" stroke-width="3" stroke-linecap="round"><path d="M8 34l8-10 7 6 9-14 8 8"/><path d="M6 42h36"/></svg></span><span><b>ابدأ بفحص الأساس</b><small>5 دقائق لتعرف لاحقًا هل تحسّن دماغك فعلًا</small></span><span class="go">‹</span></button>`:assessDue()?`<button class="card due" data-assess="1" style="--c:#C9CFF0"><span class="ico" style="background:linear-gradient(140deg,#EEF1FF,#8E97C4)"><svg viewBox="0 0 48 48" fill="none" stroke="#0A0E1C" stroke-width="3" stroke-linecap="round"><path d="M8 34l8-10 7 6 9-14 8 8"/><path d="M6 42h36"/></svg></span><span><b>حان موعد فحص المتابعة</b><small>مرّت 4 أسابيع على فحصك الأخير</small></span><span class="go">‹</span></button>`:''}
  ${challengeCard()}
  ${cardsDue()?`<button class="card due" id="cardsgo" style="--c:#9BF6C9">${icoBox(GM.cards)}<span><b>${arN(cardsDue(),['بطاقة واحدة','بطاقتان','بطاقات','بطاقة'])} للمراجعة اليوم</b><small>المراجعة المتباعدة تثبّت ما تريد حفظه</small></span><span class="go">‹</span></button>`:''}
  ${boostCard()}
  ${weekCard()}
  ${habitsCard()}
  ${chalCard()}
  ${S.st.hist.some(h=>h.g==='xw'&&h.d===dayKey())?'':`<button class="card due" id="xwgo" style="--c:#F7E27A">${icoBox(GM.xw)}<span><b>الكلمات المتقاطعة اليومية</b><small>أقوى لعبة في تجربة حديثة على الذاكرة</small></span><span class="go">‹</span></button>`}
  ${fresh.length?`<section class="gsec"><div class="sec-h"><h2>جرّب شيئًا جديدًا</h2><span>التحدي الجديد هو ما يوقظ الدماغ</span></div><div class="rail">${fresh.map(railCard).join('')}</div></section>`:''}`;
  $('#wkgo').onclick=()=>{const left=wk.filter(id=>!doneToday(id));if(left.length)startRun(left,wk);else startRun([pick(G).id])};
  $('#v-home').querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>startRun([b.dataset.g]));
  $('#v-home').querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>toggleHabit(b.dataset.h));
  $('#swm2').onclick=showModePick;
  const bg=$('#boostgo');if(bg)bg.onclick=startBoost;const cg2=$('#chalgo');if(cg2)cg2.onclick=toggleChal;const xg=$('#xwgo');if(xg)xg.onclick=()=>startRun(['xw']);
  $('#v-home').querySelectorAll('[data-assess]').forEach(b=>b.onclick=startAssess);
  const rg=$('#recallgo');if(rg)rg.onclick=()=>{RUN={queue:[],wk:workout(),pos:0};$('#play').hidden=false;document.body.style.overflow='hidden';showRecall()};
  const rv=$('#reviewgo');if(rv)rv.onclick=()=>startRun(['mylist'],null,{review:true});const cg=$('#cardsgo');if(cg)cg.onclick=()=>startRun(['cards']);const chg=$('#chgo');if(chg)chg.onclick=()=>startRun([S.st.challenge.g]);
}
function renderGames(){
  $('#v-games').innerHTML=`<div class="top"><div class="hello"><span class="eyebrow">${G.filter(g=>!g.hidden).length} لعبة · كلها من اختبارات ودراسات علمية</span><h1>الألعاب</h1></div></div>
  ${Object.entries(CATS).map(([k,c])=>`<section class="gsec"><div class="sec-h"><h2 style="${catTxt(c.hex)}">${c.n}</h2><span>${c.d}</span></div><div class="ggrid">${G.filter(g=>g.cat===k&&!g.hidden).map(railCard).join('')}</div></section>`).join('')}`;
  $('#v-games').querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>startRun([b.dataset.g]));
}
function radarSVG(){
  const keys=Object.keys(CATS),cx=160,cy=150,R=96,pt=(i,r)=>{const a=-Math.PI/2+i*2*Math.PI/keys.length;return[cx+r*Math.cos(a),cy+r*Math.sin(a)]};
  const ring=f=>keys.map((_,i)=>pt(i,R*f).join(',')).join(' '),vals=keys.map(k=>catIndex(k)??0),poly=vals.map((v,i)=>pt(i,R*v/1000).join(',')).join(' ');
  return`<svg viewBox="0 0 320 300" role="img" aria-label="مخطط المهارات"><defs><linearGradient id="radarfill" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3FD0E8" stop-opacity=".45"/><stop offset="1" stop-color="#FF5FA8" stop-opacity=".3"/></linearGradient></defs>
   ${[.25,.5,.75,1].map(f=>`<polygon points="${ring(f)}" fill="none" style="stroke:rgba(var(--tint),.12)"/>`).join('')}
   ${keys.map((_,i)=>{const[x,y]=pt(i,R);return`<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" style="stroke:rgba(var(--tint),.1)"/>`}).join('')}
   <polygon points="${poly}" fill="url(#radarfill)" style="stroke:var(--ink)" stroke-width="2" stroke-linejoin="round"/>
   ${vals.map((v,i)=>{const[x,y]=pt(i,R*v/1000);return`<circle cx="${x}" cy="${y}" r="5" fill="${CATS[keys[i]].hex}" style="stroke:var(--bg)" stroke-width="2"/>`}).join('')}
   ${keys.map((k,i)=>{const[x,y]=pt(i,R+30);return`<text x="${x}" y="${y}" text-anchor="middle" font-family="Tajawal,sans-serif" font-size="13" font-weight="700" fill="${CATS[k].hex}">${CATS[k].n}</text><text x="${x}" y="${y+16}" text-anchor="middle" font-family="Tajawal,sans-serif" font-size="12" style="fill:var(--muted)">${catIndex(k)??'—'}</text>`}).join('')}
  </svg>`}
const REFS=[
 ['85%','المستويات التكيفية','Wilson وزملاؤه 2019: أسرع تعلم يحدث عند نسبة نجاح نحو 85%. لذلك ترفعك الألعاب بعد 4 إجابات صحيحة متتالية وتنزلك بعد الخطأ، فتستقر قرب هذه النسبة.','https://experts.arizona.edu/en/publications/the-eighty-five-percent-rule-for-optimal-learning/'],
 ['20 سنة','القرار المزدوج','متابعة ACTIVE بعد 20 عامًا (2026): من تدربوا على السرعة الإدراكية مع جلسات تعزيز شُخّص منهم بالخرف 40% مقابل 49% في المجموعة الضابطة. تدريب الذاكرة والاستدلال لم يفرق. لذلك في كل تمرين يومي لعبة سرعة.','https://www.hopkinsmedicine.org/news/newsroom/news-releases/2026/02/cognitive-speed-training-linked-to-lower-dementia-incidence-up-to-20-years-later'],
 ['29%','القرار المزدوج','دراسة ACTIVE تابعت 2802 شخص لعشر سنوات: تدريب السرعة الإدراكية خفّض خطر الخرف نحو 29%، بينما تدريب الذاكرة والاستدلال لم يفرق عن المجموعة الضابطة.','https://www.sciencedaily.com/releases/2017/11/171116104955.htm'],
 ['26 → 62','قصر الذاكرة','بعد 40 يومًا من 30 دقيقة يوميًا بطريقة «قصر الذاكرة» قفز متوسط الكلمات المتذكرة من 26 إلى 62، وبقي التحسن بعد 4 أشهر.','https://neurosciencenews.com/memory-training-longevity-6221/'],
 ['6 أشهر','السائق اليقظ','لعبة NeuroRacer: كبار السن (60-85) تفوقوا على شباب العشرينات في تعدد المهام بعد 12 ساعة تدريب، واحتفظوا بالمهارة 6 أشهر.','https://www.ucsf.edu/news/2013/09/108616/training-older-brain-3-d-video-game-enhances-cognitive-control'],
 ['27,108','الملّاح','لاعبو Sea Hero Quest: حاملو جين APOE4 تاهوا أكثر في الملاحة، بينما الاختبارات التقليدية لم تكشف الفرق. والإحساس بالمسار بلا علامات مرتبط بخلايا الشبكة في القشرة الشمية.','https://www.uea.ac.uk/about/news/article/the-mobile-game-that-can-detect-alzheimers-risk'],
 ['30%','الثنائي N-Back','جونز هوبكنز: تحسن الذاكرة العاملة 30%، أي ضعف التمرين المنافس، دون تحسن في الذكاء العام.','https://www.aau.edu/node/14261'],
 ['3 جلسات','هدف الأسبوع','تحليل 52 تجربة (Lampit 2014): التدريب أكثر من 3 مرات أسبوعيًا لم يكن أفضل من 3 أو أقل، وأكثر المهارات تحسنًا: السرعة والمكان والذاكرة البصرية.','https://www.mcmasteroptimalaging.org/full-article/11D4E9E607C9A2ACFA4299731B2829FB'],
 ['منطقة التحدي','جرّب شيئًا جديدًا','مشروع Synapse: فقط من تعلّموا مهارات جديدة وصعبة تحسنت ذاكرتهم، لا من اكتفوا بأنشطة سهلة أو اجتماعية.','https://news.utdallas.edu/health-medicine/mentally-challenging-activities-improve-memory-as'],
 ['56% / 42%','قصر ذاكرتك','تجربة Roediger وKarpicke: بعد أسبوع تذكّر من اختبروا أنفسهم 56% من النص، ومن أعادوا القراءة 42%. لذلك نختبرك في قائمتك بمواعيد متباعدة.','https://www.hendrix.edu/uploadedFiles/Academics/Faculty_Resources/Faculty_Development_Newsletters/Testing%20effect.pdf'],
 ['الأقوى','التذكر المؤجل','في بيانات ADNI كان التذكر المؤجل أقوى مؤشر عصبي نفسي لتحول ضعف الذاكرة البسيط إلى زهايمر خلال سنتين.','https://www.frontiersin.org/journals/aging-neuroscience/articles/10.3389/fnagi.2017.00046/full'],
 ['شهر','الأسماء والوجوه','تجربة عشوائية على كبار السن: استراتيجية ربط الاسم بالوجه تفوقت على طريقة التلميح المتلاشي، وبقي الأثر بعد شهر مع نشاط وترابط أكبر في الدماغ.','https://pure.psu.edu/en/publications/a-randomized-trial-showing-mnemonic-strategy-training-increases-m/'],
 ['45%','عادات تحمي الدماغ','لجنة لانسيت 2024: حتى 45% من حالات الخرف يمكن منعها أو تأخيرها عبر 14 عاملًا، منها فقدان السمع (7%) والعزلة الاجتماعية (5%) وقلة الحركة.','https://www.brightfocus.org/news/14-lifestyle-changes-that-could-reduce-your-dementia-risk/'],
 ['+2%','المشي','مشي 40 دقيقة 3 مرات أسبوعيًا لمدة سنة كبّر الحُصين نحو 2%، بينما انكمش نحو 1.4% عند مجموعة تمارين الإطالة.','https://www.medicalnewstoday.com/articles/215379/'],
 ['7 ساعات','النوم','دراسة على قرابة 500 ألف شخص: 7 ساعات نوم كانت الأفضل للأداء الذهني، والانتظام مهم أيضًا. الدراسة رصدية لا تثبت السببية.','https://cam.ac.uk/research/news/seven-hours-of-sleep-is-optimal-in-middle-and-old-age-say-researchers'],
 ['48%','السمع','تجربة ACHIEVE: السماعات أبطأت التراجع الذهني 48% لدى الفئة الأعلى خطرًا، لكن النتيجة لم تثبت في العينة كاملة. إن ضعف سمعك فافحصه.','https://aaic.alz.org/releases_2023/hearing-aids-slow-cognitive-decline.asp'],
 ['5 سنوات','فحص الدماغ','تذبذب سرعة الاستجابة ميّز من تراجعت قدراتهم بعد 5 سنوات، وكان أخطر من البطء نفسه. لذلك يقيس الفحص الثبات لا السرعة فقط.','https://researchportalplus.anu.edu.au/en/publications/intraindividual-variability-in-reaction-time-predicts-cognitive-o/'],
 ['10 سنوات','سلاسل الأنماط وأسبوع التعزيز','ACTIVE بعد 10 سنوات: بقي أثر تدريب الاستدلال والسرعة، وجلسات التعزيز زادت المكاسب، وقلّت صعوبة المهام اليومية لدى المتدربين.','https://www.medicalnewstoday.com/releases/271080'],
 ['78 أسبوعًا','الكلمات المتقاطعة','تجربة كولومبيا وديوك على 107 مصابين بضعف إدراكي بسيط: الكلمات المتقاطعة تفوّقت على ألعاب حاسوبية في الذاكرة والوظائف اليومية، مع ضمور أقل.','https://columbiapsychiatry.org/news/crossword-puzzles-superior-computer-video-games-slowing-memory-loss-older-adults-mild-cognitive-impairment'],
 ['3 فئات عمرية','القاعدة المتغيرة','Karbach وKray: تدريب التبديل انتقل للذكاء السائل والذاكرة العاملة لدى الأطفال والشباب وكبار السن.','https://www.gwern.net/doc/dual-n-back/2009-karbach.pdf'],
 ['217 دراسة','طيّ الورق','تحليل Uttal: المهارات المكانية تتحسن بالتدريب بنحو نصف انحراف معياري، والأثر يدوم وينتقل لمهام غير متدرَّب عليها.','https://www.gamesandlearning.org/wp-content/uploads/2013/09/metaanalysis-Uttal_Newcombe.pdf'],
 ['25 دراسة','استراحة الحركة','التدريب الحركي-الذهني ارتبط بتحسن الانتباه وسرعة المعالجة لدى كبار السن، والأدلة متوسطة.','https://link.springer.com/article/10.1186/s11556-020-00240-y'],
 ['لماذا حذفنا','ألعاب الاندفاع وLumosity','تدريب التحكم في الاندفاع لم ينتقل أثره، وتدريب Lumosity لم يتفوق على ألعاب الفيديو العادية في تجربة على 128 شخصًا.','https://pennmedicine.org/news/news-releases/2017/july/brain-training-has-no-effect-on-decision-making-or-cognitive-function'],
 ['أدلة ضعيفة','مراجعة كوكرين','أدلة التدريب الحاسوبي للأصحاء ما زالت ضعيفة والفائدة صغيرة؛ لذلك نجمع التدريب مع العادات والتحديات اليومية.','https://www.mcmasteroptimalaging.org/full-article/6fd052ca680e640f4e816756dd53a890'],
 ['بأمانة','حدود التدريب','مراجعة Simons 2016 ودراسة 11,430 مشاركًا: التحسن يتركز غالبًا في المهارة المتدرَّب عليها. لذلك ننوّع المهارات ولا نعدك بمعجزات.','https://www.sciencedaily.com/releases/2016/10/161003113427.htm'],
 ['20 يومًا','المرآة والمواقع','Harrison 2013: تدريب المدى المعقد وحده انتقل أثره لمهام ذاكرة عاملة أخرى، ولم يرفع الذكاء السائل.','https://www.sciencedaily.com/releases/2013/10/131008091720.htm'],
 ['+19 ألف','الكلمات المتقاطعة','دراسة PROTECT: من يحلّون ألغاز الكلمات بانتظام كان أداؤهم كمن يصغرهم بنحو 8 إلى 10 سنوات في بعض الاختبارات. الدراسة ارتباطية ولا تثبت السبب.','https://www.sciencedaily.com/releases/2019/05/190516082349.htm'],
 ['21 يومًا','طيّ الورق','Wright وزملاؤه 2008: 21 يومًا من طيّ الورق ذهنيًا حسّنت الدوران الذهني أيضًا لا الاختبار اللفظي، وظهر التحسن مع أشكال جديدة، واختفت الفروق بين الجنسين بعد التدريب.','https://dash.harvard.edu/bitstream/1/3128711/1/Kosslyn_TrainingGeneralizedSpatial.pdf'],
 ['8 جلسات','متأكد؟','Carpenter وزملاؤه 2019: التدريب على مطابقة الثقة للدقة حسّن الحكم على النفس، وانتقل الأثر لأشكال جديدة ولمهمة ذاكرة لم يُتدرَّب عليها.','https://discovery.ucl.ac.uk/id/eprint/10065410/'],
 ['83 مشاركًا','السائق اليقظ','Lussier وBherer 2017: تدريب المهام المزدوجة بأولوية متغيرة نقل أثره لمهام جديدة أكثر من الأولوية الثابتة، لدى من هم بين 55 و65 عامًا.','https://lead.ube.fr/publications/specific-transfer-effects-following-variable-priority-dual-task-training-in-older-adults/'],
 ['22 دراسة','الرادار','تحليل Bediou وزملائه 2018: التدريب على ألعاب الأكشن حسّن المهارات الذهنية (g=0.34)، وأقواها المهارات المكانية والتحكم بالانتباه. أغلب الدراسات على الشباب.','https://learningtransferlab.wiscweb.wisc.edu/wp-content/uploads/sites/280/2017/11/Bediou_et_al_PsychBull_2017.pdf'],
 ['625 مشاركًا','العازف','تحليل 2025 لتسع تجارب عشوائية على من هم فوق الستين: التدريب الموسيقي حسّن الإدراك العام (0.31) والذاكرة (0.36) والوظائف التنفيذية (0.43)، لا الانتباه. التجارب على آلات حقيقية.','https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2025.1632873/full'],
 ['15 مشاركًا','التفاصيل الدقيقة','SPECTRA 2023: تدريب استرجاع تفاصيل المشهد حسّن التذكر وظهر أثره في حل المشكلات والإبداع. دراسة أولية بلا مجموعة ضابطة.','https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10558027/'],
 ['45 دراسة','الانتظام','تحليل 2026 لتدريب الذاكرة العاملة: التحسن انتقل لمهام لم يُتدرَّب عليها (0.36)، وكمية التدريب الكلية هي ما ارتبط بالمكاسب، والعمر لم يقلل الفائدة.','https://pmc.ncbi.nlm.nih.gov/articles/PMC13121830/'],
 ['10 أسابيع','القرار المزدوج','INHANCE 2025: ألعاب السرعة 30 دقيقة يوميًا رفعت مستوى الأسيتيل كولين في الدماغ لدى من هم فوق 65، دون مجموعة الألعاب العادية.','https://www.sciencedaily.com/releases/2025/10/251029002858.htm'],
 ['JAMA 2025','لمحة العين','US POINTER: برنامج منظم لعامين شمل ألعاب سرعة إدراكية (ومنها Eye for Detail) مع الرياضة والغذاء، وحسّن الإدراك لدى كبار السن المعرضين للتراجع.','https://alz.org/us-pointer/study-results.asp'],
 ['61 مشاركًا','بطاقاتي','JMIR 2024: تطبيق مراجعة متباعدة 4 أسابيع حسّن حفظ المعلومات الجديدة لدى الشباب وكبار السن ومرضى الضعف الإدراكي البسيط، دون نسيان بعد أسبوع.','https://formative.jmir.org/2024/1/e51943'],
 ['خطر السقوط','الخطوات الذكية','Schoene 2015: تدريب الخطوات التفاعلي مع مهام ذهنية حسّن الانتباه والوظائف التنفيذية المرتبطة بخطر السقوط لدى كبار السن.','https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4682965/'],
 ['ما يريدونه','ملخص الأسبوع','دراسة 2020: كبار السن طلبوا رؤية تقدمهم بوضوح كأهم ما يبقيهم ملتزمين بالتدريب الذهني، والانتظام هو ما يصنع الفائدة.','https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7742787/']];
let REFS_ALL=false;
function renderMe(){
  const bi=brainIndex(),w=weekInfo();
  $('#v-me').innerHTML=`<div class="top"><div class="hello"><span class="eyebrow">ملفك الذهني</span><h1>مستواي</h1></div><button class="swmode" id="swm"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 7H8a4 4 0 0 0 0 8h1M4 17h12a4 4 0 0 0 0-8h-1"/><path d="M17 4l3 3-3 3M7 14l-3 3 3 3"/></svg> تغيير الملف</button></div>
  <section class="card" style="display:flex;flex-direction:column;gap:12px">
    <div class="sec-h"><h2>مختبر القياس والتقييم</h2><span>نسخة الفحص</span></div>
    <p class="muted">لوحة مستقلة لنتائج القياس، مع لعبة مرجعية تسجل دقة كل محاولة وزمن الاستجابة في محرك التقييم الموحد.</p>
    <button class="cta" id="openAssessmentDashboard">فتح لوحة التقييم</button>
    <button class="cta ghost" id="openRuleSwitch">تجربة لعبة القاعدة المتغيرة</button>
  </section>
  <section class="card radar"><div class="idx-row"><div><span class="eyebrow">مؤشر العقل</span><div class="idx-big num">${bi??'—'}<small>من 1000</small></div></div><span class="eyebrow">متوسط أفضل 3 نتائج لكل لعبة</span></div>${radarSVG()}</section>
  <section class="stats"><div class="stat"><b class="num">${S.st.hist.length}</b><span>جلسة لعب</span></div><div class="stat"><b class="num">${Math.min(w.done,3)}/3</b><span>هدف الأسبوع</span></div><div class="stat"><b class="num">${Object.values(S.st.chal||{}).filter(Boolean).length}</b><span>تحديات منجزة</span></div></section>
  ${coachCard()}
  ${assessCard()}
  <section class="card share"><div class="sec-h"><h2>بطاقة إنجازك</h2><span>هذا الأسبوع</span></div><img id="shimg" alt="بطاقة إنجاز هذا الأسبوع"><button class="cta" id="shsave" hidden>احفظ الصورة</button><p class="muted" id="shnote"></p></section>
  <section class="card"><div class="sec-h"><h2>عاداتك هذا الأسبوع</h2><span>آخر 7 أيام</span></div>${habitsWeek()}</section>
  <section class="gsec"><div class="sec-h"><h2>المكتبة العلمية</h2><span>الأبحاث التي بُني عليها التطبيق</span></div>
   <div class="refs${REFS_ALL?'':' clip'}">${REFS.map(([f,t,d,u])=>`<a class="ref" href="${u}" target="_blank" rel="noopener"><b class="fig">${f}</b><span class="rtx"><b>${t}</b><span>${d}</span></span></a>`).join('')}</div>${REFS_ALL?'':`<button class="cta ghost" id="refmore">عرض كل الأبحاث (${REFS.length})</button>`}</section>
  <section class="card"><div class="set"><span>المؤثرات الصوتية</span><button class="toggle ${S.st.mute?'':'on'}" id="mt" aria-label="المؤثرات الصوتية"></button></div>
   <div class="set"><span>استراحة الحركة بين الألعاب</span><button class="toggle ${S.st.move===false?'':'on'}" id="mvt" aria-label="استراحة الحركة"></button></div>
   <div class="set"><span>الرسم</span><div class="seg">${[['classic','كلاسيكي'],['sketch','مرسوم باليد']].map(([k,n])=>`<button class="${(S.st.look||'classic')===k?'on':''}" data-lk="${k}">${n}</button>`).join('')}</div></div>
   ${(S.st.look||'classic')==='sketch'?`<div class="set skset"><span>لون الخلفية</span><div class="skbgs">${[['','افتراضي','linear-gradient(135deg,#1F2A26 50%,#F3EBD7 50%)'],['chalk','chalk','#1F2A26'],['navy','navy','#18213A'],['cocoa','cocoa','#2A2019'],['plum','plum','#271D33'],['paper','paper','#F3EBD7'],['sky','sky','#E4EDF2'],['rose','rose','#F6E5E1'],['mint','mint','#E2EFE2']].map(([k,n,c])=>`<button class="${(S.st.skbg||'')===k?'on':''}" data-skbg="${k}" style="--sw:${c}" aria-label="${n}"></button>`).join('')}</div></div>`:''}
   <div class="set"><span>المظهر</span><div class="seg">${[['dark','ليلي'],['light','نهاري'],['auto','تلقائي']].map(([k,n])=>`<button class="${(S.st.skin||'dark')===k?'on':''}" data-sk="${k}">${n}</button>`).join('')}</div></div>
   <div class="set"><span>${S.cloud?'التقدم محفوظ في حسابك':'التقدم محفوظ على هذا الجهاز'}</span><span class="eyebrow">${S.cloud?'متزامن':'محلي'}</span></div>
   <div class="set"><span>نسخة احتياطية</span><span class="bkb"><button class="lnk" id="bk">حفظ ملف</button><button class="lnk" id="rsr">استرجاع</button></span></div><input type="file" id="rsf" accept=".json,application/json" hidden><div class="bknote" id="bkn" hidden></div>
   <div class="set"><span>بدء من الصفر</span><button class="danger" id="rs">مسح التقدم</button></div></section>`;
  const bkMsg=t=>{const n=$('#bkn');if(n){n.hidden=false;n.textContent=t}};
  $('#bk').onclick=async()=>{const name='dabt-backup-'+dayKey()+'.json',blob=new Blob([JSON.stringify({app:'dabt',ver:2,at:Date.now(),st:S.st})],{type:'application/json'});
    if(DOWN){try{await DOWN.save({filename:name,data:blob});bkMsg('حُفظت النسخة الاحتياطية.');return}catch(e){if(e&&e.code==='declined')return}}
    try{const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);bkMsg('حُفظ الملف '+name+' في التنزيلات. احتفظ به لاسترجاع تقدمك على أي جهاز.')}catch(e){bkMsg('تعذّر حفظ الملف على هذا الجهاز.')}};
  $('#rsr').onclick=()=>$('#rsf').click();
  $('#rsf').onchange=e=>{const f=e.target.files&&e.target.files[0];if(!f)return;const rd=new FileReader();
    rd.onload=()=>{try{const o=JSON.parse(rd.result),st=o&&o.st?o.st:o;if(!st||!Array.isArray(st.hist))throw 0;const before=S.st.hist.length;S.merge(st);S.mergeX(st);S.prune();S.save();renderAll();tab('me');{const n=S.st.hist.length-before;bkMsg(`تم الاسترجاع: ${n?`أُضيفت ${arN(n,['جلسة واحدة','جلستان','جلسات','جلسة'])}`:'لا توجد جلسات جديدة'}، ودُمجت مستوياتك وأفضل نتائجك مع الموجود.`)}}catch(x){bkMsg('هذا الملف ليس نسخة احتياطية صالحة من «مختبر العقل».')}};
    rd.readAsText(f);e.target.value=''};
  $('#swm').onclick=showModePick;
  const adb=$('#openAssessmentDashboard');if(adb)adb.onclick=()=>{window.location.href='./assessment/dashboard.html'};
  const rsw=$('#openRuleSwitch');if(rsw)rsw.onclick=()=>{window.location.href='./assessment/rule-switch.html'};
  $('#v-me').querySelectorAll('[data-skbg]').forEach(b=>b.onclick=()=>{S.st.skbg=b.dataset.skbg||null;S.save();applyLook();renderMe()});
  $('#mt').onclick=()=>{S.st.mute=!S.st.mute;S.save();renderMe()};
  $('#mvt').onclick=()=>{S.st.move=S.st.move===false;S.save();renderMe()};
  $('#v-me').querySelectorAll('[data-sk]').forEach(b=>b.onclick=()=>{S.st.skin=b.dataset.sk;S.save();applySkin();renderMe()});
  $('#v-me').querySelectorAll('[data-lk]').forEach(b=>b.onclick=()=>{S.st.look=b.dataset.lk;S.save();applyLook();renderMe()});
  {const im=$('#shimg');if(im&&'IntersectionObserver'in window){const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){io.disconnect();drawShare()}},{rootMargin:'200px'});io.observe(im)}else setTimeout(drawShare,0)}
  const rm=$('#refmore');if(rm)rm.onclick=()=>{REFS_ALL=true;renderMe()};
  const cg=$('#coachgo');if(cg)cg.onclick=runCoach;const ap=$('#aplan');if(ap)ap.onclick=applyPlan;
  $('#v-me').querySelectorAll('[data-assess]').forEach(b=>b.onclick=startAssess);
  $('#rs').onclick=e=>{const b=e.currentTarget;if(b.dataset.c){S.st.hist=[];S.st.best={};S.st.lv={};S.st.days={};S.st.wdone={};S.st.wk=null;S.st.life={};S.st.assess=[];S.st.enc=null;S.st.mylist=null;S.st.coach=null;S.st.plan=null;S.save();renderAll()}else{b.dataset.c=1;b.textContent='اضغط مرة أخرى للتأكيد'}};
}
async function drawShare(){const img=$('#shimg');if(!img)return;try{await Promise.race([document.fonts.load('800 60px Tajawal'),sleep(1200)])}catch(e){}
  const W=1080,H=1350,cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');
  const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#141B45');g.addColorStop(1,'#0A0F2A');x.fillStyle=g;x.fillRect(0,0,W,H);
  [[980,80,'rgba(63,208,232,.35)'],[80,300,'rgba(165,149,255,.32)'],[900,1200,'rgba(139,227,106,.22)']].forEach(([cx,cy,c])=>{const r=x.createRadialGradient(cx,cy,0,cx,cy,520);r.addColorStop(0,c);r.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=r;x.fillRect(0,0,W,H)});
  x.direction='rtl';x.textAlign='right';x.fillStyle='#EEF1FF';x.font='800 64px Tajawal, sans-serif';x.fillText('مختبر العقل',W-80,130);
  const d=new Date();x.font='500 32px Tajawal, sans-serif';x.fillStyle='#8E97C4';try{x.fillText(d.toLocaleDateString('ar-SA-u-ca-islamic-umalqura-nu-latn',{day:'numeric',month:'long',year:'numeric'})+' · '+d.toLocaleDateString('ar-SA-u-ca-gregory-nu-latn',{day:'numeric',month:'long',year:'numeric'})+'م',W-80,185)}catch(e){}
  const keys=Object.keys(CATS),cx=W/2,cy=560,R=260,seg=Math.PI*2/keys.length,gap=.06;x.lineWidth=46;
  keys.forEach((k,i)=>{const a0=-Math.PI/2+i*seg+gap,a1=-Math.PI/2+(i+1)*seg-gap,v=catIndex(k)??0;x.strokeStyle='rgba(255,255,255,.1)';x.beginPath();x.arc(cx,cy,R,a0,a1);x.stroke();if(v>0){x.strokeStyle=CATS[k].hex;x.beginPath();x.arc(cx,cy,R,a0,a0+(a1-a0)*Math.max(.03,v/1000));x.stroke()}});
  x.textAlign='center';x.fillStyle='#EEF1FF';x.font='800 170px Tajawal, sans-serif';x.fillText(String(brainIndex()??'—'),cx,cy+55);x.font='700 36px Tajawal, sans-serif';x.fillStyle='#8E97C4';x.fillText('مؤشر العقل من 1000',cx,cy+115);
  const w=weekInfo(),sess=S.st.hist.filter(h=>w.days.includes(h.d)).length,hab=w.days.reduce((n,dd)=>n+HABITS.filter(h=>lifeOf(dd)[h.k]).length,0);
  const box=[[`${Math.min(w.done,3)}/3`,'تمارين الأسبوع'],[String(sess),'جلسة لعب'],[String(hab),'عادة صحية']];
  box.forEach(([v,l],i)=>{const bw=290,bx=W-80-bw-i*(bw+25),by=900;x.fillStyle='rgba(255,255,255,.07)';x.beginPath();x.roundRect?x.roundRect(bx,by,bw,170,28):x.rect(bx,by,bw,170);x.fill();x.fillStyle='#EEF1FF';x.font='800 72px Tajawal, sans-serif';x.fillText(v,bx+bw/2,by+92);x.fillStyle='#8E97C4';x.font='700 30px Tajawal, sans-serif';x.fillText(l,bx+bw/2,by+140)});
  const best=Object.keys(CATS).map(k=>[k,catIndex(k)]).filter(a=>a[1]!=null).sort((a,b)=>b[1]-a[1])[0];
  x.textAlign='right';x.font='700 40px Tajawal, sans-serif';x.fillStyle='#EEF1FF';x.fillText(best?`أقوى مهارة: ${CATS[best[0]].n} (${best[1]})`:'ابدأ أول تمرين لتظهر مهاراتك',W-80,1170);
  x.font='500 30px Tajawal, sans-serif';x.fillStyle='#8E97C4';x.fillText('تدريب ذهني مبني على أبحاث علمية',W-80,1235);
  const grad=x.createLinearGradient(0,0,W,0);grad.addColorStop(0,'#3FD0E8');grad.addColorStop(.5,'#8BE36A');grad.addColorStop(1,'#FFD45A');x.fillStyle=grad;x.fillRect(80,1280,W-160,8);
  img.src=cv.toDataURL('image/jpeg',.88);const btn=$('#shsave'),note=$('#shnote');
  if(DOWN){btn.hidden=false;btn.onclick=()=>cv.toBlob(async b=>{try{await DOWN.save({filename:'mind-lab-'+dayKey()+'.png',data:b});note.textContent='حُفظت الصورة.'}catch(e){note.textContent=e&&e.code==='declined'?'':'تعذّر الحفظ هنا، اضغط مطولًا على الصورة لحفظها.'}},'image/png')}
  else note.textContent='اضغط مطولًا على الصورة لحفظها ومشاركتها.'}
function renderAll(){if(window.__ML_CLASSIC_DIRECT)return;const m=S_MODE();if(m==='kid'){renderKid();return}({home:renderHome,games:renderGames,puz:renderPuz,me:renderMe})[curTab]();const sw=$('#swm');if(sw)sw.onclick=showModePick}
let curTab='home';
function tab(t){curTab=t;['home','games','puz','me'].forEach(k=>{$('#v-'+k).hidden=k!==t});document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('on',b.dataset.tab===t));({home:renderHome,games:renderGames,puz:renderPuz,me:renderMe})[t]();window.scrollTo(0,0)}
document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>tab(b.dataset.tab));

/* ================= game runner ================= */
let RUN=null;
function startRun(queue,wk,opts){RUN={queue:[...queue],wk:wk||null,pos:0,...(opts||{})};$('#play').hidden=false;document.body.style.overflow='hidden';if(RUN.wk&&!(S.st.enc&&S.st.enc.d===dayKey())&&!RUN.wk.every(doneToday))showEncode();else showIntro()}
function closePlay(){stopAll();$('#play').hidden=true;document.body.style.overflow='';RUN=null;renderAll()}
$('#quit').onclick=closePlay;
function curGame(){return GM[RUN.queue[RUN.pos]]}
function header(g){$('#play').style.setProperty('--c',g.col[0]);$('#play').style.setProperty('--c2',g.col[1]);$('#pt').textContent=g.name;$('#ps').textContent=g.kid?'ألعاب الأطفال':g.puz?'مدينة الألغاز · '+g.lab:CATS[g.cat].n+' · '+g.lab;
  const wk=RUN.wk;$('#wkd').innerHTML=wk?wk.map(id=>`<i class="${id===g.id?'on':doneToday(id)?'done':''}"></i>`).join(''):''}
function showIntro(){stopAll();const g=curGame();header(g);if(g.kid){kidIntro(g);return}const b=S.st.best[g.id],gi=gameIndex(g.id);
  const L=S.st.lv,LV={loci:()=>L.loci&&`عدد الأشياء: <b class="num">${L.loci}</b>`,racer:()=>L.racer&&`مستوى الطريق: <b class="num">${L.racer}</b>`,
    dual:()=>`مستواك الحالي: <b class="ltr">${L.dual||1}-Back</b>`,dd:()=>L.dd&&`سرعة العرض الحالية: <b class="ltr num">${L.dd} ms</b>`,hawk:()=>`سرعة العرض: <b class="ltr num">${clamp(L.hawkMs||1000,250,1500)} ms</b>`,
    symspan:()=>`طول المجموعة: <b class="num">${clamp((L.symspan||3)-1,2,7)}</b>`,xw:()=>`المستوى <b class="num">${clamp(L.xw||1,1,5)}</b> من 5`,
    mot:()=>L.motK>3&&`تبدأ بتتبع <b class="num">${clamp(L.motK-1,3,6)}</b> كرات`};
  const rk=gameRank(g.id),lt=LV[g.id]?LV[g.id]():'',lvl=(rk?`<div class="bestline">مستواك: <b class="num">${rk[0]}</b>${rk[1]?` من ${rk[1]}`:''} · يصعد مع الفوز وينزل مع الخسارة</div>`:'')+(lt?`<div class="bestline">${lt}</div>`:'');
  $('#stage').innerHTML=`<div class="intro">${g.puz?`<div class="arthero">${artImg(g.id)}</div>`:icoBox(g,'hero')}<div><div class="skill">${CATS[g.cat].n}</div><h2>${g.name}</h2></div>
   <div class="why"><b>لماذا هذه اللعبة؟</b> ${g.why}</div><ul class="how">${(g.how||[]).map((h,i)=>`<li><b>${i+1}</b><span>${h}</span></li>`).join('')}</ul>${lvl}
   <div class="bestline">${b!=null?`أفضل نتيجة: <b class="num">${b}</b> · ${stars(starsOf(gi))}`:'أول مرة تلعبها'}</div></div>
   <button class="go-btn" id="go">ابدأ</button>`;
  const go=()=>{if(g.prime)g.prime();countdown()};$('#go').onclick=go;if(g.puz)artFill($('#stage'));$('#go').focus();keyH=e=>{if(e.key==='Enter')go()}}
function gameRank(id){const L=S.st.lv,q=GM[id]&&GM[id].quiz,b=(v,lo,hi,st,mx)=>clamp(Math.round((hi-clamp(v,lo,hi))/st)+1,1,mx);const gg=GM[id];
  if(gg&&gg.kid)return[pzLv(id),pzMax(id)];if(id==='pz_rid')return null;if(gg&&gg.puz)return[pzLv(id),pzMax(id)];
  switch(id){case 'dual':return[L.dual||1,0];case 'loci':return[(L.loci||5)-4,5];case 'faces':return[(L.faces||4)-3,5];
   case 'pm':return[L.pm||1,0];case 'symspan':return[clamp((L.symspan||3)-1,2,7)-1,6];case 'nav':return[L.nav||1,0];case 'xw':return[L.xw||1,5];
   case 'hawk':return[((L.hawkLv||1)-1)*11+b(L.hawkMs||1000,250,1500,125,11),44];case 'dd':return[b(L.dd||400,60,400,30,12),12];case 'sweep':return[((L.sweepLv||1)-1)*12+b(L.sweepMs||400,40,600,50,12),36];
   case 'racer':return[L.racer||1,0];case 'mot':return[((L.motK||3)-3)*4+Math.min(3,L.motS||0)+1,16];case 'conf':return[b(L.confD||10,2,16,1.5,10),10];
   case 'piano':return[clamp(L.pianoLen||3,3,12)-2,10];case 'scene':return[L.scene||1,6];case 'radar':return[L.radar||1,10];case 'glance':return[((L.glanceLv||1)-1)*10+b(L.glanceMs||450,80,700,62,10),40];case 'juggle':return[L.juggle||1,10];case 'crash':return[clamp(L.crash||4,3,14)-2,12];case 'mmap':return[L.mmap||1,8];case 'compass':return[L.compass||1,8];case 'cards':return[(S.st.cards||[]).filter(c=>c.box>=4).length,0];case 'steps':return[b(L.stepsMs||1800,700,2400,170,10),10];case 'mylist':return[(S.st.mylist&&S.st.mylist.reviews||0)+1,0]}
  return q&&q.max?[clamp(L[id]||1,1,q.max),q.max]:null}
function countdown(){if(RUN){const r=gameRank(curGame().id);RUN.r0=r?r[0]:null}stopAll();const g=curGame();if(g.nocd){$('#stage').innerHTML='';g.run()(finish);return}$('#stage').innerHTML='<div class="cd" id="cd"></div>';let n=3;
  const show=()=>{if(n===0){sfx.go();$('#stage').innerHTML='';(g.quiz?runQuiz(g.quiz):g.run())(finish);return}sfx.tick();$('#cd').innerHTML=`<b class="num">${n}</b>`;n--;later(show,700)};show()}

function floatAt(host,x,y,txt,neg){const f=document.createElement('div');f.className='float'+(neg?' neg':'');f.textContent=txt;f.style.left=x+'px';f.style.top=y+'px';host.appendChild(f);setTimeout(()=>f.remove(),800)}
function relPos(el,host){const a=el.getBoundingClientRect(),b=host.getBoundingClientRect();return[a.left-b.left+a.width/2,a.top-b.top]}
function hudHTML(timed){return`<div class="hud"><div><div class="lbl">النقاط</div><div class="sc num" id="sc">0</div></div><div class="mult num" id="ml"></div><div style="text-align:left"><div class="lbl">${timed?'الوقت':'التقدم'}</div><div class="tleft num" id="tl"></div></div></div>${timed?'<div class="tbar"><i id="tb"></i></div>':''}`}
function timeBar(sec,onEnd){const t0=performance.now();let raf;const tick=()=>{const el=(performance.now()-t0)/1000,left=Math.max(0,sec-el);const b=$('#tb');if(b)b.style.transform=`scaleX(${left/sec})`;const tl=$('#tl');if(tl)tl.textContent=Math.ceil(left)+' ث';
  if(left<=0){onEnd();return}raf=requestAnimationFrame(tick)};raf=requestAnimationFrame(tick);cleanup.push(()=>cancelAnimationFrame(raf))}
function scorer(){const s={pts:0,streak:0,mult:1,ok:0,bad:0,hit(host,el,base=10){s.ok++;s.streak++;const m=Math.min(4,1+Math.floor(s.streak/4));if(m>s.mult){const ml=$('#ml');ml.classList.add('pop');setTimeout(()=>ml.classList.remove('pop'),200)}s.mult=m;const gain=base*s.mult;s.pts+=gain;$('#sc').textContent=s.pts;$('#ml').textContent='×'+s.mult;sfx.ok(s.mult);if(host&&el){const[x,y]=relPos(el,host);floatAt(host,x,y,'+'+gain)}},
  miss(host,el){s.bad++;s.streak=0;s.mult=1;$('#ml').textContent='×1';sfx.bad();if(host&&el){el.classList.remove('shake');void el.offsetWidth;el.classList.add('shake')}}};return s}

/* ---------- quiz engine ---------- */
function lvChip(lv,mx,run,need){return`<span>المستوى <b class="num">${lv}</b><small> / ${mx}</small></span><i class="qdots" aria-hidden="true">${[...Array(need).keys()].map(i=>`<em class="${i<run?'on':''}"></em>`).join('')}</i>`}
function runQuiz(cfg){return done=>{
  const id=curGame().id,MX=cfg.max||1,ad=MX>1,st=$('#stage');st.innerHTML=hudHTML(true)+(ad?'<div class="qlv" id="qlv"></div>':'')+'<div class="qp" id="qp"></div><div class="qo" id="qo"></div>';
  const guarded=['fold','matrix','series','sw','brake','revspan','deduce'].includes(id);let closed=false;if(guarded)cleanup.push(()=>{closed=true});
  const s=scorer();let lv=ad?clamp(S.st.lv[id]||1,1,MX):1,run=0,cur,lock=false,t0,rts=[],lvs=[],wsum=0,peak=lv;const gen=cfg.make?cfg.make():cfg.gen;
  const showLv=()=>{if(ad)$('#qlv').innerHTML=lvChip(lv,MX,run,4)};showLv();
  function next(){if(guarded&&closed)return;cur=gen(lv);$('#qp').innerHTML=cur.prompt;const qo=$('#qo');qo.className='qo c'+(cur.cols||2);qo.innerHTML='';qo.style.direction=cur.dir||'';
    cur.opts.forEach((o,i)=>{const b=document.createElement('button');b.className='opt '+(o.cls||'');b.innerHTML=o.html;b.onclick=()=>ans(i,b);qo.appendChild(b)});if(cur.mount)cur.mount($('#qp'),{answer:index=>ans(index,$('#qo').children[index])});lock=false;t0=performance.now()}
  function ans(i,b){if(lock||guarded&&(closed||!b||!st.contains(b)||b.disabled))return;lock=true;const btns=$('#qo').children;if(cur.onAns)cur.onAns(i===cur.ans,i);lvs.push(lv);
    if(i===cur.ans){rts.push(performance.now()-t0);wsum+=1+.12*(lv-1);s.hit(st,b);b.classList.add('ok');if(ad){if(++run>=4){run=0;if(lv<MX){lv++;peak=Math.max(peak,lv);sfx.lvl()}}showLv()}later(next,160)}
    else{s.miss(st,b);b.classList.add('no');btns[cur.ans].classList.add('ok');if(ad){run=0;if(lv>1)lv--;showLv()}later(next,520)}}
  keyH=e=>{if(!cur)return;if(cur.inputKey){cur.inputKey(e);return}let k=cur.keys&&cur.keys[e.key];if(k==null&&/^[1-4]$/.test(e.key)&&cur.opts.length<=4)k=+e.key-1;if(k!=null&&k<cur.opts.length){e.preventDefault();ans(k,$('#qo').children[k])}};
  next();
  timeBar(cfg.dur,()=>{if(guarded&&closed)return;stopAll();if(ad){const l=lvs.slice(-8).sort((a,b)=>a-b);S.st.lv[id]=l.length?l[Math.floor(l.length/2)]:lv}if(gen.onEnd)gen.onEnd(s.ok,s.bad);
    const rt=rts.length?Math.round(rts.reduce((a,b)=>a+b)/rts.length):0;
    done({pts:s.pts,metric:gen.metric?gen.metric(s.ok,s.bad):(ad?wsum:s.ok)-s.bad,detail:`${s.ok} صحيحة · ${s.bad} خاطئة · متوسط الاستجابة ${(rt/1000).toFixed(2)} ث`+(ad?` · أعلى مستوى ${peak} من ${MX}`:'')+(gen.extra?gen.extra():'')})});
}}

/* ================= v3: memory & logic additions ================= */
Object.assign(I,{
 matrix:'<svg viewBox="0 0 48 48" fill="#0A0E1C"><circle cx="9" cy="9" r="5"/><rect x="19" y="4" width="10" height="10" rx="2" opacity=".55"/><path d="M39 4l6 10H33z" opacity=".35"/><rect x="4" y="19" width="10" height="10" rx="2" opacity=".55"/><path d="M24 19l6 10H18z" opacity=".35"/><circle cx="39" cy="24" r="5"/><path d="M9 34l6 10H3z" opacity=".35"/><circle cx="24" cy="39" r="5"/><rect x="33" y="33" width="12" height="12" rx="3" fill="none" stroke="#0A0E1C" stroke-width="2" stroke-dasharray="3 2"/></svg>',
});

const HEART=on=>`<svg viewBox="0 0 24 24" width="18" height="18"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.3 3.1 4.5 6.8 4.5c2.1 0 3.5 1.1 5.2 3 1.7-1.9 3.1-3 5.2-3 3.7 0 5.9 3.8 4.4 7.3C19.5 16.4 12 21 12 21z" fill="${on?'var(--bad)':'var(--line)'}"/></svg>`;
const hearts=(l,m=3)=>`<span class="hearts">${[...Array(m).keys()].map(i=>HEART(i<l)).join('')}</span>`;
const SHP={c:(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`,s:(x,y,r,f)=>`<rect x="${x-r*.9}" y="${y-r*.9}" width="${r*1.8}" height="${r*1.8}" rx="${r*.3}" fill="${f}"/>`,t:(x,y,r,f)=>`<path d="M${x} ${y-r*1.05}L${x+r*1.1} ${y+r*.85}H${x-r*1.1}z" fill="${f}"/>`,d:(x,y,r,f)=>`<path d="M${x} ${y-r*1.15}L${x+r*1.05} ${y}L${x} ${y+r*1.15}L${x-r*1.05} ${y}z" fill="${f}"/>`,h:(x,y,r,f)=>`<path d="M${x} ${y-r}L${x+r*.87} ${y-r/2}V${y+r/2}L${x} ${y+r}L${x-r*.87} ${y+r/2}V${y-r/2}z" fill="${f}"/>`,x:(x,y,r,f)=>`<path d="M${x-r*.35} ${y-r}h${r*.7}v${r*.65}h${r*.65}v${r*.7}h-${r*.65}v${r*.65}h-${r*.7}v-${r*.65}h-${r*.65}v-${r*.7}h${r*.65}z" fill="${f}"/>`};
const PAL=['#3FD0E8','#FFB547','#FF5FA8','#8BE36A','#EEF1FF','#FF6B5A'];
function cellSVG(a){const pos={1:[[30,30]],2:[[17,30],[43,30]],3:[[30,16],[16,42],[44,42]]}[a.n],r=a.n===1?14:9.5;return`<svg viewBox="0 0 60 60">${pos.map(([x,y])=>SHP[a.s](x,y,r,a.k)).join('')}</svg>`}

/* ---------- Matrices (Raven-style) ---------- */
function genMatrix(lv){
  const S=shuffle(['c','s','t','d']).slice(0,3),N=shuffle([1,2,3]),K=shuffle(PAL.slice()).slice(0,3);
  const pool=lv<2?['row','col']:lv<4?['row','col','lat1']:['row','col','lat1','lat2'];
  const f=(rule,A,r,c)=>rule==='row'?A[r]:rule==='col'?A[c]:rule==='lat1'?A[(r+c)%3]:A[(r+2*c)%3];
  let rs,rn,rk;do{rs=pick(pool);rn=pick(pool);rk=pick(pool)}while(rs==='row'&&rn==='row'&&rk==='row');
  const cell=(r,c)=>({s:f(rs,S,r,c),n:f(rn,N,r,c),k:f(rk,K,r,c)}),ans=cell(2,2),key=a=>a.s+a.n+a.k;
  const seen=new Set([key(ans)]),opts=[ans];
  const alts=shuffle([...S.map(v=>({...ans,s:v})),...N.map(v=>({...ans,n:v})),...K.map(v=>({...ans,k:v}))]);
  for(const a of alts){if(opts.length>=4)break;if(!seen.has(key(a))){seen.add(key(a));opts.push(a)}}
  shuffle(opts);
  let g='';for(let r=0;r<3;r++)for(let c=0;c<3;c++)g+=(r===2&&c===2)?'<div class="q">؟</div>':`<div>${cellSVG(cell(r,c))}</div>`;
  return{prompt:`<div class="sub">ما الشكل الذي يكمل المصفوفة؟</div><div class="mx">${g}</div>`,opts:opts.map(o=>({html:cellSVG(o),cls:'svgopt'})),ans:opts.indexOf(ans),cols:2,dir:'ltr'}}

/* ---------- sparkline for results ---------- */
function sparkHTML(id){const xs=S.st.hist.filter(h=>h.g===id).slice(-10).map(h=>h.idx);if(xs.length<2)return'';
  const W=300,H=64,p=8,mx=1000,X=i=>p+i*(W-2*p)/(xs.length-1),Y=v=>H-p-(v/mx)*(H-2*p);const pts=xs.map((v,i)=>`${X(i)},${Y(v)}`).join(' ');
  return`<div class="spark"><div class="eyebrow">آخر ${arN(xs.length,['جولة','جولتين','جولات','جولة'])}</div><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" class="ltr"><line x1="${p}" x2="${W-p}" y1="${Y(500)}" y2="${Y(500)}" stroke="var(--line)" stroke-dasharray="3 4"/><polygon points="${X(0)},${H-p} ${pts} ${X(xs.length-1)},${H-p}" fill="color-mix(in srgb,var(--c) 18%,transparent)"/><polyline points="${pts}" fill="none" stroke="var(--c)" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/><circle cx="${X(xs.length-1)}" cy="${Y(xs[xs.length-1])}" r="4" fill="var(--c)"/></svg></div>`}

/* ================= v4: new research-based games ================= */
Object.assign(I,{
 dual:'<svg viewBox="0 0 48 48" fill="#0A0E1C" font-family="Tajawal,sans-serif" font-weight="800" text-anchor="middle"><g opacity=".3"><rect x="4" y="4" width="11" height="11" rx="3"/><rect x="18.5" y="4" width="11" height="11" rx="3"/><rect x="33" y="4" width="11" height="11" rx="3"/><rect x="4" y="18.5" width="11" height="11" rx="3"/><rect x="33" y="18.5" width="11" height="11" rx="3"/><rect x="4" y="33" width="11" height="11" rx="3"/><rect x="33" y="33" width="11" height="11" rx="3"/></g><rect x="18.5" y="18.5" width="11" height="11" rx="3"/><rect x="18.5" y="33" width="11" height="11" rx="3" opacity=".3"/><text x="24" y="28" font-size="9" fill="currentColor">م</text></svg>',
});

/* ---------- Dual N-Back: position + letter ---------- */
function runDual(){return done=>{
  const n=S.st.lv.dual||1,total=20+n*2,Ls=['ب','ت','د','ر','س','ع','ك','م'],P=[],L=[];
  const mk=(arr,k)=>{for(let i=0;i<total;i++){if(i>=n&&Math.random()<.28)arr.push(arr[i-n]);else{let v;do v=rnd(k);while(i>=n&&v===arr[i-n]);arr.push(v)}}};mk(P,9);mk(L,8);
  const st=$('#stage');st.innerHTML=hudHTML(false)+`<div class="msg">قارن بالخطوة <b class="ltr">${n}</b> الماضية: الموقع؟ الحرف؟ أو كلاهما</div><div class="board" id="bd" style="grid-template-columns:repeat(3,1fr)"></div><div class="dual-pace" aria-hidden="true"><i id="dualPace"></i></div><p class="dual-state" id="dualState" role="status"></p><div class="duo dual-actions"><button class="match" id="bp" aria-pressed="false">الموقع</button><button class="match" id="bl" aria-pressed="false">الحرف</button></div>`;
  st.classList.add('dual-round');cleanup.push(()=>st.classList.remove('dual-round'));
  $('#ml').textContent=n+'-Back';$('#ml').style.fontSize='18px';
  const cells=[...Array(9)].map(()=>{const c=document.createElement('div');c.className='cell';c.style.fontSize='clamp(30px,10vw,46px)';$('#bd').appendChild(c);return c});
  let i=-1,rp=false,rl=false,hit=0,fa=0,M=0,pts=0,closed=false;cleanup.push(()=>{closed=true});
  const press=ch=>{if(closed||i<n||i>=total||!st.contains(cells[0]))return;if(ch==='p'?rp:rl)return;ch==='p'?rp=true:rl=true;const arr=ch==='p'?P:L,b=$(ch==='p'?'#bp':'#bl');b.setAttribute('aria-pressed','true');
    if(arr[i]===arr[i-n]){hit++;pts+=25*n;$('#sc').textContent=pts;sfx.ok(n);b.className='match hit';floatAt(st,...relPos(b,st),'+'+25*n)}else{fa++;sfx.bad();b.className='match miss'}later(()=>b.className='match',280)};
  $('#bp').onclick=()=>press('p');$('#bl').onclick=()=>press('l');
  keyH=e=>{if(e.repeat)return;const k=e.key.toLowerCase();if(k==='a'||e.key==='ArrowRight'){e.preventDefault();press('p')}if(k==='l'||e.key==='ArrowLeft'){e.preventDefault();press('l')}};
  const step=()=>{if(closed)return;if(i>=n){if(P[i]===P[i-n])M++;if(L[i]===L[i-n])M++}
    i++;rp=rl=false;if(i>=total){stopAll();end();return}
    stepAt=performance.now();
    for(const button of [$('#bp'),$('#bl')]){button.disabled=i<n;button.setAttribute('aria-pressed','false');}
    $('#dualState').textContent=i<n?'احفظ الآن؛ يبدأ التطابق بعد '+(n-i)+' عرض.':'قارن بالخطوة '+n+' الماضية؛ يمكنك اختيار الزرين.';
    $('#tl').textContent=(i+1)+'/'+total;const c=cells[P[i]];c.textContent=Ls[L[i]];c.classList.add('lit');sfx.lit();later(()=>{c.classList.remove('lit');c.textContent=''},1000)};
  let stepAt=performance.now();
  every(()=>{if(!closed)$('#dualPace').style.transform='scaleX('+Math.max(0,1-(performance.now()-stepAt)/2600)+')';},80);
  every(step,2600);step();
  function end(){const acc=M?hit/M:0;let nx=n;if(acc>=.8&&fa<=3)nx=n+1;else if(acc<.5&&n>1)nx=n-1;S.st.lv.dual=nx;
    done({pts:Math.max(0,pts-fa*10),metric:(n-1)+acc-fa*.04,detail:`أصبت ${hit} من ${M} تطابقات · ${fa} ضغطات خاطئة. ${nx>n?'صعدت إلى '+nx+'-Back!':nx<n?'رجعنا إلى '+nx+'-Back.':'ابقَ هنا حتى تصل لـ80%.'}`})}
}}

/* ---------- polyomino helpers (cube nets in paper folding) ---------- */
function polyo(k){const c=[[0,0]],has=(x,y)=>c.some(p=>p[0]===x&&p[1]===y);while(c.length<k){const[x,y]=pick(c),[dx,dy]=pick([[1,0],[-1,0],[0,1],[0,-1]]);if(!has(x+dx,y+dy))c.push([x+dx,y+dy])}return c}
const norm2=c=>{const mx=Math.min(...c.map(p=>p[0])),my=Math.min(...c.map(p=>p[1]));return c.map(p=>[p[0]-mx,p[1]-my]).sort((a,b)=>a[0]-b[0]||a[1]-b[1])};


/* ---------- symbol glyphs (used by the brain check and the story break) ---------- */
const SYM=['<circle cx="20" cy="20" r="11" fill="none" stroke="currentColor" stroke-width="3.5"/>','<path d="M20 7v26M7 20h26" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/>','<path d="M20 7l13 24H7z" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round"/>','<path d="M9 9l22 22M31 9L9 31" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/>','<path d="M8 26a12 12 0 0 1 24 0z" fill="currentColor"/>','<path d="M8 12h24M8 20h24M8 28h24" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/>','<rect x="9" y="9" width="22" height="22" rx="2" fill="none" stroke="currentColor" stroke-width="3.5"/><rect x="16" y="16" width="8" height="8" fill="currentColor"/>','<path d="M20 6l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" fill="currentColor"/>','<path d="M8 30L20 10l12 20M13 22h14" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>'];
const symSVG=i=>`<svg viewBox="0 0 40 40">${SYM[i]}</svg>`;

/* ================= v5: research-driven games ================= */
Object.assign(I,{
 dd:'<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="20" fill="none" stroke="#0A0E1C" stroke-width="2.5" opacity=".35"/><rect x="16" y="20" width="16" height="8" rx="2" fill="#0A0E1C"/><path d="M38 6l5 5-5 5-5-5z" fill="#0A0E1C"/><path d="M24 24L38 11" stroke="#0A0E1C" stroke-width="2" stroke-dasharray="2 3"/></svg>',
 mot:'<svg viewBox="0 0 48 48" fill="#0A0E1C"><circle cx="12" cy="14" r="6"/><circle cx="34" cy="10" r="6" opacity=".35"/><circle cx="26" cy="28" r="6"/><circle cx="10" cy="36" r="6" opacity=".35"/><circle cx="40" cy="36" r="6"/><path d="M18 14c6 0 4 10 8 12" fill="none" stroke="#0A0E1C" stroke-width="2" stroke-dasharray="2 3"/></svg>'
});

/* ---------- Double Decision (useful field of view, ACTIVE study) ---------- */
const CAR='<svg viewBox="0 0 64 40"><path d="M6 26l8-11h26l12 11h6v8H6z" style="fill:var(--ink)"/><path d="M17 17h10v8H12zM30 17h9l8 8H30z" fill="#0A1024" opacity=".55"/><circle cx="18" cy="34" r="5" fill="#0A1024" style="stroke:var(--ink)" stroke-width="2.5"/><circle cx="46" cy="34" r="5" fill="#0A1024" style="stroke:var(--ink)" stroke-width="2.5"/></svg>';
const TRUCK='<svg viewBox="0 0 64 40"><rect x="4" y="8" width="36" height="24" rx="2" style="fill:var(--ink)"/><path d="M42 16h10l8 9v7H42z" style="fill:var(--ink)"/><path d="M45 19h6l5 6H45z" fill="#0A1024" opacity=".55"/><circle cx="14" cy="34" r="5" fill="#0A1024" style="stroke:var(--ink)" stroke-width="2.5"/><circle cx="50" cy="34" r="5" fill="#0A1024" style="stroke:var(--ink)" stroke-width="2.5"/></svg>';
const SIGN='<svg viewBox="0 0 40 40"><path d="M20 3l17 17-17 17L3 20z" fill="#FFD25A" stroke="#0A1024" stroke-width="2"/><path d="M13 20h13M21 15l5 5-5 5" fill="none" stroke="#0A1024" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const DECOY='<svg viewBox="0 0 40 40"><path d="M20 5l15 15-15 15L5 20z" fill="#5B66A0"/></svg>';
function runDD(){return done=>{
  const st=$('#stage');st.innerHTML=hudHTML(false)+'<div class="msg" id="m"></div><div class="ddf" id="f"></div><div class="duo" id="ch"><button class="match" data-v="0">سيارة</button><button class="match" data-v="1">شاحنة</button></div>';
  const f=$('#f'),R=[...Array(8)].map((_,i)=>{const a=i*Math.PI/4;return[50+37*Math.cos(a),50+37*Math.sin(a)]});
  let dur=S.st.lv.dd||400,trial=0,ok=0,pts=0,center,tpos,phase=0,cAns;const N=18,durs=[];
  const btns=[...$('#ch').children];btns.forEach(b=>b.onclick=()=>pickC(+b.dataset.v));
  const setBtns=on=>btns.forEach(b=>{b.disabled=!on;b.style.opacity=on?1:.35});
  const showMs=()=>$('#ml').innerHTML=`<span class="ltr num" style="font-size:18px">${Math.round(dur)} ms</span>`;showMs();
  keyH=e=>{if(phase===1&&(e.key==='1'||e.key==='2'))pickC(+e.key-1)};
  function trialStart(){if(trial>=N){end();return}trial++;$('#tl').textContent=trial+'/'+N;setBtns(false);phase=0;
    f.innerHTML='<div class="fix">+</div>';$('#m').textContent='ثبّت نظرك على المنتصف';
    later(()=>{center=rnd(2);tpos=rnd(8);const nd=trial>5?Math.min(7,1+Math.floor(trial/3)):0;const others=shuffle([...Array(8).keys()].filter(i=>i!==tpos)).slice(0,nd);
      f.innerHTML=`<div class="ddc">${center?TRUCK:CAR}</div>`+R.map(([x,y],i)=>i===tpos?`<div class="dds" style="left:${x}%;top:${y}%">${SIGN}</div>`:others.includes(i)?`<div class="dds" style="left:${x}%;top:${y}%">${DECOY}</div>`:'').join('');
      const t0=performance.now();let raf;const tick=()=>{if(performance.now()-t0>=dur){mask();return}raf=requestAnimationFrame(tick)};raf=requestAnimationFrame(tick);cleanup.push(()=>cancelAnimationFrame(raf))},700)}
  function mask(){let s='';for(let i=0;i<80;i++)s+=`<i style="left:${rnd(96)}%;top:${rnd(98)}%;transform:rotate(${rnd(180)}deg)"></i>`;f.innerHTML=`<div class="mask">${s}</div>`;
    later(()=>{f.innerHTML='<div class="fix" style="font-size:16px">؟</div>';$('#m').textContent='ماذا كان في المنتصف؟';setBtns(true);phase=1},260)}
  function pickC(v){if(phase!==1)return;phase=2;cAns=v;setBtns(false);btns[v].style.opacity=1;tone(560,.05);$('#m').textContent='أين ظهرت اللافتة الصفراء؟';
    f.innerHTML=R.map(([x,y],i)=>`<button class="ddslot" style="left:${x}%;top:${y}%" data-i="${i}" aria-label="موضع ${i+1}"></button>`).join('');
    f.querySelectorAll('.ddslot').forEach(b=>b.onclick=()=>pickP(+b.dataset.i,b))}
  function pickP(i,b){if(phase!==2||!b.isConnected||!f.contains(b))return;phase=3;const good=cAns===center&&i===tpos,tb=f.querySelector(`[data-i="${tpos}"]`);tb.classList.add('right');tb.innerHTML=SIGN;
    if(good){ok++;durs.push(dur);const g=Math.round(clamp(6000/dur,5,150));pts+=g;$('#sc').textContent=pts;sfx.ok(2);floatAt(st,...relPos(b,st),'+'+g);dur=Math.max(17,dur*.82);$('#m').textContent='صحيح! سنسرّع العرض'}
    else{if(i!==tpos)b.classList.add('wrong');sfx.bad();$('#m').textContent=cAns!==center?`كانت ${center?'شاحنة':'سيارة'}`:'الموقع غير صحيح';dur=Math.min(900,dur*1.25)}
    showMs();btns.forEach(x=>x.style.opacity=.35);later(trialStart,good?650:1300)}
  function end(){stopAll();const l=durs.slice(-6),thr=l.length?l.reduce((a,b)=>a+b)/l.length:900;S.st.lv.dd=Math.round(clamp(thr*1.4,60,400));
    done({pts,metric:thr,detail:`سرعة إدراكك: ${Math.round(thr)} ملّي ثانية، وكلما قلّت كان أفضل. أصبت في ${ok} من ${N}.`})}
  trialStart();
}}

/* ---------- Multiple object tracking ---------- */
function runMOT(){return done=>{
  const st=$('#stage');st.innerHTML=hudHTML(false)+'<div class="msg" id="m"></div><div class="field"><canvas id="cv"></canvas></div>';
  const cv=$('#cv'),ctx=cv.getContext('2d'),W=cv.parentElement.clientWidth||340,dpr=window.devicePixelRatio||1;cv.width=W*dpr;cv.height=W*dpr;cv.style.cssText='width:100%;height:100%;display:block;touch-action:none';ctx.scale(dpr,dpr);
  const cA=getComputedStyle($('#play')).getPropertyValue('--c').trim()||'#FFC34D',r=W*.045,nB=8;
  const L=S.st.lv;let k=clamp((L.motK||3)-1,3,6),sp=Math.max(0,(L.motS||0)-1),speed=W*.00042*Math.pow(1.12,sp),lives=3,round=0,total=0,pts=0,wins=0,balls=[],phase='',picks=new Set();
  $('#ml').innerHTML=hearts(3);
  function setup(){round++;$('#tl').textContent='جولة '+round+'/10';picks=new Set();balls=[];
    while(balls.length<nB){const b={x:r+Math.random()*(W-2*r),y:r+Math.random()*(W-2*r)};if(balls.every(o=>Math.hypot(o.x-b.x,o.y-b.y)>2.6*r)){const a=Math.random()*6.283;b.vx=Math.cos(a);b.vy=Math.sin(a);balls.push(b)}}
    balls.forEach((b,i)=>b.t=i<k);phase='show';$('#m').textContent=`احفظ الكرات المضيئة (${k})`;draw();later(()=>{phase='move';$('#m').textContent='تابعها بعينك…';draw();move()},2200)}
  function draw(){ctx.clearRect(0,0,W,W);balls.forEach(b=>{const lit=(phase==='show'&&b.t)||(phase==='pick'&&picks.has(b))||(phase==='reveal'&&b.t&&picks.has(b));
    ctx.beginPath();ctx.arc(b.x,b.y,r,0,6.283);ctx.fillStyle=phase==='reveal'&&picks.has(b)&&!b.t?'#FF5C6C':lit?cA:'#5B66A0';ctx.fill();
    if(phase==='reveal'&&b.t&&!picks.has(b)){ctx.lineWidth=3;ctx.strokeStyle='#4BE08A';ctx.stroke()}
    ctx.beginPath();ctx.arc(b.x-r*.3,b.y-r*.32,r*.28,0,6.283);ctx.fillStyle='rgba(255,255,255,.35)';ctx.fill()})}
  function move(){const T=6000,t0=performance.now();let last=t0,raf;
    const tick=now=>{const dt=Math.min(40,now-last);last=now;
      balls.forEach(b=>{if(Math.random()<.02){const a=Math.atan2(b.vy,b.vx)+(Math.random()-.5)*.8;b.vx=Math.cos(a);b.vy=Math.sin(a)}b.x+=b.vx*speed*dt;b.y+=b.vy*speed*dt;
        if(b.x<r){b.x=r;b.vx=Math.abs(b.vx)}if(b.x>W-r){b.x=W-r;b.vx=-Math.abs(b.vx)}if(b.y<r){b.y=r;b.vy=Math.abs(b.vy)}if(b.y>W-r){b.y=W-r;b.vy=-Math.abs(b.vy)}});
      for(let i=0;i<balls.length;i++)for(let j=i+1;j<balls.length;j++){const a=balls[i],b=balls[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d<2*r&&d>0){[a.vx,b.vx]=[b.vx,a.vx];[a.vy,b.vy]=[b.vy,a.vy];const o=(2*r-d)/2,ux=dx/d,uy=dy/d;a.x-=ux*o;a.y-=uy*o;b.x+=ux*o;b.y+=uy*o}}
      draw();if(now-t0<T)raf=requestAnimationFrame(tick);else{phase='pick';$('#m').textContent=`المس الكرات الـ${k} التي تابعتها`;draw()}};
    raf=requestAnimationFrame(tick);cleanup.push(()=>cancelAnimationFrame(raf))}
  cv.onpointerdown=e=>{if(phase!=='pick'||!cv.isConnected||!e.isPrimary||e.button!==0)return;const rc=cv.getBoundingClientRect();if(!rc.width||!rc.height)return;e.preventDefault();const x=(e.clientX-rc.left)*W/rc.width,y=(e.clientY-rc.top)*W/rc.height;
    let b=null,bd=r*1.6;balls.forEach(o=>{const d=Math.hypot(o.x-x,o.y-y);if(d<bd){bd=d;b=o}});if(!b)return;
    picks.has(b)?picks.delete(b):picks.add(b);tone(600,.05);draw();
    if(picks.size===k){phase='reveal';const hits=[...picks].filter(o=>o.t).length;total+=hits;draw();
      if(hits===k){wins++;const g=k*30+round*5;pts+=g;sfx.lvl();floatAt(st,...relPos(cv,st),'+'+g);$('#m').textContent='ممتاز!';if(wins%2===0&&k<6)k++;else{sp++;speed*=1.12}}
      else{lives--;if(sp>0){sp--;speed/=1.12}sfx.bad();$('#ml').innerHTML=hearts(lives);$('#m').textContent=`أصبت ${hits} من ${k}`}
      $('#sc').textContent=pts;later(()=>{if(lives<=0||round>=10)end();else setup()},1400)}};
  function end(){stopAll();L.motK=k;L.motS=sp;done({pts,metric:total,detail:`تتبعت ${total} كرة بنجاح في ${arN(round,['جولة واحدة','جولتين','جولات','جولة'])}، ووصلت إلى تتبع ${k} كرات معًا.`})}
  setup();
}}

/* ---------- Tower of London (planning) ---------- */


/* ================= v6: anti-rust games from the research ================= */
Object.assign(I,{
 loci:'<svg viewBox="0 0 48 48" fill="#0A0E1C"><path d="M24 4L4 20h6v22h28V20h6z" opacity=".35"/><rect x="14" y="24" width="8" height="8" rx="1.5"/><rect x="26" y="24" width="8" height="8" rx="1.5"/><rect x="20" y="34" width="8" height="8" rx="1.5"/><circle cx="30" cy="28" r="2" fill="currentColor"/></svg>',
 racer:'<svg viewBox="0 0 48 48" fill="#0A0E1C"><path d="M14 4c-6 10 6 18-2 30M34 4c-6 10 6 18-2 30" fill="none" stroke="#0A0E1C" stroke-width="3" opacity=".4"/><rect x="18" y="30" width="12" height="16" rx="4"/><circle cx="38" cy="10" r="7" fill="none" stroke="#0A0E1C" stroke-width="3"/><circle cx="38" cy="10" r="3"/></svg>',
});

/* ---------- Memory palace (method of loci) ---------- */
const ROOMS=['المدخل','المجلس','المطبخ','الصالة','غرفة النوم','الحمّام','المكتب','الحديقة','السطح'];
const ITEMS=['🍎','🔑','📱','⌚','🎈','🧸','🚲','📚','☕','🕶️','🎸','🌵','🐫','🧁','🏀','🔦','🦆','🍉','🎩','🐠','🦒','🍕','✂️','🎁','🥁','⚽','🌶️','🐢','🚀','🦋'];
function runLoci(){return done=>{
  const k=S.st.lv.loci||5,show=Math.max(2000,3000-(k-5)*200),items=shuffle(ITEMS.slice()).slice(0,k);
  const st=$('#stage');st.innerHTML=hudHTML(false)+`<div class="msg" id="m"></div><div class="loci" id="lc">${ROOMS.map((r,i)=>`<div class="lroom${i<k?'':' off'}" data-i="${i}"><span class="ln num">${i+1}</span><span class="lname">${r}</span><span class="lit"></span></div>`).join('')}</div><div class="lpick" id="lp"></div>`;
  const rooms=[...$('#lc').children];let ok=0,pts=0,ti=0,live=false;$('#tl').textContent=k+' أشياء';
  $('#m').innerHTML='امشِ في البيت وتخيّل كل شيء <b>في مكانه</b> بصورة غريبة ومبالغ فيها';
  items.forEach((it,i)=>{later(()=>{rooms.forEach(r=>r.classList.remove('cur'));rooms[i].classList.add('cur');rooms[i].querySelector('.lit').textContent=it;$('#lp').innerHTML=`<div class="lbig">${it}</div><div class="lhint">ضعه في <b>${ROOMS[i]}</b></div>`;tone(500+i*40,.06)},400+i*show);
    later(()=>{rooms[i].querySelector('.lit').textContent='';rooms[i].classList.remove('cur')},400+i*show+show-250)});
  later(()=>{$('#m').textContent='الآن امشِ في نفس الطريق: ماذا وضعت هنا؟';ask()},400+k*show+200);
  function ask(){if(ti>=k){end();return}rooms.forEach(r=>r.classList.remove('cur'));rooms[ti].classList.add('cur');
    const opts=shuffle([items[ti],...shuffle(items.filter(x=>x!==items[ti])).slice(0,2),...shuffle(ITEMS.filter(x=>!items.includes(x))).slice(0,1)]);
    $('#lp').innerHTML=`<div class="lq">ماذا وضعت في <b>${ROOMS[ti]}</b>؟</div><div class="qo c4">${opts.map(o=>`<button class="opt emo">${o}</button>`).join('')}</div>`;
    [...$('#lp').querySelectorAll('.opt')].forEach((b,j)=>b.onclick=()=>pickIt(opts[j],b));live=true}
  function pickIt(v,b){if(!live||!b.isConnected||!st.contains(b))return;live=false;const good=v===items[ti];rooms[ti].querySelector('.lit').textContent=items[ti];
    if(good){ok++;pts+=25;$('#sc').textContent=pts;sfx.ok(2);b.classList.add('ok');rooms[ti].classList.add('rok')}else{sfx.bad();b.classList.add('no');rooms[ti].classList.add('rno');[...$('#lp').querySelectorAll('.opt')].find(x=>x.textContent===items[ti]).classList.add('ok')}
    ti++;later(ask,good?500:1100)}
  function end(){stopAll();let nk=k;if(ok===k)nk=Math.min(9,k+1);else if(ok<k*.6)nk=Math.max(4,k-1);S.st.lv.loci=nk;
    done({pts,metric:ok,detail:`تذكرت ${ok} من ${k} أشياء بترتيبها في البيت.${nk>k?' المرة الجاية: '+nk+' أشياء.':''}`})}
}}


/* ---------- NeuroRacer-style multitasking ---------- */
const SIGS=[{s:'c',k:'#4BE08A'},{s:'c',k:'#FF5C6C'},{s:'t',k:'#4BE08A'},{s:'c',k:'#4C8DFF'},{s:'s',k:'#4BE08A'}];
const sigSVG=g=>`<svg viewBox="0 0 60 60">${SHP[g.s](30,31,20,g.k)}</svg>`;
function runRacer(){return done=>{
  const lv=S.st.lv.racer||1,st=$('#stage');
  st.innerHTML=hudHTML(true)+`<div class="signbar"><div class="sgw"><span>اضغط عند</span><div class="sg">${sigSVG(SIGS[0])}</div></div><div class="sg live" id="sl"></div></div><div class="prio" id="pr"></div><div class="road"><canvas id="rc"></canvas></div><div class="ctrl"><button class="steer" id="L" aria-label="يسار">◀</button><button class="match" id="go">إشارة!</button><button class="steer" id="R" aria-label="يمين">▶</button></div>`;
  const cv=$('#rc'),ctx=cv.getContext('2d'),W=cv.parentElement.clientWidth||340,H=Math.round(W*.78),dpr=window.devicePixelRatio||1;cv.width=W*dpr;cv.height=H*dpr;cv.style.cssText=`width:100%;height:${H}px;display:block;touch-action:none`;ctx.scale(dpr,dpr);
  const RW=W*Math.max(.3,.44-lv*.03),CW=W*.07,CH=CW*1.7,carY=H*.8,v=W*(.00036+lv*.00004);
  const CC=getComputedStyle($('#play')).getPropertyValue('--c').trim()||'#4BE08A';
  let s=0,carX=W/2,steer=0,inF=0,allF=0,hits=0,fa=0,tg=0,nt=0,sig=null,pts=0,ph=0;
  const PH=[{w:.5,t:'وازن بين الطريق والإشارات'},...shuffle([{w:.8,t:'الأولوية الآن: الطريق'},{w:.2,t:'الأولوية الآن: الإشارات'}])],ps=PH.map(()=>({i:0,a:0,h:0,t:0,f:0,n:0}));
  const setPh=k=>{ph=k;const e=$('#pr');if(!e)return;e.textContent=PH[k].t;e.className='prio '+(PH[k].w>.6?'road':PH[k].w<.4?'sig':'bal');e.classList.remove('flash');void e.offsetWidth;e.classList.add('flash');sfx.go()};setPh(0);later(()=>setPh(1),20000);later(()=>setPh(2),40000);
  const cx=y=>W/2+W*.22*Math.sin(y*.0055)+W*.08*Math.sin(y*.013+1.3);
  const hold=(el,d)=>{el.onpointerdown=e=>{e.preventDefault();steer=d};el.onpointerup=el.onpointerleave=el.onpointercancel=el.onlostpointercapture=()=>{if(steer===d)steer=0}};hold($('#L'),-1);hold($('#R'),1);
  cv.onpointerdown=cv.onpointermove=e=>{if(e.type==='pointermove'&&!e.buttons)return;const r=cv.getBoundingClientRect();carX=clamp((e.clientX-r.left)*W/r.width,CW/2,W-CW/2)};
  keyH=e=>{if(e.key==='ArrowLeft'){steer=-1;e.preventDefault()}if(e.key==='ArrowRight'){steer=1;e.preventDefault()}if(e.code==='Space'){e.preventDefault();press()}};
  const ku=e=>{if(e.key==='ArrowLeft'&&steer<0||e.key==='ArrowRight'&&steer>0)steer=0};document.addEventListener('keyup',ku);cleanup.push(()=>document.removeEventListener('keyup',ku));
  const resetSteer=()=>{steer=0};
  const hiddenSteer=()=>{if(document.hidden)resetSteer()};
  window.addEventListener('blur',resetSteer);window.addEventListener('pagehide',resetSteer);document.addEventListener('visibilitychange',hiddenSteer);
  cleanup.push(()=>{resetSteer();window.removeEventListener('blur',resetSteer);window.removeEventListener('pagehide',resetSteer);document.removeEventListener('visibilitychange',hiddenSteer)});
  $('#go').onclick=press;
  function press(){const b=$('#go');if(sig&&!sig.r){sig.r=1;const wS=1-PH[ph].w;if(sig.t){hits++;ps[ph].h++;pts+=Math.round(80*wS);sfx.ok(2);b.className='match hit'}else{fa++;ps[ph].f++;pts=Math.max(0,pts-Math.round(40*wS));sfx.bad();b.className='match miss'}}else{fa++;ps[ph].f++;sfx.bad();b.className='match miss'}$('#sc').textContent=pts;later(()=>b.className='match',250)}
  function spawn(){const t=Math.random()<.35,g=t?SIGS[0]:SIGS[1+rnd(4)];t?(tg++,ps[ph].t++):(nt++,ps[ph].n++);sig={t,r:0};$('#sl').innerHTML=sigSVG(g);$('#sl').classList.add('on');
    later(()=>{$('#sl').innerHTML='';$('#sl').classList.remove('on');sig=null},Math.max(800,1200-lv*60));later(spawn,1500+rnd(1100))}
  later(spawn,1200);
  // Keep the lane HUD stable: redraw the road every frame, not the same percentage.
  const laneHUD=$('#ml');
  laneHUD.innerHTML='<span style="font-size:15px;font-weight:800" dir="rtl">في المسار <b class="num"></b></span>';
  const laneText=laneHUD.querySelector('b').appendChild(document.createTextNode(''));
  let lastPercent=-1;
  let last=performance.now(),raf;
  const tick=now=>{const dt=Math.min(40,now-last);last=now;s+=v*dt;carX=clamp(carX+steer*W*.00062*dt,CW/2,W-CW/2);
    ctx.clearRect(0,0,W,H);ctx.fillStyle='#14361f';ctx.fillRect(0,0,W,H);
    ctx.beginPath();for(let y=0;y<=H;y+=6)ctx.lineTo(cx(s+H-y)-RW/2,y);for(let y=H;y>=0;y-=6)ctx.lineTo(cx(s+H-y)+RW/2,y);ctx.closePath();ctx.fillStyle='#2b3150';ctx.fill();
    ctx.strokeStyle='rgba(255,255,255,.75)';ctx.lineWidth=3;[-1,1].forEach(sd=>{ctx.beginPath();for(let y=0;y<=H;y+=6)ctx.lineTo(cx(s+H-y)+sd*RW/2,y);ctx.stroke()});
    ctx.setLineDash([12,14]);ctx.lineDashOffset=-s;ctx.strokeStyle='rgba(255,210,90,.6)';ctx.lineWidth=2;ctx.beginPath();for(let y=0;y<=H;y+=6)ctx.lineTo(cx(s+H-y),y);ctx.stroke();ctx.setLineDash([]);
    const on=Math.abs(carX-cx(s+H-carY))<RW/2-CW/2;allF++;ps[ph].a++;if(on){inF++;ps[ph].i++;if(allF%30===0)pts+=Math.round(6*PH[ph].w)}
    ctx.fillStyle=on?CC:'#FF5C6C';ctx.beginPath();ctx.roundRect?ctx.roundRect(carX-CW/2,carY-CH/2,CW,CH,6):ctx.rect(carX-CW/2,carY-CH/2,CW,CH);ctx.fill();
    ctx.fillStyle='rgba(10,16,36,.6)';ctx.fillRect(carX-CW*.32,carY-CH*.28,CW*.64,CH*.22);
    const percent=Math.round(inF/allF*100);
    if(percent!==lastPercent){laneText.data=percent+'%';lastPercent=percent}
    raf=requestAnimationFrame(tick)};
  raf=requestAnimationFrame(tick);cleanup.push(()=>cancelAnimationFrame(raf));
  timeBar(60,()=>{stopAll();const lane=inF/Math.max(1,allF),sc=ps.map((p,k)=>{const l=p.a?p.i/p.a:0,g=clamp((p.t?p.h/p.t:1)-(p.f/Math.max(1,p.n))*.5,0,1);return PH[k].w*l+(1-PH[k].w)*g}),m=sc.reduce((a,b)=>a+b,0)/sc.length,bestK=sc.indexOf(Math.max(...sc)),worstK=sc.indexOf(Math.min(...sc));let nl=lv;if(m>.82)nl=lv+1;else if(m<.5&&lv>1)nl=lv-1;S.st.lv.racer=nl;
    done({pts:Math.round(pts+lane*200),metric:m,detail:`بقيت في المسار ${Math.round(lane*100)}% من الوقت، والتقطت ${hits} من ${tg} إشارات، ${fa?`مع ${arN(fa,['ضغطة خاطئة واحدة','ضغطتين خاطئتين','ضغطات خاطئة','ضغطة خاطئة'])}`:'بدون ضغطات خاطئة'}. أقوى مرحلة: «${PH[bestK].t}»، وأضعفها: «${PH[worstK].t}».`})});
}}


/* ================= v7: everyday memory, hearing, assessment, coach, habits ================= */
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function headerCustom(title,sub,cols){const p=$('#play');p.style.setProperty('--c',cols[0]);p.style.setProperty('--c2',cols[1]);$('#pt').textContent=title;$('#ps').textContent=sub;
  const wk=RUN&&RUN.wk;$('#wkd').innerHTML=wk?wk.map(id=>`<i class="${doneToday(id)?'done':''}"></i>`).join(''):''}
const weekKey=()=>{const n=new Date();return dayKey(addDays(n,-n.getDay()))};

Object.assign(I,{
 delay:'<svg viewBox="0 0 48 48" fill="none" stroke="#0A0E1C" stroke-width="3" stroke-linecap="round"><circle cx="24" cy="26" r="16" opacity=".4"/><path d="M24 16v10l7 5"/><path d="M8 8l6 2M40 8l-6 2"/></svg>',
 faces:'<svg viewBox="0 0 48 48" fill="#0A0E1C"><circle cx="17" cy="18" r="8"/><path d="M4 42c1-10 7-14 13-14s12 4 13 14z"/><circle cx="34" cy="16" r="6" opacity=".45"/><path d="M26 30c2-3 5-4 8-4 5 0 9 4 10 12H32" opacity=".45"/></svg>',
 mylist:'<svg viewBox="0 0 48 48" fill="#0A0E1C"><path d="M24 4L4 20h6v22h28V20h6z" opacity=".35"/><path d="M16 26h16M16 32h16M16 38h10" stroke="#0A0E1C" stroke-width="3" stroke-linecap="round"/></svg>',
});

/* ---------- habits that protect the brain ---------- */
const HABITS=[
 {k:'sleep',n:'نمت 7 ساعات',ic:'<svg viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" fill="currentColor"/></svg>'},
 {k:'walk',n:'مشيت 30 دقيقة',ic:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="13" cy="4.5" r="2" fill="currentColor"/><path d="M10 21l2-6 3 3v4M8 11l3-3 3 2 2 3M12 8l-1 7"/></svg>'},
 {k:'social',n:'تواصلت مع أحد',ic:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M3 5h12v9H8l-4 3v-3H3z"/><path d="M18 9h3v8h-1v3l-3-3h-5v-2"/></svg>'},
 {k:'learn',n:'تعلّمت شيئًا جديدًا',ic:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M3 6c3-1.5 6-1.5 9 0v13c-3-1.5-6-1.5-9 0zM21 6c-3-1.5-6-1.5-9 0v13c3-1.5 6-1.5 9 0z"/></svg>'}];
const lifeOf=d=>(S.st.life&&S.st.life[d])||{};
function toggleHabit(k){S.st.life=S.st.life||{};const d=dayKey(),o={...lifeOf(d)};o[k]=o[k]?0:1;S.st.life[d]=o;S.save();if(o[k])tone(700,.08,'triangle');renderHome()}
function habitsCard(){const t=lifeOf(dayKey()),n=HABITS.filter(h=>t[h.k]).length;
  return`<section class="card habits"><div class="sec-h"><h2>عادات تحمي الدماغ</h2><span class="num">${n}/4 اليوم</span></div>
   <div class="hgrid">${HABITS.map(h=>`<button class="hab ${t[h.k]?'on':''}" data-h="${h.k}" aria-pressed="${t[h.k]?'true':'false'}"><span class="hic">${h.ic}</span><span>${h.n}</span></button>`).join('')}</div></section>`}
function habitsWeek(){const days=[...Array(7)].map((_,i)=>dayKey(addDays(new Date(),i-6)));
  return`<div class="hweek">${HABITS.map(h=>`<div class="hrow"><span class="hic">${h.ic}</span><span class="hname">${h.n}</span><span class="hdots">${days.map(d=>`<i class="${lifeOf(d)[h.k]?'on':''}"></i>`).join('')}</span></div>`).join('')}</div>`}

/* ---------- delayed recall wrapped around the daily workout ---------- */
const PAIRS=[['🍎','🍏'],['🔑','🗝️'],['📱','☎️'],['⌚','⏰'],['🎸','🎻'],['🐢','🦎'],['🍉','🍈'],['☕','🍵'],['🏀','⚽'],['🚀','✈️'],['🦆','🐓'],['🚲','🛵'],['🐫','🐎'],['🌵','🌴'],['🎩','👒'],['🧁','🍰'],['🔦','🕯️'],['📚','📓'],['🎁','📦'],['🌶️','🥕']];
const encPending=()=>!!(S.st.enc&&S.st.enc.d===dayKey()&&!S.st.enc.done);
const DCOL=['#7AF0D2','#3FD0E8'];
function showEncode(){stopAll();const items=shuffle(PAIRS.slice()).slice(0,6).map(p=>p[rnd(2)]);S.st.enc={d:dayKey(),ts:Date.now(),items,done:0};S.save();
  headerCustom('احفظها للنهاية','التذكر المؤجل · Delayed Recall',DCOL);
  $('#stage').innerHTML=`<div class="intro"><h2>احفظ هذه الأشياء الستة</h2>
   <p class="rdetail">سأسألك عنها في آخر التمرين، بعد الألعاب. اربطها في قصة واحدة غريبة لتثبت.</p>
   <div class="encgrid">${items.map(i=>`<span>${i}</span>`).join('')}</div>
   <div class="why" style="--c:${DCOL[0]}"><b>لماذا؟</b> التذكر بعد فاصل زمني كان أقوى اختبار عصبي نفسي للتنبؤ بتحول ضعف الذاكرة البسيط إلى زهايمر.</div>
   <div class="encbar"><i></i></div></div><button class="go-btn" id="go" disabled>حفظتها، ابدأ التمرين</button>`;
  const b=$('#go');later(()=>{b.disabled=false},4000);b.onclick=()=>{if(!b.disabled)showIntro()};later(()=>{if($('#go')===b)showIntro()},16000)}
function showRecall(){stopAll();const e=S.st.enc,items=e.items,lures=items.map(t=>{const p=PAIRS.find(p=>p.includes(t));return p[0]===t?p[1]:p[0]});
  const rest=shuffle(PAIRS.filter(p=>!p.some(x=>items.includes(x))).flat()).slice(0,3),all=shuffle([...items,...lures,...rest]),mins=Math.max(1,Math.round((Date.now()-e.ts)/60000));
  headerCustom('التذكر المؤجل',`بعد ${arN(mins,AW.min)} · Delayed Recall`,DCOL);const sel=new Set();
  $('#stage').innerHTML=`<div class="msg" id="m">أي هذه حفظتها في بداية التمرين؟ اختر ستة</div><div class="recgrid" id="recg">${all.map((x,i)=>`<button class="opt emo" data-i="${i}">${x}</button>`).join('')}</div><button class="go-btn" id="chk" disabled>تحقق (<span class="num" id="cn">0</span>/6)</button>`;
  const btns=[...$('#recg').children];btns.forEach((b,i)=>b.onclick=()=>{if(sel.has(i))sel.delete(i);else if(sel.size<6)sel.add(i);b.classList.toggle('pick',sel.has(i));$('#cn').textContent=sel.size;$('#chk').disabled=sel.size<1;tone(560,.04)});
  $('#chk').onclick=()=>{const hits=[...sel].filter(i=>items.includes(all[i])).length,fa=sel.size-hits,m=clamp(hits/6-fa/9,0,1);
    btns.forEach((b,i)=>{b.disabled=true;const t=items.includes(all[i]);if(t&&sel.has(i))b.classList.add('ok');else if(!t&&sel.has(i))b.classList.add('no');else if(t)b.classList.add('miss')});
    e.done=1;const r=record(GM.delay,{pts:hits*50,metric:m});hits>=5?sfx.win():hits>=3?sfx.ok(2):sfx.bad();
    $('#m').innerHTML=`تذكرت <b class="num">${hits}</b> من 6 بعد ${arN(mins,AW.min)}${fa?` · ${arN(fa,AW.wrong)}`:''}. ${hits>=5?'ذاكرة ممتازة!':hits>=3?'جيد، جرّب ربطها بقصة أوضح المرة الجاية.':'تخيّلها بصورة مبالغ فيها المرة الجاية.'}`;
    const c=$('#chk');c.disabled=false;c.textContent='إنهاء تمرين اليوم';c.onclick=celebrate};
}

/* ---------- names and faces ---------- */
const SKIN=['#F3D2B3','#E4B48B','#C99167','#A06C45','#7B5034'];
const MN=['محمد','عبدالله','فهد','سلطان','خالد','ناصر','تركي','فيصل','سعود','ماجد','بندر','نواف','عمر','يوسف','راشد','مشاري','بدر','زياد'];
const FN=['نورة','سارة','ريم','هند','لمى','مها','العنود','جواهر','أمل','دانة','شهد','رهف','لطيفة','منيرة','غادة','جود'];
const JM=['مهندس','طبيب','معلم','طيار','مصمم','محامٍ','مبرمج','طاهٍ','مزارع','صيدلي','رسام','مذيع'],JF=['مهندسة','طبيبة','معلمة','طيارة','مصممة','محامية','مبرمجة','طاهية','صيدلانية','رسامة','مذيعة','باحثة'];
const HIJ=[['#3FD0E8','فيروزي'],['#FF5FA8','وردي'],['#A595FF','بنفسجي'],['#8BE36A','أخضر'],['#FFB547','برتقالي'],['#2B2F45','كحلي'],['#E8E2D6','بيج']];
const GLS=[[null,''],['#14141c','نظارة سوداء'],['#E0B33C','نظارة ذهبية'],['#E2384B','نظارة حمراء']];
function makePerson(used,uid){for(let t=0;t<200;t++){const f=Math.random()<.5,p={uid,f,skin:pick(SKIN),hair:pick(['#1d1612','#3b2618','#5a3a22','#8a8a8a']),bg:rnd(12)*30,gl:pick(GLS)};
    if(f){p.head=pick(['hijab','hijab','hair']);p.hc=pick(HIJ);p.name=pick(FN.filter(n=>!used.some(u=>u.name===n)));p.job=pick(JF)}
    else{p.head=pick(['shemagh','ghutra','hair','cap']);p.beard=pick(['none','full','goatee','mus']);p.name=pick(MN.filter(n=>!used.some(u=>u.name===n)));p.job=pick(JM)}
    p.sig=[p.f,p.head,p.hc&&p.hc[0],p.gl[0],p.beard].join('|');if(!used.some(u=>u.sig===p.sig))return p}
  return null}
function personFeature(p){if(p.gl[0])return p.gl[1];if(!p.f&&p.head==='shemagh')return'الشماغ الأحمر';if(!p.f&&p.head==='ghutra')return'الغترة البيضاء';if(!p.f&&p.head==='cap')return'الطاقية';if(p.f&&p.head!=='hair')return'الحجاب ال'+p.hc[1];if(!p.f&&p.beard==='full')return'اللحية الكاملة';if(!p.f&&p.beard==='goatee')return'السكسوكة';return'الشعر المكشوف'}
function faceSVG(p){const id='k'+p.uid+'_'+rnd(1e6),S2=p.skin,H=p.hair;let back='',front='',body;
  body=p.f?`<path d="M18 122C22 94 40 86 60 86s38 8 42 36z" fill="${p.head==='hair'?'#2B2F45':'#1B1B24'}"/>`:`<path d="M18 122C22 94 40 86 60 86s38 8 42 36z" fill="#F4F3EF"/><path d="M60 88v26" stroke="#d8d6cf" stroke-width="2"/>`;
  if(!p.f&&(p.head==='shemagh'||p.head==='ghutra')){const fill=p.head==='shemagh'?`url(#${id})`:'#FAFAF7';
    back=`<path d="M28 104C26 62 32 24 60 24s34 38 32 80l-12-4c2-30 0-50-20-50S38 70 40 100z" fill="${fill}"/>`;
    front=`<path d="M35 52C35 30 85 30 85 52C76 44 44 44 35 52z" fill="${fill}"/><ellipse cx="60" cy="33" rx="23" ry="5.5" fill="none" stroke="#111" stroke-width="3.6"/><ellipse cx="60" cy="38" rx="24" ry="5" fill="none" stroke="#111" stroke-width="3.2"/>`}
  else if(!p.f&&p.head==='cap')front=`<path d="M38 46C38 28 82 28 82 46z" fill="#FAFAF7"/><path d="M40 44h40" stroke="#ddd" stroke-width="2"/>`;
  else if(!p.f)front=`<path d="M37 54C35 30 85 30 83 54C78 42 66 40 60 40S42 42 37 54z" fill="${H}"/>`;
  else if(p.head!=='hair'){back=`<path d="M26 112C20 70 30 22 60 22s40 48 34 90z" fill="${p.hc[0]}"/>`;front=`<path d="M38 52C40 32 80 32 82 52C74 42 46 42 38 52z" fill="${p.hc[0]}"/>`}
  else{back=`<path d="M32 104C28 62 34 26 60 26s32 36 28 78z" fill="${H}"/>`;front=`<path d="M38 54C38 32 82 32 82 54C74 40 50 40 38 54z" fill="${H}"/>`}
  const beard=p.f?'':p.beard==='full'?`<path d="M38 62C40 92 80 92 82 62C78 78 70 84 60 84S42 78 38 62z" fill="${H}"/>`:p.beard==='goatee'?`<path d="M54 80C54 88 66 88 66 80C62 82 58 82 54 80z" fill="${H}"/><path d="M51 73C56 70 64 70 69 73C64 75 56 75 51 73z" fill="${H}"/>`:p.beard==='mus'?`<path d="M51 73C56 70 64 70 69 73C64 75 56 75 51 73z" fill="${H}"/>`:'';
  const gl=p.gl[0]?`<g fill="none" stroke="${p.gl[0]}" stroke-width="2.6"><rect x="42" y="55" width="15" height="11" rx="4"/><rect x="63" y="55" width="15" height="11" rx="4"/><path d="M57 59h6"/></g>`:'';
  return`<svg viewBox="0 0 120 120"><defs><pattern id="${id}" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#FAFAF7"/><rect width="4" height="4" fill="#D42B3A"/><rect x="4" y="4" width="4" height="4" fill="#D42B3A"/></pattern></defs>
   <circle cx="60" cy="60" r="58" fill="hsl(${p.bg} 45% 26%)"/>${back}${body}<rect x="53" y="78" width="14" height="12" fill="${S2}"/><ellipse cx="60" cy="60" rx="${p.f&&p.head!=='hair'?19:21}" ry="25" fill="${S2}"/>${front}
   <path d="M47 55h8M65 55h8" stroke="#2a1d16" stroke-width="2" stroke-linecap="round"/><circle cx="51" cy="60" r="2.4" fill="#1d1612"/><circle cx="69" cy="60" r="2.4" fill="#1d1612"/><path d="M60 62v7" stroke="rgba(0,0,0,.25)" stroke-width="2" stroke-linecap="round"/>
   <path d="M54 77Q60 81 66 77" stroke="#7a3b2e" stroke-width="2" fill="none" stroke-linecap="round"/>${beard}${gl}</svg>`}
function runFaces(){return done=>{
  const n=S.st.lv.faces||4,people=[];for(let i=0;people.length<n&&i<50;i++){const p=makePerson(people,i);if(p)people.push(p)}
  const st=$('#stage');st.innerHTML=hudHTML(false)+'<div class="msg" id="m"></div><div class="fcard" id="fc"></div><div class="qo c2" id="fo"></div>';
  let pts=0,c=[0,0],round=0,order,ti=0,live=false;const shows=Math.max(3200,4600-n*150);
  $('#m').innerHTML='اربط الاسم بـ<b>ميزة لافتة</b> في الوجه، وبمهنته';
  people.forEach((p,i)=>{later(()=>{$('#tl').textContent=`تعارف ${i+1}/${n}`;$('#fc').innerHTML=`${faceSVG(p)}<div class="fname">${p.name}</div><div class="fjob">${p.job}</div><div class="ftip">لاحظ: ${personFeature(p)}</div>`;tone(520,.05)},300+i*shows)});
  later(()=>startRound(),300+n*shows+200);
  function startRound(){round++;order=shuffle([...people.keys()]);ti=0;$('#m').textContent=round===1?'ما اسم هذا الشخص؟':'مراجعة ثانية بترتيب مختلف: هذا يثبّت الأسماء';ask()}
  function ask(){if(ti>=order.length){if(round===1){$('#fc').innerHTML='';$('#fo').innerHTML='';$('#m').textContent='استراحة قصيرة…';later(startRound,1500)}else end();return}
    const p=people[order[ti]],pool=people.filter(x=>x.f===p.f&&x!==p).map(x=>x.name),extra=shuffle((p.f?FN:MN).filter(x=>x!==p.name&&!pool.includes(x)));
    const opts=shuffle([p.name,...shuffle(pool).slice(0,3),...extra].slice(0,4));$('#tl').textContent=`جولة ${round}/2 · ${ti+1}/${n}`;
    $('#fc').innerHTML=faceSVG(p);$('#fo').innerHTML=opts.map(o=>`<button class="opt">${o}</button>`).join('');[...$('#fo').children].forEach((b,j)=>b.onclick=()=>ans(opts[j]===p.name,b,p));live=true}
  function ans(ok,b,p){if(!live||!b.isConnected||!st.contains(b))return;live=false;if(ok){c[round-1]++;pts+=round===1?20:30;$('#sc').textContent=pts;sfx.ok(2);b.classList.add('ok')}else{sfx.bad();b.classList.add('no');[...$('#fo').children].find(x=>x.textContent===p.name).classList.add('ok')}
    $('#fc').insertAdjacentHTML('beforeend',`<div class="fname">${p.name}</div><div class="fjob">${p.job}</div>`);ti++;later(ask,ok?650:1300)}
  function end(){stopAll();const acc=(c[0]+c[1])/(2*n);let nn=n;if(acc>=.85)nn=Math.min(8,n+1);else if(acc<.5)nn=Math.max(3,n-1);S.st.lv.faces=nn;
    done({pts,metric:acc*(.55+.45*clamp((n-3)/5,0,1)),detail:`الجولة الأولى ${c[0]}/${n}، والمراجعة ${c[1]}/${n}.${nn>n?' المرة الجاية: '+nn+' أشخاص.':''}`})}
}}

/* ---------- your own memory palace, with spaced retrieval ---------- */
const REVIEW_DAYS=[1,3,7,14,30];
const listDue=()=>!!(S.st.mylist&&S.st.mylist.items&&Date.now()>=S.st.mylist.next);
function runMyList(){return done=>{
  const st=$('#stage'),review=RUN&&RUN.review&&S.st.mylist;
  if(review){quiz(S.st.mylist.items,true);return}
  const saved=S.st.mylist;
  st.innerHTML=`<div class="intro" style="padding-top:0"><h2>قائمتك الحقيقية</h2><p class="rdetail">مقاضي، مهام، نقاط كلمة… أضف من 3 إلى 9 عناصر إلى قائمتك. سأوزعها على أماكن البيت وأعلّمك تثبيتها.</p></div>
   <label class="lbl-in" for="ml-in">قائمتك</label><textarea id="ml-in" class="ta" rows="7" placeholder="حليب&#10;خبز&#10;موعد الطبيب الساعة 4&#10;أتصل على خالد&#10;شاحن الجوال"></textarea>
   <p class="msg" id="err"></p><button class="go-btn" id="bld">ابنِ قصر الذاكرة</button>${saved&&saved.items?`<button class="cta ghost" id="rev">اختبرني في قائمتي المحفوظة (${saved.items.length})</button>`:''}`;
  const build=$('#bld');build.onclick=()=>{if(!build.isConnected)return;const items=$('#ml-in').value.split('\n').map(s=>s.trim()).filter(Boolean).slice(0,9);if(items.length<3){$('#err').textContent='اكتب 3 أشياء على الأقل، كل واحد في سطر.';return}
    if(new Set(items).size!==items.length){$('#err').textContent='في القائمة عناصر مكررة، احذف المكرر.';return}encode(items)};
  const rv=$('#rev');if(rv)rv.onclick=()=>{if(rv.isConnected)quiz(saved.items,true)};
  function encode(items){let i=0;st.innerHTML=hudHTML(false)+`<div class="msg" id="m">تخيّل كل شيء في مكانه بصورة غريبة ومتحركة</div><div class="loci" id="lc">${ROOMS.map((r,j)=>`<div class="lroom${j<items.length?'':' off'}"><span class="ln num">${j+1}</span><span class="lname">${r}</span></div>`).join('')}</div><div class="lpick" id="lp"></div><button class="go-btn" id="nx">التالي</button>`;
    const rooms=[...$('#lc').children];
    const step=()=>{if(i>=items.length){quiz(items,false);return}rooms.forEach(r=>{r.classList.remove('cur');r.tabIndex=-1;r.setAttribute('aria-disabled','true');});rooms[i].classList.add('cur');rooms[i].tabIndex=0;rooms[i].setAttribute('aria-disabled','false');$('#tl').textContent=`${i+1}/${items.length}`;
      $('#lp').innerHTML=`<div class="litem">${esc(items[i])}</div><div class="lhint">ضعه في <b>${ROOMS[i]}</b>: كيف يبدو هناك؟ ماذا يفعل؟</div>`;tone(500+i*40,.06);i++};
    rooms.forEach(room=>{room.setAttribute('role','button');room.tabIndex=0;room.setAttribute('aria-label',room.querySelector('.lname').textContent+'؛ ضع العنصر هنا وانتقل إلى التالي');room.onclick=()=>{if(room.isConnected&&room.classList.contains('cur'))step();};room.onkeydown=e=>{if((e.key==='Enter'||e.key===' ')&&room.classList.contains('cur')){e.preventDefault();step();}};});
    $('#m').textContent='تخيّل العنصر في الغرفة المضيئة، ثم المس الغرفة لوضعه والانتقال.';
    const nextButton=$('#nx');nextButton.onclick=()=>{if(nextButton.isConnected)step()};step()}
  function quiz(items,isReview){let ti=0,ok=0,live=false;const order=items.map((_,j)=>j);
    st.innerHTML=hudHTML(false)+`<div class="msg" id="m">${isReview?'مراجعة متباعدة: امشِ في البيت وتذكّر':'الآن امشِ نفس الطريق وتذكّر'}</div><div class="loci" id="lc">${ROOMS.map((r,j)=>`<div class="lroom${j<items.length?'':' off'}"><span class="ln num">${j+1}</span><span class="lname">${r}</span></div>`).join('')}</div><div class="lpick" id="lp"></div>`;
    const rooms=[...$('#lc').children];
    const ask=()=>{if(ti>=order.length){fin();return}rooms.forEach(r=>r.classList.remove('cur'));rooms[ti].classList.add('cur');$('#tl').textContent=`${ti+1}/${items.length}`;
      const opts=shuffle([items[ti],...shuffle(items.filter((_,j)=>j!==ti)).slice(0,3)]);
      $('#lp').innerHTML=`<div class="lq">ماذا وضعت في <b>${ROOMS[ti]}</b>؟</div><div class="qo c2">${opts.map(o=>`<button class="opt">${esc(o)}</button>`).join('')}</div>`;
      [...$('#lp').querySelectorAll('.opt')].forEach((b,j)=>b.onclick=()=>{if(!live||!b.isConnected||!st.contains(b))return;live=false;const good=opts[j]===items[ti];if(good){ok++;sfx.ok(2);b.classList.add('ok');rooms[ti].classList.add('rok')}else{sfx.bad();b.classList.add('no');rooms[ti].classList.add('rno');[...$('#lp').querySelectorAll('.opt')][opts.indexOf(items[ti])].classList.add('ok')}
        $('#sc').textContent=ok*25;ti++;later(ask,good?450:1100)});live=true};
    const fin=()=>{const prev=S.st.mylist&&S.st.mylist.items&&S.st.mylist.items.join('\n')===items.join('\n')?S.st.mylist:null,reviews=isReview&&prev?Math.max(0,(prev.reviews||0)+(ok/items.length>=.6?1:-1)):0;
      const gap=REVIEW_DAYS[Math.min(reviews,REVIEW_DAYS.length-1)];S.st.mylist={items,ts:prev?prev.ts:Date.now(),reviews,next:Date.now()+gap*864e5};S.save();
      done({pts:ok*25,metric:ok/items.length,detail:`تذكرت ${ok} من ${items.length} بترتيبها. حفظت القائمة، وسأذكّرك بمراجعتها بعد ${gap===1?'يوم':gap+' أيام'}: الاختبار المتباعد يثبت الذاكرة أكثر من إعادة القراءة.`})};
    ask()}
}}

/* ---------- brain check: untrained tests, every 4 weeks ---------- */
const ACOL=['#EEF1FF','#8E97C4'];
const lastAssess=()=>S.st.assess&&S.st.assess.length?S.st.assess[S.st.assess.length-1]:null;
const assessDue=()=>{const a=lastAssess();return!a||Date.now()-a.ts>=28*864e5};
const daysToAssess=()=>{const a=lastAssess();return a?Math.max(0,Math.ceil((a.ts+28*864e5-Date.now())/864e5)):0};
function startAssess(){RUN={queue:[],wk:null,pos:0,assess:true};$('#play').hidden=false;document.body.style.overflow='hidden';headerCustom('فحص الدماغ','3 اختبارات لا تتدرب عليها · 5 دقائق',ACOL);
  const n=(S.st.assess||[]).length;
  $('#stage').innerHTML=`<div class="intro"><div class="hero" style="background:linear-gradient(140deg,#EEF1FF,#8E97C4)"><svg viewBox="0 0 48 48" fill="none" stroke="#0A0E1C" stroke-width="3" stroke-linecap="round"><path d="M8 34l8-10 7 6 9-14 8 8"/><path d="M6 42h36"/></svg></div>
   <h2>${n?'فحص المتابعة':'فحص الأساس'}</h2>
   <div class="why" style="--c:#C9CFF0"><b>لماذا هذا الفحص؟</b> الألعاب تتحسن بالتمرين، لكن السؤال الحقيقي: هل تحسن دماغك في مهام لم تتدرب عليها؟ هذه 3 اختبارات خارج الألعاب، نعيدها كل 4 أسابيع لنقيس الفرق الحقيقي.</div>   <ul class="how"><li><b>1</b><span>سرعة الاستجابة وثباتها</span></li><li><b>2</b><span>الأرقام بالعكس (الذاكرة العاملة)</span></li><li><b>3</b><span>المقارنة السريعة (سرعة المعالجة)</span></li></ul>
   ${n?'<div class="bestline">ملاحظة أمانة: جزء من التحسن في الفحص الثاني تعوّد على الاختبار نفسه، والصورة تتضح بعد 3 فحوص أو أكثر.</div>':'<div class="bestline">افحص وأنت مرتاح ومركّز، في مكان هادئ.</div>'}</div>
   <button class="go-btn" id="go">ابدأ الفحص</button>`;
  $('#go').onclick=()=>aRT()}
function aStep(title,i){headerCustom('فحص الدماغ',`اختبار ${i}/3 · ${title}`,ACOL)}
function aRT(){stopAll();aStep('سرعة الاستجابة',1);const res={};
  $('#stage').innerHTML=`<div class="msg" id="m">اضغط الجهة التي تظهر فيها الدائرة بأسرع ما يمكن</div><div class="rtf" id="rf"><i class="dotL"></i><i class="dotR"></i></div><div class="duo ltr"><button class="match" id="bl">◀ يسار</button><button class="match" id="br">يمين ▶</button></div><div class="msg" id="c"></div>`;
  const N=20,rts=[];let t=0,side=-1,t0=0,early=0,miss=0,errs=0,live=false;
  const L=$('#rf .dotL'),R=$('#rf .dotR');
  const next=()=>{if(t>=N){fin();return}t++;$('#c').textContent=`${t}/${N}`;side=-1;L.classList.remove('on');R.classList.remove('on');live=true;
    later(()=>{side=rnd(2);(side?R:L).classList.add('on');t0=performance.now();later(()=>{if(side>=0){miss++;side=-1;L.classList.remove('on');R.classList.remove('on');later(next,300)}},1500)},700+rnd(1300))};
  const hit=s=>{if(!live)return;if(side<0){early++;$('#m').textContent='انتظر ظهور الدائرة';return}const rt=performance.now()-t0;if(s===side)rts.push(rt);else errs++;side=-2;L.classList.remove('on');R.classList.remove('on');stopAll();bindKeys();later(next,250)};
  const bindKeys=()=>{keyH=e=>{if(e.key==='ArrowLeft')hit(0);if(e.key==='ArrowRight')hit(1)}};bindKeys();
  $('#bl').onpointerdown=e=>{e.preventDefault();hit(0)};$('#br').onpointerdown=e=>{e.preventDefault();hit(1)};
  function fin(){stopAll();const s=rts.slice().sort((a,b)=>a-b),med=s.length?s[Math.floor(s.length/2)]:1200,mean=s.reduce((a,b)=>a+b,0)/Math.max(1,s.length),sd=Math.sqrt(s.reduce((a,b)=>a+(b-mean)**2,0)/Math.max(1,s.length));
    res.rt=Math.round(med);res.sd=Math.round(sd);res.rtErr=errs+miss;aSpan(res)}
  later(next,600)}
function aSpan(res){stopAll();aStep('الأرقام بالعكس',2);
  $('#stage').innerHTML=`<div class="qp"><div class="sub" id="m">احفظ الأرقام، ثم اكتبها <b>بالعكس</b>: من الأخير للأول</div><div class="main num ltr" id="dg">&nbsp;</div><div class="slots" id="sl"></div></div><div class="pad" id="pad"></div>`;
  let len=2,fails=0,best=0,seq=[],inp=[],live=false;const pad=$('#pad');
  [1,2,3,4,5,6,7,8,9,'del',0,'ok'].forEach(v=>{const b=document.createElement('button');b.innerHTML=v==='del'?'⌫':v==='ok'?'✓':v;if(v==='ok')b.className='act';b.onclick=()=>key(v);pad.appendChild(b)});
  keyH=e=>{if(/^[0-9]$/.test(e.key))key(+e.key);else if(e.key==='Backspace')key('del');else if(e.key==='Enter')key('ok')};
  const slots=()=>$('#sl').innerHTML=[...Array(len)].map((_,i)=>`<i class="${i<inp.length?'f':''}">${inp[i]??''}</i>`).join('');
  const round=()=>{live=false;inp=[];$('#sl').innerHTML='';$('#m').innerHTML='احفظ الأرقام، ثم اكتبها <b>بالعكس</b>';seq=[];for(let i=0;i<len;i++){let d;do d=rnd(10);while(d===seq[i-1]);seq.push(d)}
    seq.forEach((d,j)=>{later(()=>{$('#dg').textContent=d;tone(480,.05)},500+j*1000);later(()=>{$('#dg').innerHTML='&nbsp;'},500+j*1000+700)});later(()=>{live=true;$('#m').innerHTML='اكتبها <b>بالعكس</b> الآن';slots()},500+len*1000)};
  const key=v=>{if(!live)return;if(v==='del'){inp.pop();slots();return}if(v==='ok'){if(inp.length===len)check();return}if(inp.length<len){inp.push(v);slots();if(inp.length===len)later(check,200)}};
  const check=()=>{if(!live)return;live=false;const want=seq.slice().reverse().join();
    if(inp.join()===want){best=len;fails=0;len++;$('#m').textContent='صحيح';later(len>9?fin:round,700)}else{fails++;$('#m').innerHTML=`الصحيح بالعكس: <b class="ltr num">${seq.slice().reverse().join(' ')}</b>`;later(fails>=2?fin:round,1500)}};
  const fin=()=>{stopAll();res.bspan=best;aCmp(res)};
  round()}
function aCmp(res){stopAll();aStep('المقارنة السريعة',3);
  $('#stage').innerHTML=hudHTML(true)+`<div class="qp"><div class="sub">هل الصفّان متطابقان؟</div><div class="cmprow ltr" id="r1"></div><div class="cmprow ltr" id="r2"></div></div><div class="duo"><button class="opt" id="same">متطابقان</button><button class="opt" id="diff">مختلفان</button></div>`;
  let ok=0,bad=0,cur,live=false;
  const gen=()=>{const a=[...Array(4)].map(()=>rnd(9)),b=a.slice();const s=Math.random()<.5;if(!s){const i=rnd(4);let v;do v=rnd(9);while(v===a[i]);b[i]=v}cur=s;
    $('#r1').innerHTML=a.map(symSVG).join('');$('#r2').innerHTML=b.map(symSVG).join('');live=true};
  const ans=(v,el)=>{if(!live)return;live=false;if(v===cur){ok++;$('#sc').textContent=ok;tone(700,.04,'triangle')}else{bad++;el.classList.add('shake');setTimeout(()=>el.classList.remove('shake'),300);tone(160,.1,'sawtooth',.04)}later(gen,120)};
  $('#same').onclick=e=>ans(true,e.currentTarget);$('#diff').onclick=e=>ans(false,e.currentTarget);keyH=e=>{if(e.key==='ArrowRight')ans(true,$('#same'));if(e.key==='ArrowLeft')ans(false,$('#diff'))};
  gen();timeBar(45,()=>{stopAll();res.cmp=ok-bad;aResult(res)})}
function assessScores(a){const rt=clamp((800-a.rt)/4,0,100),cons=clamp(100-(a.sd-40)/1.6,0,100),sp=clamp((a.bspan-2)/6*100,0,100),cmp=clamp(a.cmp/28*100,0,100);
  return{rt:Math.round(rt),cons:Math.round(cons),sp:Math.round(sp),cmp:Math.round(cmp),score:Math.round((rt+cons+sp+cmp)/4)}}
function aResult(res){stopAll();const sc=assessScores(res),rec={d:dayKey(),ts:Date.now(),...res,...sc};S.st.assess=S.st.assess||[];const base=S.st.assess[0],prev=lastAssess();S.st.assess.push(rec);if(S.st.assess.length>24)S.st.assess.splice(1,1);S.save();sfx.win();
  headerCustom('فحص الدماغ','النتيجة',ACOL);const ch=(a,b)=>a==null||b==null?'':`<span class="delta ${a-b>=0?'up':'dn'} ltr">${a-b>=0?'+':''}${a-b}</span>`;
  const bar=(n,v,p,u)=>`<div class="abar"><span>${n}</span><span class="bt"><i style="width:${v}%"></i></span><b class="num">${u}</b>${ch(v,p)}</div>`;
  $('#stage').innerHTML=`<div class="res"><div class="pts num">${sc.score}</div><div class="pl">مؤشر الفحص من 100 ${prev?ch(sc.score,prev.score):''}</div>
   <div class="card" style="width:100%;display:flex;flex-direction:column;gap:10px">${bar('سرعة الاستجابة',sc.rt,prev&&prev.rt_s,res.rt+' ms')}${bar('ثبات الاستجابة',sc.cons,prev&&prev.cons_s,'±'+res.sd)}${bar('الأرقام بالعكس',sc.sp,prev&&prev.sp_s,res.bspan)}${bar('المقارنة السريعة',sc.cmp,prev&&prev.cmp_s,res.cmp)}</div>
   <p class="rdetail">${base&&prev?`مقارنة بفحص الأساس (${base.score}): ${sc.score-base.score>=0?'+':''}${sc.score-base.score}. `:'هذا فحص الأساس، ومنه نقيس تقدمك. '}الفحص القادم بعد 4 أسابيع. ثبات الاستجابة مهم: التذبذب الكبير في سرعة الاستجابة ارتبط في دراسة لخمس سنوات بتراجع إدراكي لاحق.</p>
   <div class="rbtns"><button class="go-btn" id="hm">تم</button></div></div>`;
  rec.rt_s=sc.rt;rec.cons_s=sc.cons;rec.sp_s=sc.sp;rec.cmp_s=sc.cmp;S.save();$('#hm').onclick=closePlay}
function assessCard(){const a=S.st.assess||[],last=lastAssess(),base=a[0];
  if(!last)return`<section class="card acard"><div class="sec-h"><h2>فحص الدماغ</h2><span>5 دقائق</span></div><p class="muted">ابدأ بفحص الأساس: 3 اختبارات خارج الألعاب نعيدها كل 4 أسابيع لنعرف هل تحسن دماغك فعلًا.</p><button class="cta" data-assess="1">ابدأ فحص الأساس</button></section>`;
  const pts=a.map(x=>x.score),W=280,H=60,X=i=>8+i*(W-16)/Math.max(1,pts.length-1),Y=v=>H-6-v/100*(H-12);
  return`<section class="card acard"><div class="sec-h"><h2>فحص الدماغ</h2><span>${assessDue()?'حان موعد الفحص':'القادم بعد '+daysToAssess()+' يوم'}</span></div>
   <div class="arow"><div><span class="eyebrow">الأساس</span><b class="num">${base.score}</b></div><div><span class="eyebrow">الأخير</span><b class="num">${last.score}</b></div><div><span class="eyebrow">التغير</span><b class="num ltr">${last.score-base.score>=0?'+':''}${last.score-base.score}</b></div></div>
   ${pts.length>1?`<svg viewBox="0 0 ${W} ${H}" class="aspark"><polyline points="${pts.map((v,i)=>X(i)+','+Y(v)).join(' ')}" fill="none" style="stroke:var(--ink)" stroke-width="2.5" stroke-linejoin="round"/>${pts.map((v,i)=>`<circle cx="${X(i)}" cy="${Y(v)}" r="3.5" fill="#3FD0E8"/>`).join('')}</svg>`:''}
   ${assessDue()?'<button class="cta" data-assess="1">ابدأ فحص المتابعة</button>':''}</section>`}

/* ---------- AI coach (asks Claude on the viewer's own account) ---------- */
let SAMPLE=null,COACH_BUSY=false;
let DOWN=null;(async()=>{for(let i=0;i<40&&!window.claude;i++)await sleep(250);if(!window.claude||!window.claude.use)return;try{[SAMPLE,DOWN]=await Promise.all([claude.use('sample').catch(()=>null),claude.use('downloads').catch(()=>null)])}catch(e){}if(SAMPLE||DOWN){renderMe()}})();
const COACH_ERR={not_granted:'لم يُسمح للمدرب باستخدام Claude. يمكنك السماح من إعدادات الصفحة.',sampling_disabled:'المدرب غير متاح لحسابك.',rate_limited:'طلبات كثيرة الآن، جرّب بعد قليل.',session_expired:'سجّل الدخول من جديد ثم حاول.',invalid_json:'وصل رد غير مكتمل، اضغط مرة أخرى.',refused:'تعذّر إنشاء التقرير، حاول لاحقًا.'};
function coachPrompt(){const games=G.filter(g=>!g.hidden).map(g=>({id:g.id,name:g.name,skill:CATS[g.cat].n,index:gameIndex(g.id),plays:S.st.hist.filter(h=>h.g===g.id).length}));
  const recent=S.st.hist.slice(-40).map(h=>({g:h.g,d:h.d,idx:h.idx}));const days=[...Array(14)].map((_,i)=>dayKey(addDays(new Date(),i-13)));
  const data={today:dayKey(),brainIndex:brainIndex(),skills:Object.entries(CATS).map(([k,c])=>({skill:c.n,index:catIndex(k)})),games,recent,
    weeklyGoal:{done:weekInfo().done,target:3},habits14d:days.map(d=>({d,...lifeOf(d)})),assessments:(S.st.assess||[]).map(a=>({d:a.d,score:a.score,rt:a.rt,sd:a.sd,backwardSpan:a.bspan,compare:a.cmp}))};
  return`أنت مدرب تدريب ذهني داخل تطبيق عربي اسمه «مختبر العقل». اكتب تقريرًا أسبوعيًا قصيرًا وصادقًا لمستخدم واحد اعتمادًا على بياناته فقط.
قواعد:
- العربية الفصحى المبسطة، جمل قصيرة، دون مبالغة أو وعود طبية، ودون تشخيص.
- المؤشرات من 0 إلى 1000 (null = لم يلعب). إن كانت البيانات قليلة فقل ذلك بوضوح واقترح تجربة مهارات متنوعة.
- ميّز بين التحسن في اللعبة والتحسن الحقيقي، واستعمل نتائج «فحص الدماغ» إن وجدت.
- الخطة: اختر 4 ألعاب بالضبط من القائمة (حقل id)، من مهارات مختلفة، وركّز على الأضعف أو غير المجرَّب، مع لعبة واحدة على الأقل من الذاكرة.
- العادات: نصيحة واحدة عملية مبنية على بيانات العادات (نوم 7 ساعات، مشي، تواصل اجتماعي، تعلم جديد).
أعد JSON فقط بهذا الشكل:
{"headline":"جملة واحدة","strengths":["…","…"],"focus":["…","…"],"plan":[{"id":"…","why":"سبب قصير"}],"habit":"…","note":"جملة تشجيع صادقة"}
البيانات:
${JSON.stringify(data)}`}
async function runCoach(){if(!SAMPLE||COACH_BUSY)return;COACH_BUSY=true;renderMe();
  try{const r=await SAMPLE.json(coachPrompt(),{cache:false});const valid=id=>GM[id]&&!GM[id].hidden&&!GM[id].manual;
    const plan=(Array.isArray(r&&r.plan)?r.plan:[]).filter(p=>p&&valid(String(p.id))).map(p=>({id:String(p.id),why:String(p.why||'')})).filter((p,i,a)=>a.findIndex(x=>x.id===p.id)===i).slice(0,4);
    S.st.coach={d:dayKey(),headline:String(r.headline||''),strengths:(r.strengths||[]).slice(0,3).map(String),focus:(r.focus||[]).slice(0,3).map(String),plan,habit:String(r.habit||''),note:String(r.note||''),err:null};
  }catch(e){S.st.coach={...(S.st.coach||{}),err:COACH_ERR[e&&e.code]||'تعذّر الوصول للمدرب، حاول مرة أخرى.'}}
  COACH_BUSY=false;S.save();renderMe()}
function applyPlan(){const c=S.st.coach,ids=c&&c.plan?c.plan.map(p=>p.id).filter(GOK):[];if(ids.length<4)return;S.st.plan={w:weekKey(),ids};S.st.wk=null;S.save();sfx.lvl();renderAll();tab('home')}
const planActive=()=>!!(S.st.plan&&S.st.plan.w===weekKey()&&S.st.plan.ids.length===4&&S.st.plan.ids.every(GOK));
function coachCard(){if(!SAMPLE)return'';const c=S.st.coach;
  const body=COACH_BUSY?'<div class="thinking"><i></i><i></i><i></i><span>المدرب يقرأ نتائجك…</span></div>':c&&c.headline?`<h3 class="chead">${esc(c.headline)}</h3>
    <div class="cgrid"><div><span class="eyebrow">نقاط قوتك</span><ul>${c.strengths.map(s=>`<li>${esc(s)}</li>`).join('')}</ul></div><div><span class="eyebrow">ركّز على</span><ul>${c.focus.map(s=>`<li>${esc(s)}</li>`).join('')}</ul></div></div>
    ${(c.plan||[]).filter(p=>GOK(p.id)).length===4?`<span class="eyebrow">خطة الأسبوع المقترحة</span><div class="cplan">${c.plan.filter(p=>GOK(p.id)).map(p=>{const g=GM[p.id];return`<div class="cp" style="--c:${g.col[0]}">${icoBox(g)}<span><b>${g.name}</b><small>${esc(p.why)}</small></span></div>`}).join('')}</div>
    <button class="cta" id="aplan">${planActive()&&S.st.plan.ids.join()===c.plan.map(p=>p.id).join()?'الخطة مفعّلة هذا الأسبوع ✓':'اعتمد الخطة كتمرين هذا الأسبوع'}</button>`:''}
    ${c.habit?`<p class="chabit"><b>عادة الأسبوع:</b> ${esc(c.habit)}</p>`:''}${c.note?`<p class="muted">${esc(c.note)}</p>`:''}<span class="eyebrow">تقرير ${c.d}</span>`:'<p class="muted">يقرأ المدرب نتائجك وعاداتك وفحوصك، ثم يكتب لك نقاط قوتك وضعفك وخطة 4 ألعاب لأسبوعك. يعمل بحسابك في Claude.</p>';
  return`<section class="card coach"><div class="sec-h"><h2>مدربك الذكي</h2><span>تقرير أسبوعي</span></div>${body}${c&&c.err&&!COACH_BUSY?`<p class="cerr">${esc(c.err)}</p>`:''}
   <button class="cta ghost" id="coachgo" ${COACH_BUSY?'disabled':''}>${c&&c.headline?'تقرير جديد':'اكتب تقريري'}</button></section>`}

/* ================= v8: six research games ================= */
Object.assign(I,{
 pm:'<svg viewBox="0 0 48 48" fill="#0A0E1C"><path d="M17 5l3.6 7.4 8.1 1.2-5.9 5.7 1.4 8.1L17 23.6l-7.2 3.8 1.4-8.1-5.9-5.7 8.1-1.2z"/><circle cx="33" cy="33" r="11" fill="none" stroke="#0A0E1C" stroke-width="3.2" opacity=".55"/><path d="M33 26v7l5 3" fill="none" stroke="#0A0E1C" stroke-width="3" stroke-linecap="round"/></svg>',
 nav:'<svg viewBox="0 0 48 48" fill="none" stroke="#0A0E1C" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h14v12h12V8h14M4 36h20v-6M30 30v10h14" opacity=".45"/><path d="M36 14c0 6-6 12-6 12s-6-6-6-12a6 6 0 0 1 12 0z" fill="#0A0E1C"/><circle cx="30" cy="14" r="2" fill="currentColor" stroke="none"/></svg>',
});

/* ---------- 1. Prospective memory: "don't forget!" ---------- */
function runPM(){return done=>{
  const lv=S.st.lv.pm||1,DUR=90;
  const st=$('#stage');st.innerHTML=hudHTML(false)+`<div class="pmtop"><button class="peek" id="pk">👁 كم مضى؟</button><span class="msg" id="m">زوجي أم فردي؟</span></div><div class="qp pmcard" id="pc"><div class="main num" id="dg"></div></div><div class="duo"><button class="opt" id="ev">زوجي</button><button class="opt" id="od">فردي</button></div><div class="duo"><button class="match pmb" id="star">★ الإطار الذهبي</button><button class="match pmb" id="clk">⏱ مرّت 30 ثانية</button></div>`;
  $('#tl').textContent='الوقت مخفي';
  const t0=performance.now(),el=()=>(performance.now()-t0)/1000;let fin=false,cur=null,cue=false,ok=0,tot=0,evHit=0,evFA=0,evTot=0,tHit=[0,0],peeks=0,pts=0,live=false,trial=0;
  const cueTrials=new Set();while(cueTrials.size<6)cueTrials.add(3+rnd(44));
  function next(){if(el()>=DUR){end();return}trial++;cue=cueTrials.has(trial);if(cue)evTot++;cur=1+rnd(9);
    const pc=$('#pc');pc.className='qp pmcard'+(cue?(lv>=2?' cue2':' cue'):'');$('#dg').textContent=cur;live=true;const my=trial;
    later(()=>{if(live&&trial===my){live=false;tot++;later(next,150)}},2200)}
  function parity(even){if(fin||!live)return;live=false;tot++;const good=(cur%2===0)===even;if(good){ok++;pts+=5;tone(620,.04,'triangle')}else tone(160,.08,'sawtooth',.04);$('#sc').textContent=pts;stopTimersSoft();later(next,180)}
  function stopTimersSoft(){} // timers are cleared by the next trial guard
  $('#ev').onclick=()=>parity(true);$('#od').onclick=()=>parity(false);
  $('#star').onclick=()=>{if(fin)return;const b=$('#star');if(live&&cue){live=false;evHit++;pts+=40;sfx.ok(3);b.className='match pmb hit';floatAt(st,...relPos(b,st),'+40');later(next,250)}else{evFA++;sfx.bad();b.className='match pmb miss'}later(()=>b.className='match pmb',260);$('#sc').textContent=pts};
  $('#clk').onclick=()=>{if(fin)return;const t=el(),b=$('#clk');let hit=false;[30,60].forEach((x,i)=>{if(!tHit[i]&&t>=x-4&&t<=x+6){tHit[i]=1;hit=true}});if(hit){pts+=50;sfx.ok(3);b.className='match pmb hit';floatAt(st,...relPos(b,st),'+50')}else{sfx.bad();b.className='match pmb miss'}later(()=>b.className='match pmb',260);$('#sc').textContent=pts};
  $('#pk').onclick=()=>{if(fin)return;peeks++;const t=Math.floor(el());$('#tl').textContent=`مضى ${t} ث`;later(()=>{const x=$('#tl');if(x)x.textContent='الوقت مخفي'},1200)};
  keyH=e=>{if(e.key==='ArrowRight')parity(true);if(e.key==='ArrowLeft')parity(false);if(e.key==='s'||e.key==='S')$('#star').click();if(e.key==='t'||e.key==='T')$('#clk').click()};
  cleanup.push(()=>{fin=true;live=false});later(next,400);later(end,DUR*1000+50);
  function end(){if(fin)return;fin=true;stopAll();const ev=evTot?Math.max(0,evHit-evFA*.5)/evTot:0,tm=(tHit[0]+tHit[1])/2,og=tot?ok/tot:0,m=clamp(ev*.45+tm*.35+og*.2,0,1);let nl=lv;if(m>.8)nl=lv+1;else if(m<.45&&lv>1)nl=lv-1;S.st.lv.pm=nl;
    done({pts,metric:m,detail:`تذكرت الإطار الذهبي ${evHit} من ${evTot}، ومهمة الوقت ${tHit[0]+tHit[1]} من 2، ودقة التصنيف ${Math.round(og*100)}%. ${peeks?`ألقيت نظرة على الوقت ${arN(peeks,AW.times)}، وهذا جيد: مراقبة الوقت من أسرار من لا ينسون مواعيدهم.`:'لم تنظر للوقت أبدًا؛ جرّب المراقبة المتقطعة.'}`})}
}}


/* ---------- 3. The navigator (wayfinding, Sea Hero Quest inspired) ---------- */
function runNav(){return done=>{
  const lv=S.st.lv.nav||1,n=Math.min(7,4+lv),m=Math.min(4,2+Math.floor((lv-1)/2)),LIMIT=150;
  const W=[...Array(n*n)].map(()=>({N:1,E:1,S:1,W:1})),idx=(r,c)=>r*n+c,D={N:[-1,0,'S'],S:[1,0,'N'],E:[0,1,'W'],W:[0,-1,'E']};
  (function carve(){const seen=new Set([0]),stk=[0];while(stk.length){const cur=stk[stk.length-1],r=Math.floor(cur/n),c=cur%n;const opts=Object.entries(D).filter(([d,[dr,dc]])=>{const rr=r+dr,cc=c+dc;return rr>=0&&rr<n&&cc>=0&&cc<n&&!seen.has(idx(rr,cc))});
    if(!opts.length){stk.pop();continue}const[d,[dr,dc,op]]=pick(opts),nx=idx(r+dr,c+dc);W[cur][d]=0;W[nx][op]=0;seen.add(nx);stk.push(nx)}
    for(let k=0;k<n;k++){const cur=rnd(n*n),r=Math.floor(cur/n),c=cur%n,d=pick(Object.keys(D)),[dr,dc,op]=D[d],rr=r+dr,cc=c+dc;if(rr>=0&&rr<n&&cc>=0&&cc<n){W[cur][d]=0;W[idx(rr,cc)][op]=0}}})();
  const bfs=(a)=>{const dist=Array(n*n).fill(-1),q=[a];dist[a]=0;while(q.length){const cur=q.shift(),r=Math.floor(cur/n),c=cur%n;for(const[d,[dr,dc]]of Object.entries(D)){if(W[cur][d])continue;const nx=idx(r+dr,c+dc);if(dist[nx]<0){dist[nx]=dist[cur]+1;q.push(nx)}}}return dist};
  const start=rnd(n*n);const cps=[];let prev=start;for(let k=0;k<m;k++){const d=bfs(prev);const cand=[...d.keys()].filter(i=>i!==start&&!cps.includes(i)&&d[i]>=Math.max(2,n-2));const pickc=cand.length?pick(cand):[...d.keys()].filter(i=>i!==start&&!cps.includes(i)).sort((a,b)=>d[b]-d[a])[0];cps.push(pickc);prev=pickc}
  let shortest=0;[start,...cps].reduce((a,b)=>{shortest+=bfs(a)[b];return b});
  const st=$('#stage');st.innerHTML=hudHTML(true)+`<div class="msg" id="m"></div><div class="navf"><svg id="nsv" viewBox="-2 -2 104 104"></svg></div><div class="pad4" id="pd"><button data-d="N" aria-label="أعلى">▲</button><button data-d="W" aria-label="يسار">◀</button><button class="peekb" id="pk">خريطة (1)</button><button data-d="E" aria-label="يمين">▶</button><button data-d="S" aria-label="أسفل">▼</button></div><button class="go-btn" id="rd">حفظت الخريطة</button>`;
  const svg=$('#nsv'),cs=100/n;let pos=start,steps=0,bumps=0,next=0,visited=new Set([start]),phase='study',peek=1,pts=0;
  const ctr=i=>[(i%n+.5)*cs,(Math.floor(i/n)+.5)*cs];
  function render(full){let h='';
    for(let i=0;i<n*n;i++){const r=Math.floor(i/n),c=i%n,x=c*cs,y=r*cs;const near=full||i===pos||visited.has(i);
      if(!full&&!near)h+=`<rect x="${x}" y="${y}" width="${cs}" height="${cs}" class="fog"/>`;else if(visited.has(i)&&!full)h+=`<rect x="${x}" y="${y}" width="${cs}" height="${cs}" class="vis"/>`;
      if(full||i===pos||visited.has(i)){const w=W[i];if(w.N)h+=`<line x1="${x}" y1="${y}" x2="${x+cs}" y2="${y}" class="wl"/>`;if(w.S)h+=`<line x1="${x}" y1="${y+cs}" x2="${x+cs}" y2="${y+cs}" class="wl"/>`;if(w.W)h+=`<line x1="${x}" y1="${y}" x2="${x}" y2="${y+cs}" class="wl"/>`;if(w.E)h+=`<line x1="${x+cs}" y1="${y}" x2="${x+cs}" y2="${y+cs}" class="wl"/>`}}
    cps.forEach((cp,k)=>{if(full||k<next){const[x,y]=ctr(cp);h+=`<circle cx="${x}" cy="${y}" r="${cs*.3}" class="cp${k<next?' got':''}"/><text x="${x}" y="${y+cs*.12}" class="cpt" font-size="${cs*.36}">${k+1}</text>`}});
    if(full){const[x,y]=ctr(start);h+=`<rect x="${x-cs*.25}" y="${y-cs*.25}" width="${cs*.5}" height="${cs*.5}" rx="${cs*.1}" class="st"/>`}
    if(phase!=='study'){const[x,y]=ctr(pos);h+=`<circle cx="${x}" cy="${y}" r="${cs*.26}" class="me"/>`}
    svg.innerHTML=h}
  $('#tl').textContent='';$('#m').innerHTML=`احفظ الخريطة: المربع هو بدايتك، وزر النقاط <b>بالترتيب</b> من 1 إلى ${m}`;render(true);$('#pd').hidden=true;
  const go=()=>{if(phase!=='study')return;phase='walk';$('#rd').remove();$('#pd').hidden=false;$('#m').innerHTML=`اذهب إلى النقطة <b>1</b>`;render(false);timeBar(LIMIT,end)};
  $('#rd').onclick=go;later(go,7000+m*2000+n*400);
  function move(d){if(phase!=='walk')return;if(W[pos][d]){bumps++;const f=$('.navf');f.classList.remove('shake');void f.offsetWidth;f.classList.add('shake');tone(140,.08,'sawtooth',.04);return}
    const[dr,dc]=D[d];pos=idx(Math.floor(pos/n)+dr,pos%n+dc);steps++;visited.add(pos);tone(480,.03);
    if(pos===cps[next]){next++;pts+=60;$('#sc').textContent=pts;sfx.lvl();floatAt(st,...relPos(svg,st),'+60');if(next>=m){render(false);later(end,500);return}$('#m').innerHTML=`ممتاز! الآن إلى النقطة <b>${next+1}</b>`}
    else if(cps.includes(pos)&&cps.indexOf(pos)>next)$('#m').innerHTML=`هذه النقطة ${cps.indexOf(pos)+1}، لكن المطلوب الآن <b>${next+1}</b>`;
    render(false)}
  $('#pd').querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>move(b.dataset.d));
  $('#pk').onclick=()=>{if(phase!=='walk'||!peek)return;peek=0;$('#pk').disabled=true;$('#pk').textContent='خريطة (0)';render(true);later(()=>render(false),1800)};
  keyH=e=>{const k={ArrowUp:'N',ArrowDown:'S',ArrowLeft:'W',ArrowRight:'E'}[e.key];if(k){e.preventDefault();move(k)}};
  let swipe=null;
  svg.onpointerdown=e=>{if(!e.isPrimary||e.button!==0)return;swipe={id:e.pointerId,x:e.clientX,y:e.clientY}};
  const clearSwipe=e=>{if(swipe?.id===e.pointerId)swipe=null};
  svg.onpointercancel=svg.onpointerleave=svg.onlostpointercapture=clearSwipe;
  svg.onpointerup=e=>{if(!swipe||swipe.id!==e.pointerId)return;const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;swipe=null;if(Math.max(Math.abs(dx),Math.abs(dy))<24)return;move(Math.abs(dx)>Math.abs(dy)?(dx>0?'E':'W'):(dy>0?'S':'N'))};
  function end(){if(phase==='done')return;phase='done';stopAll();const eff=steps?Math.min(1,shortest/steps):0,found=next/m,mt=clamp(eff*found-(peek?0:.08),0,1);let nl=lv;if(mt>.75)nl=lv+1;else if(mt<.35&&lv>1)nl=lv-1;S.st.lv.nav=nl;
    done({pts:pts+Math.round(eff*found*200),metric:mt,detail:`وصلت إلى ${next} من ${m} نقاط، في ${arN(steps,AW.step)} (أقصر طريق ${shortest}). كفاءة طريقك ${Math.round(eff*100)}%.${bumps?` اصطدمت بالجدار ${arN(bumps,AW.times)}.`:''}`})}
}}


/* ---------- Arabic crossword: word bank + generator ---------- */
const XW_BANK=[['نخلة','شجرة يأتي منها التمر',1],['قهوة','مشروب يقدَّم مع التمر في المجلس',1],['جمل','سفينة الصحراء',1],['بحر','ماء مالح واسع تسير فيه السفن',1],['شمس','نجم يضيء النهار',1],['قمر','يضيء الليل ويكتمل بدرًا',1],['نجم','جرم مضيء في سماء الليل',1],['كتاب','أوراق مجلّدة نقرؤها',1],['قلم','أداة للكتابة',1],['باب','ندخل ونخرج منه',1],['بيت','مكان السكن',1],['مطر','ماء ينزل من السحاب',1],['سحاب','غيم في السماء',1],['رمل','حبيبات الصحراء',1],['جبل','مرتفع عالٍ من الأرض',1],['صقر','طائر جارح يُستخدم في الصيد',1],['غزال','حيوان رشيق سريع',1],['حصان','نركبه في سباقات الميدان',1],['اسد','ملك الغابة',1],['نمر','قط كبير مخطط',1],['ورد','زهر جميل الرائحة',1],['عسل','يصنعه النحل',1],['حليب','مشروب أبيض من البقر',1],['خبز','نصنعه من الدقيق في الفرن',1],['تمر','ثمر النخلة',1],['ملح','يوضع في الطعام بقدر',1],['سكر','يحلّي الشاي',1],['ليمون','ثمر حمضي أصفر',1],['تفاح','فاكهة حمراء أو خضراء',1],['موز','فاكهة صفراء طويلة',1],['عنب','عناقيد يُصنع منها الزبيب',1],['تين','ثمر ذُكر مع الزيتون في القرآن',2],['زيتون','نستخرج منه الزيت',2],['مسجد','بيت الصلاة',1],['مدرسة','مكان الدراسة',1],['سوق','مكان البيع والشراء',1],['طريق','نسير عليه بالسيارة',1],['سيارة','مركبة بأربع عجلات',1],['قطار','يسير على سكة',1],['سفينة','تبحر في البحر',1],['ساعة','نعرف منها الوقت',1],['مفتاح','يفتح القفل',1],['هاتف','نتصل به',1],['شاشة','نرى عليها الصور',1],['نافذة','فتحة في الجدار للضوء والهواء',1],['كرسي','نجلس عليه',1],['طاولة','نضع عليها الطعام',1],['سرير','ننام عليه',1],['مطبخ','مكان الطبخ',1],['واحة','ماء وخضرة في الصحراء',2],['خيمة','بيت من القماش في البر',1],['نار','لهب للدفء والطبخ',1],['ثلج','ماء متجمد',1],['ريح','هواء متحرك',1],['جدة','عروس البحر الأحمر',1],['مكة','فيها المسجد الحرام',1],['تبوك','مدينة في شمال غرب المملكة',2],['نجران','مدينة في جنوب المملكة',2],['دلة','إبريق القهوة العربية',1],['فنجال','تُصب فيه القهوة',2],['بخور','عود يُطيَّب به المجلس',2],['شماغ','غطاء رأس أحمر وأبيض',1],['ثوب','لباس الرجل الأبيض',1],['عقال','يوضع فوق الشماغ',1],['كبسة','طبق أرز ولحم مشهور',1],['هيل','بهار يُضاف للقهوة',2],['قمح','حبوب يُصنع منها الدقيق',2],['ذهب','معدن أصفر ثمين',1],['فضة','معدن أبيض ثمين',2],['حديد','معدن قوي تُبنى به الجسور',2],['طبيب','يعالج المرضى',1],['معلم','يدرّس الطلاب',1],['طيار','يقود الطائرة',1],['نجار','يصنع الأثاث من الخشب',2],['خشب','مادة من جذوع الشجر',1],['ورق','نكتب عليه',1],['حبر','سائل القلم',2],['صوت','ما نسمعه',1],['نور','عكس الظلام',1],['ليل','عكس النهار',1],['صيف','فصل الحر',1],['ربيع','فصل الزهور',1],['خريف','فصل تتساقط فيه الأوراق',2],['عين','نرى بها',1],['قلب','يضخ الدم في الجسم',1],['سمك','يعيش في الماء',1],['حوت','أكبر حيوان في البحر',2],['نحلة','تصنع العسل',1],['فراشة','حشرة بأجنحة ملونة',1],['شجرة','لها جذع وأغصان',1],['زهرة','نبتة ملوّنة يزورها النحل',1],['مطار','تقلع منه الطائرات',1],['جسر','يعبر فوق النهر أو الطريق',1],['نهر','ماء عذب جارٍ',1],['كرة','نلعب بها',1],['ملعب','مكان المباراة',1],['سباق','منافسة في السرعة',1],['هدية','نقدمها في المناسبات',1],['عيد','يوم فرح بعد رمضان والحج',1],['رمضان','شهر الصيام',1],['صلاة','عبادة خمس مرات في اليوم',1],['مصحف','الكتاب الذي فيه القرآن الكريم',1],['عصفور','طائر صغير يغرد',1],['قطة','حيوان أليف يموء',1],['حمامة','طائر رمز السلام',1],['ديك','يصيح عند الفجر',1],['بقرة','تعطينا الحليب',1],['كهف','تجويف في الجبل',2],['بئر','حفرة نستخرج منها الماء',2],['سماء','زرقاء فوقنا',2],['بركان','جبل يقذف الحمم',2],['زلزال','اهتزاز مفاجئ في الأرض',2],['مجرة','درب التبانة واحدة منها',2],['كوكب','المريخ واحد منها',2],['ذرة','أصغر وحدة في العنصر، وحبوب صفراء أيضًا',3],['خلية','وحدة بناء الكائن الحي، وبيت النحل',3],['دماغ','مركز التفكير في الرأس',2],['ذاكرة','قدرة الدماغ على الحفظ والاسترجاع',2],['عضلة','نسيج يحرّك الجسم',2],['كبد','أكبر غدة في الجسم',3],['مغناطيس','يجذب الحديد',2],['بوصلة','إبرتها تشير إلى الشمال',2],['خريطة','رسم للأرض أو لمدينة',2],['قارب','مركب صغير للصيد',2],['شراع','قماش يدفعه الهواء في المركب',2],['مرجان','شعاب ملونة في البحر الأحمر',3],['محار','صدف يتكوّن فيه اللؤلؤ',3],['نفط','الذهب الأسود',3],['العلا','محافظة أثرية فيها الحِجر',3],['ابها','مدينة الضباب في عسير',3],['جازان','منطقة جنوبية مشهورة بالمانجو',2],['دمشق','عاصمة سوريا',2],['بغداد','عاصمة العراق ومدينة الرشيد',3],['تونس','دولة وعاصمتها بالاسم نفسه',2],['مسقط','عاصمة سلطنة عُمان',3],['عمان','عاصمة الأردن',2],['نيل','أطول نهر في أفريقيا',2],['فرات','نهر يمر بسوريا والعراق',3],['حرير','قماش ناعم من دودة القز',2],['قطن','نبات تُنسج منه الثياب',2],['صوف','نجزّه من الغنم',2],['زعفران','من أغلى البهارات في العالم',3],['قرفة','بهار من لحاء الشجر',2],['مندي','لحم وأرز يُطهى في حفرة',2],['جريش','قمح مجروش يُطبخ مع اللبن',3],['قرصان','لص البحر',2],['فارس','يقاتل على ظهر حصانه',2],['سيف','سلاح ذو حد يظهر على علم المملكة',2],['درع','يحمي المحارب من الضربات',2],['قلعة','حصن قديم بأسوار',2],['متحف','مكان لعرض الآثار',2],['مكتبة','مكان الكتب والقراءة',2],['رواية','قصة طويلة في كتاب',2],['قصيدة','أبيات من الشعر',2],['شاعر','المتنبي من أشهرهم',2],['حكمة','قول موجز فيه عبرة',3],['صبر','مفتاح الفرج',3],['عقل','به نفكر ونميّز',2],['فكرة','ما يخطر في الذهن',2],['جواب','رد على السؤال',2],['لغز','سؤال محيّر يحتاج تفكيرًا',2],['شطرنج','لعبة الملك والوزير',2],['بلوت','لعبة ورق شعبية في المجالس',2],['ميزان','آلة لمعرفة الوزن',2],['مسطرة','أداة لرسم الخط المستقيم',2],['مثلث','شكل له ثلاثة أضلاع',2],['مربع','شكل أضلاعه الأربعة متساوية',2],['هرم','في الجيزة ثلاثة منه',3],['زاوية','تتكون من التقاء خطين',3],['صفر','رقم يعني لا شيء',2],['مليون','ألف ألف',3],['ثانية','جزء من ستين من الدقيقة',2],['شهر','ثلاثون يومًا تقريبًا',2],['سنة','اثنا عشر شهرًا',2],['فجر','أول ضوء في الصباح',2],['ظهر','منتصف النهار، وخلف الجسم',3],['غروب','وقت اختفاء الشمس',2],['ضباب','سحاب منخفض يحجب الرؤية',2],['برق','ضوء في السماء قبل الرعد',2],['رعد','صوت يتبع البرق',2],['قوس','يُرمى به السهم',3],['كثبان','تلال من الرمل',2],['سراب','يبدو كالماء في الصحراء الحارة',3],['نخيل','جمع نخلة',2],['بستان','حديقة فيها أشجار مثمرة',2],['مزرعة','أرض للزراعة',2],['فلاح','يحرث الأرض ويزرعها',2],['راعي','يرعى الغنم',2],['نسر','طائر جارح كبير يحلّق عاليًا',2],['بومة','طائر ليلي بعينين واسعتين',2],['طاووس','طائر يفرد ذيله الملوّن',2],['دلفين','حيوان بحري ذكي',2],['قرش','سمكة مفترسة بأسنان حادة',2],['تمساح','زاحف كبير في الأنهار',2],['زرافة','أطول الحيوانات رقبة',2],['فيل','له خرطوم طويل',2],['ثعلب','حيوان يوصف بالمكر',2],['حاسوب','الكمبيوتر بالعربية',2],['برنامج','تطبيق على الحاسوب',2],['شبكة','الإنترنت عنكبوتية منها',3],['رسالة','نرسلها لشخص بعيد',2],['صورة','نلتقطها بالكاميرا',2],['فيلم','نشاهده في السينما',2],['مسرح','خشبة للتمثيل أمام الجمهور',2],['لوحة','رسم معلّق على الجدار',2],['نحات','فنان يشكّل الحجر',3],['مهندس','يصمم المباني والجسور',2],['صيدلي','يصرف الدواء',2],['ممرض','يساعد الطبيب في رعاية المرضى',2],['رياضة','نشاط بدني يقوّي الجسم',2],['سباحة','رياضة في الماء',2],['مشي','أبسط رياضة يومية للدماغ',2],['نوم','يثبّت الذاكرة كل ليلة',2],['حلم','ما نراه في النوم',2],['تركيز','حصر الانتباه في شيء واحد',2],['منطق','علم التفكير الصحيح',3],['خيال','تصوّر ما لم يحدث',2],['ابتسامة','تعبير الوجه عن الفرح',2],['كرم','اشتهر به حاتم الطائي',3],['شجاعة','اشتهر بها عنترة بن شداد',3],['صدق','قول الحق',2],['عدل','إعطاء كل ذي حق حقه',3],['قنديل','مصباح قديم بالزيت',3],['مصباح','يضيء الغرفة',2],['مظلة','تقينا من المطر والشمس',2],['حقيبة','نضع فيها أغراض السفر',2],['جواز','وثيقة السفر',3],['تذكرة','نشتريها لركوب الطائرة',2],['فندق','نسكن فيه في السفر',2],['موج','ما يرتفع على سطح البحر',1],['جزيرة','أرض يحيط بها الماء',1],['وادي','مجرى السيل بين الجبال',1],['سيل','ماء جارف بعد المطر',1],['نعناع','يوضع في الشاي',1],['ثعبان','زاحف بلا أرجل',1],['عقرب','لها ذيل سام',1],['خاتم','حلقة تلبس في الإصبع',1],['تاجر','يبيع ويشتري',1],['ريال','عملة المملكة',1],['حرف','أصغر جزء في الكلمة المكتوبة',1],['جملة','كلمات تعطي معنى مفيدًا',1],['حكاية','قصة تُروى',1],['ناقة','أنثى الجمل',1],['مجلس','مكان جلوس الضيوف',1],['سنام','ما يعلو ظهر الجمل',2],['نيزك','حجر من الفضاء يحترق في الجو',2],['زحل','كوكب تحيط به حلقات',2],['قطب','الشمالي أو الجنوبي',2],['حمم','صخور منصهرة يقذفها البركان',2],['شعاب','صخور مرجانية تحت الماء',2],['خليج','ماء يدخل في اليابسة',2],['هضبة','أرض مرتفعة مستوية السطح',2],['نجد','هضبة في وسط الجزيرة العربية',2],['ديوان','مجموعة قصائد شاعر',2],['صبار','نبات صحراوي شائك يخزن الماء',2],['ريحان','نبات عطري أخضر',2],['زنجبيل','جذر حار يُشرب في الشتاء',2],['كركم','بهار أصفر يلوّن الطعام',2],['سنبوسة','فطيرة مثلثة على سفرة رمضان',2],['هريس','قمح يُطبخ مع اللحم حتى يذوب',2],['عود','آلة وترية، وخشب يُتبخر به',2],['قافلة','جمال تسافر معًا',2],['شبل','صغير الأسد',2],['جرو','صغير الكلب',2],['خفاش','ثديي يطير في الليل',2],['نعامة','أكبر الطيور ولا تطير',2],['بطريق','طائر لا يطير يعيش في القطب الجنوبي',2],['كناري','طائر أصفر مغرّد',2],['هرمون','مادة تفرزها الغدد',2],['جينات','حاملة الصفات الوراثية',2],['بروتين','غذاء يبني العضلات',2],['فيتامين','يحتاجه الجسم بكميات قليلة',2],['نحاس','معدن أحمر يوصل الكهرباء',2],['رصاص','معدن ثقيل سام',2],['جاذبية','قوة تشد الأجسام نحو الأرض',2],['نيوتن','عالم سقطت عليه التفاحة كما يُروى',2],['مرصد','مكان لرصد النجوم',2],['مجهر','أداة لتكبير الأشياء الدقيقة',2],['تلسكوب','منظار لرؤية الأجرام البعيدة',2],['برمجة','كتابة الأوامر للحاسوب',2],['تواضع','عكس الكبر',2],['مبخرة','إناء يوضع فيه البخور',2],['غترة','غطاء رأس أبيض للرجال',2],['عباية','لباس أسود طويل للمرأة',2],['خنجر','سلاح قصير معقوف في التراث',2],['رمح','سلاح طويل برأس حاد',2],['هجرة','انتقال النبي ﷺ من مكة إلى المدينة',2],['قبلة','الاتجاه الذي نصلي إليه',2],['منبر','يقف عليه الخطيب',2],['منارة','برج المسجد، أو برج يرشد السفن',2],['زكاة','ركن يُخرج من المال',2],['عمرة','زيارة بيت الله في أي وقت',2],['زمزم','بئر مباركة في مكة',2],['هلال','أول ما يظهر من القمر في الشهر',2],['شعبان','الشهر الذي قبل رمضان',2],['محرم','أول شهور السنة الهجرية',2],['تقويم','نظام لحساب الأيام والشهور',2],['قرن','مئة عام',2],['محيط','الهادي أكبرها',2],['قارة','آسيا أكبرها',2],['طوكيو','عاصمة اليابان',2],['باريس','مدينة برج إيفل',2],['لندن','عاصمة بريطانيا',2],['موسكو','عاصمة روسيا',2],['بكين','عاصمة الصين',2],['روما','عاصمة إيطاليا، ولم تُبنَ في يوم',2],['مدريد','عاصمة إسبانيا',2],['فراعنة','ملوك مصر القديمة',2],['خليفة','لقب حاكم المسلمين بعد النبي ﷺ',2],['نرد','مكعب الحظ بست أوجه',2],['دومينو','قطع مستطيلة عليها نقاط',2],['فروسية','فن ركوب الخيل',2],['ماراثون','سباق جري طويل',2],['تنس','رياضة بمضرب وكرة صفراء',2],['مجداف','نحرك به القارب',2],['مرساة','تثبت السفينة في مكانها',2],['ضريبة','مال تفرضه الدولة',2],['مزاد','بيع لمن يدفع أكثر',2],['دينار','عملة الكويت',2],['درهم','عملة الإمارات',2],['جحا','شخصية فكاهية في التراث',2],['حاتم','يُضرب به المثل في الكرم',2],['لقمان','حكيم أوصى ابنه في القرآن',2],['نوح','نبي صنع السفينة',2],['يونس','نبي التقمه الحوت',2],['يوسف','نبي فسّر رؤيا الملك',2],['مريم','سورة باسم أم عيسى عليه السلام',2],['فاتحة','أول سورة في المصحف',2],['خسوف','حجب ظل الأرض لضوء القمر',3],['كسوف','احتجاب الشمس خلف القمر',3],['مذنب','جرم بذيل لامع، وهالي أشهرها',3],['عطارد','أقرب الكواكب إلى الشمس',3],['ثريا','عنقود نجمي يُعرف بالأخوات السبع',3],['سهيل','نجم يبشّر ظهوره بانكسار الحر',3],['جزر','انحسار البحر، وخضار برتقالي',3],['مضيق','ممر مائي ضيق بين يابستين، كهرمز',3],['تهامة','سهل ساحلي على البحر الأحمر',3],['نفود','رمال حمراء في شمال المملكة',3],['طويق','جبل يمتد في قلب نجد',3],['درعية','مهد الدولة السعودية الأولى',3],['مصمك','قصر طيني استعاده الملك عبدالعزيز',3],['عكاظ','سوق شعري شهير قبل الإسلام',3],['معلقة','قصيدة طويلة عُلّقت على الكعبة كما يُروى',3],['قافية','آخر البيت الشعري',3],['سيبويه','إمام النحاة صاحب «الكتاب»',3],['خوارزمي','عالم يُنسب إليه علم الجبر',3],['جبر','علم سُمّي بكتاب الخوارزمي',3],['قانون','كتاب ابن سينا في الطب، ونظام ملزم',3],['بصريات','علم الضوء الذي برع فيه ابن الهيثم',3],['اسطرلاب','آلة فلكية قديمة لقياس ارتفاع النجوم',3],['مزولة','ساعة شمسية تعتمد على الظل',3],['خيزران','نبات قصبي تُصنع منه العصي',3],['سدر','شجرة النبق',3],['غضا','شجر نجدي يدوم جمره طويلًا',3],['عرفج','نبات بري تُشعل به النار',3],['مرقوق','عجين رقيق يُطبخ مع الخضار واللحم',3],['ربابة','آلة وترية بدوية',3],['عرضة','رقصة السيوف النجدية',3],['سامري','فن شعبي يُؤدى جلوسًا بالطبول',3],['هودج','مركب على ظهر الجمل للنساء قديمًا',3],['مهر','صغير الحصان، ومال يُقدَّم للعروس',3],['حوار','نقاش بين اثنين، وولد الناقة',3],['هدهد','طائر ذُكر في قصة سليمان',3],['يمامة','طائر يشبه الحمام، واسم قديم لإقليم في نجد',3],['حصين','جزء في الدماغ يصنع الذكريات الجديدة',3],['عصبون','خلية عصبية',3],['مخيخ','جزء من الدماغ ينظم التوازن',3],['قشرة','الطبقة الخارجية من الدماغ',3],['دوبامين','ناقل عصبي مرتبط بالمكافأة',3],['هيدروجين','أخف العناصر',3],['نيتروجين','غاز يشكل معظم الهواء',3],['كربون','عنصر أساس الكائنات الحية',3],['فولاذ','حديد مقوّى بالكربون',3],['طيف','ألوان الضوء المتفرقة كقوس قزح',3],['خوارزمية','خطوات منظمة لحل مسألة، نسبة لعالم مسلم',3],['شيفرة','رموز سرية',3],['فطنة','سرعة الفهم',3],['بديهة','سرعة الخاطر',3],['قناعة','كنز لا يفنى',3],['نخوة','شهامة وحمية لنصرة الغير',3],['فزعة','مساعدة جماعية سريعة عند الحاجة',3],['سلوم','عادات العرب وتقاليدهم',3],['قهوجي','من يصب القهوة في المناسبات',3],['مشلح','عباءة رجالية فاخرة للمناسبات',3],['بشت','المشلح بلهجة الخليج',3],['منجنيق','آلة حرب قديمة تقذف الحجارة',3],['خندق','غزوة سُمّيت بحفرة حول المدينة',3],['بدر','أول غزوة كبرى، والقمر حين يكتمل',3],['محراب','موضع الإمام في المسجد',3],['حطيم','جزء من الكعبة يحيط به جدار نصف دائري',3],['رجب','شهر حرام منفرد عن بقية الأشهر الحرم',3],['عقد','عشر سنوات، أو قلادة',3],['سرعة','المسافة في وحدة الزمن',3],['سيبيريا','منطقة روسية شديدة البرودة',3],['قرطبة','عاصمة الأندلس في عهد الأمويين',3],['غرناطة','آخر ممالك المسلمين في الأندلس',3],['تدمر','مدينة أثرية في البادية السورية',3],['بابل','مدينة الحدائق المعلقة',3],['قيصر','لقب حاكم الروم',3],['وزير','مستشار الملك، وقطعة قوية في الشطرنج',3],['بيدق','الجندي في الشطرنج',3],['كيرم','لعبة لوح نضرب فيها الأقراص',3],['مقناص','رحلة صيد بالصقور',3],['برقع','غطاء يوضع على رأس الصقر',3],['هجن','إبل السباق',3],['مزاين','مسابقة جمال الإبل',3],['غوص','النزول تحت الماء، وكان مهنة لجمع اللؤلؤ',3],['نوخذة','قائد السفينة في الخليج قديمًا',3],['سنبوك','سفينة خشبية خليجية',3],['جمرك','نقطة تفتيش البضائع على الحدود',3],['سمسار','وسيط بين البائع والمشتري',3],['بورصة','سوق الأسهم',3],['ميزانية','خطة الدخل والمصروفات',3],['مخطوطة','كتاب قديم مكتوب باليد',3],['بردي','نبات صنع منه المصريون الورق',3],['ثلث','خط عربي فخم يزيّن المساجد',3],['رقعة','أبسط الخطوط العربية وأسرعها',3],['نسخ','خط عربي تُطبع به المصاحف غالبًا',3],['كوفي','خط عربي هندسي قديم',3],['فاعل','من قام بالفعل في النحو',3],['ضمير','هو وهي وأنت في النحو، ووازع داخلي',3],['مرادف','كلمة بنفس المعنى',3],['تشبيه','مثل قولك: كالأسد في الشجاعة',3],['استعارة','تشبيه حُذف أحد طرفيه',3],['شهرزاد','راوية ألف ليلة وليلة',3],['سندباد','بحّار حكايات ألف ليلة',3],['عنترة','فارس بني عبس وشاعرها',3],['تجويد','علم إتقان تلاوة القرآن',3]].filter(([w])=>/^[ابتثجحخدذرزسشصضطظعغفقكلمنهوية]+$/.test(w));
const XW_KEYS='ابتثجحخدذرزسشصضطظعغفقكلمنهوية'.split('');
function xwGenerate(rand,target=7,maxSize=9,tiers=[1,2,3]){const POOL=XW_BANK.filter(x=>tiers.includes(x[2]));
  let best=null;
  for(let attempt=0;attempt<30;attempt++){
    let bank=POOL.slice();for(let i=bank.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[bank[i],bank[j]]=[bank[j],bank[i]]}if(tiers[0]===3)bank=[...bank.filter(x=>x[2]===3),...bank.filter(x=>x[2]!==3)];
    const cells=new Map(),placed=[];const K=(r,c)=>r+','+c;
    const put=(w,r,c,dir,clue)=>{for(let i=0;i<w.length;i++){const rr=r+(dir==='d'?i:0),cc=c+(dir==='a'?i:0),k=K(rr,cc),o=cells.get(k);if(o){o.dirs.add(dir)}else cells.set(k,{ch:w[i],dirs:new Set([dir])})}placed.push({w,r,c,dir,clue})};
    const bounds=extra=>{let r0=Infinity,r1=-Infinity,c0=Infinity,c1=-Infinity;for(const k of cells.keys()){const[r,c]=k.split(',').map(Number);r0=Math.min(r0,r);r1=Math.max(r1,r);c0=Math.min(c0,c);c1=Math.max(c1,c)}for(const[r,c]of extra){r0=Math.min(r0,r);r1=Math.max(r1,r);c0=Math.min(c0,c);c1=Math.max(c1,c)}return{r0,r1,c0,c1}};
    const fits=(w,r,c,dir)=>{const dr=dir==='d'?1:0,dc=dir==='a'?1:0;let cross=0;const pos=[];
      if(cells.has(K(r-dr,c-dc))||cells.has(K(r+dr*w.length,c+dc*w.length)))return -1;
      for(let i=0;i<w.length;i++){const rr=r+dr*i,cc=c+dc*i,o=cells.get(K(rr,cc));pos.push([rr,cc]);
        if(o){if(o.ch!==w[i]||o.dirs.has(dir))return -1;cross++}
        else{if(cells.has(K(rr+dc,cc+dr))||cells.has(K(rr-dc,cc-dr)))return -1}}
      if(!cross)return -1;const b=bounds(pos);if(b.r1-b.r0+1>maxSize||b.c1-b.c0+1>maxSize)return -1;return cross};
    const first=bank.find(([w])=>w.length>=4&&w.length<=6);put(first[0],0,0,'a',first[1]);
    for(const[w,clue]of bank){if(placed.length>=target)break;if(placed.some(p=>p.w===w))continue;let opts=[];
      for(const[k,o]of cells)for(let i=0;i<w.length;i++){if(o.ch!==w[i])continue;const[r,c]=k.split(',').map(Number);
        for(const dir of['a','d']){if(o.dirs.has(dir))continue;const r0=dir==='d'?r-i:r,c0=dir==='a'?c-i:c,s=fits(w,r0,c0,dir);if(s>0)opts.push([s,r0,c0,dir])}}
      if(opts.length){opts.sort((a,b)=>b[0]-a[0]);const top=opts.filter(o=>o[0]===opts[0][0]);const o=top[Math.floor(rand()*top.length)];put(w,o[1],o[2],o[3],clue)}}
    if(!best||placed.length>best.placed.length){const b=bounds([]);best={placed:placed.map(p=>({...p,r:p.r-b.r0,c:p.c-b.c0})),rows:b.r1-b.r0+1,cols:b.c1-b.c0+1}}
    if(best.placed.length>=target)break}
  const grid=[...Array(best.rows)].map(()=>Array(best.cols).fill(null));
  best.placed.forEach(p=>{for(let i=0;i<p.w.length;i++){const r=p.r+(p.dir==='d'?i:0),c=p.c+(p.dir==='a'?i:0);grid[r][c]=p.w[i]}});
  const starts=[...new Set(best.placed.map(p=>p.r+','+p.c))].map(s=>s.split(',').map(Number)).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  best.placed.forEach(p=>{p.n=starts.findIndex(([r,c])=>r===p.r&&c===p.c)+1});best.placed.sort((a,b)=>a.dir===b.dir?a.n-b.n:a.dir==='a'?-1:1);
  return{grid,words:best.placed,rows:best.rows,cols:best.cols}}

/* ================= v9: evidence-first additions ================= */
Object.assign(I,{
 series:'<svg viewBox="0 0 48 48" fill="#0A0E1C" font-family="Tajawal,sans-serif" font-weight="800" text-anchor="middle"><rect x="2" y="14" width="10" height="20" rx="3" opacity=".35"/><rect x="13.5" y="14" width="10" height="20" rx="3" opacity=".55"/><rect x="25" y="14" width="10" height="20" rx="3" opacity=".75"/><rect x="36.5" y="14" width="10" height="20" rx="3" fill="none" stroke="#0A0E1C" stroke-width="2.4" stroke-dasharray="3 2"/><text x="41.5" y="29" font-size="12">؟</text></svg>',
 hawk:'<svg viewBox="0 0 48 48" fill="#0A0E1C"><path d="M4 22c6-6 12-6 16 0 4-6 10-6 16 0-6-2-10 0-16 6-6-6-10-8-16-6z" opacity=".4"/><path d="M14 36c5-5 10-5 13 0 3-5 8-5 13 0-5-1.5-8 0-13 5-5-5-8-6.5-13-5z"/><circle cx="38" cy="10" r="5" fill="none" stroke="#0A0E1C" stroke-width="3"/></svg>',
 xw:'<svg viewBox="0 0 48 48" fill="#0A0E1C" font-family="Tajawal,sans-serif" font-weight="800" text-anchor="middle"><rect x="4" y="4" width="12" height="12" rx="2" opacity=".85"/><rect x="18" y="4" width="12" height="12" rx="2" fill="none" stroke="#0A0E1C" stroke-width="2.2"/><rect x="32" y="4" width="12" height="12" rx="2" fill="none" stroke="#0A0E1C" stroke-width="2.2"/><rect x="32" y="18" width="12" height="12" rx="2" fill="none" stroke="#0A0E1C" stroke-width="2.2"/><rect x="32" y="32" width="12" height="12" rx="2" fill="none" stroke="#0A0E1C" stroke-width="2.2"/><rect x="18" y="18" width="12" height="12" rx="2" opacity=".85"/><text x="38" y="14" font-size="9">ق</text><text x="24" y="14" font-size="9">ل</text><text x="38" y="28" font-size="9">ب</text></svg>',
});

/* ---------- 1. Pattern series (ACTIVE reasoning: letter series, no arithmetic) ---------- */
const AL='ابتثجحخدذرزسشصضطظعغفقكلمنهوي'.split('');
const SERCOL=['#3FD0E8','#FF5F7A','#8BE36A','#FFD45A'],SERSH=['c','s','t','d'];
function makeSeries(){let last='';return lv=>{
  const kinds=['rep','skip1','skip2','back','alt','grow','shape','skip3'].slice(0,Math.min(2+lv,8));let k;do k=pick(kinds);while(k===last&&kinds.length>1);last=k;
  if(k==='shape'){const pS=2+rnd(2),pC=pS===2?3:2,s0=rnd(4),c0=rnd(4),sh=i=>SERSH[(s0+i%pS)%4],co=i=>SERCOL[(c0+i%pC)%4],L=6;
    const tok=(s,c)=>`<svg viewBox="0 0 40 40" class="sertok">${SHP[s](20,21,13,c)}</svg>`;const ans={s:sh(L),c:co(L)};
    const set=[ans,{s:sh(L+1),c:co(L)},{s:sh(L),c:co(L+1)},{s:sh(L+1),c:co(L+1)}].filter((o,i,a)=>a.findIndex(x=>x.s===o.s&&x.c===o.c)===i);
    while(set.length<4){const o={s:pick(SERSH),c:pick(SERCOL)};if(!set.some(x=>x.s===o.s&&x.c===o.c))set.push(o)}shuffle(set);
    return{prompt:`<div class="sub">ما الشكل التالي؟ (الشكل واللون يتكرران كلٌّ بنمطه)</div><div class="serrow">${[...Array(L)].map((_,i)=>`<span class="sert">${tok(sh(i),co(i))}</span>`).join('')}<span class="sert q">؟</span></div>`,
      opts:set.map(o=>({html:tok(o.s,o.c),cls:'svgopt'})),ans:set.findIndex(o=>o===ans),cols:2}}
  let seq=[],ans;
  if(k==='rep'){const p=2+rnd(2),base=shuffle(AL.slice()).slice(0,p);for(let i=0;i<7;i++)seq.push(base[i%p]);ans=base[7%p]}
  else if(k.startsWith('skip')){const st=+k.slice(4)||1;const s=rnd(28-st*5);for(let i=0;i<5;i++)seq.push(AL[s+st*i]);ans=AL[s+st*5]}
  else if(k==='back'){const st=1+rnd(2),s=st*5+rnd(28-st*5);for(let i=0;i<5;i++)seq.push(AL[s-st*i]);ans=AL[s-st*5]}
  else if(k==='alt'){const a=rnd(8),z=27-rnd(8);for(let i=0;i<3;i++){seq.push(AL[a+i],AL[z-i])}ans=AL[a+3]}
  else{const s=rnd(24);for(let i=0;i<3;i++)for(let j=0;j<=i;j++)seq.push(AL[s+i]);ans=AL[s+3]}
  const ai=AL.indexOf(ans),cand=new Set([ans]);[ai+1,ai-1,ai+2,ai-2,ai+3].forEach(i=>{if(cand.size<4&&i>=0&&i<28)cand.add(AL[i])});seq.slice(-2).forEach(x=>{if(cand.size<4)cand.add(x)});
  const vals=shuffle([...cand].slice(0,4));
  return{prompt:`<div class="sub">ما الحرف التالي في السلسلة؟</div><div class="serrow">${seq.map(x=>`<span class="sert">${x}</span>`).join('')}<span class="sert q">؟</span></div><div class="abc">${AL.join(' ')}</div>`,opts:vals.map(v=>({html:`<span class="serans">${v}</span>`})),ans:vals.indexOf(ans),cols:2}}}

/* ---------- 2. Hawk eye (speed of processing, visual precision) ---------- */
function birdSVG(b){const f=b.f;return`<svg viewBox="0 0 40 30"><g transform="${f<0?'translate(40 0) scale(-1 1)':''}"><path d="${b.w?'M4 14c6-9 12-9 16-2 4-7 10-7 16 2-6-3-11-1-16 6-5-7-10-9-16-6z':'M4 10c7 2 12 4 16 9 4-5 9-7 16-9-5 6-10 10-16 13-6-3-11-7-16-13z'}" fill="${b.c}"/><circle cx="${b.w?27:26}" cy="${b.w?12:15}" r="1.6" fill="#0A1024"/></g></svg>`}
function runHawk(){return done=>{
  const lv=S.st.lv.hawkLv||1,N=16,BLK=4,st=$('#stage');let dur=clamp(S.st.lv.hawkMs||1000,250,1500),trial=0,ok=0,pts=0,odd=-1,phase=0,pair=null,shown=-1;const durs=[];
  st.innerHTML=hudHTML(false)+'<div class="msg" id="m"></div><div class="ddf" id="f"></div>';
  const f=$('#f'),ring=n=>[...Array(n)].map((_,i)=>{const a=i*2*Math.PI/n-Math.PI/2;return[50+36*Math.cos(a),50+36*Math.sin(a)]});
  const P=lv>=3?[...ring(8),...[0,1,2,3].map(i=>{const a=i*Math.PI/2-Math.PI/4;return[50+17*Math.cos(a),50+17*Math.sin(a)]})]:ring(8);
  const showMs=()=>$('#ml').innerHTML=`<span class="ltr num" style="font-size:18px">${Math.round(dur)} ms</span>`;showMs();
  const LAB={f:'ينظر إلى الجهة المعاكسة',w:'جناحاه في وضع مختلف',c:'لونه مختلف قليلًا'};
  function newPair(){const base={f:pick([1,-1]),w:Math.random()<.5,c:'hsl('+(rnd(12)*30)+' 75% 62%)'};const mode=pick(lv>=3?['w','c','f']:lv>=2?['w','c']:['w']);const ob={...base};
    if(mode==='f')ob.f=-base.f;else if(mode==='w')ob.w=!base.w;else ob.c=base.c.replace(/hsl\((\d+)/,(m,h)=>'hsl('+((+h+28)%360));return{base,ob,mode}}
  function next(){if(trial>=N){end();return}const b=Math.floor(trial/BLK);if(b!==shown){shown=b;preview();return}trial0()}
  function preview(){phase=0;pair=newPair();$('#m').textContent=trial?'سرب جديد: تعرّف على الطائر المختلف':'تعرّف على الطائر المختلف قبل أن يومض';
    f.innerHTML=`<div class="hkprev"><div class="hkrow"><div><b class="hkb odd">${birdSVG(pair.ob)}</b><span>ابحث عن هذا</span></div><div><b class="hkb">${birdSVG(pair.base)}</b><span>بين هذه</span></div></div><p>${LAB[pair.mode]}</p><button class="cta" id="hkgo">جاهز</button></div>`;
    $('#hkgo').onclick=()=>{if(phase===0){phase=-1;trial0()}};keyH=e=>{if(e.key==='Enter'||e.code==='Space'){e.preventDefault();$('#hkgo')&&$('#hkgo').click()}}}
  function trial0(){keyH=null;trial++;$('#tl').textContent=trial+'/'+N;phase=-1;f.innerHTML='<div class="fix">+</div>';$('#m').textContent='ثبّت نظرك على المنتصف';
    later(()=>{odd=rnd(P.length);f.innerHTML=P.map(([x,y],i)=>`<div class="hb" style="left:${x}%;top:${y}%">${birdSVG(i===odd?pair.ob:pair.base)}</div>`).join('');
      const t0=performance.now();let raf;const tick=()=>{if(performance.now()-t0>=dur){mask();return}raf=requestAnimationFrame(tick)};raf=requestAnimationFrame(tick);cleanup.push(()=>cancelAnimationFrame(raf))},650)}
  function mask(){let s='';for(let i=0;i<90;i++)s+=`<i style="left:${rnd(96)}%;top:${rnd(98)}%;transform:rotate(${rnd(180)}deg)"></i>`;f.innerHTML=`<div class="mask">${s}</div>`;
    later(()=>{$('#m').textContent='أين كان الطائر المختلف؟';f.innerHTML=P.map(([x,y],i)=>`<button class="ddslot" style="left:${x}%;top:${y}%" data-i="${i}" aria-label="موضع ${i+1}"></button>`).join('');f.querySelectorAll('.ddslot').forEach(b=>b.onclick=()=>pickP(+b.dataset.i,b));phase=1},250)}
  function pickP(i,b){if(phase!==1||!b.isConnected||!f.contains(b))return;phase=2;const good=i===odd,t=f.querySelector(`[data-i="${odd}"]`);t.classList.add('right');
    if(good){ok++;durs.push(dur);const g=Math.round(clamp(9000/dur,5,120));pts+=g;$('#sc').textContent=pts;sfx.ok(2);floatAt(st,...relPos(b,st),'+'+g);dur=Math.max(80,dur*.9)}else{b.classList.add('wrong');sfx.bad();dur=Math.min(2000,dur*1.25)}
    showMs();later(next,good?500:1100)}
  function end(){stopAll();const l=durs.slice(-6),thr=l.length?l.reduce((a,b)=>a+b)/l.length:dur;S.st.lv.hawkMs=Math.round(clamp(thr*1.25,250,1500));
    let nl=lv;if(thr<250&&ok>=10)nl=Math.min(4,lv+1);else if(thr>900&&lv>1)nl=lv-1;S.st.lv.hawkLv=nl;
    done({pts,metric:thr,detail:`دقة بصرك السريعة: ${Math.round(thr)} ملّي ثانية. أصبت ${ok} من ${N}.${nl>lv?' المرة الجاية: فروق أدق وطيور أكثر.':nl<lv?' رجعنا خطوة لتثبيت المستوى.':''}`})}
  next();
}}

/* ---------- 3. Daily Arabic mini crossword ---------- */
function runXW(){return done=>{
  const plays=S.st.hist.filter(h=>h.g==='xw'&&h.d===dayKey()).length;let h=7;for(const ch of dayKey()+'#'+plays)h=(h*31+ch.charCodeAt(0))|0;
  const XL=clamp(S.st.lv.xw||1,1,5),CF=[{n:5,sz:7,t:[1],give:2},{n:6,sz:8,t:[1,2],give:1},{n:7,sz:9,t:[1,2,3],give:0},{n:8,sz:9,t:[2,3],give:0},{n:9,sz:10,t:[3,2],give:0}][XL-1];
  const X=xwGenerate(seeded(h),CF.n,CF.sz,CF.t),R=X.rows,C=X.cols,st=$('#stage');X.words.sort((p,q)=>p.n-q.n||(p.dir==='a'?-1:1));const user=X.grid.map(r=>r.map(c=>c?'':null));
  let cur=X.words[0],ci=0,hints=0,checks=0,t0=performance.now(),solved=false;const giv=new Set();
  X.words.forEach((w,k)=>{if(CF.give===2||(CF.give===1&&k%2===0)){user[w.r][w.c]=X.grid[w.r][w.c];giv.add(w.r+','+w.c)}});
  const total=X.grid.flat().filter(Boolean).length,open=total-giv.size;const num={};X.words.forEach(w=>num[w.r+','+w.c]=w.n);
  st.innerHTML=hudHTML(false)+`<div class="xclue" id="xc"></div><div class="xgrid"><div class="xg" id="xg" style="grid-template-columns:repeat(${C},1fr);--cr:${C/R}"></div></div><div class="xkb" id="xk"></div><div class="duo"><button class="cta ghost" id="xh">كشف حرف</button><button class="cta ghost" id="xchk">تحقق</button></div>`;
  $('#tl').textContent='المستوى '+XL;
  const cellsOf=w=>[...w.w].map((_,i)=>[w.r+(w.dir==='d'?i:0),w.c+(w.dir==='a'?i:0)]);
  function draw(){const g=$('#xg');g.innerHTML='';const on=new Set(cellsOf(cur).map(p=>p.join(',')));const[cr,cc]=cellsOf(cur)[ci];
    for(let r=0;r<R;r++)for(let c=0;c<C;c++){const b=document.createElement('button');if(X.grid[r][c]==null){b.className='xb';b.disabled=true}else{b.className='xcell'+(on.has(r+','+c)?' inw':'')+(r===cr&&c===cc?' cur':'')+(giv.has(r+','+c)?' giv':'');b.innerHTML=(num[r+','+c]?`<i>${num[r+','+c]}</i>`:'')+`<b>${user[r][c]||''}</b>`;b.setAttribute('aria-label','الصف '+(r+1)+' العمود '+(c+1)+(user[r][c]?' الحرف '+user[r][c]:' فارغة'));b.setAttribute('aria-current',r===cr&&c===cc?'true':'false');b.onclick=()=>tapCell(r,c)}g.appendChild(b)}
    $('#xc').innerHTML=`<button class="xnav" id="xp" aria-label="السابق">›</button><span><b>${cur.n} ${cur.dir==='a'?'أفقي':'عمودي'}:</b> ${cur.clue} <span class="muted">(${cur.w.length} حروف)</span></span><button class="xnav" id="xn" aria-label="التالي">‹</button>`;
    $('#xp').onclick=()=>step(-1);$('#xn').onclick=()=>step(1);$('#tl').textContent='المستوى '+XL+' · عبأت '+user.flat().filter(Boolean).length+' من '+total}
  function step(d){if(solved)return;const i=X.words.indexOf(cur);cur=X.words[(i+d+X.words.length)%X.words.length];ci=Math.max(0,cellsOf(cur).findIndex(([r,c])=>!user[r][c]));draw()}
  ci=Math.max(0,cellsOf(cur).findIndex(([r,c])=>!user[r][c]));
  function tapCell(r,c){if(solved)return;const ws=X.words.filter(w=>cellsOf(w).some(([a,b])=>a===r&&b===c));const[cr,cc]=cellsOf(cur)[ci];let w;
    if(ws.includes(cur))w=(cr===r&&cc===c&&ws.length>1)?ws.find(x=>x!==cur):cur;else w=ws[0];cur=w;ci=cellsOf(cur).findIndex(([a,b])=>a===r&&b===c);draw()}
  function type(ch){if(solved)return;const cs=cellsOf(cur);while(ci<cs.length-1&&giv.has(cs[ci].join(',')))ci++;const[r,c]=cs[ci];if(giv.has(r+','+c))return;user[r][c]=ch;tone(560,.03);if(ci<cs.length-1)ci++;check(false);draw()}
  function del(){if(solved)return;const cs=cellsOf(cur);let[r,c]=cs[ci];if((!user[r][c]||giv.has(r+','+c))&&ci>0){ci--;[r,c]=cs[ci]}if(!giv.has(r+','+c))user[r][c]='';draw()}
  function check(manual){if(solved)return;let filled=0,right=0;for(let r=0;r<R;r++)for(let c=0;c<C;c++)if(X.grid[r][c]){if(user[r][c])filled++;if(user[r][c]===X.grid[r][c])right++}
    if(right===total){solved=true;fin(true);return}if(manual){checks++;[...$('#xg').children].forEach((b,i)=>{const r=Math.floor(i/C),c=i%C;if(X.grid[r][c]&&user[r][c]&&user[r][c]!==X.grid[r][c])b.classList.add('bad')});sfx.bad()}
    $('#sc').textContent=right*10}
  const kb=$('#xk');[...XW_KEYS,'⌫'].forEach(k=>{const b=document.createElement('button');b.textContent=k;b.onclick=()=>k==='⌫'?del():type(k);kb.appendChild(b)});
  $('#xh').onclick=()=>{if(solved)return;const wrongAt=w=>cellsOf(w).findIndex(([r,c])=>user[r][c]!==X.grid[r][c]);if(wrongAt(cur)<0){const nw=X.words.find(w=>wrongAt(w)>=0);if(!nw)return;cur=nw}const cs=cellsOf(cur);let j=wrongAt(cur);const[r,c]=cs[j];user[r][c]=X.grid[r][c];hints++;ci=Math.min(j+1,cs.length-1);check(false);draw()};
  $('#xchk').onclick=()=>check(true);
  keyH=e=>{if(XW_KEYS.includes(e.key))type(e.key);else if(e.key==='Backspace')del()};
  draw();
  function fin(){stopAll();const secs=(performance.now()-t0)/1000,m=clamp(1-hints/open*1.4-checks*.03,0,1)*(secs>480?.85:1);sfx.win();
    let nl=XL;if(m>=.85&&secs<120+XL*60)nl=Math.min(5,XL+1);else if(m<.5&&XL>1)nl=XL-1;S.st.lv.xw=nl;
    later(()=>done({pts:Math.round(m*open*15*(1+.2*(XL-1))),metric:m,detail:`${nl>XL?`صعدت إلى المستوى ${nl}! `:nl<XL?`رجعنا إلى المستوى ${nl}. `:`المستوى ${XL}. `}حللت الكلمات المتقاطعة في ${fmtDur(secs)}${hints?`، مع ${arN(hints,['حرف مكشوف واحد','حرفين مكشوفين','أحرف مكشوفة','حرفًا مكشوفًا'])}`:' بدون أي مساعدة'}.`}),700)}
}}


/* ---------- task switching with variability across sessions (Karbach & Kray) ---------- */
const SWF=[
 {rules:[{q:'زوجي أم فردي؟',o:['زوجي','فردي'],f:x=>x.n%2===0?0:1,col:'#3FD0E8'},{q:'أكبر أم أصغر من 5؟',o:['أكبر','أصغر'],f:x=>x.n>5?0:1,col:'#FF5FA8'}],stim:()=>({n:pick([1,2,3,4,6,7,8,9])}),draw:x=>`<div class="main num" style="font-size:clamp(64px,22vw,96px)">${x.n}</div>`},
 {rules:[{q:'دائرة أم مربع؟',o:['دائرة','مربع'],f:x=>x.s==='c'?0:1,col:'#8BE36A'},{q:'أحمر أم أزرق؟',o:['أحمر','أزرق'],f:x=>x.k===0?0:1,col:'#FFB547'}],stim:()=>({s:pick(['c','s']),k:rnd(2)}),draw:x=>`<svg viewBox="0 0 100 100" style="width:110px;height:110px">${SHP[x.s](50,50,34,x.k?'#4C8DFF':'#FF4D5E')}</svg>`},
 {rules:[{q:'إلى أين يشير السهم؟',o:['يمين','يسار'],f:x=>x.d?0:1,col:'#A595FF'},{q:'السهم فوق الخط أم تحته؟',o:['فوق','تحت'],f:x=>x.u?0:1,col:'#FF7A59'}],stim:()=>({d:rnd(2),u:rnd(2)}),draw:x=>{const ar=`<span class="ar ltr">${x.d?'→':'←'}</span>`,hl='<i class="hl"></i>';return`<div class="arrowbox">${x.u?ar+hl:hl+ar}</div>`}}];
function makeSwitch(){const last=S.st.swLast;let i;do i=rnd(SWF.length);while(i===last&&SWF.length>1);S.st.swLast=i;const fam=SWF[i],fam2=SWF[(i+1+rnd(SWF.length-1))%SWF.length];
  return lv=>{const pool=lv>=6?SWF.flatMap(F=>F.rules.map(r=>[F,r])):lv>=4?[...fam.rules.map(r=>[fam,r]),...fam2.rules.map(r=>[fam2,r])]:fam.rules.map(r=>[fam,r]);const[F,rule]=pick(pool),x=F.stim();
    return{prompt:`<span class="rule" style="background:color-mix(in srgb,${rule.col} 25%,transparent);${catTxt(rule.col)}">${rule.q}</span>${F.draw(x)}`,opts:rule.o.map(o=>({html:o})),ans:rule.f(x),cols:2,keys:{ArrowRight:0,ArrowLeft:1}}}}

/* ---------- booster weeks (ACTIVE boosters) ---------- */
const BOOST_IDS=['dd','series','sw','loci'];
const weekOf=d=>{const t=new Date(d+'T12:00');return dayKey(addDays(t,-t.getDay()))};
const boostActive=()=>!!(S.st.boost&&S.st.boost.w===weekKey());
function boostDue(){if(boostActive())return false;const weeks=new Set(Object.keys(S.st.wdone||{}).map(weekOf));if(weeks.size<3)return false;
  const first=Math.min(...Object.keys(S.st.wdone).map(d=>new Date(d+'T12:00').getTime())),marks=[330,1065].map(d=>first+d*864e5),milestone=marks.some(m=>Date.now()>=m&&(S.st.boostAt||0)<m);
  const prev=S.st.hist.filter(h=>h.d!==dayKey()),gap=prev.length&&Date.now()-prev[prev.length-1].ts>21*864e5;return milestone||gap}
function startBoost(){S.st.boost={w:weekKey(),ids:BOOST_IDS.filter(id=>GM[id])};S.st.boostAt=Date.now();S.st.wk=null;S.save();sfx.lvl();renderHome()}
function boostCard(){if(boostActive()||!boostDue())return'';return`<section class="card boost"><div class="sec-h"><h2>حان أسبوع التعزيز</h2><span>4 ألعاب الأقوى دليلًا</span></div>
  <p class="muted">في دراسة ACTIVE أعطت جلسات التعزيز بعد التدريب الأول مكاسب إضافية دامت سنوات. هذا الأسبوع يركز تمرينك على السرعة والاستدلال والتبديل واستراتيجية الذاكرة.</p><button class="cta" id="boostgo">ابدأ أسبوع التعزيز</button></section>`}

/* ---------- weekly real-life challenge ---------- */
const CHALS=[['احفظ أسماء 3 أشخاص جدد هذا الأسبوع','اربط كل اسم بميزة لافتة في الوجه، كما في لعبة الأسماء والوجوه.'],['تسوّق مرة واحدة بدون قائمة مكتوبة','خزّن القائمة في «قصر ذاكرتك» قبل الخروج.'],['اسلك طريقًا جديدًا إلى مكان تعرفه','ثم ارسم الطريق من ذاكرتك على ورقة.'],['احفظ رقم جوال شخص قريب منك','قسّمه إلى مجموعات صغيرة، واختبر نفسك بعد يوم ثم يومين.'],['تعلّم 10 كلمات من لغة جديدة','اختبر نفسك بعد يوم: الاختبار يثبّتها أكثر من إعادة القراءة.'],['اطبخ وصفة جديدة بعد قراءتها مرة واحدة','حاول تنفيذ الخطوات من ذاكرتك.'],['العب لعبة جماعية تحتاج تفكيرًا مع أحد','مثل البلوت أو الشطرنج: تفكير وتواصل معًا.'],['امشِ 30 دقيقة في 3 أيام هذا الأسبوع','المشي المنتظم لسنة كبّر الحُصين نحو 2% في دراسة.'],['قبل النوم استرجع يومك بالترتيب','من الصباح حتى المساء، بأكبر قدر من التفاصيل.'],['اتصل بصديق لم تكلمه منذ مدة','العزلة الاجتماعية من عوامل خطر الخرف القابلة للتعديل.'],['تعلّم مهارة يدوية جديدة لمدة ساعة','مشروع Synapse: التحدي الجديد هو ما حسّن الذاكرة.'],['اقرأ مقالًا ثم اشرحه لشخص آخر','الشرح للآخرين من أقوى طرق التثبيت.'],['نم 7 ساعات في 5 ليالٍ هذا الأسبوع','7 ساعات كانت الأفضل للأداء الذهني في دراسة نحو نصف مليون شخص.'],['احفظ مواعيد أسبوعك بدون تذكير ليوم واحد','ثم تحقق في المساء: هذه «ذاكرة المستقبل». لا تطبّق ذلك على مواعيد الدواء.']];
const weekIdx=()=>Math.floor(new Date(weekKey()+'T12:00').getTime()/(7*864e5));
function chalCard(){const[c,tip]=CHALS[weekIdx()%CHALS.length],done=!!(S.st.chal&&S.st.chal[weekKey()]);
  return`<section class="card chal${done?' done':''}"><div class="sec-h"><h2>تحدي الأسبوع</h2><span>انقل التدريب إلى حياتك</span></div><b class="ctext">${c}</b><p class="muted">${tip}</p><button class="cta ${done?'done':'ghost'}" id="chalgo">${done?'أنجزته ✓':'أنجزته'}</button></section>`}
function toggleChal(){S.st.chal=S.st.chal||{};const k=weekKey();S.st.chal[k]=S.st.chal[k]?0:1;S.save();if(S.st.chal[k])sfx.lvl();renderHome()}

/* ---------- movement break between workout games ---------- */
const MOVES=[['قف، وامشِ في مكانك','بإيقاع مريح'],['ارفع ركبتيك بالتناوب','وسمِّ 10 مدن سعودية وأنت تتحرك'],['حرّك ذراعيك في دوائر','للأمام ثم للخلف'],['تنفّس بعمق 3 مرات','ثم ارجع لمكانك']];
function showMove(next){stopAll();headerCustom('استراحة حركة','60 ثانية · حركة مع تفكير',['#8BE36A','#3FD0E8']);let t=60;
  $('#stage').innerHTML=`<div class="intro"><div class="movering"><b class="num" id="mt2">60</b><span>ثانية</span></div><h2 id="mv">${MOVES[0][0]}</h2><p class="rdetail" id="mv2">${MOVES[0][1]}</p>
   <div class="why" style="--c:#8BE36A"><b>لماذا؟</b> التدريب الذي يجمع الحركة مع التفكير ارتبط بتحسن الانتباه وسرعة المعالجة لدى كبار السن، والحركة تكسر الجلوس الطويل.</div></div>
   <button class="go-btn" id="mvdone">تخطَّ إلى اللعبة التالية</button>`;
  const go=()=>{stopAll();next()};$('#mvdone').onclick=go;
  every(()=>{t--;const e=$('#mt2');if(!e)return;e.textContent=t;const i=Math.min(3,Math.floor((60-t)/15));$('#mv').textContent=MOVES[i][0];$('#mv2').textContent=MOVES[i][1];if(t===15||t===30||t===45)tone(660,.1,'triangle');if(t<=0){sfx.lvl();$('#mvdone').textContent='اللعبة التالية';stopAll();$('#mvdone').onclick=()=>next()}},1000)}

/* ================= v10: two evidence-based games ================= */
Object.assign(I,{
 symspan:'<svg viewBox="0 0 48 48" fill="#0A0E1C"><rect x="4" y="6" width="8" height="8" rx="1.5"/><rect x="36" y="6" width="8" height="8" rx="1.5"/><rect x="12" y="16" width="8" height="8" rx="1.5" opacity=".55"/><rect x="28" y="16" width="8" height="8" rx="1.5" opacity=".55"/><rect x="4" y="26" width="8" height="8" rx="1.5" opacity=".55"/><rect x="36" y="26" width="8" height="8" rx="1.5" opacity=".55"/><path d="M24 3v42" stroke="#0A0E1C" stroke-width="2" stroke-dasharray="3 3"/><rect x="12" y="36" width="8" height="8" rx="1.5"/><rect x="28" y="36" width="8" height="8" rx="1.5"/></svg>'
});


/* ---------- 6. Symmetry span: complex span (Harrison et al. 2013) ---------- */
function symPattern(sym,lv){const g=[...Array(8)].map(()=>Array(8).fill(0));for(let r=0;r<8;r++)for(let c=0;c<4;c++){g[r][c]=Math.random()<.42?1:0;g[r][7-c]=g[r][c]}
  if(!sym){const k=lv>=5?1:lv>=3?2:3;for(let i=0;i<k;i++){const r=rnd(8),c=4+rnd(4);g[r][c]^=1}if(g.every(row=>row.every((v,c)=>v===row[7-c])))g[rnd(8)][4+rnd(4)]^=1}return g}
function symGridSVG(g){let s='';g.forEach((row,r)=>row.forEach((v,c)=>{if(v)s+=`<rect x="${c*10+1}" y="${r*10+1}" width="8.6" height="8.6" rx="1.2"/>`}));return`<svg viewBox="0 0 82 82" class="symg"><rect x=".5" y=".5" width="81" height="81" rx="4" fill="none" stroke="var(--line)"/><g fill="var(--c)">${s}</g></svg>`}
function runSymSpan(){return done=>{
  const SETS=6,st=$('#stage');let k=clamp((S.st.lv.symspan||3)-1,2,7),set=0,pos=[],picks=[],judg=0,jok=0,score=0,best=0,pts=0,wrongRun=0,live=false,item=0,jt=null;const k0=k;let closed=false;cleanup.push(()=>{closed=true});
  st.innerHTML=hudHTML(false)+'<div class="msg" id="m"></div><div class="symst" id="ss"></div><div class="duo" id="jb" hidden><button class="match" id="jy">متماثل</button><button class="match" id="jn">غير متماثل</button></div>';
  $('#ml').innerHTML=`<span class="num" style="font-size:16px">طول ${k}</span>`;
  const grid=(lit,clickable)=>`<div class="sgrid">${[...Array(16).keys()].map(i=>`<button class="sgc${lit===i?' lit':''}${picks.includes(i)?' pk':''}" data-i="${i}" ${clickable?'':'disabled'}>${picks.includes(i)?picks.indexOf(i)+1:''}</button>`).join('')}</div>`;
  function newSet(){if(set>=SETS){end();return}set++;item=0;pos=[];picks=[];$('#tl').textContent=`مجموعة ${set}/${SETS}`;$('#ml').innerHTML=`<span class="num" style="font-size:16px">طول ${k}</span>`;nextItem()}
  function nextItem(){if(item>=k){recall();return}item++;const sym=Math.random()<.5,g=symPattern(sym,k);$('#m').textContent=`هل الشكل متماثل يمينًا ويسارًا؟ (${item}/${k})`;
    $('#ss').innerHTML=symGridSVG(g);$('#jb').hidden=false;live=true;const t0=performance.now(),lim=k>=5?5000:6500;
    const turn=set+':'+item;const ans=v=>{if(closed||!live||turn!==set+':'+item||$('#jb').hidden)return;live=false;clearTimeout(jt);judg++;if(v===sym){jok++;tone(640,.05)}else sfx.bad();$('#jb').hidden=true;flash()};
    $('#jy').onclick=()=>ans(true);$('#jn').onclick=()=>ans(false);keyH=e=>{if(e.key==='ArrowRight')ans(true);else if(e.key==='ArrowLeft')ans(false)};
    jt=setTimeout(()=>{if(live){$('#m').textContent='انتهى الوقت';ans(null)}},lim);cleanup.push(()=>clearTimeout(jt))}
  function flash(){keyH=null;let p;do p=rnd(16);while(pos.includes(p));pos.push(p);$('#m').textContent='احفظ مكان المربع';$('#ss').innerHTML=grid(p,false);sfx.lit();
    later(()=>{$('#ss').innerHTML=grid(-1,false);later(nextItem,300)},900)}
  function recall(){picks=[];$('#m').textContent=`المس المربعات بنفس الترتيب (${k})`;$('#jb').hidden=true;live=true;draw()}
  function draw(){$('#ss').innerHTML=grid(-1,live)+'<div class="symact"><button class="cta ghost" id="sclr" '+(live?'':'disabled')+'>مسح</button></div>';
    $('#ss').querySelectorAll('.sgc').forEach(b=>b.onclick=()=>{if(closed||!live||!st.contains(b)||b.disabled)return;const i=+b.dataset.i;if(picks[picks.length-1]===i)picks.pop();else if(!picks.includes(i))picks.push(i);tone(520+picks.length*60,.05);if(picks.length===k)check();else draw()});
    const clear=$('#sclr');clear.onclick=()=>{if(closed||!live||!st.contains(clear)||clear.disabled)return;picks=[];draw()}}
  function check(){live=false;draw();const right=picks.filter((p,i)=>p===pos[i]).length;score+=right;const all=right===k;
    $('#ss').querySelectorAll('.sgc').forEach(b=>{const i=+b.dataset.i,j=picks.indexOf(i);if(j>=0)b.classList.add(pos[j]===i?'okc':'noc');else if(pos.includes(i))b.classList.add('miss')});
    if(all){const g=k*30;pts+=g;$('#sc').textContent=pts;sfx.lvl();floatAt(st,...relPos($('#ss'),st),'+'+g);best=Math.max(best,k);wrongRun=0;$('#m').textContent='ممتاز! المجموعة التالية أطول';k=Math.min(7,k+1)}
    else{wrongRun++;$('#m').textContent=`تذكرت ${right} من ${k} في مكانها`;if(wrongRun>=2&&k>2){k--;wrongRun=0}}
    later(newSet,1500)}
  function end(){stopAll();const acc=judg?jok/judg:0,m=score*Math.min(1,acc/.85);S.st.lv.symspan=best>k0?best+1:best===k0?k0+1:k0;
    done({pts,metric:m,detail:`تذكرت ${score} موقعًا في ترتيبه الصحيح، وأطول مجموعة كاملة: ${best||'—'}. دقة حكم التماثل ${Math.round(acc*100)}%${acc<.85?'، والمطلوب 85% على الأقل: لا تستعجل في الحكم.':'.'}`})}
  newSet();
}}

/* ================= v11: paper folding & cube nets (spatial visualization, Wright et al. 2008) ================= */
Object.assign(I,{fold:'<svg viewBox="0 0 48 48" fill="none" stroke="#0A0E1C" stroke-width="3" stroke-linejoin="round"><path d="M6 6h22v36H6z" fill="#0A0E1C" fill-opacity=".18"/><path d="M28 6l14 8v28l-14-0z" fill="#0A0E1C" fill-opacity=".5"/><path d="M28 6v36" stroke-dasharray="3 3"/><circle cx="17" cy="18" r="3.2" fill="#0A0E1C" stroke="none"/><circle cx="17" cy="31" r="3.2" fill="#0A0E1C" stroke="none"/></svg>'});
const FU=10,FP=4,FK=p=>p[0]+','+p[1],FPAP='#F3ECDB',FINK='#1B2240',FACC='#E0457B';
function foldPlan(nf,diag,nh){
  let R={x0:0,x1:8,y0:0,y1:8},poly=[[0,0],[8,0],[8,8],[0,8]],tri=null;const folds=[];
  for(let k=0;k<nf;k++){const{x0,x1,y0,y1}=R,w=x1-x0,h=y1-y0,last=k===nf-1,ty=[];if(w>=2)ty.push('V');if(h>=2)ty.push('H');if(diag&&last&&w===h&&w>=2)ty.push('D','D');
    const t=pick(ty),prev=poly;let f;
    if(t==='V'){const m=(x0+x1)/2,keepR=Math.random()<.5;poly=keepR?[[m,y0],[x1,y0],[x1,y1],[m,y1]]:[[x0,y0],[m,y0],[m,y1],[x0,y1]];
      f={t,ref:([x,y])=>[2*m-x,y],alt:([x,y])=>[x,y0+y1-y],line:[[m,y0-.6],[m,y1+.6]],from:[keepR?(x0+m)/2:(m+x1)/2,(y0+y1)/2],to:[keepR?(m+x1)/2:(x0+m)/2,(y0+y1)/2]};R=keepR?{...R,x0:m}:{...R,x1:m}}
    else if(t==='H'){const m=(y0+y1)/2,keepB=Math.random()<.5;poly=keepB?[[x0,m],[x1,m],[x1,y1],[x0,y1]]:[[x0,y0],[x1,y0],[x1,m],[x0,m]];
      f={t,ref:([x,y])=>[x,2*m-y],alt:([x,y])=>[x0+x1-x,y],line:[[x0-.6,m],[x1+.6,m]],from:[(x0+x1)/2,keepB?(y0+m)/2:(m+y1)/2],to:[(x0+x1)/2,keepB?(m+y1)/2:(y0+m)/2]};R=keepB?{...R,y0:m}:{...R,y1:m}}
    else{const s=w,anti=Math.random()<.5,keepA=Math.random()<.5;
      if(!anti){poly=keepA?[[x0,y0],[x1,y0],[x1,y1]]:[[x0,y0],[x1,y1],[x0,y1]];tri={anti,keepA,x0,y0,s};
        f={t,ref:([x,y])=>[x0+(y-y0),y0+(x-x0)],alt:([x,y])=>[x0+s-(y-y0),y0+s-(x-x0)],line:[[x0-.4,y0-.4],[x1+.4,y1+.4]],from:keepA?[x0+s*.3,y0+s*.72]:[x0+s*.72,y0+s*.3],to:keepA?[x0+s*.72,y0+s*.3]:[x0+s*.3,y0+s*.72]}}
      else{poly=keepA?[[x0,y0],[x1,y0],[x0,y1]]:[[x1,y0],[x1,y1],[x0,y1]];tri={anti,keepA,x0,y0,s};
        f={t,ref:([x,y])=>[x0+s-(y-y0),y0+s-(x-x0)],alt:([x,y])=>[x0+(y-y0),y0+(x-x0)],line:[[x1+.4,y0-.4],[x0-.4,y1+.4]],from:keepA?[x0+s*.72,y0+s*.72]:[x0+s*.28,y0+s*.28],to:keepA?[x0+s*.28,y0+s*.28]:[x0+s*.72,y0+s*.72]}}}
    f.prev=prev;f.poly=poly;folds.push(f)}
  const cand=[];for(let i=0;i<8;i++)for(let j=0;j<8;j++){const x=i+.5,y=j+.5;if(x<R.x0||x>R.x1||y<R.y0||y>R.y1)continue;
    if(tri){const u=x-tri.x0,v=y-tri.y0;if(!tri.anti){if(tri.keepA?u-v<1:v-u<1)continue}else{const d=u+v-tri.s;if(tri.keepA?d>-1:d<1)continue}}cand.push([x,y])}
  const holes=shuffle(cand).slice(0,Math.min(nh,cand.length));
  const unfold=(skip=-1,altK=-1)=>{let pts=new Map(holes.map(p=>[FK(p),p]));for(let k=nf-1;k>=0;k--){if(k===skip)continue;const fn=k===altK?folds[k].alt:folds[k].ref;[...pts.values()].forEach(p=>{const q=fn(p);pts.set(FK(q),q)})}return[...pts.values()]};
  return{folds,holes,poly,unfold}}
const fsig=ps=>ps.map(FK).sort().join('|');
function foldPanel(f,i){const P=pts=>pts.map(([x,y])=>`${FP+x*FU},${FP+y*FU}`).join(' '),[a,b]=f.line,[fx0,fy0]=f.from,[tx,ty]=f.to;
  const ax=FP+fx0*FU,ay=FP+fy0*FU,bx=FP+tx*FU,by=FP+ty*FU,mx=(ax+bx)/2,my=(ay+by)/2,dx=bx-ax,dy=by-ay,L=Math.hypot(dx,dy)||1,cx=mx-dy/L*14,cy=my+dx/L*14,ex=bx-cx,ey=by-cy,EL=Math.hypot(ex,ey)||1,ux=ex/EL,uy=ey/EL;
  return`<svg viewBox="0 0 88 88" class="fpan"><rect x="${FP}" y="${FP}" width="80" height="80" fill="none" stroke="var(--line)" stroke-dasharray="2 3"/><polygon points="${P(f.prev)}" fill="${FPAP}" fill-opacity=".28" stroke="#9A8F78" stroke-dasharray="3 2" stroke-width=".8"/><polygon points="${P(f.poly)}" fill="${FPAP}" stroke="#9A8F78" stroke-width=".8"/>
    <line x1="${FP+a[0]*FU}" y1="${FP+a[1]*FU}" x2="${FP+b[0]*FU}" y2="${FP+b[1]*FU}" stroke="${FACC}" stroke-width="1.8" stroke-dasharray="4 3"/>
    <path d="M${ax} ${ay}Q${cx} ${cy} ${bx} ${by}" fill="none" stroke="${FACC}" stroke-width="2.8" stroke-linecap="round"/><path d="M${bx+ux*2} ${by+uy*2}L${bx-ux*8-uy*5} ${by-uy*8+ux*5}L${bx-ux*8+uy*5} ${by-uy*8-ux*5}z" fill="${FACC}"/></svg>`}
const holeSVG=(pts,poly)=>{const P=poly?poly.map(([x,y])=>`${FP+x*FU},${FP+y*FU}`).join(' '):null;
  return`<svg viewBox="0 0 88 88" class="${poly?'fpan':'fopt'}">${poly?`<rect x="${FP}" y="${FP}" width="80" height="80" fill="none" stroke="var(--line)" stroke-dasharray="2 3"/><polygon points="${P}" fill="${FPAP}" stroke="#9A8F78" stroke-width=".8"/>`:`<rect x="${FP}" y="${FP}" width="80" height="80" rx="2" fill="${FPAP}" stroke="#9A8F78" stroke-width=".8"/><path d="M${FP+40} ${FP}V${FP+80}M${FP} ${FP+40}H${FP+80}" stroke="#9A8F78" stroke-opacity=".25" stroke-width=".6"/>`}${pts.map(([x,y])=>`<circle cx="${FP+x*FU}" cy="${FP+y*FU}" r="3.3" fill="${FINK}"/>`).join('')}</svg>`};
function genPaper(lv){const nf=lv<=2?1:lv<=4?2:3,diag=lv===2||lv===4||lv>=6,nh=lv===2||lv===4||lv>=6?1+rnd(2):1;
  let F;do F=foldPlan(nf,diag,nh);while(!F.holes.length);
  const right=F.unfold(),rs=fsig(right),opts=[right],seen=new Set([rs]);
  const add=ps=>{const s=fsig(ps);if(ps.length&&!seen.has(s)){seen.add(s);opts.push(ps)}};
  add(F.unfold(0));add(F.unfold(-1,rnd(nf)));add(right.map(([x,y])=>[8-x,y]));add(right.map(([x,y])=>[x,8-y]));
  for(let t=0;opts.length<4&&t<60;t++){const ps=right.map(p=>p.slice()),i=rnd(ps.length),d=pick([[1,0],[-1,0],[0,1],[0,-1]]),q=[ps[i][0]+d[0],ps[i][1]+d[1]];if(q[0]>0&&q[0]<8&&q[1]>0&&q[1]<8&&!ps.some(p=>FK(p)===FK(q))){ps[i]=q;add(ps)}}
  const four=[right,...shuffle(opts.slice(1)).slice(0,3)];shuffle(four);
  const steps=F.folds.map((f,i)=>`<div class="fstep">${foldPanel(f,i)}<span>الطيّة ${i+1}</span></div>`).join('')+`<div class="fstep">${holeSVG(F.holes,F.poly)}<span>الثقب</span></div>`;
  return{prompt:`<div class="sub">تُطوى الورقة ثم تُثقب. كيف ستبدو بعد فتحها؟</div><div class="fsteps" style="--n:${nf+1}">${steps}</div>`,opts:four.map(ps=>({html:holeSVG(ps),cls:'svgopt'})),ans:four.indexOf(right),cols:2}}
/* cube nets: which face ends up opposite the ringed one? */
const CNEG=v=>v.map(a=>-a);
function cubeNormals(cells){const at=new Map(cells.map((c,i)=>[FK(c),i])),N=[],Rv=[],U=[];N[0]=[0,0,-1];Rv[0]=[1,0,0];U[0]=[0,1,0];const q=[0];
  while(q.length){const i=q.shift(),[x,y]=cells[i];for(const[dx,dy]of[[1,0],[-1,0],[0,-1],[0,1]]){const j=at.get(FK([x+dx,y+dy]));if(j==null||N[j])continue;
    if(dx===1){N[j]=Rv[i];Rv[j]=CNEG(N[i]);U[j]=U[i]}else if(dx===-1){N[j]=CNEG(Rv[i]);Rv[j]=N[i];U[j]=U[i]}else if(dy===-1){N[j]=U[i];U[j]=CNEG(N[i]);Rv[j]=Rv[i]}else{N[j]=CNEG(U[i]);U[j]=N[i];Rv[j]=Rv[i]}q.push(j)}}
  return N.length===6&&N.every(Boolean)&&new Set(N.map(v=>v.join())).size===6?N:null}
function cubeNet(){for(let t=0;t<400;t++){const c=norm2(polyo(6));const N=cubeNormals(c);if(N)return{c,N}}const c=[[1,0],[0,1],[1,1],[2,1],[3,1],[1,2]];return{c,N:cubeNormals(c)}}
const CFC=['#FF5F7A','#3FD0E8','#8BE36A','#FFD45A','#B49CFF','#FF9A3D'],CFS=['c','s','t','d','h','x'];
function genCube(){const{c,N}=cubeNet(),order=shuffle([0,1,2,3,4,5]),tg=rnd(6),op=N.findIndex(v=>v.join()===CNEG(N[tg]).join()),S0=26,W=Math.max(...c.map(p=>p[0]))+1,H=Math.max(...c.map(p=>p[1]))+1;
  const face=i=>SHP[CFS[order[i]]](0,0,8,CFC[order[i]]);
  const net=`<svg viewBox="-3 -3 ${W*S0+6} ${H*S0+6}" class="cnet" style="width:${Math.min(250,W*46)}px">${c.map(([x,y],i)=>`<g transform="translate(${x*S0} ${y*S0})"><rect width="${S0}" height="${S0}" fill="${FPAP}" stroke="#9A8F78" stroke-width=".8"/>${i===tg?`<rect x="2" y="2" width="${S0-4}" height="${S0-4}" rx="4" fill="none" stroke="${FACC}" stroke-width="2.8"/>`:''}<g transform="translate(${S0/2} ${S0/2})">${face(i)}</g></g>`).join('')}</svg>`;
  const others=shuffle([0,1,2,3,4,5].filter(i=>i!==tg&&i!==op)).slice(0,3),four=shuffle([op,...others]);
  return{prompt:`<div class="sub">اطوِ الشبكة إلى مكعب: أي شكل يكون مقابل الشكل المحاط؟</div>${net}`,opts:four.map(i=>({html:`<svg viewBox="-12 -12 24 24" class="fcub">${face(i)}</svg>`,cls:'svgopt'})),ans:four.indexOf(op),cols:2}}
function genFold(lv){return lv>=4&&Math.random()<.35?genCube():genPaper(lv)}

/* ================= v12: metacognition — confidence calibration (Carpenter et al. 2019) ================= */
Object.assign(I,{conf:'<svg viewBox="0 0 48 48" fill="#0A0E1C"><circle cx="10" cy="14" r="3"/><circle cx="17" cy="22" r="3"/><circle cx="9" cy="28" r="3"/><circle cx="31" cy="12" r="3"/><circle cx="38" cy="19" r="3"/><circle cx="32" cy="26" r="3"/><circle cx="40" cy="30" r="3"/><rect x="4" y="38" width="40" height="5" rx="2.5" opacity=".3"/><rect x="4" y="38" width="28" height="5" rx="2.5"/></svg>'});
function runConf(){return done=>{
  const N=24,st=$('#stage'),CONF=[50,60,70,80,90,100];let d=clamp(S.st.lv.confD||10,2,16),trial=0,run=0,cur=null,phase=0,pick1=-1,pts=0;const R=[];let closed=false;cleanup.push(()=>{closed=true});
  st.innerHTML=hudHTML(false)+`<div class="msg" id="m"></div><div class="cfield" id="cf"></div><div class="cside ltr" id="cs"><button class="match" id="cl">◀ اليسار</button><button class="match" id="cr">اليمين ▶</button></div><div class="cconf" id="cc" hidden><span>كم أنت متأكد؟</span><div class="ltr">${CONF.map((c,i)=>`<button data-i="${i}" style="--certainty:${c}%">${c}%</button>`).join('')}</div></div>`;
  $('#tl').textContent='0/'+N;
  const box=(inner)=>`<svg viewBox="0 0 100 100" class="cbox"><rect x="1" y="1" width="98" height="98" rx="10" fill="rgba(var(--tint),.06)" stroke="var(--line)"/>${inner}</svg>`;
  const dots=n=>{const ps=[];let t=0;while(ps.length<n&&t++<4000){const x=10+Math.random()*80,y=10+Math.random()*80;if(ps.every(([a,b])=>(a-x)**2+(b-y)**2>30))ps.push([x,y])}return ps.map(([x,y])=>`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.4" fill="var(--ink)"/>`).join('')};
  const bar=L=>{const y=20+Math.random()*60,x=50-L/2+(Math.random()-.5)*(90-L);return`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${L.toFixed(1)}" height="5" rx="2.5" fill="var(--ink)"/>`};
  function next(){if(trial>=N){end();return}trial++;$('#tl').textContent=trial+'/'+N;phase=0;$('#cc').hidden=true;$('#cs').hidden=false;
    const kind=trial%2?'dots':'line',big=rnd(2);cur={kind,big};$('#m').textContent=kind==='dots'?'أي مربع فيه نقاط أكثر؟':'أي خط أطول؟';
    let A,B;if(kind==='dots'){const base=24+rnd(10),diff=Math.max(1,Math.round(d*.7));A=base;B=base+diff}else{const base=34+rnd(16);A=base;B=base+Math.max(.6,d*.45)}
    const L=big?A:B,Rr=big?B:A;const mk=v=>kind==='dots'?dots(v):bar(v);
    $('#cf').innerHTML=`<div class="ltr cpair">${box(mk(L))}${box(mk(Rr))}</div>`;cur.ans=big?1:0;
    const ticket=trial;later(()=>{if(!closed&&cur&&phase===0&&ticket===trial)$('#cf').innerHTML=`<div class="ltr cpair">${box('')}${box('')}</div>`},kind==='dots'?900:700)}
  function choose(i){if(closed||phase!==0)return;phase=1;pick1=i;$('#cf').innerHTML=`<div class="ltr cpair">${box('')}${box('')}</div>`;tone(600,.04);$('#cs').hidden=true;$('#cc').hidden=false;$('#m').textContent='كم أنت متأكد من إجابتك؟'}
  function rate(ci){if(closed||phase!==1)return;phase=2;const c=CONF[ci],ok=pick1===cur.ans,p=c/100,sc=Math.round(100*(1-((ok?1:0)-p)**2))-75;pts+=sc;$('#sc').textContent=pts;R.push({ok,c});
    if(ok){sfx.ok(1);if(++run>=2){run=0;d=Math.max(1,d*.85)}}else{sfx.bad();run=0;d=Math.min(16,d*1.2)}
    floatAt(st,...relPos($('#cc'),st),(sc>=0?'+':'')+sc,sc<0);$('#m').textContent=ok?`صحيح ✓ · ثقتك ${c}%`:`خطأ ✗ · كانت ثقتك ${c}%`;later(next,ok?700:1100)}
  $('#cl').onclick=()=>choose(0);$('#cr').onclick=()=>choose(1);$('#cc').querySelectorAll('button').forEach(b=>b.onclick=()=>rate(+b.dataset.i));
  keyH=e=>{if(e.key==='ArrowLeft')choose(0);else if(e.key==='ArrowRight')choose(1);else if(/^[1-6]$/.test(e.key))rate(+e.key-1)};
  function end(){stopAll();const n=R.length||1,acc=R.filter(r=>r.ok).length/n,mc=R.reduce((a,r)=>a+r.c,0)/n/100,brier=R.reduce((a,r)=>a+((r.ok?1:0)-r.c/100)**2,0)/n,m=clamp(1-brier/.25,0,1),gap=Math.round((mc-acc)*100);
    S.st.lv.confD=Math.round(clamp(d*1.15,2,16)*10)/10;
    done({pts:Math.max(0,pts),metric:m,detail:`دقتك ${Math.round(acc*100)}% ومتوسط ثقتك ${Math.round(mc*100)}%. ${Math.abs(gap)<=7?'ثقتك مضبوطة على أدائك: ممتاز!':gap>0?`ثقتك أعلى من أدائك بـ${gap} نقطة: تمهّل قبل «متأكد 100%».`:`أنت تقلل من نفسك بـ${-gap} نقطة: ثق بحكمك أكثر.`}`})}
  next();
}}

/* ================= v16: radar — action-game style attention (Bediou et al. 2018) ================= */
Object.assign(I,{radar:'<svg viewBox="0 0 48 48" fill="none" stroke="#0A0E1C" stroke-width="3" stroke-linecap="round"><circle cx="24" cy="24" r="19" opacity=".35"/><circle cx="24" cy="24" r="11" opacity=".6"/><path d="M24 24L38 10"/><path d="M33 31l4 4-4 4-4-4z" fill="#0A0E1C" stroke="none"/><circle cx="13" cy="16" r="3" fill="#0A0E1C" stroke="none" opacity=".5"/></svg>'});
function runRadar(){return done=>{
  const lv=clamp(S.st.lv.radar||1,1,10),T=60,st=$('#stage');
  const life=Math.max(650,1500-lv*85),gap=Math.max(380,900-lv*50),clutter=4+lv*2,hueGap=Math.max(26,110-lv*9);
  st.innerHTML=hudHTML(true)+`<div class="prio" id="rm"></div><div class="rdf" id="rf"><div class="rdr"></div><div class="rdz" id="rz"></div></div><div class="rdleg"><span><svg viewBox="-12 -12 24 24">${SHP.d(0,0,9,'#FF4D6D')}</svg> اضغطه</span><span><svg viewBox="-12 -12 24 24">${SHP.d(0,0,9,`hsl(${350-hueGap} 80% 60%)`)}</svg><svg viewBox="-12 -12 24 24">${SHP.c(0,0,8,'#4BE08A')}</svg> اتركه</span></div>`;
  const f=$('#rf');let mode='wide',hits=0,miss=0,fa=0,tg=0,nt=0,pts=0,rts=[],ended=false;
  const setMode=m=>{mode=m;const e=$('#rm');e.textContent=m==='focus'?'وضع التركيز: الأهداف في الدائرة الوسطى فقط':'وضع المسح: راقب الشاشة كلها';e.className='prio '+(m==='focus'?'sig':'road');e.classList.remove('flash');void e.offsetWidth;e.classList.add('flash');$('#rz').classList.toggle('on',m==='focus');sfx.go()};
  setMode('wide');[12,24,36,48].forEach((t,i)=>later(()=>setMode(i%2?'wide':'focus'),t*1000));
  function drift(){f.querySelectorAll('.rdc').forEach(e=>e.remove());for(let i=0;i<clutter;i++){const e=document.createElement('i');e.className='rdc';e.style.left=(6+Math.random()*88)+'%';e.style.top=(6+Math.random()*88)+'%';e.style.transform=`translate(-50%,-50%) rotate(${rnd(180)}deg)`;f.appendChild(e)}}
  drift();every(drift,1800);
  function spawn(){if(ended)return;const isT=Math.random()<.45,kind=isT?'t':(lv>=3&&Math.random()<.6?'d':'f');
    let x,y;if(mode==='focus'){const a=Math.random()*6.283,r=Math.random()*15;x=50+r*Math.cos(a);y=50+r*Math.sin(a)}else{const a=Math.random()*6.283,r=14+Math.random()*31;x=50+r*Math.cos(a);y=50+r*Math.sin(a)}
    const b=document.createElement('button');b.className='rdt';b.style.left=x+'%';b.style.top=y+'%';b.setAttribute('aria-label',isT?'هدف':'ليس هدفًا');
    b.innerHTML=`<svg viewBox="-12 -12 24 24">${kind==='t'?SHP.d(0,0,9,'#FF4D6D'):kind==='d'?SHP.d(0,0,9,`hsl(${350-hueGap} 80% 60%)`):SHP.c(0,0,8,'#4BE08A')}</svg>`;
    isT?tg++:nt++;const t0=performance.now();let done1=false;
    b.onpointerdown=e=>{if(done1||ended||!b.isConnected||!e.isPrimary||e.button!==0)return;e.preventDefault();done1=true;const rt=performance.now()-t0;
      if(isT){hits++;rts.push(rt);const g=Math.round(clamp(20-rt/80,6,18));pts+=g;$('#sc').textContent=pts;sfx.ok(1);b.classList.add('hit');floatAt(st,...relPos(b,st),'+'+g)}
      else{fa++;pts=Math.max(0,pts-10);$('#sc').textContent=pts;sfx.bad();b.classList.add('bad')}later(()=>b.remove(),220)};
    f.appendChild(b);later(()=>{if(!done1){done1=true;if(isT)miss++;b.classList.add('gone');later(()=>b.remove(),200)}},mode==='focus'?life*.8:life);
    later(spawn,(mode==='focus'?gap*.75:gap)*(.7+Math.random()*.6))}
  later(spawn,700);
  timeBar(T,()=>{ended=true;stopAll();const hr=tg?hits/tg:0,far=nt?fa/nt:0,m=clamp(hr-far*.8,0,1),rt=rts.length?Math.round(rts.reduce((a,b)=>a+b)/rts.length):0;
    let nl=lv;if(m>=.8)nl=Math.min(10,lv+1);else if(m<.55&&lv>1)nl=lv-1;S.st.lv.radar=nl;
    done({pts,metric:m,detail:`أصبت ${hits} من ${arN(tg,['هدف واحد','هدفين','أهداف','هدفًا'])}، ${fa?`وضغطت ${arN(fa,['مرة واحدة','مرتين','مرات','مرة'])} على ما ليس هدفًا`:'ولم تضغط على أي شيء خاطئ'}. متوسط سرعتك ${(rt/1000).toFixed(2)} ث.`})});
}}

/* ================= v18: five research-based games ================= */
Object.assign(I,{
 piano:'<svg viewBox="0 0 48 48" fill="#0A0E1C"><rect x="4" y="10" width="40" height="30" rx="4" opacity=".3"/><rect x="7" y="13" width="7" height="24" rx="1.5" fill="#fff" fill-opacity=".85"/><rect x="15.5" y="13" width="7" height="24" rx="1.5" fill="#fff" fill-opacity=".85"/><rect x="24" y="13" width="7" height="24" rx="1.5"/><rect x="32.5" y="13" width="7" height="24" rx="1.5" fill="#fff" fill-opacity=".85"/><rect x="12" y="13" width="5" height="14" rx="1"/><rect x="29" y="13" width="5" height="14" rx="1"/></svg>',
 scene:'<svg viewBox="0 0 48 48" fill="#0A0E1C"><rect x="3" y="7" width="42" height="30" rx="4" opacity=".25"/><circle cx="14" cy="18" r="4"/><rect x="10" y="23" width="8" height="12" rx="2"/><circle cx="31" cy="20" r="3.5" opacity=".6"/><rect x="27.5" y="24.5" width="7" height="10.5" rx="2" opacity=".6"/><path d="M38 12l3-2 3 2" stroke="#0A0E1C" stroke-width="2" fill="none"/><path d="M14 41h20" stroke="#0A0E1C" stroke-width="3" stroke-linecap="round"/></svg>'
});


/* ---------- 2. The pianist: hear a melody, play it back (music-training meta-analysis 2025) ---------- */
const PNOTE=[262,294,330,349,392,440,494],PCOL=['#FF5F7A','#FF9A3D','#FFD45A','#8BE36A','#3FD0E8','#7A9BFF','#C17BFF'],PNAME=['دو','ري','مي','فا','صول','لا','سي'];
function pianoNote(i,d=.42,delay=0){try{if(!audioOK())return;const t=AC.currentTime+.03+delay,o=AC.createOscillator(),o2=AC.createOscillator(),g=AC.createGain();o.type='triangle';o2.type='sine';o.frequency.value=PNOTE[i];o2.frequency.value=PNOTE[i]*2;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.22,t+.015);g.gain.exponentialRampToValueAtTime(.0008,t+d);const g2=AC.createGain();g2.gain.value=.25;o.connect(g);o2.connect(g2);g2.connect(g);g.connect(MASTER);o.start(t);o2.start(t);o.stop(t+d+.05);o2.stop(t+d+.05)}catch(e){}}
function runPiano(){return done=>{
  const L=S.st.lv,st=$('#stage');let len=clamp(L.pianoLen||3,3,12),best=0,fails=0,round=0,pts=0,seq=[],pos=0,live=false,replays=0;const len0=len;const R=8;
  const ear=(L.pianoLen||3)>6,showKeys=()=>!ear;
  st.innerHTML=hudHTML(false)+`<div class="msg" id="m"></div><div class="piano-track" id="pianoTrack" aria-label="تقدم عزف اللحن"></div><div class="pkeys" id="pk">${PNOTE.map((_,i)=>`<button type="button" class="pkey" data-i="${i}" style="--k:${PCOL[i]}" aria-label="اعزف نغمة ${PNAME[i]}"><span>${PNAME[i]}</span></button>`).join('')}</div><button class="cta ghost" id="prp">أعد سماع اللحن</button>`;
  const keys=[...$('#pk').children];keys.forEach((b,i)=>{b.onclick=()=>press(i,b)});
  const flashTokens=new Map();cleanup.push(()=>{live=false;flashTokens.clear();keys.forEach(b=>b.classList.remove('on','bad'))});
  const flash=(i,ms=300)=>{const b=keys[i],token={};flashTokens.set(i,token);b.classList.add('on');later(()=>{if(flashTokens.get(i)!==token)return;flashTokens.delete(i);b.classList.remove('on')},ms)};
  const drawTrack=()=>{$('#pianoTrack').innerHTML=Array.from({length:len},(_,i)=>'<i class="'+(i<pos?'played':'')+'"></i>').join('');};
  function play(){live=false;pos=0;drawTrack();$('#m').textContent=showKeys()?'استمع وراقب اللحن…':'استمع جيدًا (بالأذن فقط)…';const gap=Math.max(330,560-len*15);
    seq.forEach((n,j)=>{later(()=>{pianoNote(n);if(showKeys())flash(n,gap*.7)},400+j*gap)});later(()=>{live=true;pos=0;drawTrack();$('#m').textContent=`دورك: اعزف اللحن (${len} نغمات)`},400+seq.length*gap+150)}
  function newRound(){if(round>=R||fails>=3){end();return}round++;$('#tl').textContent=`لحن ${round}/${R}`;$('#ml').innerHTML=`<span class="num" style="font-size:16px">طول ${len}</span>`;
    seq=[];for(let k=0;k<len;k++){let n;do n=rnd(7);while(k&&Math.abs(n-seq[k-1])>4);seq.push(n)}play()}
  $('#prp').onclick=()=>{if(!live)return;replays++;play()};
  function press(i,b){if(!live||!b.isConnected)return;pianoNote(i,.35);flash(i,180);
    if(i===seq[pos]){pos++;drawTrack();if(pos===seq.length){live=false;const g=len*20;pts+=g;$('#sc').textContent=pts;floatAt(st,...relPos($('#pk'),st),'+'+g);best=Math.max(best,len);fails=0;$('#m').textContent='أحسنت! اللحن التالي أطول';len=Math.min(12,len+1);later(newRound,1100)}}
    else{live=false;b.classList.add('bad');later(()=>b.classList.remove('bad'),400);fails++;$('#m').textContent=`خطأ في النغمة ${pos+1}. ${fails>=3?'':'نجرب لحنًا آخر بنفس الطول.'}`;if(fails>=2&&len>3){len--;fails=Math.min(fails,1)}later(newRound,1300)}}
  function end(){stopAll();L.pianoLen=best>len0?best:best===len0?len0:Math.max(3,len0-1);
    done({pts,metric:best,detail:`أطول لحن عزفته من الذاكرة: ${best?arN(best,['نغمة واحدة','نغمتين','نغمات','نغمة']):'—'}.${replays?` أعدت السماع ${arN(replays,['مرة واحدة','مرتين','مرات','مرة'])}.`:''} ${(L.pianoLen||3)>6?'من الآن: الألحان بالأذن فقط بدون إضاءة المفاتيح.':''}`})}
  newRound();
}}



/* ---------- 5. Fine details: episodic specificity (SPECTRA 2023) ---------- */
const SC_PLACE=[['السوق','#3A2E52','🏪'],['الحديقة','#1F4A35','🌳'],['الشاطئ','#1E4A6B','🏖️'],['المطار','#2E3A5C','✈️']],SC_SHIRT=[['أحمر','#FF5F7A'],['أزرق','#4C8DFF'],['أخضر','#4BE08A'],['أصفر','#FFD45A'],['بنفسجي','#B07BFF']],SC_ITEM=['🍎','☂️','📦','🎈','📚','☕','🌹','⚽'],SC_SKY=['🐦','✈️','🎈','🦋'];
const ITN={'🍎':'تفاحة','☂️':'مظلة','📦':'صندوق','🎈':'بالون','📚':'كتب','☕':'قهوة','🌹':'وردة','⚽':'كرة'},SKN={'🐦':'طائر','✈️':'طائرة','🎈':'بالون','🦋':'فراشة'};
function scPerson(c,hat){return`<svg viewBox="0 0 40 70"><circle cx="20" cy="14" r="9" fill="#E0AC80"/>${hat?'<rect x="9" y="2" width="22" height="7" rx="3" fill="#222"/><rect x="5" y="8" width="30" height="3" rx="1.5" fill="#222"/>':''}<rect x="8" y="24" width="24" height="28" rx="7" fill="${c}"/><rect x="11" y="50" width="7" height="18" rx="3" fill="#2A3150"/><rect x="22" y="50" width="7" height="18" rx="3" fill="#2A3150"/></svg>`}
function runScene(){return done=>{
  const lv=clamp(S.st.lv.scene||1,1,6),np=[2,2,3,3,4,4][lv-1],nq=[4,5,5,6,6,7][lv-1],speed=[1.15,1.05,1,.92,.85,.8][lv-1],st=$('#stage');
  const place=pick(SC_PLACE),shirts=shuffle(SC_SHIRT.slice()).slice(0,np),items=shuffle(SC_ITEM.slice()).slice(0,np),hatI=rnd(np),sky=pick(SC_SKY),skyAt=1+rnd(np-1);
  const P=shirts.map((s,i)=>({shirt:s,hat:i===hatI,item:items[i],side:Math.random()<.5?'r':'l',slot:i,leaves:i===0&&np>2&&Math.random()<.6}));
  st.innerHTML=hudHTML(false)+`<div class="msg" id="m">راقب المشهد بكل تفاصيله: الأشخاص، الألوان، الأشياء، والترتيب</div><div class="scst" id="ss" style="--bg:${place[1]}"><span class="scpl">${place[2]}</span><span class="scsky" id="sky">${sky}</span></div>`;
  $('#tl').textContent='مشاهدة';const ss=$('#ss');const els=[];const T=ms=>ms*speed;let t=600;
  P.forEach((p,i)=>{const el=document.createElement('div');el.className='scp';el.innerHTML=`${scPerson(p.shirt[1],p.hat)}<span class="sci">${p.item}</span>`;el.style.left=p.side==='r'?'105%':'-25%';ss.appendChild(el);els.push(el);
    later(()=>{el.style.left=(4+p.slot*72/(np-1))+'%';tone(440+i*60,.05)},T(t));t+=1700;
    if(i+1===skyAt)later(()=>$('#sky').classList.add('fly'),T(t-600))});
  const leaver=P.find(p=>p.leaves);if(leaver)later(()=>{els[0].style.left=leaver.side==='r'?'-30%':'110%'},T(t+300));t+=1400;
  later(()=>{st.innerHTML=hudHTML(false)+`<div class="qp"><div class="sub">قبل الأسئلة: أغمض عينيك واسترجع المشهد</div><div class="screc">المكان؟ من دخل أولًا؟ ماذا يحمل كل شخص؟ ماذا مرّ في السماء؟</div></div><div class="encbar"><i style="animation-duration:6s"></i></div>`;$('#tl').textContent='استرجاع';later(ask,6000)},T(t+600));
  const Q=[];const ord=['الأول','الثاني','الثالث','الرابع'];
  Q.push([`أين كان المشهد؟`,place[0],SC_PLACE.map(x=>x[0])]);
  Q.push([`ما لون قميص من دخل أولًا؟`,P[0].shirt[0],SC_SHIRT.map(x=>x[0])]);
  Q.push([`ماذا كان يحمل صاحب القبعة؟`,ITN[P[hatI].item],SC_ITEM.map(x=>ITN[x])]);
  Q.push([`ماذا مرّ في السماء؟`,SKN[sky],Object.values(SKN)]);
  Q.push([`من أي جهة دخل الشخص ${ord[1]}؟`,P[1].side==='r'?'من اليمين':'من اليسار',['من اليمين','من اليسار']]);
  Q.push([`كم شخصًا ظهر في المشهد؟`,String(np),['2','3','4','5']]);
  if(np>2)Q.push([`ما لون قميص الشخص ${ord[2]}؟`,P[2].shirt[0],SC_SHIRT.map(x=>x[0])]);
  Q.push([`مرّ ${SKN[sky]} في السماء بعد دخول أي شخص؟`,`بعد ${ord[skyAt-1]}`,ord.slice(0,np).map(o=>'بعد '+o)]);
  if(np>2)Q.push([`هل غادر أحد المشهد قبل نهايته؟`,leaver?`نعم، ${ord[0]}`:'لا، بقي الجميع',['لا، بقي الجميع','نعم، الأول','نعم، الأخير']]);
  Q.push([`ماذا كان يحمل صاحب القميص ال${P[np-1].shirt[0]}؟`,ITN[P[np-1].item],SC_ITEM.map(x=>ITN[x])]);
  const qs=[Q[0],...shuffle(Q.slice(1)).slice(0,nq-1)];let qi=0,ok=0,pts=0;
  function ask(){if(qi>=qs.length){end();return}const[q,a,pool]=qs[qi],opts=shuffle([a,...shuffle([...new Set(pool)].filter(x=>x!==a)).slice(0,Math.min(3,new Set(pool).size-1))]);$('#tl').textContent=`${qi+1}/${qs.length}`;
    st.innerHTML=hudHTML(false).replace('id="sc">0','id="sc">'+pts)+`<div class="qp"><div class="sub">${q}</div></div><div class="qo c2" id="qq">${opts.map(o=>`<button class="opt">${o}</button>`).join('')}</div>`;$('#tl').textContent=`${qi+1}/${qs.length}`;
    const question=qi; [...$('#qq').children].forEach((b,j)=>b.onclick=()=>{if(b.disabled||!b.isConnected||qi!==question)return;const good=opts[j]===a;[...$('#qq').children].forEach(x=>x.disabled=true);if(good){ok++;pts+=25;sfx.ok(2);b.classList.add('ok')}else{sfx.bad();b.classList.add('no');[...$('#qq').children][opts.indexOf(a)].classList.add('ok')}qi++;later(ask,good?550:1200)})}
  function end(){stopAll();const m=ok/qs.length;let nl=lv;if(m>=.8)nl=Math.min(6,lv+1);else if(m<.5&&lv>1)nl=lv-1;S.st.lv.scene=nl;
    done({pts:Math.round(pts*(1+.12*(lv-1))),metric:m*(1+.06*(lv-1)),detail:`أجبت عن ${ok} من ${qs.length} تفاصيل بشكل صحيح. ${m<.7?'المرة الجاية: سمِّ التفاصيل في رأسك أثناء المشاهدة («قميص أحمر، يحمل تفاحة، دخل من اليمين»).':'ذاكرتك للتفاصيل الدقيقة قوية.'}`})}
}}

/* ================= v20: five BrainHQ-style games + spaced cards + smart steps ================= */
Object.assign(I,{
 glance:'<svg viewBox="0 0 48 48" fill="#0A0E1C"><path d="M4 24c6-10 14-15 20-15s14 5 20 15c-6 10-14 15-20 15S10 34 4 24z" opacity=".3"/><circle cx="24" cy="24" r="8"/><path d="M8 8l5 5M40 8l-5 5M8 40l5-5M40 40l-5-5" stroke="#0A0E1C" stroke-width="3" stroke-linecap="round"/></svg>',
 juggle:'<svg viewBox="0 0 48 48" fill="#0A0E1C" font-family="Tajawal,sans-serif" font-weight="900" text-anchor="middle"><circle cx="14" cy="16" r="9" opacity=".85"/><circle cx="34" cy="14" r="8" opacity=".5"/><circle cx="26" cy="34" r="10" opacity=".7"/><text x="14" y="20" font-size="11" fill="#fff">1</text><text x="26" y="38.5" font-size="12" fill="#fff">2</text><path d="M4 30q4-6 8-2M40 26q4 4 2 8" stroke="#0A0E1C" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>',
 crash:'<svg viewBox="0 0 48 48" fill="#0A0E1C"><rect x="5" y="6" width="10" height="10" rx="2" opacity=".45"/><circle cx="36" cy="11" r="5.5" opacity=".45"/><path d="M8 38l6-10 6 10z" opacity=".45"/><rect x="28" y="28" width="14" height="14" rx="3"/><path d="M35 31v8M31 35h8" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></svg>',
 mmap:'<svg viewBox="0 0 48 48" fill="none" stroke="#0A0E1C" stroke-width="2.4"><rect x="5" y="5" width="22" height="22" rx="3" opacity=".45"/><path d="M12.3 5v22M19.6 5v22M5 12.3h22M5 19.6h22" opacity=".45"/><rect x="21" y="21" width="22" height="22" rx="3" transform="rotate(20 32 32)"/><circle cx="9" cy="9" r="2.4" fill="#0A0E1C"/><path d="M30 6a10 10 0 0 1 10 10" stroke-linecap="round"/><path d="M40 11l0 5-5 0" stroke-linecap="round"/></svg>',
 compass:'<svg viewBox="0 0 48 48" fill="#0A0E1C"><circle cx="24" cy="24" r="19" opacity=".25"/><path d="M24 8l5 16h-10z"/><path d="M24 40l-5-16h10z" opacity=".45"/><text x="24" y="7" font-size="7" text-anchor="middle" font-family="Tajawal" font-weight="900">ش</text></svg>',
 cards:'<svg viewBox="0 0 48 48" fill="#0A0E1C"><rect x="6" y="12" width="26" height="30" rx="4" opacity=".45" transform="rotate(-8 19 27)"/><rect x="16" y="8" width="26" height="30" rx="4"/><path d="M23 18h12M23 24h12M23 30h7" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg>',
 steps:'<svg viewBox="0 0 48 48" fill="#0A0E1C"><path d="M14 6c4 0 6 4 6 9s-2 9-6 9-5-4-5-9 1-9 5-9z"/><ellipse cx="14" cy="29" rx="4" ry="3"/><path d="M34 18c4 0 6 4 6 9s-2 9-6 9-5-4-5-9 1-9 5-9z" opacity=".55"/><ellipse cx="34" cy="41" rx="4" ry="3" opacity=".55"/></svg>'
});

/* ---------- 1. Glance (Eye for Detail: saccadic speed; part of US POINTER's speed training) ---------- */
const GLCOL=['#FF5F7A','#3FD0E8','#FFD45A','#8BE36A','#B07BFF','#FF9A3D'],GLSHP=['c','s','t','d','h','x'];
function runGlance(){return done=>{
  const L=S.st.lv,lv=clamp(L.glanceLv||1,1,4),N=14,st=$('#stage');let dur=clamp(L.glanceMs||450,80,700),trial=0,ok=0,pts=0,phase=0,slots=[],pair=[],picks=[];const durs=[];
  st.innerHTML=hudHTML(false)+'<div class="msg" id="m"></div><div class="ddf" id="f"></div>';const f=$('#f');
  const k=[3,4,4,5][lv-1],P=[...Array(8)].map((_,i)=>{const a=i*Math.PI/4-Math.PI/2;return[50+37*Math.cos(a),50+37*Math.sin(a)]});
  const showMs=()=>$('#ml').innerHTML=`<span class="ltr num" style="font-size:18px">${Math.round(dur)} ms</span>`;showMs();
  const item=o=>`<svg viewBox="-12 -12 24 24">${SHP[o.s](0,0,9,o.c)}</svg>`;
  function next(){if(trial>=N){end();return}trial++;$('#tl').textContent=trial+'/'+N;phase=0;picks=[];f.innerHTML='<div class="fix">+</div>';$('#m').textContent='ثبّت نظرك على المنتصف: ستومض أشياء في الأطراف';
    slots=shuffle([...Array(8).keys()]).slice(0,k);const base={s:pick(GLSHP),c:pick(GLCOL)},objs=[];objs.push(base,base);
    while(objs.length<k){const o=lv>=3&&Math.random()<.6?(Math.random()<.5?{s:base.s,c:pick(GLCOL.filter(c=>c!==base.c))}:{s:pick(GLSHP.filter(s=>s!==base.s)),c:base.c}):{s:pick(GLSHP),c:pick(GLCOL)};if(!objs.some(x=>x.s===o.s&&x.c===o.c))objs.push(o)}
    const ord=shuffle(objs.map((o,i)=>({o,slot:slots[i]})));pair=ord.filter(x=>x.o===base).map(x=>x.slot);
    let t=700;ord.forEach(x=>{later(()=>{f.innerHTML=`<div class="hb" style="left:${P[x.slot][0]}%;top:${P[x.slot][1]}%">${item(x.o)}</div>`},t);later(()=>{f.innerHTML='<div class="fix">+</div>'},t+dur);t+=dur+120});
    later(()=>{phase=1;$('#m').textContent='أين ظهر الشكلان المتطابقان؟ المس الموضعين';f.innerHTML=P.map(([x,y],i)=>`<button class="ddslot" style="left:${x}%;top:${y}%" data-i="${i}" aria-label="موضع ${i+1}"></button>`).join('');f.querySelectorAll('.ddslot').forEach(b=>b.onclick=()=>tap(+b.dataset.i,b))},t+150)}
  function tap(i,b){if(phase!==1||!b.isConnected||!f.contains(b)||picks.includes(i))return;picks.push(i);b.classList.add('pk');tone(600,.04);if(picks.length<2)return;phase=2;
    const good=pair.every(p=>picks.includes(p));pair.forEach(p=>f.querySelector(`[data-i="${p}"]`).classList.add('right'));
    if(good){ok++;durs.push(dur);const g=Math.round(clamp(8000/dur,5,120));pts+=g;$('#sc').textContent=pts;sfx.ok(2);floatAt(st,...relPos(b,st),'+'+g);dur=Math.max(60,dur*.88)}else{picks.filter(p=>!pair.includes(p)).forEach(p=>f.querySelector(`[data-i="${p}"]`).classList.add('wrong'));sfx.bad();dur=Math.min(900,dur*1.22)}
    showMs();later(next,good?600:1200)}
  function end(){stopAll();const l=durs.slice(-6),thr=l.length?l.reduce((a,b)=>a+b)/l.length:dur;L.glanceMs=Math.round(clamp(thr*1.2,80,700));let nl=lv;if(thr<150&&ok>=10)nl=Math.min(4,lv+1);else if(thr>500&&lv>1)nl=lv-1;L.glanceLv=nl;
    done({pts,metric:thr,detail:`سرعة لمحتك: ${Math.round(thr)} ملّي ثانية لكل شكل. أصبت ${ok} من ${N}.${nl>lv?' المرة الجاية: أشكال أكثر وأشبه ببعض.':''}`})}
  next();
}}

/* ---------- 2. Flying numbers (Juggle Factor: tracking + ordered recall, a complex span) ---------- */
function runJuggle(){return done=>{
  const st=$('#stage');let L=clamp(S.st.lv.juggle||1,1,10),round=0,ok=0,pts=0,peak=L,lives=3,balls=[],phase='',order=[],tapI=0,mode='f';const R=8;
  st.innerHTML=hudHTML(false)+'<div class="msg" id="m"></div><div class="field"><canvas id="cv" aria-label="دوائر الأرقام المتحركة"></canvas></div><p id="juggleState" class="juggle-state" role="status"></p>';
  const cv=$('#cv'),ctx=cv.getContext('2d'),W=cv.parentElement.clientWidth||340,dpr=window.devicePixelRatio||1;cv.width=W*dpr;cv.height=W*dpr;cv.style.cssText='width:100%;height:100%;display:block;touch-action:none';ctx.scale(dpr,dpr);const r=W*.06;
  $('#ml').innerHTML=hearts(3);
  function draw(){ctx.clearRect(0,0,W,W);balls.forEach(b=>{ctx.beginPath();ctx.arc(b.x,b.y,r,0,6.283);const color=b.hit?'#4BE08A':b.bad?'#FF5C6C':b.lit?'#FFD45A':'#5B66A0',shade=ctx.createRadialGradient(b.x-r*.3,b.y-r*.35,r*.08,b.x,b.y,r);shade.addColorStop(0,'#ffffff');shade.addColorStop(.25,color);shade.addColorStop(1,color);ctx.fillStyle=shade;ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle='rgba(255,255,255,.45)';ctx.stroke();
    if(b.show!=null){ctx.fillStyle='#0A0E1C';ctx.font=`900 ${r*1.1}px Tajawal,sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(b.show,b.x,b.y+1)}})}
  if(window.__test)window.__jg={balls:()=>balls,mode:()=>mode,phase:()=>phase,W,cv};
  function setup(){if(round>=R||lives<=0){end();return}round++;const k=3+Math.floor((L-1)/2);mode=L>=8?'r':L>=5?'b':'f';const sp=W*(.00018+L*.00003);
    $('#tl').textContent=`جولة ${round}/${R}`;balls=[];while(balls.length<Math.min(k,7)){const b={x:r+Math.random()*(W-2*r),y:r+Math.random()*(W-2*r)};if(balls.every(o=>Math.hypot(o.x-b.x,o.y-b.y)>2.6*r)){const a=Math.random()*6.283;b.vx=Math.cos(a)*sp;b.vy=Math.sin(a)*sp;balls.push(b)}}
    const seq=shuffle(balls.map((_,i)=>i));order=seq;phase='show';tapI=0;$('#juggleState').textContent='راقب الأرقام أولًا؛ يبدأ الاختيار بعد توقف الدوائر.';
    $('#m').textContent=mode==='b'?'احفظ الأرقام، ثم المس الدوائر من الرقم الأكبر إلى الأصغر':'احفظ أين ظهر كل رقم، ثم المس الدوائر بالترتيب 1، 2، 3…';
    const nums=mode==='r'?shuffle(seq.map((_,i)=>i)):seq.map((_,i)=>i);seq.forEach((bi,j)=>balls[bi].num=nums[j]+1);
    const shownOrder=mode==='r'?seq:seq;let t=600;const step=Math.max(500,900-L*35);
    shownOrder.forEach(bi=>{later(()=>{balls.forEach(b=>{b.show=null;b.lit=false});balls[bi].show=balls[bi].num;balls[bi].lit=true},t);t+=step});
    later(()=>{balls.forEach(b=>{b.show=null;b.lit=false})},t);later(()=>{phase='pick';$('#juggleState').textContent='اخترت 0 من '+balls.length;$('#m').textContent=mode==='b'?`المس من ${balls.length} إلى 1`:`المس من 1 إلى ${balls.length}`},t+1600);
    const t0=performance.now();let last=t0,raf;const tick=now=>{const dt=Math.min(40,now-last);last=now;
      if(phase!=='pick'&&phase!=='done'){balls.forEach(b=>{b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.x<r){b.x=r;b.vx=Math.abs(b.vx)}if(b.x>W-r){b.x=W-r;b.vx=-Math.abs(b.vx)}if(b.y<r){b.y=r;b.vy=Math.abs(b.vy)}if(b.y>W-r){b.y=W-r;b.vy=-Math.abs(b.vy)}});
        for(let i=0;i<balls.length;i++)for(let j=i+1;j<balls.length;j++){const a=balls[i],c=balls[j],dx=c.x-a.x,dy=c.y-a.y,d=Math.hypot(dx,dy);if(d<2*r&&d>0){[a.vx,c.vx]=[c.vx,a.vx];[a.vy,c.vy]=[c.vy,a.vy];const o=(2*r-d)/2,ux=dx/d,uy=dy/d;a.x-=ux*o;a.y-=uy*o;c.x+=ux*o;c.y+=uy*o}}}
      draw();if(phase!=='done'&&phase!=='pick')raf=requestAnimationFrame(tick)};raf=requestAnimationFrame(tick);cleanup.push(()=>cancelAnimationFrame(raf))}
  cv.onpointerdown=e=>{if(phase!=='pick'||!cv.isConnected||!e.isPrimary||e.button!==0)return;const rc=cv.getBoundingClientRect();if(!rc.width||!rc.height)return;e.preventDefault();const x=(e.clientX-rc.left)*W/rc.width,y=(e.clientY-rc.top)*W/rc.height;let b=null,bd=r*1.5;balls.forEach(o=>{const d=Math.hypot(o.x-x,o.y-y);if(d<bd&&!o.hit){bd=d;b=o}});if(!b)return;
    const want=mode==='b'?balls.length-tapI:tapI+1;if(b.num===want){b.hit=true;b.show=b.num;tapI++;$('#juggleState').textContent='اخترت '+tapI+' من '+balls.length;tone(500+tapI*70,.06);if(tapI<balls.length)draw();
      if(tapI===balls.length){phase='done';ok++;const g=balls.length*25+L*5;pts+=g;$('#sc').textContent=pts;sfx.lvl();floatAt(st,...relPos(cv,st),'+'+g);$('#m').textContent='ممتاز!';L=Math.min(10,L+1);peak=Math.max(peak,L);draw();later(setup,1100)}}
    else{phase='done';b.bad=true;balls.forEach(o=>o.show=o.num);lives--;$('#ml').innerHTML=hearts(lives);sfx.bad();$('#m').textContent=`الدائرة الصحيحة كانت رقم ${want}`;L=Math.max(1,L-1);draw();later(setup,1600)}};
  function end(){stopAll();S.st.lv.juggle=L;done({pts,metric:ok*(1+.1*(peak-1)),detail:`أكملت ${ok} من ${round} جولات، وأعلى مستوى وصلته ${peak} من 10.${peak>=5?' في المستويات العالية تختبر الترتيب العكسي والعشوائي.':''}`})}
  setup();
}}

/* ---------- 3. The intruder (Scene Crasher: visual working memory, change detection) ---------- */
function runCrash(){return done=>{
  const st=$('#stage');let k=clamp(S.st.lv.crash||4,3,14),trial=0,ok=0,pts=0,best=0,live=false,items=[],newIdx=-1;const N=12,k0=k;
  st.innerHTML=hudHTML(false)+'<div class="msg" id="m"></div><div class="crf" id="cf"></div>';const cf=$('#cf');
  const place=n=>{const ps=[];let t=0;while(ps.length<n&&t++<3000){const x=8+Math.random()*84,y=8+Math.random()*84;if(ps.every(([a,b])=>Math.hypot(a-x,b-y)>15))ps.push([x,y])}return ps};
  function next(){if(trial>=N){end();return}trial++;$('#tl').textContent=trial+'/'+N;$('#ml').innerHTML=`<span class="num" style="font-size:16px">${k} أشياء</span>`;
    const pos=place(k+1),em=shuffle(ITEMS.slice()).slice(0,k+1);items=em.slice(0,k).map((e,i)=>({e,p:pos[i]}));const extra={e:em[k],p:pos[k]};
    cf.innerHTML=items.map(o=>`<span class="cri" style="left:${o.p[0]}%;top:${o.p[1]}%">${o.e}</span>`).join('');$('#m').textContent='احفظ المشهد';
    const show=Math.max(1200,2400+k*250-trial*40);later(()=>{cf.innerHTML='<div class="crnoise"></div>';$('#m').textContent='…'},show);
    later(()=>{const all=shuffle([...items,extra]);newIdx=all.indexOf(extra);cf.innerHTML=all.map((o,i)=>`<button class="cri" style="left:${o.p[0]}%;top:${o.p[1]}%" data-i="${i}">${o.e}</button>`).join('');live=true;$('#m').textContent='ما الشيء الجديد الذي ظهر؟';
      cf.querySelectorAll('button').forEach(b=>b.onclick=()=>pickIt(+b.dataset.i,b))},show+900)}
  function pickIt(i,b){if(!live||!b.isConnected||!cf.contains(b))return;live=false;const good=i===newIdx;cf.querySelector(`[data-i="${newIdx}"]`).classList.add('right');
    if(good){ok++;best=Math.max(best,k);const g=k*10;pts+=g;$('#sc').textContent=pts;sfx.ok(2);floatAt(st,...relPos(b,st),'+'+g);k=Math.min(14,k+1)}else{b.classList.add('wrong');sfx.bad();k=Math.max(3,k-1)}later(next,good?700:1300)}
  function end(){stopAll();S.st.lv.crash=best>k0?best:best===k0?k0:Math.max(3,k0-1);done({pts,metric:best,detail:`اكتشفت الدخيل ${ok} من ${N} مرات، وأكبر مشهد أتقنته فيه ${arN(best||0,['شيء واحد','شيئان','أشياء','شيئًا'])}.`})}
  next();
}}

/* ---------- 4. Flipped map (Mental Map: spatial memory under rotation, mirroring and shifts) ---------- */
function runMMap(){return done=>{
  const st=$('#stage');let L=clamp(S.st.lv.mmap||1,1,8),round=0,ok=0,pts=0,peak=L;const R=6;
  st.innerHTML=hudHTML(false)+'<div class="msg" id="m"></div><div id="mmw"></div>';
  const TX={id:['كما هي',(r,c,n)=>[r,c]],r90:['دارت ربع دورة باتجاه عقارب الساعة',(r,c,n)=>[c,n-1-r]],r180:['دارت نصف دورة',(r,c,n)=>[n-1-r,n-1-c]],r270:['دارت ربع دورة عكس عقارب الساعة',(r,c,n)=>[n-1-c,r]],mir:['انقلبت كالمرآة يمينًا ويسارًا',(r,c,n)=>[r,n-1-c]],sh:['انزاحت كل الأشياء خانة واحدة يمينًا',(r,c,n)=>[r,(c+1)%n]]};
  function setup(){if(round>=R){end();return}round++;const n=L<=2?3:L<=5?4:5,m=Math.min(n*n-2,2+Math.ceil(L/2)),pool=L<=1?['sh','r180']:L<=2?['sh','r180','mir']:L<=4?['r90','r270','r180','mir']:['r90','r270','r180','mir','sh'],tx=pick(pool),anchors=L>=6?2:1,hideText=L>=6;
    $('#tl').textContent=`شبكة ${round}/${R}`;const cells=shuffle([...Array(n*n).keys()]).slice(0,m),em=shuffle(ITEMS.slice()).slice(0,m),objs=cells.map((c,i)=>({e:em[i],r:Math.floor(c/n),c:c%n}));
    const grid=(fill,click)=>`<div class="mmg" style="--n:${n}">${[...Array(n*n).keys()].map(i=>{const o=fill(Math.floor(i/n),i%n);return`<button class="mmc${o&&o.cls?' '+o.cls:''}" data-i="${i}" ${click?'':'disabled'}>${o?o.e:''}</button>`}).join('')}</div>`;
    $('#m').textContent='احفظ مكان كل شيء';$('#mmw').innerHTML=grid((r,c)=>objs.find(o=>o.r===r&&o.c===c));
    later(()=>{const f=TX[tx][1],moved=objs.map(o=>{const[r2,c2]=f(o.r,o.c,n);return{...o,r:r2,c:c2}}),anc=moved.slice(0,anchors),rest=moved.slice(anchors);let placed=[],sel=null;if(window.__test)window.__mm={rest,n};
      $('#m').innerHTML=hideText?'الشبكة تحركت: استدل من الشيء الثابت وأكمل الباقي':`الشبكة <b>${TX[tx][0]}</b>. أعد بناءها`;
      const draw=()=>{$('#mmw').innerHTML=grid((r,c)=>{const a=anc.find(o=>o.r===r&&o.c===c);if(a)return{e:a.e,cls:'anc'};const p=placed.find(o=>o.r===r&&o.c===c);return p?{e:p.e,cls:'pl'}:null},true)+`<div class="mmtray">${rest.filter(o=>!placed.some(p=>p.e===o.e)).map(o=>`<button class="mmt${sel===o.e?' on':''}" data-e="${o.e}">${o.e}</button>`).join('')}</div>`;
        $('#mmw').querySelectorAll('.mmt').forEach(b=>b.onclick=()=>{if(!b.isConnected)return;sel=b.dataset.e;tone(560,.03);draw()});
        $('#mmw').querySelectorAll('.mmc').forEach(b=>b.onclick=()=>{if(!b.isConnected)return;const i=+b.dataset.i,r=Math.floor(i/n),c=i%n;if(anc.some(o=>o.r===r&&o.c===c))return;const ex=placed.findIndex(o=>o.r===r&&o.c===c);if(ex>=0){placed.splice(ex,1);draw();return}if(!sel)return;placed.push({e:sel,r,c});sel=null;tone(640,.04);if(placed.length===rest.length)check();else draw()})};
      const check=()=>{const right=placed.filter(p=>rest.some(o=>o.e===p.e&&o.r===p.r&&o.c===p.c)).length,all=right===rest.length;
        $('#mmw').innerHTML=grid((r,c)=>{const a=anc.find(o=>o.r===r&&o.c===c);if(a)return{e:a.e,cls:'anc'};const t=rest.find(o=>o.r===r&&o.c===c),p=placed.find(o=>o.r===r&&o.c===c);if(t&&p&&p.e===t.e)return{e:t.e,cls:'okc'};if(t)return{e:t.e,cls:'miss'};return p?{e:p.e,cls:'noc'}:null},false);
        if(all){ok++;const g=rest.length*25+L*5;pts+=g;$('#sc').textContent=pts;sfx.lvl();$('#m').textContent='بنيتها بالضبط!';L=Math.min(8,L+1);peak=Math.max(peak,L)}else{sfx.bad();$('#m').textContent=`${right} من ${rest.length} في مكانها الصحيح (الأخضر المحاط هو الصحيح)`;L=Math.max(1,L-1)}later(setup,all?1300:2300)};
      draw()},Math.max(3500,5500+m*500-L*250))}
  function end(){stopAll();S.st.lv.mmap=L;done({pts,metric:ok*(1+.12*(peak-1)),detail:`بنيت ${ok} من ${R} شبكات بدقة، وأعلى مستوى ${peak} من 8.${peak>=6?' الآن لا نخبرك بالحركة: تستدل عليها من الأشياء الثابتة.':''}`})}
  setup();
}}

/* ---------- 5. The compass (True North: remember directions, reorient at each station) ---------- */
const CDIR=['شمالًا','شرقًا','جنوبًا','غربًا'],CARR=['↑','→','↓','←'];
function runCompass(){return done=>{
  const st=$('#stage');let L=clamp(S.st.lv.compass||1,1,8),round=0,ok=0,pts=0,peak=L;const R=6;
  st.innerHTML=hudHTML(false)+'<div class="msg" id="m"></div><div id="cw"></div>';
  function setup(){if(round>=R){end();return}round++;const n=Math.min(6,2+Math.ceil(L/2)),route=[];let h=rnd(4);for(let i=0;i<n;i++){let d;do d=rnd(4);while(i&&d===(route[i-1]+2)%4);route.push(d)}
    $('#tl').textContent=`رحلة ${round}/${R}`;$('#m').textContent='احفظ التعليمات';
    $('#cw').innerHTML=`<div class="qp"><div class="cins">${route.map((d,i)=>`<span>${i?'ثم ':''}قطار ${CDIR[d]}</span>`).join('')}</div></div><button class="cta" id="cgo">حفظتها</button>`;
    const rt=Math.max(2500,(n*1600)-(L-1)*120);let started=false;const go=()=>{if(started)return;started=true;station(0,route[0])};$('#cgo').onclick=go;later(go,rt+2500);
    function station(i,arrHeading){const head=i===0?0:route[i-1],showN=L<=1||i===0,need=route[i];
      let answered=false;const rel=d=>(d-head+4)%4;$('#m').innerHTML=i===0?'المحطة الأولى: البوصلة أمامك. اختر القطار':`وصلت المحطة ${i+1}. ${showN?'':'لا توجد بوصلة: اتجاه وصولك هو الأعلى في الشاشة'}`;
      $('#cw').innerHTML=`<div class="cst">${showN?`<div class="cneedle" style="transform:rotate(${-head*90}deg)"><b>ش</b>↑</div>`:`<div class="cneedle off">؟</div>`}${[0,1,2,3].map(sd=>`<button class="ctrain p${sd}" data-sd="${sd}">🚆<i>${CARR[sd]}</i></button>`).join('')}</div><div class="cstep">${route.map((_,j)=>`<i class="${j<i?'on':''}"></i>`).join('')}</div>`;
      $('#cw').querySelectorAll('.ctrain').forEach(b=>b.onclick=()=>{if(answered||!b.isConnected)return;answered=true;const sd=+b.dataset.sd,abs=(sd+head)%4;if(abs===need){tone(600+i*60,.06);b.classList.add('okb');if(i+1<route.length)later(()=>station(i+1),450);else{ok++;const g=n*25+L*5;pts+=g;$('#sc').textContent=pts;sfx.lvl();floatAt(st,...relPos(b,st),'+'+g);$('#m').textContent='وصلت إلى وجهتك!';L=Math.min(8,L+1);peak=Math.max(peak,L);later(setup,1100)}}
        else{sfx.bad();b.classList.add('nob');const rb=$('#cw').querySelector(`[data-sd="${rel(need)}"]`);if(rb)rb.classList.add('okb');$('#m').textContent=`كان المطلوب قطار ${CDIR[need]}`;L=Math.max(1,L-1);later(setup,1700)}})}
  }
  function end(){stopAll();S.st.lv.compass=L;done({pts,metric:ok*(1+.12*(peak-1)),detail:`وصلت إلى وجهتك في ${ok} من ${R} رحلات، وأعلى مستوى ${peak} من 8.${peak>=2?' بعد المحطة الأولى تختفي البوصلة، فتستدل على الشمال من اتجاه وصولك.':''}`})}
  setup();
}}

/* ---------- 6. My cards: spaced retrieval of real things you want to remember (JMIR 2024) ---------- */
const CARD_GAP=[0,1,2,4,7,15,30,60];
const cardsDue=()=>(S.st.cards||[]).filter(c=>c.due<=Date.now()).length;
function runCards(){return done=>{
  const st=$('#stage');S.st.cards=S.st.cards||[];let ok=0,seen=0;
  function home(){const cs=S.st.cards,due=cs.filter(c=>c.due<=Date.now());
    st.innerHTML=`<div class="intro" style="padding-top:0"><h2>بطاقاتي</h2><p class="rdetail">اكتب ما تريد حفظه فعلًا: آية، رقم، اسم، معلومة عمل. سأعرضها عليك في أوقات تتباعد كلما ثبتت.</p></div>
     <div class="cardadd"><label class="card-field">السؤال أو التلميح<input id="cq" aria-label="السؤال أو التلميح" class="ta" maxlength="120" placeholder="مثال: عاصمة اليابان؟"></label><label class="card-field">الجواب<input id="ca" aria-label="الجواب" class="ta" maxlength="200" placeholder="مثال: طوكيو"></label><button class="match" id="cadd">أضف البطاقة</button></div><p class="msg" id="cerr" role="status"></p>
     <button class="go-btn" id="crev" ${due.length?'':'disabled'}>${due.length?`راجع الآن (${due.length})`:'لا توجد بطاقات مستحقة اليوم'}</button>
     <div class="clist">${cs.slice().sort((a,b)=>a.due-b.due).map(c=>`<div class="citem"><span><b>${esc(c.q)}</b><small>الصندوق ${c.box+1} · ${c.due<=Date.now()?'مستحقة':'بعد '+arN(Math.ceil((c.due-Date.now())/864e5),['يوم','يومين','أيام','يومًا'])}</small></span><button class="lnk" data-del="${c.id}">حذف</button></div>`).join('')||'<p class="muted" style="text-align:center">لا توجد بطاقات بعد</p>'}</div>
     <button class="cta ghost" id="cend">إنهاء</button>`;
    $('#cadd').onclick=()=>{const q=$('#cq').value.trim(),a=$('#ca').value.trim();if(!q||!a){$('#cerr').textContent='اكتب الوجه والظهر.';return}S.st.cards.push({id:Date.now().toString(36)+rnd(1e5),q,a,box:0,due:Date.now(),ts:Date.now()});S.save();tone(620,.04);home()};
    st.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{S.st.cards=S.st.cards.filter(c=>c.id!==b.dataset.del);S.st.cardsDel=[...(S.st.cardsDel||[]),b.dataset.del].slice(-300);S.save();home()});
    $('#crev').onclick=()=>review(shuffle(due.slice()));$('#cend').onclick=()=>fin()}
  function review(q){let i=0;const show=()=>{if(i>=q.length){fin();return}const c=q[i];let revealed=false,graded=false;
      st.innerHTML=hudHTML(false).replace('id="sc">0','id="sc">'+ok)+`<div class="qp flip"><div class="sub">تذكّر الجواب قبل أن تكشفه</div><div class="cq">${esc(c.q)}</div><div class="cans" id="cans" hidden>${esc(c.a)}</div></div><button class="go-btn" id="crv">اكشف الجواب</button><div class="duo" id="cgr" hidden><button class="match" id="cno" style="--c:#FF8A8A">ما تذكرتها</button><button class="match" id="cyes" style="--c:#4BE08A">تذكرتها ✓</button></div>`;$('#tl').textContent=`${i+1}/${q.length}`;
      $('#crv').onclick=()=>{if(revealed||graded)return;revealed=true;$('#cans').hidden=false;$('#crv').remove();$('#cgr').hidden=false};
      const grade=good=>{if(!revealed||graded)return;graded=true;seen++;if(good){ok++;c.box=Math.min(CARD_GAP.length-1,c.box+1);sfx.ok(1)}else{c.box=Math.max(0,c.box-2);sfx.bad()}c.due=Date.now()+CARD_GAP[c.box]*864e5-36e5;c.ts=Date.now();S.save();i++;later(show,250)};
      $('#cyes').onclick=()=>grade(true);$('#cno').onclick=()=>grade(false)};show()}
  function fin(){stopAll();const n=(S.st.cards||[]).length,mast=(S.st.cards||[]).filter(c=>c.box>=4).length;
    done({pts:ok*20,metric:seen?ok/seen:0,detail:seen?`راجعت ${arN(seen,['بطاقة واحدة','بطاقتين','بطاقات','بطاقة'])} وتذكرت ${ok}. عندك ${arN(n,['بطاقة واحدة','بطاقتان','بطاقات','بطاقة'])}، ${mast} منها ثابتة (أسبوع فأكثر). ما نسيته سيعود قريبًا، وما تذكرته يتباعد.`:`عندك ${arN(n,['بطاقة واحدة','بطاقتان','بطاقات','بطاقة'])}. ستظهر لك في الرئيسية عندما يحين موعد مراجعتها.`})}
  home();
}}

/* ---------- 7. Smart steps: step and think (cognitive-motor step training, Schoene 2015) ---------- */
function runSteps(){return done=>{
  const st=$('#stage');let win=clamp(S.st.lv.stepsMs||1800,700,2400),ok=0,bad=0,miss=0,nogoOk=0,pts=0,rule=0,cur=null,live=false,ended=false;const T=75;
  const RULES=[['زوجي','فردي'],['فردي','زوجي']];
  st.innerHTML=hudHTML(true)+`<div class="prio" id="sr"></div><div class="stnum" id="sn">قف</div><div class="stpads"><button class="stpad" id="sl">⟵<small>خطوة يسار</small></button><button class="stpad" id="srt">⟶<small>خطوة يمين</small></button></div><div class="msg">قف والجوال بيدك: مع كل رقم اخطُ بقدمك ثم المس الجهة. الرقم 5: لا تتحرك.</div>`;
  const setRule=k=>{rule=k;const e=$('#sr');e.textContent=`يمين = ${RULES[k][0]} · يسار = ${RULES[k][1]} · 5 = اثبت`;e.classList.remove('flash');void e.offsetWidth;e.classList.add('flash');sfx.go()};setRule(0);later(()=>setRule(1),25000);later(()=>setRule(0),50000);
  function next(){if(ended)return;const n=Math.random()<.18?5:pick([1,2,3,4,6,7,8,9]);cur={n,t:performance.now(),done:false};$('#sn').textContent=n;$('#sn').className='stnum on';live=true;
    later(()=>{if(cur&&!cur.done){cur.done=true;if(n===5){nogoOk++;pts+=10;$('#sc').textContent=pts}else{miss++;win=Math.min(2400,win*1.12)}}$('#sn').className='stnum';later(next,500+rnd(400))},win)}
  const tap=side=>{if(ended||!live||!cur||cur.done)return;cur.done=true;const n=cur.n,even=n%2===0,want=n===5?null:(even===(RULES[rule][0]==='زوجي'))?'r':'l';
    if(want===side){ok++;const g=Math.round(clamp(30-(performance.now()-cur.t)/80,8,25));pts+=g;$('#sc').textContent=pts;sfx.ok(1);win=Math.max(700,win*.93)}else{bad++;sfx.bad();win=Math.min(2400,win*1.12)}$('#sn').className='stnum '+(want===side?'good':'bad')};
  $('#sl').onpointerdown=e=>{if(e.isPrimary===false||e.button!==0||!e.currentTarget.isConnected)return;e.preventDefault();tap('l')};$('#srt').onpointerdown=e=>{if(e.isPrimary===false||e.button!==0||!e.currentTarget.isConnected)return;e.preventDefault();tap('r')};
  keyH=e=>{if(e.key==='ArrowLeft')tap('l');if(e.key==='ArrowRight')tap('r')};
  later(next,1500);
  timeBar(T,()=>{ended=true;stopAll();const tot=ok+bad+miss,acc=tot?ok/tot:0;S.st.lv.stepsMs=Math.round(clamp(win*1.1,700,2400));
    done({pts,metric:acc*(2400-win)/1700,detail:`أصبت ${ok}، وأخطأت ${bad}، وفاتك ${miss}، وثبتّ عند الرقم 5 بنجاح ${arN(nogoOk,['مرة واحدة','مرتين','مرات','مرة'])}. زمن الاستجابة المسموح الآن ${(win/1000).toFixed(1)} ث.`})});
}}

/* ---------- engagement: streak badges, weekly summary, friend challenge ---------- */
const APP_URL='https://q3ssem.github.io/Dabt/';
function weekStats(off){const now=new Date(),s=addDays(now,-now.getDay()-7*off),e=addDays(s,7),ks=new Set([...Array(7)].map((_,i)=>dayKey(addDays(s,i))));const h=S.st.hist.filter(x=>ks.has(x.d));
  const by={};h.forEach(x=>{(by[x.g]=by[x.g]||[]).push(x.idx)});return{n:h.length,days:new Set(h.map(x=>x.d)).size,avg:h.length?Math.round(h.reduce((a,b)=>a+b.idx,0)/h.length):null,by}}
function weekCard(){const a=weekStats(0),b=weekStats(1);if(!a.n&&!b.n)return'';let best=null;for(const g of Object.keys(a.by))if(b.by[g]&&GM[g]){const d=Math.max(...a.by[g])-Math.max(...b.by[g]);if(!best||d>best.d)best={g,d}}
  const dv=a.avg!=null&&b.avg!=null?a.avg-b.avg:null;
  return`<section class="card wsum"><div class="sec-h"><h2>ملخص الأسبوع</h2><span>مقارنة بالأسبوع الماضي</span></div><div class="wsrow"><div><b class="num">${a.n}</b><span>جلسة <em class="${a.n>=b.n?'up':'dn'}">${b.n?(a.n>=b.n?'▲':'▼')+Math.abs(a.n-b.n):''}</em></span></div><div><b class="num">${a.days}</b><span>أيام تمرين</span></div><div><b class="num">${a.avg??'—'}</b><span>متوسط الأداء ${dv!=null&&dv!==0?`<em class="${dv>0?'up':'dn'}">${dv>0?'▲':'▼'}${Math.abs(dv)}</em>`:''}</span></div></div>${best&&best.d>0?`<p class="muted">أكبر تحسن: <b>${GM[best.g].name}</b> (+${best.d})</p>`:''}</section>`}
const STREAK_BADGES=[7,14,30,60,100];
function streakChip(){const n=streak();return n>=2?`<span class="streak" title="أيام متتالية">${FLAME}<b class="num">${n}</b></span>`:''}
function checkStreakBadge(){const n=streak(),got=S.st.badges||[];const b=STREAK_BADGES.find(x=>n>=x&&!got.includes(x));if(!b)return'';S.st.badges=[...got,b];S.save();return`<div class="badgewin">🏅 وسام ${arN(b,['يوم','يومين','أيام','يومًا'])} متتالية!</div>`}
function readChallenge(){try{const q=new URLSearchParams(location.search).get('ch');if(!q)return;const[g,p,n]=q.split('.');if(GM[g]&&+p>0)S.st.challenge={g,pts:+p,name:(n?decodeURIComponent(n):'صديقك').slice(0,20),at:Date.now()}}catch(e){}}
function challengeCard(){const c=S.st.challenge;if(!c||!GM[c.g]||Date.now()-c.at>14*864e5)return'';return`<button class="card due chal2" id="chgo" style="--c:${GM[c.g].col[0]}">${icoBox(GM[c.g])}<span><b>${esc(c.name)} يتحداك في «${GM[c.g].name}»</b><small>سجّل ${c.pts} نقطة. تقدر تتفوق عليه؟</small></span><span class="go">‹</span></button>`}
async function shareChallenge(g,pts){const url=`${APP_URL}?ch=${g.id}.${pts}`,text=`سجّلت ${pts} نقطة في «${g.name}» في تطبيق مختبر العقل 🧠 تقدر تتفوق علي؟`;
  try{if(navigator.share){await navigator.share({title:'تحدي مختبر العقل',text,url});return 'shared'}}catch(e){if(e&&e.name==='AbortError')return''}
  try{await navigator.clipboard.writeText(text+'\n'+url);return 'copied'}catch(e){return 'fail'}}

/* ================= results ================= */
function record(g,r){if(g.kid)return kidRecord(g,r);const prevGI=gameIndex(g.id),idx=Math.round(clamp(+g.norm(r.metric)||0,0,1000)),k=dayKey(),prevBest=S.st.best[g.id],pts=Math.max(0,Math.round(+r.pts||0)),rec=prevBest==null||pts>prevBest;if(rec)S.st.best[g.id]=pts;
  S.st.hist.push({id:Date.now().toString(36)+rnd(1e6).toString(36),g:g.id,d:k,ts:Date.now(),pts,idx});if(S.st.hist.length>400)S.st.hist.shift();
  S.st.days[k]=(S.st.days[k]||0)+1;if(RUN&&RUN.wk&&RUN.wk.every(doneToday)){S.st.wdone=S.st.wdone||{};S.st.wdone[k]=1}S.save();
  const gi=gameIndex(g.id);return{idx,gi,delta:prevGI==null?null:gi-prevGI,rec,prevBest,pts}}
function finish(r){
  stopAll();const g=curGame(),R=record(g,r),idx=R.idx,gi=R.gi,delta=R.delta,rec=R.rec,prevBest=R.prevBest,sn=starsOf(idx);r.pts=R.pts;
  const last=RUN.pos>=RUN.queue.length-1,wkDone=RUN.wk&&RUN.wk.every(doneToday);
  sn>=2||rec?sfx.win():sfx.ok(1);
  $('#stage').innerHTML=`<div class="res">
   <div class="bigstars">${[0,1,2].map(i=>STAR(i<sn).replace('<svg ',`<svg style="animation-delay:${.15+i*.15}s" `)).join('')}</div>
   <div><div class="pts num" id="cnt">0</div><div class="pl">نقطة</div></div>
   ${rec&&prevBest!=null?'<span class="rec">رقم قياسي جديد!</span>':''}
   <div class="rline">أداء الجولة <b class="num">${idx}</b> · مؤشرك في اللعبة <b class="num">${gi}</b> ${delta!=null&&delta!==0?`<span class="delta ${delta>0?'up':'dn'} ltr">${delta>0?'+':''}${delta}</span>`:''}</div>
   ${(()=>{const rk=gameRank(g.id);if(!rk||RUN.r0==null)return'';const d=rk[0]-RUN.r0,mx=rk[1]?` من ${rk[1]}`:'';return`<div class="rank ${d>0?'up':d<0?'dn':''}">${d>0?`⬆ صعدت إلى المستوى ${rk[0]}${mx}`:d<0?`⬇ رجعت إلى المستوى ${rk[0]}${mx}`:`المستوى ${rk[0]}${mx}: ثابت`}</div>`})()}
   ${checkStreakBadge()}${(()=>{const c=S.st.challenge;if(!c||c.g!==g.id)return'';const win=r.pts>c.pts;if(win){S.st.challenge=null;S.save()}return`<div class="chres">${win?`🏆 تفوقت على ${esc(c.name)} (${c.pts})!`:`باقي ${c.pts-r.pts+1} نقطة لتتفوق على ${esc(c.name)}`}</div>`})()}
   ${sparkHTML(g.id)}<p class="rdetail">${r.detail}</p>
   <div class="rbtns">${!last?`<button class="go-btn" id="nx">اللعبة التالية</button>`:wkDone&&RUN.wk?`<button class="go-btn" id="fin">${encPending()?'التذكر المؤجل: ماذا حفظت؟':'إنهاء تمرين اليوم'}</button>`:''}
    ${g.puz&&!g.kid?`<button class="go-btn" id="ag" style="--c:${g.col[0]};--c2:${g.col[1]}">${g.id==='pz_rid'?'اللغز التالي':'المرحلة التالية'} <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg></button>${!(r.pts>0)&&RUN.last&&RUN.last.id===g.id?'<button class="cta ghost" id="rpl">أعد نفس اللغز</button>':''}`:'<button class="cta ghost" id="ag">العب مرة أخرى</button>'}<button class="cta ghost" id="shch">تحدَّ صديقًا بنتيجتك</button>${last&&!(wkDone&&RUN.wk)?'<button class="cta ghost" id="hm">الرئيسية</button>':''}</div></div>`;
  if(g.kid)['.rline','#shch'].forEach(q=>{const e=$(q);if(e)e.hidden=true});
  let c=0;const tgt=r.pts,step=Math.max(1,Math.ceil(tgt/40));const ct=setInterval(()=>{c=Math.min(tgt,c+step);const e=$('#cnt');if(e)e.textContent=c;if(c>=tgt||!e)clearInterval(ct)},25);
  const nx=$('#nx');if(nx)nx.onclick=()=>{const go=()=>{RUN.pos++;showIntro()};if(RUN.wk&&RUN.pos===1&&S.st.move!==false)showMove(go);else go()};
  const fin=$('#fin');if(fin)fin.onclick=()=>encPending()?showRecall():celebrate();
  $('#ag').onclick=countdown;{const rp=$('#rpl');if(rp)rp.onclick=()=>{RUN.replay={...RUN.last};countdown()}}$('#shch').onclick=async()=>{const b=$('#shch'),x=await shareChallenge(g,r.pts);if(b&&x==='copied')b.textContent='نُسخ رابط التحدي: أرسله لصديقك';else if(b&&x==='fail'){const u=`${APP_URL}?ch=${g.id}.${r.pts}`;b.outerHTML=`<input class="ta shlink" readonly value="${u}" onclick="this.select()"><small class="muted">انسخ الرابط وأرسله لصديقك</small>`}};const hm=$('#hm');if(hm)hm.onclick=closePlay;
  window.ClassicVictory?.result($('#stage'),sn>=2,g.id);
}
function celebrate(){stopAll();sfx.win();const w=weekInfo(),wd=Math.min(w.done,3);
  $('#stage').innerHTML=`<div class="res" style="margin:auto 0"><div class="intro"><div class="hero" style="background:var(--good);--c:var(--good)">${FLAME.replace('var(--spd)','#06240F')}</div></div>
   <h2 style="font-size:36px">أنهيت تمرين اليوم!</h2><div class="dots3 big">${[0,1,2].map(i=>`<i class="${i<wd?'on':''}"></i>`).join('')}</div><p class="rdetail">${wd>=3?'أكملت هدف الأسبوع: 3 تمارين. الأبحاث تقول إن هذا يكفي، فأعطِ دماغك راحة أو العب للمتعة.':`أنجزت <b class="num">${wd}</b> من 3 تمارين هذا الأسبوع. تمرين الغد مختلف ومن ألعاب لم تجربها كثيرًا.`}</p>
   <div class="rbtns"><button class="go-btn" id="hm" style="--c:var(--good)">الرئيسية</button></div></div><canvas class="confetti" id="cf"></canvas>`;
  $('#hm').onclick=closePlay;confetti();}
function confetti(){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;const cv=$('#cf');if(!cv)return;const x=cv.getContext('2d');cv.width=innerWidth;cv.height=innerHeight;
  const cols=Object.values(CATS).map(c=>c.hex),ps=[...Array(140)].map(()=>({x:Math.random()*cv.width,y:-20-Math.random()*cv.height*.5,vx:(Math.random()-.5)*2,vy:2+Math.random()*3,r:Math.random()*6.3,s:4+Math.random()*6,c:pick(cols)}));let raf,f=0;
  const tick=()=>{x.clearRect(0,0,cv.width,cv.height);ps.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.r+=.1;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;x.fillRect(-p.s/2,-p.s/4,p.s,p.s/2);x.restore()});if(++f<240)raf=requestAnimationFrame(tick);else x.clearRect(0,0,cv.width,cv.height)};tick();cleanup.push(()=>cancelAnimationFrame(raf))}

/* ---------- authored riddles: [question, answer, [wrong options], [3 hints], explanation] ---------- */
const RID_CH=['القرية','الجزيرة','المدينة','القصر'];
const RIDDLES=[
 ['ثلاثة صناديق عليها ملصقات: «تفاح»، «برتقال»، «مختلط»، وكل الملصقات خاطئة. تسحب ثمرة واحدة فقط من صندوق واحد. من أي صندوق تسحب لتعرف محتوى الصناديق الثلاثة؟','من صندوق «مختلط»',['من صندوق «تفاح»','من صندوق «برتقال»','لا يمكن معرفة ذلك'],['الملصق الخاطئ معلومة بحد ذاته.','صندوق «مختلط» لا يمكن أن يكون مختلطًا.','إن سحبت منه تفاحة فهو صندوق التفاح، والباقي يُستنتج.'],'صندوق «مختلط» ليس مختلطًا، فالثمرة تكشف نوعه كله. ثم بما أن الملصقات كلها خاطئة يتحدد الصندوقان الآخران.'],
 ['في سباق جري تجاوزت المتسابق صاحب المركز الثاني. في أي مركز أنت الآن؟','الثاني',['الأول','الثالث','لا يمكن المعرفة'],['تخيّل موقعك قبل التجاوز.','كنت خلف الثاني مباشرة.','أخذت مكانه، ولم تتجاوز الأول.'],'أخذت مكان من تجاوزته، فأنت الثاني. الأول ما زال أمامك.'],
 ['سارة أطول من نورة، وهند أقصر من نورة، وليلى أطول من سارة. من الأقصر بينهن؟','هند',['نورة','سارة','ليلى'],['رتّبهن على خط واحد.','ليلى > سارة > نورة.','أين تقع هند من نورة؟'],'الترتيب: ليلى ثم سارة ثم نورة ثم هند.'],
 ['له أسنان كثيرة لكنه لا يعض. ما هو؟','المشط',['المنشار','المفتاح','الشوكة'],['تستعمله كل صباح.','له علاقة بالشعر.','يمر بين الخصلات.'],'المشط أسنانه للشعر لا للعض.'],
 ['ما الشيء الذي كلما أخذت منه كبر؟','الحفرة',['الدين','الجبل','الظل'],['فكّر في التراب.','كلما حفرت أكثر…','الفراغ يكبر بما تأخذه.'],'كلما أخذت ترابًا من الحفرة كبرت.'],
 ['دخلت غرفة باردة مظلمة فيها شمعة ومصباح زيت ومدفأة حطب، ومعك عود ثقاب واحد. ماذا تشعل أولًا؟','عود الثقاب',['الشمعة','مصباح الزيت','المدفأة'],['لا تفكر في الأهم.','ما الذي يجب أن يشتعل قبل كل شيء؟','لا يمكن إشعال شيء دون…'],'لا يشتعل شيء قبل عود الثقاب نفسه.'],
 ['كم شهرًا في السنة فيه 28 يومًا؟','كل الشهور',['شهر واحد','شهران','أربعة أشهر'],['السؤال لم يقل «28 يومًا فقط».','هل في يناير يوم رقم 28؟','كل شهر يمر بيومه الثامن والعشرين.'],'كل شهر فيه 28 يومًا على الأقل.'],
 ['ابن أمك وابن أبيك، وليس أخاك. من هو؟','أنت',['ابن عمك','أبوك','ابن خالك'],['فكّر فيمن يقرأ اللغز.','ليس شخصًا آخر.','أنت ابن أمك وأبيك.'],'أنت نفسك ابن أمك وأبيك.'],
 ['على جزيرة كل شخص إما صادق دائمًا أو كاذب دائمًا. قال علي: «خالد كاذب». وقال خالد: «أنا وعلي كلانا كاذبان». من الصادق؟','علي صادق وخالد كاذب',['خالد صادق وعلي كاذب','كلاهما صادق','كلاهما كاذب'],['جرّب أن خالد صادق.','إن كان صادقًا فهو كاذب حسب كلامه: تناقض.','إذن خالد كاذب، فجملته خاطئة: ليس الاثنان كاذبين.'],'لو صدق خالد لكان كاذبًا، فهو كاذب. وجملته الخاطئة تعني أن أحدهما صادق، فهو علي، وكلام علي صحيح.'],
 ['على الجزيرة نفسها قابلت شخصين، فقال الأول: «واحد منا على الأقل كاذب». ماذا تستنتج؟','الأول صادق والثاني كاذب',['الأول كاذب والثاني صادق','كلاهما كاذب','كلاهما صادق'],['افترض أن الأول كاذب.','عندها تكون جملته خاطئة: لا يوجد كاذب بينهما.','وهذا يناقض أنه كاذب.'],'لو كان الأول كاذبًا لصارت جملته خاطئة، أي لا كاذب بينهما: تناقض. فهو صادق، وجملته الصادقة تعني أن الثاني كاذب.'],
 ['ثلاثة أشخاص كلٌّ منهم صادق أو كاذب. قال (أ): «ب كاذب». وقال (ب): «ج كاذب». وقال (ج): «أ و ب كاذبان». من الصادق؟','ب فقط',['أ فقط','ج فقط','أ و ج'],['ابدأ بـ (ج).','إن صدق (ج) فـ (أ) كاذب، فـ (ب) صادق، وهذا يناقض (ج).','إذن (ج) كاذب، فجملة (ب) صحيحة.'],'(ج) لا يمكن أن يصدق، إذن (ب) صادق لأنه قال إن (ج) كاذب، و(أ) كاذب لأنه اتهم (ب).'],
 ['بابان: واحد للمدينة وواحد للصحراء، وعند كل باب حارس، أحدهما يصدق دائمًا والآخر يكذب دائمًا. تسأل حارسًا واحدًا سؤالًا واحدًا. أي سؤال يضمن لك باب المدينة؟','«لو سألت الحارس الآخر عن باب المدينة، ماذا سيقول؟» ثم تختار الباب الآخر',['«أي باب يؤدي للمدينة؟»','«هل أنت الصادق؟»','«هل الباب الأيمن للمدينة؟»'],['اجعل الجواب يمر على الصادق والكاذب معًا.','اسأله عن جواب صاحبه.','الجواب سيكون خاطئًا دائمًا، فاختر عكسه.'],'السؤال عن جواب الآخر يمر بالكاذب مرة واحدة مهما كان من سألته، فيكون الجواب خاطئًا دائمًا، فتختار الباب الآخر.'],
 ['ثلاثة صناديق، في واحد منها ذهب. على (أ): «الذهب هنا». على (ب): «الذهب ليس هنا». على (ج): «الذهب ليس في أ». ملصق واحد فقط صادق. أين الذهب؟','في الصندوق (ب)',['في الصندوق (أ)','في الصندوق (ج)','ليس في أي صندوق'],['جرّب كل صندوق على حدة.','إن كان في (أ) صدق ملصقان.','إن كان في (ب): (أ) خطأ، (ب) خطأ، (ج) صحيح.'],'فقط عند وجوده في (ب) يكون ملصق واحد صادقًا وهو ملصق (ج).'],
 ['انكسرت مزهرية. قال (أ): «ب كسرها». وقال (ب): «د كسرها». وقال (ج): «أنا لم أكسرها». وقال (د): «ب يكذب». واحد فقط صادق. من كسرها؟','ج',['أ','ب','د'],['جرّب كل متهم وعدّ الصادقين.','لو كان (أ) لصدق (ج) و(د).','لو كان (ج): كذب (أ) و(ب) و(ج)، وصدق (د) وحده.'],'عند افتراض أن (ج) كسرها يكون (د) وحده صادقًا، وهذا الشرط المطلوب.'],
 ['ينظر رجل إلى صورة ويقول: «ليس لي إخوة ولا أخوات، لكن أبا هذا الرجل هو ابن أبي». من في الصورة؟','ابنه',['هو نفسه','أبوه','ابن عمه'],['«ابن أبي» عند رجل بلا إخوة هو…','هو نفسه.','إذن أبو الرجل في الصورة هو المتكلم.'],'ابن أبيه هو نفسه، فأبو الرجل في الصورة هو المتكلم، إذن الصورة لابنه.'],
 ['ذهب أبوان وابنان للصيد، فاصطاد كل واحد سمكة واحدة، فكان المجموع ثلاث سمكات فقط. كيف؟','كانوا ثلاثة: جد وأب وابن',['أحدهم لم يصطد','سمكة ضاعت','اثنان اصطادا سمكة واحدة'],['ليس هناك خطأ في العدّ.','قد يكون الشخص أبًا وابنًا معًا.','فكّر في ثلاثة أجيال.'],'الجد أب، والأب أب وابن، والحفيد ابن: أبوان وابنان في ثلاثة أشخاص.'],
 ['خمسة أصدقاء في صف من اليسار إلى اليمين: سعد في أقصى اليسار، وفهد في الوسط، وأحمد بجانب فهد من اليمين، وبندر ليس بجانب سعد. من يجلس بجانب سعد؟','ماجد',['بندر','فهد','أحمد'],['ارسم 5 مقاعد.','سعد 1، فهد 3، أحمد 4.','بقي المقعدان 2 و5 لبندر وماجد.'],'بندر لا يجلس بجانب سعد فيأخذ المقعد 5، ويبقى المقعد 2 لماجد.'],
 ['وصل ماجد قبل سالم، ووصل خالد بعد سالم، ووصل عمر قبل ماجد. من وصل ثالثًا؟','سالم',['ماجد','خالد','عمر'],['ابدأ بأول من وصل.','عمر قبل ماجد، وماجد قبل سالم.','خالد بعد سالم.'],'الترتيب: عمر، ماجد، سالم، خالد.'],
 ['أربعة بيوت في صف: أحمر وأزرق وأخضر وأصفر. الأخضر على يسار الأزرق مباشرة، والأحمر في أحد الطرفين، والأصفر ليس بجانب الأحمر، والأحمر ليس بجانب الأخضر. ما لون البيت في أقصى اليمين؟','الأحمر',['الأزرق','الأخضر','الأصفر'],['الأخضر والأزرق ثنائي متلاصق.','لو كان الأحمر يسارًا لجاوره الأخضر أو الأصفر.','جرّب الأحمر في أقصى اليمين.'],'الترتيب الوحيد الممكن: أصفر، أخضر، أزرق، أحمر.'],
 ['إذا كان بعد غدٍ يوم الأحد، فماذا كان أمس؟','الخميس',['الجمعة','السبت','الأربعاء'],['ابدأ من اليوم.','بعد غد الأحد، إذن غدًا السبت.','اليوم الجمعة.'],'بعد غد الأحد، فاليوم الجمعة، وأمس الخميس.'],
 ['قبل يومين من «بعد غدٍ» كان يوم الأربعاء. ما اليوم؟','الأربعاء',['الإثنين','الجمعة','الثلاثاء'],['«بعد غد» = اليوم + يومين.','ثم ارجع يومين.','تعود إلى اليوم نفسه.'],'قبل يومين من بعد غد هو اليوم نفسه، فاليوم الأربعاء.'],
 ['ثلاثة مفاتيح خارج غرفة مغلقة، وكل مفتاح يشغّل مصباحًا داخلها. تدخل الغرفة مرة واحدة فقط. كيف تعرف مفتاح كل مصباح؟','تشغّل الأول دقائق ثم تطفئه، وتشغّل الثاني وتدخل وتلمس المصابيح',['تشغّل الثلاثة معًا','تشغّل واحدًا وتدخل','لا يمكن ذلك'],['ليس الضوء وحده دليلًا.','المصباح يسخن عندما يعمل.','المضيء والساخن والبارد.'],'المضيء للثاني، والمطفأ الساخن للأول، والمطفأ البارد للثالث.'],
 ['لديك 8 كرات متشابهة إحداها أثقل قليلًا، وميزان بكفتين. ما أقل عدد وزنات يضمن معرفة الكرة الثقيلة؟','وزنتان',['وزنة واحدة','ثلاث وزنات','أربع وزنات'],['لا تقسمها نصفين.','قسّمها 3 و3 و2.','الوزنة الأولى تحدد المجموعة، والثانية الكرة.'],'زن 3 مقابل 3: إن تعادلتا فهي في الاثنتين الباقيتين (وزنة ثانية)، وإلا فزن كرتين من الثلاث الأثقل.'],
 ['معك إبريقان سعتهما 3 لترات و5 لترات، وماء كثير. كيف تحصل على 4 لترات بالضبط؟','املأ الخمسة وصبّ منها في الثلاثة، أفرغ الثلاثة وصبّ فيها اللترين، ثم املأ الخمسة وأكمل بها الثلاثة',['املأ الثلاثة مرتين','املأ الخمسة وأفرغ لترًا واحدًا بالعين','لا يمكن ذلك'],['ابدأ بملء الخمسة.','ما يبقى في الخمسة بعد ملء الثلاثة لتران.','الثلاثة فيها لتران وتحتاج لترًا واحدًا.'],'بعد الخطوات يبقى في إبريق الخمسة 4 لترات بالضبط.'],
 ['يمشي بلا رجلين، ويبكي بلا عينين. ما هو؟','السحاب',['النهر','الريح','الظل'],['تراه في السماء.','دموعه تسقي الأرض.','يتحرك مع الرياح.'],'السحاب يتحرك ويمطر.'],
 ['في سلة خمس تفاحات، وأمامك خمسة أطفال. أعطيت كل طفل تفاحة، وبقيت تفاحة في السلة. كيف؟','آخر طفل أخذ تفاحته داخل السلة',['أحدهم رفض التفاحة','كانت هناك تفاحة سادسة','قسمت تفاحة نصفين'],['كل طفل أخذ تفاحة فعلًا.','لم يقل اللغز إن السلة بقيت معك.','ماذا لو أخذ طفل السلة كلها؟'],'الطفل الخامس أخذ السلة وفيها تفاحته.'],
 ['كلمة إذا نطقتها كسرتها. ما هي؟','الصمت',['السر','الوعد','الزجاج'],['ليست شيئًا ماديًا.','يزول بمجرد الكلام.','عكسه الكلام.'],'بمجرد أن تنطق كلمة «الصمت» تكسره.'],
 ['ما الشيء الذي ترميه كلما احتجت إليه؟','شبكة الصيد',['القمامة','الكرة','السهم'],['يستعمله الصياد.','يرميه في البحر.','يعود به مليئًا.'],'الصياد يرمي الشبكة عندما يحتاجها.'],
 ['شيء كلما زاد نقص. ما هو؟','العمر',['المال','الماء','الوقت المتبقي في الساعة الرملية'],['يتعلق بك أنت.','يزيد كل سنة.','وكلما زاد بقي منه أقل.'],'كلما زاد عمرك نقص ما بقي منه.'],
 ['غرفة مربعة، في كل زاوية منها قطة، وأمام كل قطة ثلاث قطط. كم قطة في الغرفة؟','أربع',['ست عشرة','اثنتا عشرة','ثمانٍ'],['لا تضرب الأرقام.','القطط ترى بعضها.','كل قطة أمامها القطط الثلاث الأخرى.'],'أربع قطط فقط، وكل واحدة ترى الثلاث الباقيات.'],
 ['له رقبة وليس له رأس. ما هو؟','الزجاجة',['القميص','الزرافة','الإبريق'],['تشرب منه.','الرقبة ضيقة في أعلاه.','غالبًا من زجاج أو بلاستيك.'],'للزجاجة عنق ولا رأس لها.'],
 ['بيت ليس فيه أبواب ولا نوافذ، وفي داخله كنز أصفر. ما هو؟','البيضة',['الخزنة','الصدفة','الجوزة'],['تجده في المطبخ.','قشرته رقيقة.','الكنز الأصفر هو الصفار.'],'البيضة قشرة بلا أبواب، وفي داخلها الصفار.']];

const RUSH_B={1:["CCCEEEIMMNNDIooAADGFFBBBGoLLHHKKJJoo", "JJEBBBGGEoFFoKAAICoKooICoooHHDoLLMMD", "IoDDDEIoJJoEIoAAFHKKoCFHBBoCGGLLoooo", "oJJEEEKKKoDCoAAoDCIBBoHHIoFFGGoMMLLL", "HIICCNHoJJBNAAMoBELoMoDELKMGDEoKoGFF"],2:["EDDDLLEKKJoFBAAJIFBoHoICGGHooCNNHoMM", "IIoFFBooLHCBAALHCooKoGGGJKEEDDJoMMNN", "LLLoMMIICCooKFAABDKFNNBDJGooBoJGHHEE", "oEEHHoDDoGIoAAoGIFJCCCMFJoBBMoKKLLMo", "KIIJJoKoLLLHAAEoFHCoEoFMCoEGBMCDDGBo", "HHoDJJKKoDEoLAAoEMLIoGGMFICCBBFNNooo", "HEEoIIHoooNNAAKDFJLLKDFJoGoDCMoGBBCM", "KHHDDNKoooCNGLAACEGLoMBEoJoMBEoJFFII", "KKooEoIoLLEBIoAAHBFJJGHoFDDGCCNNNMMo", "oNKHHHLNKFMMLAAFBEGGoFBEDCCCBJDoIIIJ", "CIIJJJCFFDDDGoAAoBGoooMBLLHoMEKKHooE", "oHBCCoIHBoFEIAAoFEMGDDDJMGKKoJoGooLL", "oNNLLDCCCHHDIAAoBoIEEoBoIJGGFFoJMMKK", "CDDKKoCoJFBoAAJFBIoEEFGIooLLGMooHHGM", "oGEEDDoGoIoFMAAIBFMoooBCLoHHBCLoKKJJ", "ooEFGGJJEFBHKDAABHKDIooLooICCLoMMooo", "EGGCCoEoFFFoAAJIoooKJIDHLKBBDHLKMMoo", "CIGGDDCIoLHEFAALHEFooLBMooJJBMoKKKBo", "EJJGGoEooFLLAADFBKooDoBKMIDoCNMIHHCN", "IoooDDIJJoFFAACBHELNCBHELNoBGGKKoMMo", "ooFJJoDDFBooKAABCGKoLLCGIIEEoHoNNMMH", "HGGIIIHMMCoEAADCFEooDoFJKLDoFJKLooBB", "JFFICCJNNIooJAAIEBGGHHEBKoooDLKoMMDL"],3:["KKEEIDMoLLIDMAACoDoooCNNJoBBHHJFFGGG", "HHBBFIoMMoFIAACEooGLCEKKGLDDJJoNNooo", "oDDDFFLLLoEBHoAAEBHoJIIGooJCCGoKKoMM", "KBBGGoKMMJLLDAAJEoDooJECoFFIICNNHHoo", "CCFFFoMMMHLLoAAHEKooDoEKIoDBBKIoJJGG", "ooKEEJMMKFoJoAAFCGooBDCGLIBDoGLIBDHH", "JJIIBNDLLLBNDMAABCDMKKoCGooEooGFFEHH", "GKFFDDGKJJMMAABICoNoBICHNoBEEHooLLoo", "FCCCoGFoMMEGAAJoEGNoJBLLNKoBIINKDDHH", "FJIIKKFJoCEoGAACEoGooLLDBBoHHDNNMMoo", "KKJJBooMMGBEAAFGBECoFLLoCIIHHooooDDD", "KKFFoCoooMMCJAAEIoJLLEIoHBGGDDHBNNoo", "ooHKFFoIHKBMoIAABMCCGGJLoEEoJLoNNDDo", "oLLJJCNNBKoCAABKFCMMMoFoHGGEEoHoIIDD", "EoGGoLEFFFoLAAHIoCJJHIoCoDDBBBoKKooo", "oLLMMMoFFoIoAAJGIDCCJGIDKooBBNKHHEEN", "JJoEEBooLGoBAALGDoHHKKDooCoFFFoCIIMM", "HHJJFDooNNFDIKAAoDIKooooLBCCEELBMMGG", "ooFIIDBBFJGDKAAJGCKNNooCHHEEEoMMMLLL", "MMFFoBooDEEBAADoLBGGoNLoICCNJJIHHHKK", "oIIEEJoKKoCJAAFGCoDoFGLLDHHBBooMMNNo", "ooBBGGJJNNHFKAACHFKoLCHDMELCoDMELIIo", "ooKDDoLoKCEGLAACEGBMFFEIBMoNNIBoJJHH", "oIIGMMCCoGFFooAADLEJJJDLEHHHBNooKKBN", "oEBBHKIEoDHKIAADoCLNNJJCLoFoGGooFMMo", "DJIIooDJoFFoDAAGHBKKLGHBooLCCEoMMooE", "oIILLLoNNoBoAAJHBCGGJHBCFoMMMKFEEDDK"],4:["oLFoDDoLFoMMAAJooCHHJENCGKKENIGBBooI", "JooBCoJoDBCEAADBCEoooHHEoIKGGooIKFFo", "IIJEKoHoJEKBHAAEoBooGFFBooGoDDooCCoo", "oNBBBCoNHIDCAAHIDoMMGGEFLJJoEFLoooKK", "MMDDFKooCCFKAAoBooNoIBLLNoIBEGJJHHEG", "oLJJCCoLoFFoAADIoGooDIBGKHHIBMKoEEEM", "ooJJKKIIIBGEAADBGEooDNNMCHHooMCoFFLL", "KMoJJJKMEGIIAAEGoHLoEoDHLFFoDCLoBBBC", "ooJHHHKoJFNNKAAFoEBMLLoEBMDDGICCooGI", "KLoGBBKLoGDoAACoDEIICFoEooJFoHooJMMH", "oHBBBooHNEGDAANEGDoFFCCIJooKKIJLLoMM", "oDFFFoJDEEoGJAAKoGHMMKoBHoLCCBIILoNN", "IIJJEKGoooEKGAADoHGLLDoHCFoDooCFoBBB", "DDLLEBoHooEBoHAAoBIIJFooGoJFKKGCCFoo", "NNIIoFKKMMMFJoAADGJoBLDGooBLEEoCCHHH", "FFEEECoooNHCAAoNHoKoBBGGKoJDDILLJMMI", "oIEECoDILLCJDAAHKJDooHKBooGFFBMMGooo", "ooLDDEBoLHoEBAAHGooFFMGCJIIMoCJNNoKK"],5:["EEEGIIMMCGJDAACoJDFoBBBKFLLooKNNHHoo", "oCCLLoooJooBAAJoGBIIJDGKEFFDoKEoHHMM", "HDDDooHooEBBAAGEoCoIGJJCoIFFFCKKoLLo", "GGGKHHMIoKFoMIAAFCMIEDDCLoEooJLBBooJ", "JJJBGHIIoBGHoAALNFMMKLNFCoKEEoCoooDD", "GGIoooooILLFAAECoFooECMJKDDCMJKoBBHH", "KKMMHCooGGHCBoAAoEBoFFFEBoLDJJooLDII"]};
/* ================= v22: مدينة الألغاز — puzzle city (Layton-style frame + 9 generated puzzle types) ================= */
const COIN='<svg class="coin" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#FFD45A"/><circle cx="12" cy="12" r="7" fill="none" stroke="#B9851A" stroke-width="1.6"/><path d="M12 7.5v9M9.5 9.5h4a1.6 1.6 0 0 1 0 3.2h-3a1.6 1.6 0 0 0 0 3.2h4" fill="none" stroke="#B9851A" stroke-width="1.6" stroke-linecap="round"/></svg>';
const BULB='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/></svg>';
const PZ_RANKS=[[0,'زائر المدينة'],[200,'مساعد محقق'],[600,'محقق'],[1500,'محقق خبير'],[3000,'أستاذ الألغاز'],[6000,'أسطورة المدينة']];
function pzState(){const p=S.st.puz||(S.st.puz={});p.pts=p.pts||0;p.rid=p.rid||{};p.n=p.n||{};p.daily=p.daily||'';return p}
const pzRank=pts=>PZ_RANKS.filter(r=>pts>=r[0]).pop()[1];
const pzMax=id=>GM[id]&&GM[id].maxLv||8;
const pzLv=id=>clamp(GM[id]&&GM[id].kid?kidLvGet(id):(S.st.lv[id]||1),1,pzMax(id));
function pzSetLv(id,v){v=clamp(v,1,pzMax(id));if(GM[id].kid)kidLvSet(id,v);else S.st.lv[id]=v}
const AN={hint:['تلميحًا واحدًا','تلميحين','تلميحات','تلميحًا'],trip:['رحلة واحدة','رحلتين','رحلات','رحلة'],mv:['حركة واحدة','حركتين','حركات','حركة'],press:['ضغطة واحدة','ضغطتين','ضغطات','ضغطة'],weigh:['وزنة واحدة','وزنتين','وزنات','وزنة']};

/* shared frame: coins, 3 hints that cost coins, wrong answers cost coins, give up → level down, solve → level up */
function pzPlay(id,build){return done=>{
  const g=GM[id],kid=!!g.kid,mx=pzMax(id),daily=!!(RUN&&RUN.daily)&&!kid,isRid=id==='pz_rid';
  const rp=RUN&&RUN.replay&&RUN.replay.id===id?RUN.replay:null;if(RUN)RUN.replay=null;
  const stg=rp?null:txStageOf(id),lv=rp?rp.lv:stg?stg.lv:pzLv(id),seed=rp?rp.seed:(Math.random()*2147483646|0)+1;if(RUN&&!isRid)RUN.last={id,lv,seed};
  const st=$('#stage');const base=kid?0:(isRid?40:20+lv*10)*(daily?2:1);let pts=base,hints=0,wrongs=0,ended=false,P={};
  const canRe=!PZ_NORESTART.includes(id);
  st.innerHTML=`<div class="pzhud">${kid?`<span class="pzlv">المستوى <b class="num">${lv}</b></span>`:`<span class="pzlv">${daily?'<span class="badge">لغز اليوم ×2</span> ':''}${isRid?'':stg?`المرحلة <b class="num">${stg.k}</b> من 3`:`المستوى <b class="num">${lv}</b> من ${mx}`}</span><span class="pzcoin" title="العملات المتاحة">${COIN}<b class="num" id="pzp">${pts}</b></span>`}${canRe?`<button class="pzhb pzre" id="pzr" aria-label="إعادة اللغز من البداية">${RE_SVG}<span>إعادة</span></button>`:''}<button class="pzhb" id="pzh" aria-label="تلميح">${BULB}<span>تلميح</span><i class="num" id="pzhn">3</i></button></div><div class="pzhint" id="pzt" hidden></div><div class="msg" id="m"></div><div class="pzbody" id="pzb"></div><div class="pzfoot"><button class="pzgive" id="pzq">${kid?'رجوع':'استسلم'}</button></div>`;
  const setP=v=>{pts=Math.max(Math.round(base*.25),v);const e=$('#pzp');if(e)e.textContent=pts};
  const fin=(won,detail)=>{ended=true;stopAll();const p=pzState(),cur=pzLv(id);let nl=cur;
    if(!isRid&&!stg)nl=won?Math.min(mx,cur+1):Math.max(1,cur-1);if(!isRid&&!stg)pzSetLv(id,nl);if(won&&stg&&stg.replay){S.st.stgR=S.st.stgR||{};S.st.stgR[id]=stg.k%3}
    if(won&&!kid){p.pts+=pts;p.n[id]=(p.n[id]||0)+1;if(daily)p.daily=dayKey()}if(RUN){RUN.daily=false;if(isRid)RUN.rid=null}
    const lvTxt=isRid||stg?'':nl>cur?` المرحلة التالية: المستوى ${nl}.`:nl<cur?` رجعنا للمستوى ${nl} لتثبيت المهارة.`:'';
    const hTxt=kid?'':won?(hints?` استخدمت ${arN(hints,AN.hint)}.`:' بدون أي تلميح!'):'';
    if(won){sfx.win();$('#pzb').classList.add('solved');pzStamp(kid?'أحسنت!':'محلول!')}
    later(()=>done({pts:won?pts:0,metric:won?clamp(1000-hints*150-wrongs*100,250,1000):0,detail:(detail||'')+hTxt+lvTxt}),won?1500:300)};
  const api={lv,kid,id,body:$('#pzb'),msg:h=>{const m=$('#m');if(m)m.innerHTML=h},get ended(){return ended},get hints(){return hints},get wrongs(){return wrongs},
    wrong(){if(ended)return;wrongs++;sfx.bad();if(!kid)setP(pts-Math.round(base*.1))},
    win(detail){if(!ended)fin(true,detail)},over(detail){if(!ended)fin(false,detail)}};
  const mount=()=>{const R=Math.random;Math.random=seeded(seed);try{P=build(api)||{}}finally{Math.random=R}};
  mount();
  const hb=$('#pzh');if(!P.hint)hb.hidden=true;
  hb.onclick=()=>{if(ended||hints>=3||!P.hint)return;const t=P.hint(hints+1);if(t==null)return;hints++;$('#pzhn').textContent=3-hints;if(!kid)setP(pts-Math.round(base*.2));
    const box=$('#pzt');box.hidden=false;box.innerHTML=`<b>تلميح ${hints}:</b> ${t}`;sfx.lit();if(hints>=3)hb.disabled=true};
  const rb=$('#pzr');if(rb)rb.onclick=()=>{if(ended)return;stopAll();const b=$('#pzb');b.className='pzbody';b.innerHTML='';$('#pzt').hidden=true;api.msg('');
    rb.classList.remove('spin');void rb.offsetWidth;rb.classList.add('spin');sfx.flip();mount();if(!P.hint)hb.hidden=true;b.classList.add('rebuilt')};
  let arm=0;$('#pzq').onclick=()=>{if(ended)return;if(kid){closePlay();return}const q=$('#pzq');
    if(!arm){arm=1;q.textContent='متأكد؟ اضغط مرة ثانية';q.classList.add('arm');setTimeout(()=>{arm=0;if(!ended&&q.isConnected){q.textContent='استسلم';q.classList.remove('arm')}},3000);return}
    api.over(P.reveal?P.reveal():'استسلمت هذه المرة.')};
}}

/* ---------- 1. riddles with a story ---------- */
const RID_PER=8;
const pzHook=o=>{if(window.__test)window.__test.pz=o};
function ridUnlocked(ch){if(ch===0)return true;const p=pzState();let n=0;for(let i=(ch-1)*RID_PER;i<ch*RID_PER;i++)if(p.rid[i])n++;return n>=5}
function ridNext(){const p=pzState();for(let i=0;i<RIDDLES.length;i++)if(!p.rid[i]&&ridUnlocked(Math.floor(i/RID_PER)))return i;return rnd(RIDDLES.length)}


/* ---------- 2. river crossing (state-space search, solved by BFS) ---------- */
const RV={wolf:'🐺',sheep:'🐑',grass:'🌿',cat:'🐱',mouse:'🐭',cheese:'🧀',dog:'🐕',hen:'🐔',corn:'🌽',fox:'🦊'};
const RVN={wolf:'الذئب',sheep:'الخروف',grass:'العشب',cat:'القط',mouse:'الفأر',cheese:'الجبن',dog:'الكلب',hen:'الدجاجة',corn:'الذرة',fox:'الثعلب'};
const RV_EAT=[['wolf','sheep'],['sheep','grass'],['cat','mouse'],['mouse','cheese'],['dog','cat'],['hen','corn'],['fox','hen'],['wolf','hen'],['fox','mouse'],['dog','hen']];
function rvPath(n,cap,conf,s0){const F=1<<n,goal=(1<<(n+1))-1,ok=s=>{const fs=s&F?1:0;return conf.every(([a,b])=>{const sa=s>>a&1,sb=s>>b&1;return!(sa===sb&&sa!==fs)})};
  const par=new Map([[s0,-1]]),q=[s0];while(q.length){const s=q.shift();if(s===goal){const p=[s];let x=s;while(par.get(x)!==-1){x=par.get(x);p.unshift(x)}return p}
    const fs=s&F?1:0;let same=0;for(let i=0;i<n;i++)if((s>>i&1)===fs)same|=1<<i;
    for(let m=same;;m=(m-1)&same){let c=0;for(let x=m;x;x&=x-1)c++;if(c<=cap){const t=s^F^m;if(ok(t)&&!par.has(t)){par.set(t,s);q.push(t)}}if(!m)break}}return null}
function rvMake(lv){const n=[3,4,4,5,5,6,6][lv-1],cap=[1,2,1,2,2,2,3][lv-1];
  if(lv===1){const it=['wolf','sheep','grass'];return{it,cap,conf:[[0,1],[1,2]],min:rvPath(3,1,[[0,1],[1,2]],0).length-1}}
  let best=null;for(let t=0;t<80;t++){const it=shuffle(Object.keys(RV)).slice(0,n),conf=RV_EAT.filter(([a,b])=>it.includes(a)&&it.includes(b)).map(([a,b])=>[it.indexOf(a),it.indexOf(b)]);
    if(conf.length<Math.min(n-1,2+lv/3|0))continue;const p=rvPath(n,cap,conf,0);if(!p)continue;const d=p.length-1;if(d<=2*n-1&&cap>1&&t<60)continue;if(!best||d>best.min)best={it,cap,conf,min:d}}
  return best||rvMake(1)}


/* ---------- 3. rush hour (موقف السيارات) ---------- */
function rhDecode(b){const m={};[...b].forEach((ch,i)=>{if(ch==='o'||ch==='x')return;(m[ch]=m[ch]||[]).push(i)});const ks=Object.keys(m).sort((a,b)=>a==='A'?-1:b==='A'?1:a<b?-1:1);
  return ks.map(k=>{const c=m[k],r=Math.floor(c[0]/6),h=c.every(x=>Math.floor(x/6)===r);return{r,c:c[0]%6,len:c.length,h:h?1:0}})}
function rhSolve(vs,cap=40000){const pos0=vs.map(v=>v.h?v.c:v.r),K=p=>p.join(','),par=new Map([[K(pos0),null]]);let q=[pos0];
  const occ=p=>{const g=new Int8Array(36).fill(-1);vs.forEach((v,i)=>{for(let k=0;k<v.len;k++){const r=v.h?v.r:p[i]+k,c=v.h?p[i]+k:v.c;g[r*6+c]=i}});return g};
  while(q.length){const nq=[];for(const p of q){if(p[0]===4){const path=[];let k=K(p);while(par.get(k)){const e=par.get(k);path.unshift(e.mv);k=e.from}return path}
    const g=occ(p);for(let i=0;i<vs.length;i++){const v=vs[i];for(const d of[-1,1])for(let s=1;;s++){const np=p[i]+d*s,cell=d<0?np:np+v.len-1;if(cell<0||cell>5)break;const idx=v.h?v.r*6+cell:cell*6+v.c;if(g[idx]!==-1)break;
      const nx=p.slice();nx[i]=np;const k=K(nx);if(!par.has(k)){par.set(k,{from:K(p),mv:[i,np]});nq.push(nx);if(par.size>cap)return null}}}}q=nq}return null}
function rhRandom(lo,hi){for(let t=0;t<400;t++){const vs=[{r:2,c:rnd(3),len:2,h:1}],occ=new Set([12+vs[0].c,13+vs[0].c]);const nv=6+rnd(7);
    for(let k=0;k<60&&vs.length<nv;k++){const h=Math.random()<.5,len=Math.random()<.3?3:2,r=rnd(h?6:7-len),c=rnd(h?7-len:6);if(h&&r===2)continue;const cells=[...Array(len)].map((_,j)=>(r+(h?0:j))*6+c+(h?j:0));if(cells.some(x=>occ.has(x)))continue;cells.forEach(x=>occ.add(x));vs.push({r,c,len,h:h?1:0})}
    const p=rhSolve(vs,20000);if(p&&p.length>=lo&&p.length<=hi)return{vs,min:p.length}}return null}
const RH_LV=[[2,3],[4,5],[6,7],[8,10],[11,13],[14,17],[18,22],[23,99]];
function rhMake(lv){const[lo,hi]=RH_LV[lv-1];if(lv<=3){const r=rhRandom(lo,hi);if(r)return r}const pool=(typeof RUSH_B!=='undefined'&&RUSH_B[Math.max(1,lv-3)])||[];
  if(pool.length){const b=pick(pool),vs=rhDecode(b),p=rhSolve(vs,200000);if(p)return{vs,min:p.length}}return rhRandom(2,99)||{vs:rhDecode('ooooooooooooAAooooooooooooooooooooooo'.slice(0,36)),min:1}}
function carSVG(v,red,i){const L=v.len*50,wheel=(x,y)=>`<rect x="${x}" y="${y}" width="14" height="6" rx="2.5" fill="#1E1E24"/>`;
  const kind=red?'sport':v.len===3?(i%2?'bus':'truck'):['sedan','taxi','coupe','van'][i%4];
  const W=[wheel(12,1),wheel(L-28,1),wheel(12,43),wheel(L-28,43)].join('');let body='';
  if(kind==='truck'){body=`<rect x="4" y="6" width="${L-46}" height="38" rx="4" fill="#E9E4D8" stroke="#2B2520" stroke-width="2.2"/><path d="M14 10v30M28 10v30M42 10v30M56 10v30M70 10v30M84 10v30" stroke="#C9C2B2" stroke-width="2"/>
    <rect x="${L-40}" y="6" width="36" height="38" rx="9" fill="var(--cc)" stroke="#2B2520" stroke-width="2.2"/><rect x="${L-20}" y="11" width="10" height="28" rx="3" fill="#BFE3F2" stroke="#2B2520" stroke-width="1.6"/>`}
  else if(kind==='bus'){body=`<rect x="4" y="6" width="${L-8}" height="38" rx="9" fill="var(--cc)" stroke="#2B2520" stroke-width="2.2"/><rect x="${L-18}" y="10" width="9" height="30" rx="3" fill="#BFE3F2" stroke="#2B2520" stroke-width="1.6"/>${[14,36,58,80,102].map(x=>`<rect x="${x}" y="8.5" width="16" height="6" rx="2" fill="#BFE3F2" stroke="#2B2520" stroke-width="1.2"/><rect x="${x}" y="35.5" width="16" height="6" rx="2" fill="#BFE3F2" stroke="#2B2520" stroke-width="1.2"/>`).join('')}<rect x="12" y="19" width="${L-36}" height="12" rx="3" fill="rgba(255,255,255,.25)"/>`}
  else{const roof=kind==='coupe'?[30,L-62]:kind==='van'?[14,L-44]:[24,L-56];
    body=`<rect x="4" y="6" width="${L-8}" height="38" rx="13" fill="var(--cc)" stroke="#2B2520" stroke-width="2.2"/><path d="M10 12q${L/2-10} -5 ${L-20} 0" stroke="rgba(255,255,255,.45)" stroke-width="3" fill="none" stroke-linecap="round"/>
     <rect x="${L-36}" y="10" width="13" height="30" rx="4" fill="#BFE3F2" stroke="#2B2520" stroke-width="1.6"/><rect x="${roof[0]-8}" y="11" width="8" height="28" rx="3" fill="#9FC8DC" stroke="#2B2520" stroke-width="1.4"/><rect x="${roof[0]}" y="12" width="${roof[1]}" height="26" rx="5" fill="var(--cc)" stroke="#2B2520" stroke-width="1.4"/><rect x="${roof[0]+3}" y="15" width="${roof[1]-6}" height="20" rx="4" fill="rgba(255,255,255,.18)"/>
     ${kind==='taxi'?`<rect x="${roof[0]+roof[1]/2-7}" y="19" width="14" height="12" rx="2" fill="#2B2520"/><path d="M${roof[0]+roof[1]/2-5} 22h4v3h-4zM${roof[0]+roof[1]/2+1} 25h4v3h-4z" fill="#fff"/>`:''}${red?`<path d="M8 21h${L-16}M8 29h${L-16}" stroke="#fff" stroke-width="3" opacity=".85"/>`:''}
     <rect x="${L-30}" y="2" width="7" height="5" rx="2" fill="var(--cc)" stroke="#2B2520" stroke-width="1.2"/><rect x="${L-30}" y="43" width="7" height="5" rx="2" fill="var(--cc)" stroke="#2B2520" stroke-width="1.2"/>`}
  const lights=`<rect x="${L-8}" y="9" width="4" height="8" rx="2" fill="#FFF3B0" stroke="#2B2520" stroke-width="1"/><rect x="${L-8}" y="33" width="4" height="8" rx="2" fill="#FFF3B0" stroke="#2B2520" stroke-width="1"/><rect x="4" y="10" width="3.5" height="7" rx="1.5" fill="#E5484D"/><rect x="4" y="33" width="3.5" height="7" rx="1.5" fill="#E5484D"/>`;
  const all=W+body+lights;return v.h?`<svg viewBox="0 0 ${L} 50" preserveAspectRatio="none">${all}</svg>`:`<svg viewBox="0 0 50 ${L}" preserveAspectRatio="none"><g transform="translate(50 0) rotate(90)">${all}</g></svg>`}
function rushEngine(api,P,onWin,presentation){const vs=P.vs.map(v=>({...v}));let moves=0,sel=-1,drag=null,done=false;const COLS=['#FF4D6D','#3FA0E0','#6FBF4E','#F6C23C','#9D7BEA','#FF8A3D','#2FC6A8','#FF7FC4','#5C8DF0','#B9D14A','#E9894A','#7FC8F0','#D77BEA','#5ED08A'];
  api.body.innerHTML=`<div class="rhwrap2"><div class="rhlot"><div class="rhb rhb2" id="rhb">${[...Array(36)].map((_,k)=>`<i class="${k%6===5?'e':''}"></i>`).join('')}<span class="rhexit" style="top:${vs[0].r*100/6}%"><i class="rhbar"></i></span></div></div></div>`;
  const B=$('#rhb');const carEl=i=>B.querySelector(`.rhcar[data-i="${i}"]`);
  const occ=skip=>{const g=new Int8Array(36).fill(-1);vs.forEach((v,i)=>{if(i===skip)return;for(let k=0;k<v.len;k++)g[(v.r+(v.h?0:k))*6+v.c+(v.h?k:0)]=i});return g};
  const range=i=>{const v=vs[i],g=occ(i);let lo=v.h?v.c:v.r,hi=lo;while(lo-1>=0&&g[v.h?v.r*6+lo-1:(lo-1)*6+v.c]===-1)lo--;while(hi+v.len<=5&&g[v.h?v.r*6+hi+v.len:(hi+v.len)*6+v.c]===-1)hi++;return[lo,hi]};
  const place=(e,v)=>{e.style.left=(v.c*100/6)+'%';e.style.top=(v.r*100/6)+'%';e.style.width=(v.h?v.len:1)*100/6+'%';e.style.height=(v.h?1:v.len)*100/6+'%'};
  vs.forEach((v,i)=>{const e=document.createElement('button'),taxi=i&&v.len===2&&i%4===1;e.className='rhcar'+(i===0?' red':'')+(v.h?' h':' v');e.style.setProperty('--cc',i===0?'#FF3B5C':taxi?'#F6C23C':COLS[1+(i-1)%(COLS.length-1)]);e.dataset.i=i;e.setAttribute('aria-label',i===0?'السيارة الحمراء':'سيارة '+i);e.innerHTML=(presentation?.paintCar||carSVG)(v,i===0,i);place(e,v);B.appendChild(e);
    e.style.setProperty('--dl',(i*45)+'ms');
    e.onpointerdown=ev=>{if(api.ended||done)return;ev.preventDefault();e.setPointerCapture(ev.pointerId);const r=B.getBoundingClientRect();drag={i,e,x0:ev.clientX,y0:ev.clientY,p0:v.h?v.c:v.r,cell:r.width/6,rg:range(i),moved:false};e.classList.add('drag')};
    e.onpointermove=ev=>{if(!drag||drag.i!==i)return;const v=vs[i],d=(v.h?ev.clientX-drag.x0:ev.clientY-drag.y0)/drag.cell,raw=drag.p0+d,np=clamp(raw,drag.rg[0],drag.rg[1]);if(Math.abs(d)>.15)drag.moved=true;
      e.style[v.h?'left':'top']=(np*100/6)+'%';e.classList.toggle('press',raw<drag.rg[0]-.12||raw>drag.rg[1]+.12)};
    e.onpointercancel=()=>{if(drag?.i!==i)return;drag=null;e.classList.remove('drag','press');place(e,v)};
    e.onpointerup=ev=>{if(!drag||drag.i!==i)return;const v=vs[i],d=(v.h?ev.clientX-drag.x0:ev.clientY-drag.y0)/drag.cell,np=Math.round(clamp(drag.p0+d,drag.rg[0],drag.rg[1])),moved=drag.moved;drag=null;e.classList.remove('drag','press');
      if(!moved){select(i);place(e,v);return}commit(i,np)}});
  function showMobility() {
    if (!presentation) return;
    vs.forEach((vehicle, i) => {
      const [first, last] = range(i);
      carEl(i).dataset.expMovable = String(first !== last);
    });
  }
  showMobility();
  function select(i){sel=sel===i?-1:i;B.querySelectorAll('.rhcar').forEach(c=>c.classList.toggle('sel',+c.dataset.i===sel));if(!presentation)tone(600,.04)}
  function puff(e,v,dir){const p=document.createElement('i');p.className='rhpuff';const back=dir>0;p.style.left=(v.h?(back?v.c:v.c+v.len):v.c+.5)*100/6+'%';p.style.top=(v.h?v.r+.5:(back?v.r:v.r+v.len))*100/6+'%';B.appendChild(p);setTimeout(()=>p.remove(),700)}
  function commit(i,np){const v=vs[i],old=v.h?v.c:v.r,e=carEl(i);if(v.h)v.c=np;else v.r=np;place(e,v);
    if(np!==old){moves++;showMobility();if(presentation){presentation.play('move',v);presentation.play('stop',v,.21)}else tone(420,.06,'triangle');puff(e,v,np-old);e.classList.remove('bump');void e.offsetWidth;e.classList.add('bump');api.msg(`الحركات: <b class="num">${moves}</b> · أقل حل: <b class="num">${P.min}</b>`);clearHint()}
    if(vs[0].c===4&&!done){done=true;const r=carEl(0);B.parentNode.classList.add('won');presentation?.play('gate');later(()=>{r.classList.add('out');if(presentation)presentation.play('exit');else tone(330,.4,'sawtooth',.03)},380);later(()=>onWin(moves),1200)}}
  function nudge(d){if(sel<0||api.ended)return false;const v=vs[sel],[lo,hi]=range(sel),cur=v.h?v.c:v.r,np=clamp(cur+d,lo,hi);if(np!==cur)commit(sel,np);else{sfx.bad();const e=carEl(sel);e.classList.remove('shk');void e.offsetWidth;e.classList.add('shk')}return true}
  const clearHint=()=>B.querySelectorAll('.hint').forEach(c=>c.classList.remove('hint'));
  keyH=e=>{const m={ArrowRight:1,ArrowLeft:-1,ArrowDown:1,ArrowUp:-1}[e.key];if(m==null||sel<0)return;const v=vs[sel],hz=e.key==='ArrowRight'||e.key==='ArrowLeft';if(hz!==!!v.h)return;e.preventDefault();nudge(m)};
  pzHook({vs,commit,select,P});
  api.msg(`أخرج السيارة الحمراء من البوابة اليمنى. اسحب السيارات (كل سيارة في اتجاهها فقط). أقل حل: <b class="num">${P.min}</b>`);
  return{hint:k=>{const p=rhSolve(vs,200000);if(k===1)return`الحل الأمثل يحتاج ${arN(P.min,AN.mv)}. ابدأ بالسيارات التي تسد طريق الحمراء، ثم اسأل: ما الذي يسد طريقها هي؟`;if(!p||!p.length)return'السيارة الحمراء طريقها مفتوح!';
    const[i,np]=p[0],v=vs[i],e=carEl(i);clearHint();e.classList.add('hint');return`حرّك السيارة المضيئة ${v.h?(np>v.c?'لليمين':'لليسار'):(np>v.r?'للأسفل':'للأعلى')}.`},moves:()=>moves}}


/* ---------- 4. code lock (Bulls & Cows clues, unique solution) ---------- */
function lkFb(g,s){let b=0,c=0;for(let i=0;i<g.length;i++){if(g[i]===s[i])b++;else if(s.includes(g[i]))c++}return[b,c]}
function lkAll(D){const o=[];const rec=(p)=>{if(p.length===D){o.push(p.slice());return}for(let d=0;d<10;d++)if(!p.includes(d)){p.push(d);rec(p);p.pop()}};rec([]);return o}
function lkMake(lv){const D=lv<=3?3:4,all=lkAll(D),noZero=lv>=3;
  for(let t=0;t<40;t++){const sec=shuffle([0,1,2,3,4,5,6,7,8,9]).slice(0,D);let cand=all,clues=[];
    for(let k=0;k<400&&cand.length>1;k++){const g=shuffle([0,1,2,3,4,5,6,7,8,9]).slice(0,D);if(clues.some(c=>c.g.join()===g.join()))continue;const fb=lkFb(g,sec);if(noZero&&fb[0]+fb[1]===0)continue;if(fb[0]===D)continue;
      const nc=cand.filter(x=>{const f=lkFb(g,x);return f[0]===fb[0]&&f[1]===fb[1]});if(nc.length<cand.length&&(nc.length>1||clues.length>=2)){cand=nc;clues.push({g,fb})}}
    if(cand.length!==1)continue;
    for(let i=clues.length-1;i>=0;i--){const rest=clues.filter((_,j)=>j!==i);const n=all.filter(x=>rest.every(c=>{const f=lkFb(c.g,x);return f[0]===c.fb[0]&&f[1]===c.fb[1]})).length;if(n===1)clues=rest}
    if(clues.length<3)continue;return{D,sec,clues:shuffle(clues)}}
  return lkMake(Math.max(1,lv-1))}
function lkText([b,c]){if(!b&&!c)return'لا يوجد أي رقم صحيح';const B=['','رقم واحد صحيح وفي مكانه','رقمان صحيحان وفي مكانهما','ثلاثة أرقام صحيحة وفي أماكنها'][b],C=['','رقم واحد صحيح لكن في غير مكانه','رقمان صحيحان لكن في غير مكانهما','ثلاثة أرقام صحيحة لكن في غير أماكنها','أربعة أرقام صحيحة لكن في غير أماكنها'][c];return[B,C].filter(Boolean).join('، و')}


/* ---------- 6. pipes (water to every house) ---------- */
const PP_SZ=[[4,4],[4,5],[5,5],[5,6],[6,6],[6,7],[7,7],[7,8]];
const ppRot=m=>((m<<1)|(m>>3))&15;
function ppMake(lv){const[w,h]=PP_SZ[lv-1],N=w*h,sol=new Array(N).fill(0),src=Math.floor(h/2)*w+Math.floor(w/2),inT=new Set([src]);const D=[[0,-1,1,4],[1,0,2,8],[0,1,4,1],[-1,0,8,2]];
  const fr=[];const addF=c=>{const x=c%w,y=c/w|0;D.forEach(([dx,dy,a,b])=>{const nx=x+dx,ny=y+dy;if(nx>=0&&ny>=0&&nx<w&&ny<h)fr.push([c,ny*w+nx,a,b])})};addF(src);
  while(inT.size<N){const k=rnd(fr.length),[c,n,a,b]=fr.splice(k,1)[0];if(inT.has(n))continue;if(sol[c]&&[1,2,4,8].filter(bit=>sol[c]&bit).length>=3&&Math.random()<.7){fr.push([c,n,a,b]);if(fr.every(f=>inT.has(f[1])||[1,2,4,8].filter(bit=>sol[f[0]]&bit).length>=3)){}else continue}sol[c]|=a;sol[n]|=b;inT.add(n);addF(n)}
  const cur=sol.map(m=>{let r=m;for(let k=rnd(4);k--;)r=ppRot(r);return r});if(cur.every((m,i)=>m===sol[i]))cur[0]=ppRot(cur[0])===sol[0]?ppRot(ppRot(cur[0])):ppRot(cur[0]);return{w,h,sol,cur,src}}
function ppPowered(P){const{w,h,cur}=P,on=new Set([P.src]),q=[P.src],D=[[0,-1,1,4],[1,0,2,8],[0,1,4,1],[-1,0,8,2]];while(q.length){const c=q.shift(),x=c%w,y=c/w|0;for(const[dx,dy,a,b]of D){if(!(cur[c]&a))continue;const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=w||ny>=h)continue;const n=ny*w+nx;if(cur[n]&b&&!on.has(n)){on.add(n);q.push(n)}}}return on}
function ppSolved(P){const{w,h,cur}=P;if(ppPowered(P).size!==w*h)return false;for(let c=0;c<w*h;c++){const x=c%w,y=c/w|0;for(const[dx,dy,a,b]of[[0,-1,1,4],[1,0,2,8],[0,1,4,1],[-1,0,8,2]]){if(!(cur[c]&a))continue;const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=w||ny>=h||!(cur[ny*w+nx]&b))return false}}return true}


/* ---------- 7. picross / nonogram (unique by line logic) ---------- */
/* ---------- 8. logic grid (Einstein mini, brute-force unique) ---------- */
const LG_P=['سعد','فهد','ماجد','خالد'];
const LG_C=[{n:'المشروب',v:'يشرب',it:['الشاي','القهوة','العصير','الحليب'],ic:['🍵','☕','🧃','🥛']},{n:'الحيوان',v:'يربّي',it:['القطة','الببغاء','السمكة','الأرنب'],ic:['🐱','🦜','🐟','🐰']},{n:'اللون',v:'يحب',it:['الأحمر','الأزرق','الأخضر','الأصفر'],ic:['🟥','🟦','🟩','🟨']},{n:'المدينة',v:'من',it:['الرياض','جدة','أبها','الدمام'],ic:['🏙️','🌊','⛰️','🏖️']}];
function lgPerms(n){if(n===1)return[[0]];const o=[];lgPerms(n-1).forEach(p=>{for(let i=0;i<=p.length;i++)o.push([...p.slice(0,i),n-1,...p.slice(i)])});return o}
function lgMake(lv){const[n,a]=[[3,1],[3,2],[3,2],[4,2],[4,2],[4,3],[4,3]][lv-1],maxPos=lv<=2?9:lv<=5?1:0,cats=shuffle([0,1,2,3]).slice(0,a),perms=lgPerms(n);
  let sols=[[]];for(let k=0;k<a;k++){const ns=[];sols.forEach(s=>perms.forEach(p=>ns.push([...s,p])));sols=ns}
  for(let t=0;t<30;t++){const sol=pick(sols),pool=[];
    for(let k=0;k<a;k++)for(let p=0;p<n;p++)for(let v=0;v<n;v++)pool.push(sol[k][p]===v?{t:'pos',k,p,v,w:1}:{t:'neg',k,p,v,w:3});
    for(let k1=0;k1<a;k1++)for(let k2=k1+1;k2<a;k2++)for(let v1=0;v1<n;v1++)for(let v2=0;v2<n;v2++){const same=sol[k1].indexOf(v1)===sol[k2].indexOf(v2);pool.push({t:same?'lnk':'nlk',k1,v1,k2,v2,w:same?2:2})}
    const holds=(c,s)=>c.t==='pos'?s[c.k][c.p]===c.v:c.t==='neg'?s[c.k][c.p]!==c.v:c.t==='lnk'?s[c.k1].indexOf(c.v1)===s[c.k2].indexOf(c.v2):s[c.k1].indexOf(c.v1)!==s[c.k2].indexOf(c.v2);
    const ord=pool.map(c=>[c,Math.random()*c.w]).sort((x,y)=>y[1]-x[1]).map(x=>x[0]);let cand=sols,clues=[],npos=0;
    for(const c of ord){if(cand.length===1)break;if(c.t==='pos'&&npos>=maxPos)continue;const nc=cand.filter(s=>holds(c,s));if(nc.length<cand.length){cand=nc;clues.push(c);if(c.t==='pos')npos++}}
    if(cand.length!==1)continue;for(let i=clues.length-1;i>=0;i--){const r=clues.filter((_,j)=>j!==i);if(sols.filter(s=>r.every(c=>holds(c,s))).length===1)clues=r}
    return{n,a,cats,sol,clues:shuffle(clues)}}return lgMake(Math.max(1,lv-1))}
function lgText(c,P){const C=k=>LG_C[P.cats[k]];
  if(c.t==='pos')return`${LG_P[c.p]} ${C(c.k).v} ${C(c.k).it[c.v]}.`;const nv=k=>C(k).v==='من'?'ليس من':'لا '+C(k).v;if(c.t==='neg')return`${LG_P[c.p]} ${nv(c.k)} ${C(c.k).it[c.v]}.`;
  const who=(k,v)=>P.cats[k]===3?`الذي من ${C(k).it[v]}`:`الذي ${C(k).v} ${C(k).it[v]}`;
  return c.t==='lnk'?`${who(c.k1,c.v1)} ${C(c.k2).v} ${C(c.k2).it[c.v2]}.`:`${who(c.k1,c.v1)} ${nv(c.k2)} ${C(c.k2).it[c.v2]}.`}


/* ---------- 9. balance scale (fake coin; the scale answers adversarially, so only real logic wins) ---------- */
const SC_LV=[[3,'h',1],[9,'h',2],[4,'u',2],[27,'h',3],[9,'u',3],[12,'u',3],[13,'u',4]];


/* ---------- registry, icons ---------- */

Object.assign(I,{
 });

/* ---------- puzzle city tab ---------- */
const PZ_TYPES=['pz_river','pz_rush','pz_pipe','pz_grid'];
function pzDailyType(){const r=seeded(+dayKey().replace(/-/g,'')+7);const all=['pz_rid',...PZ_TYPES];return all[Math.floor(r()*all.length)]}
function renderPuz(){const p=pzState(),solvedR=Object.keys(p.rid).length,dt=pzDailyType(),dDone=p.daily===dayKey();
  $('#v-puz').innerHTML=`<div class="top"><div class="hello"><span class="eyebrow">مدينة الألغاز</span><h1>الألغاز</h1></div><div class="pzwallet">${COIN}<b class="num">${p.pts}</b><small>${pzRank(p.pts)}</small></div></div>
  <section class="card pzstory"><p>وصلت إلى مدينة غريبة كل أبوابها مقفلة بألغاز. كل لغز تحله يعطيك عملات، وكل 5 ألغاز تفتح لك حيًّا جديدًا من القصة.</p></section>
  ${xHubHTML()}
  ${zHubHTML()}
  ${pHubHTML()}
  ${pzMapHTML()}
  <section class="gsec"><div class="sec-h"><h2>ألغاز لا تنتهي</h2><span>تتولد من جديد كل مرة، وتصعب مع الفوز</span></div><div class="pzgrid">${PZ_TYPES.map(id=>{const g=GM[id],lv=pzLv(id);return`<button class="pzcard" data-g="${id}" style="--c:${g.col[0]}">${icoBox(g)}<b>${g.name}</b><small>المستوى ${lv} من ${pzMax(id)}${p.n[id]?` · حللت ${p.n[id]}`:''}</small></button>`}).join('')}</div></section>`;
  $('#v-puz').querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>startRun([b.dataset.g]));
  $('#v-puz').querySelectorAll('[data-rid]').forEach(b=>b.onclick=()=>startRun(['pz_rid'],null,{rid:+b.dataset.rid}));
  pzMapBind();artFill($('#v-puz'));
}

/* ================= v22: profile type (main / kid / TV), saved per device ================= */
let MODE=null;try{MODE=localStorage.getItem('classic-brain:v1:mode')}catch(e){}
const S_MODE=()=>MODE==='kid'?'kid':'main';
function setMode(m){MODE=m;try{localStorage.setItem('classic-brain:v1:mode',m)}catch(e){}const mp=$('#modepick');if(mp)mp.remove();applyMode()}
function applyMode(){const m=S_MODE(),b=document.body;b.classList.toggle('kidm',m==='kid');
  $('nav.tabs').hidden=m!=='main';['home','games','puz','me'].forEach(k=>{$('#v-'+k).hidden=m!=='main'||k!==curTab});$('#v-kid').hidden=m!=='kid';renderAll();window.scrollTo(0,0);}
function showModePick(){if($('#modepick'))return;const d=document.createElement('div');d.id='modepick';d.className='modepick mp2';
  const ART={
   main:`<svg viewBox="0 0 120 120"><defs><radialGradient id="mpgA" cx=".5" cy=".4"><stop offset="0" stop-color="#7FF3FF"/><stop offset="1" stop-color="#2A7BFF"/></radialGradient></defs><circle cx="60" cy="60" r="50" fill="url(#mpgA)" opacity=".18"/><g class="mporb"><circle cx="60" cy="60" r="44" fill="none" stroke="#3FD0E8" stroke-width="1.5" stroke-dasharray="3 9"/><circle cx="60" cy="16" r="4" fill="#FFD45A"/><circle cx="104" cy="60" r="3" fill="#FF5FA8"/></g><path d="M60 30c-6-6-18-3-18 6c-9 0-12 12-6 18c-6 6-3 18 6 18c0 9 12 12 18 6c6 6 18 3 18-6c9 0 12-12 6-18c6-6 3-18-6-18c0-9-12-12-18-6z" fill="#FF9EC4" stroke="#2B2520" stroke-width="2.5"/><path d="M60 30v48M48 42q6 6 0 12M72 42q-6 6 0 12M48 64q6-3 12 0M72 64q-6-3-12 0" fill="none" stroke="#2B2520" stroke-width="2" stroke-linecap="round"/><g class="mpspk"><path d="M92 26l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#FFD45A"/><path d="M26 86l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z" fill="#8BE36A"/></g></svg>`,
   kid:`<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="50" fill="#FFD45A" opacity=".16"/><g class="mpbal"><path d="M84 54q-2 14 4 30" fill="none" stroke="#2B2520" stroke-width="1.5"/><ellipse cx="84" cy="36" rx="13" ry="16" fill="#FF5FA8" stroke="#2B2520" stroke-width="2.5"/><path d="M79 28q3-4 7-3" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".7"/></g><circle cx="52" cy="54" r="18" fill="#F0C9A0" stroke="#2B2520" stroke-width="2.5"/><path d="M34 50q2-18 18-18t18 16q-8-6-18-6t-18 8z" fill="#8A5A33" stroke="#2B2520" stroke-width="2.5"/><circle cx="46" cy="55" r="2.2" fill="#2B2520"/><circle cx="58" cy="55" r="2.2" fill="#2B2520"/><path d="M47 62q5 4 10 0" stroke="#2B2520" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="42" cy="60" r="3" fill="#FF8FB1" opacity=".6"/><circle cx="62" cy="60" r="3" fill="#FF8FB1" opacity=".6"/><path d="M30 104q0-28 22-28t22 28z" fill="#3FD0E8" stroke="#2B2520" stroke-width="2.5"/><path d="M70 84l14-30" stroke="#2B2520" stroke-width="2.5" stroke-linecap="round"/></svg>`};
  const card=(m,c,t,s,tag)=>`<button class="mpc" data-m="${m}" style="--c:${c}"><span class="mpart">${ART[m]}</span><span class="mptx"><b>${t}</b><small>${s}</small></span><span class="mptag">${tag}<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span></button>`;
  d.innerHTML=`<div class="mpaur"><i></i><i></i><i></i></div><div class="mpin"><div class="mplogo">${BRAIN_LOGO}</div><span class="mpeye">مرحبًا بك في</span><h1>مختبر العقل</h1><p>دقائق يومية تشحذ ذاكرتك وتركيزك. اختر نوع الملف لهذا الجهاز، وتقدر تغيّره لاحقًا.</p>
   <div class="mpgrid">${card('main','#3FD0E8','الأساسي','تمرين يومي مبني على الأبحاث، ومدينة ألغاز، ومتابعة لمستواك','ابدأ التمرين')}${card('kid','#FFD45A','طفل','ألعاب ملوّنة من 4 إلى 12 سنة، بوقت يومي محدد وقسم لولي الأمر','العب الآن')}</div>
   <small class="mpfoot">تقدمك يُحفظ على هذا الجهاز</small></div>`;
  document.body.appendChild(d);d.querySelectorAll('.mpc').forEach(b=>b.onclick=()=>{sfx.go();d.classList.add('out');setTimeout(()=>setMode(b.dataset.m),260)});setTimeout(()=>{const f=d.querySelector('[data-m=main]');if(f)f.focus({preventScroll:true})},50)}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#swm,#swm2');if(b&&!$('#modepick')){e.stopPropagation();showModePick()}},true);
const BRAIN_LOGO='<svg viewBox="0 0 64 64" fill="none" stroke-width="4" stroke-linecap="round"><circle cx="32" cy="32" r="26" stroke="#3FD0E8" opacity=".35"/><path d="M32 12a20 20 0 0 1 20 20" stroke="#8BE36A"/><path d="M52 32a20 20 0 0 1-20 20" stroke="#FFD45A"/><path d="M32 52a20 20 0 0 1-20-20" stroke="#FF5FA8"/><path d="M12 32a20 20 0 0 1 20-20" stroke="#B48CFF"/><circle cx="32" cy="32" r="7" fill="#EEF1FF" stroke="none"/></svg>';

/* ================= kid profiles ================= */
const KID_AV=['🦁','🐼','🦊','🐯','🐨','🐸','🐧','🦄'];
function kidSt(){const k=S.st.kids||(S.st.kids={list:[],active:null,limit:15,ts:0});k.list=k.list||[];k.limit=k.limit||15;return k}
const kidCur=()=>{const k=kidSt();return k.list.find(x=>x.id===k.active)||k.list[0]||null};
const kidTouch=()=>{kidSt().ts=Date.now();S.save()};
function kidLvGet(id){const c=kidCur();return c&&c.lv&&c.lv[id]||1}
function kidLvSet(id,v){const c=kidCur();if(c){c.lv=c.lv||{};c.lv[id]=v;kidTouch()}}
const kidSecToday=c=>c&&c.min?c.min[dayKey()]||0:0;
const kidLeft=c=>Math.max(0,kidSt().limit*60-kidSecToday(c));
function kidRecord(g,r){const c=kidCur(),idx=Math.round(clamp(+r.metric||0,0,1000)),pts=Math.max(0,Math.round(+r.pts||0));if(!c)return{idx,gi:idx,delta:null,rec:false,prevBest:null,pts};
  c.hist=c.hist||[];c.best=c.best||{};const prevBest=c.best[g.id],rec=prevBest==null||pts>prevBest;if(rec)c.best[g.id]=pts;c.hist.push({g:g.id,d:dayKey(),ts:Date.now(),pts,idx});if(c.hist.length>300)c.hist.shift();kidTouch();return{idx,gi:idx,delta:null,rec,prevBest,pts}}
if(!window.__ML_CLASSIC_DIRECT)setInterval(()=>{if(S_MODE()!=='kid'||$('#play').hidden||document.hidden)return;const c=kidCur();if(!c)return;c.min=c.min||{};const k=dayKey();c.min[k]=(c.min[k]||0)+5;kidSt().ts=Date.now();if(c.min[k]%30===0)S.save()},5000);
const KID_MOVE=['اقفز مثل الأرنب 10 مرات 🐰','امشِ مثل البطريق حول الغرفة 🐧','تمدّد مثل القطة ثم اقفز 🐱','قف على رجل واحدة وعدّ للعشرة 🦩','ارقص على أغنيتك المفضلة 💃','امشِ مثل الدب على يديك ورجليك 🐻','ارمِ كرة والتقطها 10 مرات ⚽','العب «تجمّد!» مع أحد في البيت 🧊'];
const KID_TIPS=['ألعاب الطاولة مثل «السلم والثعبان» و«الدومينو» تدرب الصبر والتخطيط وانتظار الدور.','لعبة «سايمون يقول» تدرب التحكم الذاتي: الطفل يتحرك فقط إذا سمع «سايمون يقول».','تركيب البازل مع طفلك 15 دقيقة يدرب الإدراك المكاني والصبر.','اطلب من طفلك يساعدك في الطبخ: القياس والترتيب واتباع الخطوات تمرين ذهني حقيقي.','اقرأ له قصة ثم اسأله: «وش تتوقع يصير بعدين؟» هذا يدرب التفكير والتخطيط.','اللعب التخيلي (بيت، سوق، مستشفى) من أقوى ما يطوّر الوظائف التنفيذية عند الصغار.','ألعاب التصفيق والإيقاع (صفّق مثلي) تدرب الذاكرة العاملة والانتباه.','رحلة «ابحث عن 5 أشياء حمراء» في البيت أو الحديقة تدرب الانتباه والتصنيف.','المكعبات والليغو: ابنِ شكلًا واطلب منه يقلده، ثم بدّلوا الأدوار.','الرياضة واللعب الحر في الخارج يحسّنان التركيز والنوم.','لعبة «تجمّد» مع الموسيقى تدرّب الكبح والتحكم في الحركة.','دعه يخطط معك لنزهة نهاية الأسبوع: ماذا نأخذ؟ وبأي ترتيب؟'];
const kidTip=()=>{const d=new Date(),w=Math.floor((d-new Date(d.getFullYear(),0,1))/6048e5);return KID_TIPS[w%KID_TIPS.length]};

/* big-button rounds frame for picture games: no timer, gentle feedback */
function kidRounds(id,cfg){return done=>{
  const lv=pzLv(id),st=$('#stage'),N=cfg.n||6;let r=0,ok=0,scored=0,cur=null;
  st.innerHTML=`${khud(N)}<div class="kq" id="kq"></div><div class="kopts" id="ko"></div>`;const M=kidMascot($('#kmc'));M.say('يلا نبدأ!');
  function next(){if(scored>=N){end();return}cur=cfg.make(lv,r);r++;const go=()=>{$('#kq').innerHTML=cur.prompt;const kq=$('#kq');kq.classList.remove('in');void kq.offsetWidth;kq.classList.add('in');const ko=$('#ko');ko.className='kopts c'+(cur.cols||Math.min(cur.opts.length,3));ko.innerHTML=cur.opts.map((o,i)=>`<button class="kopt" data-i="${i}" style="--k:${i}">${o}</button>`).join('');ko.querySelectorAll('.kopt').forEach(b=>b.onclick=()=>ans(+b.dataset.i,b));if(cur.mount)cur.mount()};
    pzHook({cur:()=>cur});if(cur.show){$('#ko').innerHTML='';$('#kq').innerHTML=cur.show.html;M.say('احفظ زين!');later(go,cur.show.ms)}else go()}
  let lock=false;function ans(i,b){if(lock)return;if(cur.free){next();return}lock=true;const right=i===cur.ans,slot=$('#kst').children[scored];
    if(right){ok++;b.classList.add('ok');sfx.ok(2);M.happy();kidBurst(b);kidStarFly(b,slot)}else{b.classList.add('no');const c=$('#ko').children[cur.ans];if(c)c.classList.add('ok','show');sfx.bad();M.sad();kidStar(slot,false)}
    const extra=cur.after?cur.after(i,right)||0:0;scored++;later(()=>{lock=false;next()},(right?800:1400)+extra)}
  function end(){stopAll();const f=ok/N,nl=f>=.83?Math.min(pzMax(id),lv+1):f<.5?Math.max(1,lv-1):lv;pzSetLv(id,nl);done({pts:ok*10,metric:Math.round(f*1000),detail:`${ok} ${ok===1?'نجمة':'نجوم'} من ${N}.${nl>lv?' المرة الجاية أصعب شوي!':nl<lv?' المرة الجاية أسهل شوي.':''}`})}
  next()}}

const KEMO=['🐶','🐱','🐰','🦁','🐸','🐵','🐘','🦒','🐢','🐟','🦋','🐞','🍎','🍌','🍓','🍉','🚗','🚀','⚽','🎈','⭐','🌙','🌻','🧸'];
const KANIM=['🐶','🐱','🐰','🦁','🐸','🐵','🐘','🦒','🐢','🐟','🐧','🐮'];
const KCOL=['#FF5F7A','#3FD0E8','#8BE36A','#FFD45A','#B48CFF','#FF8A3D'];
const kshape=(s,c,sz=30)=>`<svg viewBox="-20 -20 40 40" width="${sz}" height="${sz}">${SHP[s](0,0,15,c)}</svg>`;

/* 4–6: memory cards */
function runKidMem(){return done=>{
  const id='k_mem',lv=pzLv(id),pairs=[2,3,4,6,8][lv-1],em=shuffle(KEMO.slice()).slice(0,pairs),deck=shuffle([...em,...em]),st=$('#stage');let open=[],found=0,flips=0,lock=false;
  st.innerHTML=`${khud(0,`<div class="kpairs" id="kpr">${[...Array(pairs)].map(()=>`<i>${KSTAR}</i>`).join('')}</div>`)}<div class="kq">لاقِ كل صورتين متشابهتين</div><div class="kmem c${pairs<=3?pairs:4}">${deck.map((e,i)=>`<button class="kcard3" data-i="${i}" style="--k:${i}"><span class="kin"><span class="kback"><b>?</b></span><span class="kface">${e}</span></span></button>`).join('')}</div>`;
  const M=kidMascot($('#kmc'));M.say('اقلب بطاقتين!');
  st.querySelectorAll('.kcard3').forEach(b=>b.onclick=()=>{if(lock||b.classList.contains('up'))return;b.classList.add('up');sfx.flip();open.push(b);if(open.length<2)return;flips++;const[a,c]=open;
    if(deck[+a.dataset.i]===deck[+c.dataset.i]){found++;open=[];later(()=>{a.classList.add('ok');c.classList.add('ok');sfx.ok(2);kidBurst(c);M.happy();kidStarFly(c,$('#kpr').children[found-1])},380);if(found===pairs)later(end,1300)}
    else{lock=true;later(()=>{a.classList.add('no');c.classList.add('no')},450);later(()=>{a.classList.remove('up','no');c.classList.remove('up','no');open=[];lock=false},1050)}});
  function end(){stopAll();const eff=pairs/flips,nl=eff>=.6?Math.min(5,lv+1):eff<.3?Math.max(1,lv-1):lv;pzSetLv(id,nl);done({pts:found*10,metric:Math.round(clamp(eff*1.4,0,1)*1000),detail:`لقيت كل الأزواج في ${arN(flips,['محاولة واحدة','محاولتين','محاولات','محاولة'])}.${nl>lv?' المرة الجاية بطاقات أكثر!':''}`})}}}

/* 4–6: what changed? */
function kidDiff(lv){const n=[3,4,5,6,7][lv-1],items=shuffle(KEMO.slice()).slice(0,n+1),shown=items.slice(0,n),k=rnd(n),after=shown.slice();after[k]=items[n];const cols=n<=4?n:Math.ceil(n/2);
  return{show:{html:`<div class="kq">احفظ الصور 👀</div><div class="krow c${cols}">${shown.map(e=>`<span>${e}</span>`).join('')}</div>`,ms:2200+n*500},prompt:'وش الصورة اللي تغيّرت؟',opts:after.map(e=>`<span class="kbig">${e}</span>`),ans:k,cols}}
/* 4–6: complete the pattern */
function kidPat(lv){const U=[['A','B'],['A','A','B'],['A','B','C'],['A','A','B','B'],['A','B','B','C']][lv-1],sy={},shapes=shuffle(['c','s','t','d','h']),cols=shuffle(KCOL.slice());
  ['A','B','C'].forEach((k,i)=>sy[k]=lv>=4&&i===1?{s:shapes[0],c:cols[1]}:{s:shapes[i],c:cols[i]});const L=U.length*2+rnd(U.length),seq=[...Array(L+1)].map((_,i)=>U[i%U.length]),ansK=seq[L];
  const fake={s:shapes[4],c:cols[4]},pool=[sy[ansK],...[...new Set(U)].filter(k=>k!==ansK).map(k=>sy[k]),fake].filter((x,i,a)=>a.findIndex(y=>y.s===x.s&&y.c===x.c)===i).slice(0,3),o=shuffle(pool),ai=o.indexOf(sy[ansK]);
  return{prompt:`<div class="kq">وش اللي يجي بعدين؟</div><div class="kseq ltr">${seq.slice(0,L).map(k=>kshape(sy[k].s,sy[k].c,34)).join('')}<span class="kqm">؟</span></div>`,opts:o.map(x=>kshape(x.s,x.c,54)),ans:ai,cols:3}}
/* 4–6: which shadow? */
function kidShadow(lv){const n=[2,3,3,4,4][lv-1],pool=lv>=4?KANIM:KEMO,ch=shuffle(pool.slice()).slice(0,n),t=ch[0];const o=shuffle(ch.slice());return{prompt:`<div class="kq">أي ظل لهذه الصورة؟</div><div class="kbig hero">${t}</div>`,opts:o.map(e=>`<span class="ksil">${e}</span>`),ans:o.indexOf(t),cols:n}}
/* 4–6: follow the light */
function runKidLight(){return done=>{
  const id='k_light',lv=pzLv(id),N=5,st=$('#stage'),NOTE=[523,659,784,988],FACES=['M-6 4q6 5 12 0','M-6 6q6-4 12 0','M-5 4h10','M-6 3q6 6 12 0'];let r=0,ok=0,seq=[],pos=0,listen=false;
  st.innerHTML=`${khud(N)}<div class="kq" id="kq"></div><div class="klight2">${[0,1,2,3].map(i=>`<button class="klp2 q${i}" data-i="${i}"><svg viewBox="-20 -20 40 40"><circle cx="-6" cy="-4" r="2.4" fill="#2B2520"/><circle cx="6" cy="-4" r="2.4" fill="#2B2520"/><path d="${FACES[i]}" stroke="#2B2520" stroke-width="2" fill="none" stroke-linecap="round"/></svg><i class="krip"></i></button>`).join('')}</div>`;
  const pads=[...st.querySelectorAll('.klp2')],M=kidMascot($('#kmc'));
  const fl=(i,ms=450)=>{const p=pads[i];p.classList.add('on');const rp=p.querySelector('.krip');rp.classList.remove('go');void rp.offsetWidth;rp.classList.add('go');tone(NOTE[i],.3,'sine',.09);later(()=>p.classList.remove('on'),ms)};
  function round(){if(r>=N){end();return}seq=[...Array(lv+1)].map(()=>rnd(4));pzHook({seq,listen:()=>listen});pos=0;listen=false;$('#kq').textContent='شوف الأضواء';M.say('ركّز!');st.querySelector('.klight2').classList.remove('your');
    seq.forEach((d,k)=>later(()=>fl(d),800+k*800));later(()=>{listen=true;$('#kq').textContent='دورك! اضغط بنفس الترتيب';st.querySelector('.klight2').classList.add('your');M.say('دورك!')},800+seq.length*800)}
  pads.forEach((b,i)=>b.onclick=()=>{if(!listen)return;fl(i,220);if(i===seq[pos]){pos++;if(pos===seq.length){listen=false;ok++;sfx.ok(2);M.happy();kidStarFly(b,$('#kst').children[r]);r++;later(round,1000)}}else{listen=false;sfx.bad();M.sad();kidStar($('#kst').children[r],false);r++;$('#kq').textContent='ما عليه! نجرب غيرها';later(round,1300)}});
  function end(){stopAll();const nl=ok>=4?Math.min(6,lv+1):ok<=2?Math.max(1,lv-1):lv;pzSetLv(id,nl);done({pts:ok*10,metric:ok/N*1000,detail:`${ok} ${ok===1?'نجمة':'نجوم'} من ${N}.${nl>lv?' المرة الجاية أضواء أكثر!':''}`})}
  round()}}

/* 7–12: animal N-back, self-paced */
function kidNbackMake(){let seq=null;return(lv,r)=>{const nb=lv>=3?2:1;if(r===0){const len=nb+8,a=shuffle(KANIM.slice()).slice(0,lv>=4?6:4);seq=[];for(let i=0;i<len;i++)seq.push(i>=nb&&Math.random()<.4?seq[i-nb]:pick(a))}
  const e=seq[r];if(r<nb)return{free:true,prompt:`<div class="kbig hero">${e}</div><div class="kq">تذكّر هذا الحيوان</div>`,opts:['التالي ➜'],ans:0,cols:1};
  const same=seq[r]===seq[r-nb];return{prompt:`<div class="kbig hero">${e}</div><div class="kq">${nb===1?'نفس الحيوان اللي قبله مباشرة؟':'نفس الحيوان اللي قبل اثنين؟'}</div>`,opts:['👍 نعم','👎 لا'],ans:same?0:1,cols:2}}}
/* 7–12: picture matrices */
function kidMatrix(lv){const em=shuffle(KEMO.slice()).slice(0,4),cell=(e,c)=>`<span class="kmc">${e.repeat(c)}</span>`;let g,ans,dis;
  if(lv===1){g=[[em[0],1],[em[0],1],[em[1],1],null];ans=[em[1],1];dis=[[em[0],1],[em[2],1]]}
  else{const L=lv>=4?[[0,1,2],[1,2,0],[2,0,1]]:[[0,0,0],[1,1,1],[2,2,2]],cnt=lv===3||lv===5;g=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++)g.push([em[L[i][j]],cnt?j+1:1]);ans=g[8];g[8]=null;dis=cnt?[[ans[0],ans[1]===3?2:3],[em[L[2][1]],3],[em[3],ans[1]]]:[[em[L[2][1]],1],[em[3],1],[em[L[1][2]],1]]}
  const opts=shuffle([ans,...dis].filter((d,i,a)=>a.findIndex(y=>y[0]===d[0]&&y[1]===d[1])===i).slice(0,lv>=3?4:3));const k=lv===1?2:3;
  return{prompt:`<div class="kq">وش الصورة الناقصة؟</div><div class="kmat c${k}">${g.map(x=>x?cell(x[0],x[1]):'<span class="kmc q">؟</span>').join('')}</div>`,opts:opts.map(x=>cell(x[0],x[1])),ans:opts.indexOf(ans),cols:opts.length}}
/* 7–12: treasure map */
function kidMap(lv){const n=lv<=2?4:5,steps=[2,3,4,5,6][lv-1],D=[[0,-1,'⬆'],[1,0,'➡'],[0,1,'⬇'],[-1,0,'⬅']];
  for(;;){let x=rnd(n),y=rnd(n);const s0=y*n+x,path=[];let ok=true;for(let k=0;k<steps;k++){const opts=D.filter(([dx,dy])=>x+dx>=0&&y+dy>=0&&x+dx<n&&y+dy<n);const[dx,dy,a]=pick(opts);x+=dx;y+=dy;path.push(a)}const t=y*n+x;if(t===s0)continue;
    const deco=[...Array(n*n)].map((_,i)=>i===s0?'🧒':Math.random()<.18?pick(['🌴','🪨','🌵']):'');return{prompt:`<div class="kq">امشِ من 🧒 حسب الأسهم، ووين الكنز؟</div><div class="karrows ltr">${path.map(a=>`<span>${a}</span>`).join('')}</div>`,opts:deco.map(e=>`<span class="kmap">${e}</span>`),ans:t,cols:n,mount:()=>{$('#ko').classList.add('ltr','kmapg')}}}}
/* 7–12: copy the drawing */
function runKidDraw(){return done=>{
  const id='k_draw',lv=pzLv(id),n=[3,3,4,4,5][lv-1],k=[3,4,5,6,8][lv-1],mem=lv>=3,N=3,st=$('#stage'),PAL=['#FF5F7A','#3FA0E0','#8BE36A','#FFD45A','#B48CFF'];let r=0,ok=0,tgt,me,col;
  st.innerHTML=`${khud(N)}<div class="kq" id="kq"></div><div class="kdraw ltr"><div class="kdg" id="kt" style="--n:${n}"></div><div class="kdg me" id="km" style="--n:${n}"></div></div><button class="go-btn" id="kdok">خلصت</button>`;const M=kidMascot($('#kmc'));
  function round(){if(r>=N){end();return}col=PAL[r%PAL.length];tgt=new Set(shuffle([...Array(n*n).keys()]).slice(0,k));me=new Set();pzHook({tgt});$('#kt').style.setProperty('--pc',col);$('#km').style.setProperty('--pc',col);
    $('#kt').innerHTML=[...Array(n*n)].map((_,i)=>`<i class="${tgt.has(i)?'on':''}" style="--k:${i}"></i>`).join('');$('#kt').classList.remove('hid');drawMe();
    if(mem){$('#kq').textContent='احفظ الرسمة';M.say('احفظها!');$('#km').classList.add('wait');later(()=>{$('#kt').classList.add('hid');$('#km').classList.remove('wait');$('#kq').textContent='ارسمها من ذاكرتك';M.say('ارسم!')},2500+k*300)}else{$('#kq').textContent='ارسم نفس الرسمة في المربع الثاني';M.say('ارسم!')}}
  function drawMe(){$('#km').innerHTML=[...Array(n*n)].map((_,i)=>`<button class="${me.has(i)?'on':''}" data-i="${i}" aria-label="مربع"></button>`).join('');$('#km').querySelectorAll('button').forEach(b=>b.onclick=()=>{if($('#km').classList.contains('wait'))return;const i=+b.dataset.i;me.has(i)?me.delete(i):me.add(i);b.classList.toggle('on',me.has(i));b.classList.remove('pp');void b.offsetWidth;b.classList.add('pp');tone(me.has(i)?660:440,.05)})}
  $('#kdok').onclick=()=>{if($('#km').classList.contains('wait'))return;const right=me.size===tgt.size&&[...me].every(i=>tgt.has(i));$('#kt').classList.remove('hid');
    if(right){ok++;sfx.ok(2);M.happy();$('#km').classList.add('yay');kidBurst($('#km'));kidStarFly($('#km'),$('#kst').children[r]);$('#kq').textContent='ممتاز!'}else{sfx.bad();M.sad();kidStar($('#kst').children[r],false);$('#kq').textContent='قريب! شوف الفرق';$('#km').querySelectorAll('button').forEach(b=>{const i=+b.dataset.i;if(me.has(i)!==tgt.has(i))b.classList.add('diff')})}
    r++;$('#km').classList.add('wait');later(()=>{$('#km').classList.remove('wait','yay');round()},1700)};
  function end(){stopAll();const nl=ok===N?Math.min(5,lv+1):ok===0?Math.max(1,lv-1):lv;pzSetLv(id,nl);done({pts:ok*10,metric:ok/N*1000,detail:`${ok} ${ok===1?'رسمة صحيحة':'رسمات صحيحة'} من ${N}.${nl>lv?' المرة الجاية لوحة أكبر!':''}`})}
  round()}}
function runKidRush(){return pzPlay('k_rush',api=>{const P=rhMake(api.lv);return rushEngine(api,P,m=>api.win(`أخرجت السيارة الحمراء في ${arN(m,AN.mv)}!`))})}

const KID_GAMES=[
 {id:'k_mem',band:'a',maxLv:5,emo:'🃏',col:['#FFD45A','#FF8A3D'],name:'بطاقات الذاكرة',how:['اقلب بطاقتين','إذا تشابهتا تبقيان مفتوحتين'],run:runKidMem},
 {id:'k_diff',band:'a',maxLv:5,emo:'🔎',col:['#3FD0E8','#2A7BFF'],name:'وش تغيّر؟',how:['احفظ الصور','اختر الصورة الجديدة'],run:()=>kidRounds('k_diff',{make:kidDiff})},
 {id:'k_pat',band:'a',maxLv:5,emo:'🔷',col:['#B48CFF','#6A5CFF'],name:'كمّل النمط',how:['شوف الأشكال بالترتيب','اختر اللي يجي بعدها'],run:()=>kidRounds('k_pat',{make:kidPat})},
 {id:'k_light',band:'a',maxLv:6,emo:'💡',col:['#8BE36A','#3FBF6A'],name:'اتبع الضوء',how:['شوف الأضواء','اضغطها بنفس الترتيب'],run:runKidLight},
 {id:'k_shadow',band:'a',maxLv:5,emo:'🌑',col:['#C9CFF0','#7A86C4'],name:'ظل الشكل',how:['شوف الصورة','اختر ظلها'],run:()=>kidRounds('k_shadow',{make:kidShadow})},
 {id:'k_rush',band:'b',maxLv:4,emo:'🚗',col:['#FF4D6D','#FF8A3D'],name:'موقف السيارات',how:['اسحب السيارات','أخرج السيارة الحمراء'],run:runKidRush},
 {id:'k_nback',band:'b',maxLv:5,emo:'🐾',col:['#5EE6C0','#3FD0E8'],name:'نفس الحيوان؟',how:['تذكّر الحيوانات','قل هل هو نفس اللي قبله'],run:()=>kidRounds('k_nback',{make:kidNbackMake(),n:8})},
 {id:'k_matrix',band:'b',maxLv:5,emo:'🧩',col:['#A6F05A','#2FD6A0'],name:'الصورة الناقصة',how:['شوف القاعدة في الصفوف','اختر الصورة الناقصة'],run:()=>kidRounds('k_matrix',{make:kidMatrix})},
 {id:'k_draw',band:'b',maxLv:5,emo:'🎨',col:['#FF8FD1','#B48CFF'],name:'الرسم بالمربعات',how:['شوف الرسمة','ارسم مثلها'],run:runKidDraw},
 {id:'k_map',band:'b',maxLv:5,emo:'🗺️',col:['#F2A65A','#FFD45A'],name:'خريطة الكنز',how:['امشِ حسب الأسهم','اضغط مكان الكنز'],run:()=>kidRounds('k_map',{make:kidMap})}];
KID_GAMES.forEach(g=>{Object.assign(g,{cat:g.band==='a'?'mem':'log',kid:g.band,hidden:1,noIndex:1,nocd:1,lab:'',why:'',norm:m=>m});I[g.id]=`<span class="kemo">${g.emo}</span>`;G.push(g);GM[g.id]=g});
/* kid intro (simple, big) */
function kidIntro(g){$('#stage').innerHTML=`<div class="intro kintro">${icoBox(g,'hero')}<h2>${g.name}</h2><ul class="how">${g.how.map((h,i)=>`<li><b>${i+1}</b><span>${h}</span></li>`).join('')}</ul><div class="bestline">المستوى <b class="num">${pzLv(g.id)}</b></div></div><button class="go-btn" id="go">يلا نلعب ▶</button>`;
  const go=()=>countdown();$('#go').onclick=go;$('#go').focus();keyH=e=>{if(e.key==='Enter')go()}}

/* ================= kid home + parent area ================= */
let KID_VIEW='home';
function renderKid(){const v=$('#v-kid'),K=kidSt(),c=kidCur();if(!v)return;
  if(KID_VIEW==='parent')return renderParent();
  if(!c||KID_VIEW==='add')return renderKidAdd();
  const left=kidLeft(c),games=KID_GAMES.filter(g=>g.band===c.band),pct=Math.round(100*left/(K.limit*60));
  v.innerHTML=`<div class="ktop"><div class="kwho"><span class="kav">${c.av}</span><div><span class="eyebrow">أهلًا</span><h1>${esc(c.name)}</h1></div></div><div class="kbtns">${KEXIT}<button class="klock" id="kpar" aria-label="ولي الأمر">🔒<small>ولي الأمر</small></button></div></div>
   ${K.list.length>1?`<div class="kswitch">${K.list.map(x=>`<button class="${x.id===c.id?'on':''}" data-kid="${x.id}">${x.av} ${esc(x.name)}</button>`).join('')}</div>`:''}
   <div class="ktime"><div class="ktbar"><i style="width:${pct}%"></i></div><span>${left>0?`باقي ${fmtDur(left)} لعب اليوم`:'انتهى وقت اللعب اليوم'}</span></div>
   ${left<=0?`<section class="kbreak"><div class="kbe">🤸</div><h2>وقت الحركة!</h2><p>${pick(KID_MOVE)}</p><small>لعبنا كفاية اليوم. نكمل بكرة إن شاء الله 🌙</small></section>`:
   `<div class="kgrid">${games.map(g=>`<button class="kgame" data-g="${g.id}" style="--c:${g.col[0]}"><span class="kge" style="background:linear-gradient(140deg,${g.col[0]},${g.col[1]})">${g.emo}</span><b>${g.name}</b><span class="klv">${'★'.repeat(Math.min(5,pzLv(g.id)))}<i>${'★'.repeat(Math.max(0,5-Math.min(5,pzLv(g.id))))}</i></span></button>`).join('')}</div>`}`;
  v.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{if(kidLeft(kidCur())<=0)return renderKid();sfx.pop();startRun([b.dataset.g])});
  v.querySelectorAll('[data-kid]').forEach(b=>b.onclick=()=>{K.active=b.dataset.kid;kidTouch();renderKid()});
  $('#kpar').onclick=()=>parentGate(()=>{KID_VIEW='parent';renderKid()});kidExitBind()}
function renderKidAdd(){const v=$('#v-kid'),K=kidSt();let band=null,av=KID_AV[K.list.length%KID_AV.length];
  v.innerHTML=`<div class="ktop"><div><span class="eyebrow">ملف طفل جديد</span><h1>من سيلعب؟</h1></div>${K.list.length?'<button class="klock" id="kback">رجوع</button>':''}</div>
   <section class="card kadd"><label class="lbl-in">اسم الطفل</label><input class="ta" id="kname" maxlength="16" placeholder="مثلًا: سارة">
   <label class="lbl-in">اختر صورته</label><div class="kavs">${KID_AV.map(a=>`<button class="${a===av?'on':''}" data-av="${a}">${a}</button>`).join('')}</div>
   <label class="lbl-in">العمر</label><div class="kbands"><button data-b="a"><b>4 – 6</b><small>سنوات</small></button><button data-b="b"><b>7 – 12</b><small>سنة</small></button></div>
   <button class="go-btn" id="ksave" style="--c:#FFD45A;--c2:#FF8A3D">إنشاء الملف</button><small class="muted" id="kerr"></small></section>
   ${K.list.length?'':'<button class="cta ghost" id="kmode">تغيير نوع الملف</button>'}`;
  v.querySelectorAll('[data-av]').forEach(b=>b.onclick=()=>{av=b.dataset.av;v.querySelectorAll('[data-av]').forEach(x=>x.classList.toggle('on',x===b))});
  v.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{band=b.dataset.b;v.querySelectorAll('[data-b]').forEach(x=>x.classList.toggle('on',x===b))});
  $('#ksave').onclick=()=>{const nm=$('#kname').value.trim();if(!nm){$('#kerr').textContent='اكتب اسم الطفل';return}if(!band){$('#kerr').textContent='اختر العمر';return}const id='k'+Date.now().toString(36);K.list.push({id,name:nm,av,band,lv:{},hist:[],best:{},min:{}});K.active=id;kidTouch();KID_VIEW='home';renderKid()};
  const kb=$('#kback');if(kb)kb.onclick=()=>{KID_VIEW=KID_VIEW==='add'&&K.list.length?'parent':'home';renderKid()};const km=$('#kmode');if(km)km.onclick=showModePick}
const GATE_N=[['سبعة وأربعون',47],['ثلاثة وثمانون',83],['ستة وعشرون',26],['اثنان وتسعون',92],['واحد وستون',61],['خمسة وثلاثون',35]];
function parentGate(ok){const[w,n]=pick(GATE_N),rev=+String(n).split('').reverse().join(''),opts=shuffle([n,rev,n+10>99?n-10:n+10,(n+5)%90+10].filter((x,i,a)=>a.indexOf(x)===i)).slice(0,4);if(!opts.includes(n))opts[0]=n;
  const d=document.createElement('div');d.className='gate';d.innerHTML=`<div class="gin"><b>للكبار فقط</b><p>اضغط على الرقم: <strong>${w}</strong></p><div class="gopts">${shuffle(opts).map(x=>`<button data-n="${x}" class="num">${x}</button>`).join('')}</div><button class="cta ghost" id="gx">إلغاء</button></div>`;
  document.body.appendChild(d);d.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{d.remove();if(+b.dataset.n===n)ok();else sfx.bad()});$('#gx').onclick=()=>d.remove()}
function renderParent(){const v=$('#v-kid'),K=kidSt(),wk=[...Array(7)].map((_,i)=>dayKey(addDays(new Date(),-i)));
  v.innerHTML=`<div class="ktop"><div><span class="eyebrow">منطقة ولي الأمر</span><h1>تقدّم الأطفال</h1></div><button class="klock" id="kback">رجوع</button></div>
   <section class="card ktip"><b>💡 نشاط هذا الأسبوع بدون شاشة</b><p>${kidTip()}</p></section>
   ${K.list.map(c=>{const sec=wk.reduce((a,d)=>a+((c.min||{})[d]||0),0),gs=KID_GAMES.filter(g=>g.band===c.band),pl=(c.hist||[]).filter(h=>wk.includes(h.d));
    return`<section class="card kpc"><div class="kpch"><span class="kav">${c.av}</span><div><b>${esc(c.name)}</b><small>${c.band==='a'?'4 – 6 سنوات':'7 – 12 سنة'} · اليوم ${fmtDur(kidSecToday(c)||1)} · الأسبوع ${fmtDur(sec||1)}</small></div></div>
     <div class="kprows">${gs.map(g=>{const n=pl.filter(h=>h.g===g.id).length,lvl=(c.lv||{})[g.id]||1,last=(c.hist||[]).filter(h=>h.g===g.id).slice(-5),avg=last.length?Math.round(last.reduce((a,h)=>a+h.idx,0)/last.length/10):null;return`<div class="kprow"><span>${g.emo} ${g.name}</span><span>المستوى ${lvl}</span><span>${n?`${n} مرات هذا الأسبوع`:'لم يلعبها هذا الأسبوع'}</span><span>${avg!=null?`دقة ${avg}%`:'—'}</span></div>`}).join('')}</div>
     <div class="kpbtns"><button class="cta ghost" data-band="${c.id}">تغيير العمر إلى ${c.band==='a'?'7 – 12':'4 – 6'}</button><button class="cta ghost" data-reset="${c.id}">وقت إضافي اليوم +10 دقائق</button><button class="cta ghost danger" data-del="${c.id}">حذف الملف</button></div></section>`}).join('')}
   <section class="card"><b>وقت اللعب اليومي لكل طفل</b><div class="klims">${[10,15,20,30].map(m=>`<button class="${K.limit===m?'on':''}" data-lim="${m}">${m} دقيقة</button>`).join('')}</div><small class="muted">الأكاديمية الأمريكية لطب الأطفال تنصح بوقت شاشة محدود ومحتوى جيد، ويفضّل أن يشارك الكبار الطفل اللعب ويتحدثوا معه عنه.</small></section>
   <div class="kpbtns"><button class="cta" id="kaddc">+ إضافة طفل</button><button class="cta ghost" id="kmode">تغيير نوع الملف (الحالي: طفل)</button></div>`;
  $('#kback').onclick=()=>{KID_VIEW='home';renderKid()};$('#kaddc').onclick=()=>{KID_VIEW='add';renderKid()};$('#kmode').onclick=showModePick;
  v.querySelectorAll('[data-lim]').forEach(b=>b.onclick=()=>{K.limit=+b.dataset.lim;kidTouch();renderParent()});
  v.querySelectorAll('[data-band]').forEach(b=>b.onclick=()=>{const c=K.list.find(x=>x.id===b.dataset.band);c.band=c.band==='a'?'b':'a';kidTouch();renderParent()});
  v.querySelectorAll('[data-reset]').forEach(b=>b.onclick=()=>{const c=K.list.find(x=>x.id===b.dataset.reset),k=dayKey();c.min=c.min||{};c.min[k]=Math.max(0,(c.min[k]||0)-600);kidTouch();b.textContent='أُضيفت 10 دقائق ✓'});
  v.querySelectorAll('[data-del]').forEach(b=>{let arm=0;b.onclick=()=>{if(!arm){arm=1;b.textContent='متأكد؟ اضغط مرة ثانية';return}K.list=K.list.filter(x=>x.id!==b.dataset.del);if(K.active===b.dataset.del)K.active=K.list[0]?K.list[0].id:null;kidTouch();if(!K.list.length)KID_VIEW='add';renderKid()}})}


/* ---------- v23: 40 more riddles, 5 new chapters ---------- */
RID_CH.push('الميناء','المنجم','المرصد','القطار','المكتبة');
RIDDLES.push(
 /* الميناء */
 ['ثلاثة بحارة كل واحد منهم صادق دائمًا أو كاذب دائمًا. قال أحمد: «بدر كاذب». وقال بدر: «جاسم كاذب». وقال جاسم: «أحمد وبدر من نفس النوع». من الصادق؟','بدر وحده',['أحمد وحده','جاسم وحده','أحمد وجاسم'],['جرّب أن أحمد صادق وتابع النتائج.','إن صدق أحمد فبدر كاذب، فجاسم صادق… ثم انظر لجملة جاسم.','الافتراض الأول ينتهي بتناقض، فأحمد كاذب.'],'لو صدق أحمد لكذب بدر وصدق جاسم، لكن جملة جاسم تصبح خاطئة: تناقض. إذن أحمد كاذب، فبدر صادق، فجاسم كاذب، وجملته فعلًا خاطئة.'],
 ['ثلاث سفن غادرت الميناء واحدة بعد الأخرى. الزرقاء لم تبحر أولًا، والحمراء أبحرت قبل الخضراء، والخضراء ليست الأخيرة. ما الترتيب؟','الحمراء ثم الخضراء ثم الزرقاء',['الخضراء ثم الحمراء ثم الزرقاء','الحمراء ثم الزرقاء ثم الخضراء','الزرقاء ثم الحمراء ثم الخضراء'],['الخضراء لا يمكن أن تكون الأولى. لماذا؟','الحمراء قبلها، والخضراء ليست الأخيرة.','إذن الخضراء في الوسط.'],'الخضراء ليست الأولى (الحمراء قبلها) وليست الأخيرة، فهي الثانية، والحمراء الأولى، والزرقاء الأخيرة.'],
 ['على جزيرة الصادقين والكاذبين قابلت صيادًا قال: «أنا كاذب». ماذا تستنتج؟','هذا الصياد ليس من سكان الجزيرة',['الصياد صادق','الصياد كاذب','الصياد يمزح'],['لو كان صادقًا، هل يقول ذلك؟','ولو كان كاذبًا، هل جملته صادقة أم كاذبة؟','لا الصادق ولا الكاذب يستطيع قولها.'],'الصادق لا يقول عن نفسه إنه كاذب، والكاذب لو قالها لصارت صادقة. إذن المتكلم ليس من الصادقين ولا الكاذبين.'],
 ['أربع حاويات مكدسة فوق بعض. الحمراء فوق الزرقاء مباشرة، والخضراء في الأسفل، والصفراء ليست فوق الحمراء مباشرة. ما الحاوية في الأعلى؟','الحمراء',['الزرقاء','الصفراء','الخضراء'],['الخضراء ثابتة في الأسفل.','الحمراء والزرقاء متلاصقتان.','لو كانت الصفراء في الأعلى لصارت فوق الحمراء مباشرة.'],'الترتيب الوحيد الممكن من الأعلى: الحمراء، الزرقاء، الصفراء، الخضراء.'],
 ['ثلاثة أصدقاء يريدون عبور الخليج بقارب يتسع لشخصين فقط، والقارب لا يعود وحده. ما أقل عدد رحلات؟','ثلاث رحلات',['رحلتان','أربع رحلات','خمس رحلات'],['أحدهم لازم يرجع بالقارب.','اثنان يعبران، ثم واحد يرجع…','ثم يعبر مع الثالث.'],'يعبر اثنان، يرجع أحدهما، ثم يعبر مع الثالث: ثلاث رحلات.'],
 ['قال بائع السمك: «كل أسماكي طازجة إلا اثنتين، وكلها مجمدة إلا اثنتين، وكلها مملحة إلا اثنتين». كم سمكة عنده؟','ثلاث',['ست','اثنتان','تسع'],['جرّب عددًا صغيرًا جدًا.','لو عنده ثلاث: واحدة من كل نوع.','«إلا اثنتين» تعني أن البقية من نوع آخر.'],'عنده ثلاث: طازجة ومجمدة ومملحة. كل جملة تستثني اثنتين من الثلاث.'],
 ['سفينة راسية يتدلى منها سلم حبال، وفوق الماء منه 4 درجات. ارتفع الماء بالمد نصف متر. كم درجة تبقى فوق الماء؟','4 درجات',['درجتان','لا شيء','درجة واحدة'],['فكّر: ماذا يحدث للسفينة مع المد؟','السفينة تطفو.','ترتفع السفينة مع الماء.'],'السفينة تطفو وترتفع مع الماء، فيرتفع السلم معها وتبقى 4 درجات فوق الماء.'],
 ['قاربان، أحدهما يذهب لجزيرة الكنز. قال صاحب القارب (أ): «قارب (ب) يذهب للكنز». وقال صاحب (ب): «واحد منا فقط صادق». كل واحد صادق دائمًا أو كاذب دائمًا. أي قارب تركب؟','القارب (أ)',['القارب (ب)','لا يمكن المعرفة','لا أحد منهما'],['جرّب أن صاحب (ب) صادق.','ثم جرّب أنه كاذب.','في الحالتين، ماذا يحدث لجملة صاحب (أ)؟'],'إن صدق (ب) فواحد فقط صادق، فـ(أ) كاذب. وإن كذب (ب) فهما من نوع واحد، أي كلاهما كاذب. في الحالتين (أ) كاذب، فالكنز ليس مع (ب)، بل مع (أ).'],
 /* المنجم */
 ['ثلاثة عمال في صف داخل النفق. صاحب الخوذة الحمراء خلف صاحب الزرقاء، وصاحب الصفراء أمام الجميع. من في الوسط؟','صاحب الخوذة الزرقاء',['صاحب الحمراء','صاحب الصفراء','لا يمكن المعرفة'],['الصفراء في المقدمة.','بقي مكانان للحمراء والزرقاء.','الحمراء خلف الزرقاء.'],'الصفراء أولًا، ثم الزرقاء، ثم الحمراء.'],
 ['حقيبتان: واحدة فيها ذهب والأخرى حجارة. على الأولى: «الحقيبتان فيهما حجارة». على الثانية: «الذهب في الأولى». الملصقان كلاهما كاذبان. أين الذهب؟','في الحقيبة الثانية',['في الحقيبة الأولى','في الاثنتين','لا ذهب أصلًا'],['ملصق الثانية كاذب.','إذن الذهب ليس في الأولى.','ملصق الأولى كاذب فعلًا لأن إحداهما فيها ذهب.'],'ملصق الثانية كاذب، فالذهب ليس في الأولى، إذن هو في الثانية.'],
 ['أمامك ثلاثة أنفاق: في الأول غاز سام، وفي الثاني صخور تنهار، وفي الثالث أسد لم يأكل منذ سنة. أي نفق أأمن؟','نفق الأسد',['نفق الغاز','نفق الصخور','لا يوجد نفق آمن'],['فكّر في حال الأسد.','لم يأكل منذ سنة…','أسد بلا أكل سنة كاملة لا يعيش.'],'أسد لم يأكل سنة كاملة مات منذ زمن، فنفقه هو الآمن.'],
 ['خمس عربات منجم في صف. الذهب في الأولى، والنحاس في المنتصف، والفحم قبل الحديد مباشرة، والفضة ليست الأخيرة. ما العربة الأخيرة؟','الحديد',['الفضة','الفحم','النحاس'],['المكانان 1 و3 محجوزان.','الفحم والحديد متلاصقان. أين يوجد مكانان متلاصقان فارغان؟','المكانان 4 و5 فقط.'],'الذهب 1، النحاس 3، والفحم والحديد يحتاجان مكانين متتاليين: 4 و5. الفضة 2. الأخيرة: الحديد.'],
 ['سُرق ألماس من المنجم. قال (أ): «(ب) سرقه». قال (ب): «أنا لم أسرق». قال (ج): «أنا لم أسرق». واحد فقط صادق. من السارق؟','(ج)',['(أ)','(ب)','لا أحد'],['جرّب كل متهم وعدّ الجمل الصادقة.','لو كان (ب) السارق: صدق (أ) و(ج).','ابحث عن الحالة التي فيها جملة صادقة واحدة.'],'لو سرق (ج): جملة (أ) كاذبة، و(ب) صادقة، و(ج) كاذبة، أي صادق واحد فقط.'],
 ['الصندوق الأحمر أثقل من الأزرق، والأخضر أخف من الأزرق، والأصفر أثقل من الأحمر. أي صندوق الأخف؟','الأخضر',['الأزرق','الأحمر','الأصفر'],['رتّبها من الأثقل.','الأصفر > الأحمر > الأزرق.','أين الأخضر من الأزرق؟'],'الترتيب: الأصفر ثم الأحمر ثم الأزرق ثم الأخضر.'],
 ['خرج عاملان من المنجم: وجه أحدهما متسخ بالفحم ووجه الآخر نظيف. لا توجد مرآة. من الذي ذهب ليغسل وجهه؟','صاحب الوجه النظيف',['صاحب الوجه المتسخ','الاثنان','لا أحد'],['كل واحد يرى وجه صاحبه فقط.','ماذا يرى صاحب الوجه النظيف؟','يرى وجهًا متسخًا فيظن أن وجهه مثله.'],'صاحب الوجه النظيف رأى صاحبه متسخًا فظن أنه هو أيضًا متسخ وذهب يغتسل، والآخر رأى وجهًا نظيفًا فلم يفعل.'],
 ['معك 3 مفاتيح و3 أبواب، وكل مفتاح يفتح بابًا واحدًا. ما أقل عدد تجارب يضمن أن تعرف مفتاح كل باب؟','ثلاث تجارب',['تجربتان','ست تجارب','تسع تجارب'],['المفتاح الأول: إن فشل في بابين…','…فهو للباب الثالث بدون تجربة.','المفتاح الثاني يحتاج تجربة واحدة فقط.'],'المفتاح الأول يحتاج تجربتين على الأكثر، والثاني تجربة واحدة، والثالث يُعرف بلا تجربة.'],
 /* المرصد */
 ['إذا كان قبل أمس يوم الجمعة، فما اليوم بعد غد؟','الثلاثاء',['الإثنين','الأربعاء','الأحد'],['ابدأ من اليوم.','قبل أمس الجمعة، إذن اليوم…','اليوم الأحد.'],'قبل أمس الجمعة، فاليوم الأحد، وبعد غد الثلاثاء.'],
 ['رصد الفلكي أربعة كواكب بالترتيب: الزهرة أولًا، والمريخ قبل زحل، والمشتري بعد زحل مباشرة. ما الكوكب الأخير؟','المشتري',['زحل','المريخ','الزهرة'],['الزهرة ثابتة في الأول.','زحل والمشتري متلاصقان.','المريخ قبل زحل.'],'الترتيب: الزهرة، المريخ، زحل، المشتري.'],
 ['في المرصد شخصان: واحد صادق دائمًا والآخر كاذب دائمًا. سألت أحدهما: «هل أنت الكاذب؟» بماذا سيجيب؟','سيقول «لا» مهما كان',['سيقول «نعم» مهما كان','الصادق يقول «نعم»','لا يمكن توقع جوابه'],['ماذا يقول الصادق؟','والكاذب يكذب في جوابه.','الاثنان يجيبان نفس الجواب.'],'الصادق يقول «لا» لأنه ليس كاذبًا، والكاذب يقول «لا» لأنه يكذب.'],
 ['قال الفلكي: «إذا كانت السماء صافية فإني أرصد النجوم». الليلة لم يرصد النجوم. ماذا نستنتج؟','السماء لم تكن صافية',['السماء كانت صافية','لا يمكن استنتاج شيء','الفلكي كان متعبًا'],['كلامه قاعدة لا تُكسر.','لو كانت صافية لرصد.','لم يرصد، إذن…'],'لو كانت السماء صافية لرصد حتمًا. بما أنه لم يرصد، فالسماء لم تكن صافية.'],
 ['القاعدة نفسها: «إذا كانت السماء صافية فإني أرصد النجوم». الليلة رصد النجوم. هل كانت السماء صافية بالتأكيد؟','لا يمكن التأكد',['نعم بالتأكيد','لا، كانت غائمة','نعم لأنه رصد'],['القاعدة تقول ماذا يحدث إذا كانت صافية.','هل تمنعه من الرصد في غير ذلك؟','قد يرصد لسبب آخر.'],'القاعدة لا تمنعه من الرصد والسماء غير صافية، فرصده لا يثبت صفاء السماء.'],
 ['نجلاء أكبر من سلمى، وسلمى أكبر من هيا، ونوف أصغر من هيا. من الثانية في العمر بدءًا من الأكبر؟','سلمى',['هيا','نجلاء','نوف'],['ابدأ بالأكبر.','نجلاء > سلمى > هيا.','نوف في الآخر.'],'الترتيب: نجلاء، سلمى، هيا، نوف.'],
 ['ثلاثة يقفون في صف، كل واحد يرى فقط من أمامه. هناك قبعتان بيضاوان وثلاث سوداء، ولبس كل واحد قبعة. سُئل الأخير: هل تعرف لون قبعتك؟ قال: لا. ثم الأوسط: لا. فقال الأول (الذي لا يرى أحدًا): أعرف! ما لون قبعته؟','سوداء',['بيضاء','لا يمكن المعرفة','رمادية'],['متى يعرف الأخير لونه؟ لو رأى قبعتين بيضاوين.','قال لا، إذن ليست القبعتان أمامه بيضاوين.','لو كانت قبعة الأول بيضاء لعرف الأوسط أن قبعته سوداء.'],'الأخير لم يرَ قبعتين بيضاوين. فلو كانت قبعة الأول بيضاء لعرف الأوسط أن قبعته سوداء. الأوسط لم يعرف، إذن قبعة الأول سوداء.'],
 ['سهم يشير إلى الشمال. أدرته ربع لفة مع عقارب الساعة، ثم نصف لفة عكسها. إلى أين يشير الآن؟','الغرب',['الشرق','الجنوب','الشمال'],['ربع لفة مع العقارب من الشمال…','يصير شرقًا.','نصف لفة تقلب الاتجاه.'],'من الشمال ربع لفة مع العقارب إلى الشرق، ثم نصف لفة تقلبه إلى الغرب.'],
 /* القطار */
 ['قطار كهربائي يسير شمالًا والريح تهب نحو الجنوب. إلى أين يذهب دخانه؟','لا يوجد دخان',['نحو الجنوب','نحو الشمال','للأعلى'],['انتبه لنوع القطار.','كهربائي…','هل للقطار الكهربائي دخان؟'],'القطار الكهربائي لا يخرج منه دخان أصلًا.'],
 ['في مقصورة مقعدان مقابل مقعدين: ريم مقابل دانة، وسارة بجانب ريم، ولمى هي الرابعة. من بجانب دانة؟','لمى',['سارة','ريم','لا أحد'],['ارسم المقعدين المتقابلين.','ريم وسارة في جهة.','دانة في الجهة الأخرى ومعها…'],'ريم وسارة في جهة، فدانة ولمى في الجهة المقابلة.'],
 ['يمر القطار بأربع محطات: الرياض أولًا، والدمام آخرًا، والأحساء قبل الخبر. ما المحطة الثالثة؟','الخبر',['الأحساء','الدمام','الرياض'],['الأولى والأخيرة معروفتان.','بقي مكانان.','الأحساء قبل الخبر.'],'الرياض، ثم الأحساء، ثم الخبر، ثم الدمام.'],
 ['محصّلان كل منهما صادق دائمًا أو كاذب دائمًا. قال (أ): «(ب) صادق». وقال (ب): «أنا و(أ) من نوعين مختلفين». ما نوعهما؟','كلاهما كاذب',['كلاهما صادق','(أ) صادق و(ب) كاذب','(أ) كاذب و(ب) صادق'],['جرّب أن (أ) صادق.','عندها (ب) صادق أيضًا… فهل جملة (ب) صحيحة؟','الحالة الأولى متناقضة.'],'لو صدق (أ) لصدق (ب)، لكن جملة (ب) تقول إنهما مختلفان: تناقض. إذن (أ) كاذب و(ب) كاذب، وجملة (ب) فعلًا خاطئة لأنهما من نوع واحد.'],
 ['قطاران على سكة واحدة متجهان نحو بعضهما بنفس السرعة، ومع ذلك لم يصطدما. كيف؟','مرّا في وقتين مختلفين',['أحدهما توقف فجأة','قفز أحدهما فوق الآخر','السكة دائرية'],['اللغز لم يذكر الوقت.','«متجهان نحو بعضهما» لا تعني في اللحظة نفسها.','واحد صباحًا وواحد مساءً.'],'اللغز لم يقل إنهما على السكة في الوقت نفسه؛ مرّ أحدهما قبل الآخر.'],
 ['في القطار 3 عربات: المطعم ليس في الأمام، وعربة النوم بين المطعم وعربة الركاب. ما العربة الأمامية؟','عربة الركاب',['عربة المطعم','عربة النوم','لا يمكن المعرفة'],['عربة النوم في الوسط.','المطعم ليس أولًا…','فهو الأخير.'],'النوم في الوسط، والمطعم ليس في الأمام فهو في الخلف، فالأمام لعربة الركاب.'],
 ['رأيت ساعة المحطة في المرآة، وبدت كأنها تشير إلى التاسعة تمامًا. كم الساعة الحقيقية؟','الثالثة',['التاسعة','السادسة','الثانية عشرة'],['المرآة تقلب اليمين واليسار.','عقرب الساعات في المرآة يشير لليسار.','في الحقيقة يشير لليمين.'],'المرآة تعكس الاتجاه الأفقي: عقرب الساعات الذي يبدو عند 9 هو فعلًا عند 3.'],
 ['اشترى خالد تذكرة ذهاب فقط، ورجع في اليوم نفسه بالقطار نفسه دون تذكرة ثانية، ولم يخالف أي قانون. كيف؟','خالد هو سائق القطار',['التذكرة صالحة للعودة','سافر مجانًا لأنه طفل','رجع ماشيًا'],['ليس كل من في القطار راكبًا.','من لا يحتاج تذكرة؟','من يقود القطار؟'],'خالد سائق القطار، فرجع بعمله دون تذكرة.'],
 /* المكتبة */
 ['خمسة كتب على رف من اليسار لليمين: الأزرق في أقصى اليسار، والأحمر في الوسط، والأخضر بجانب الأحمر من اليمين، والأصفر ليس بجانب الأزرق. أين الكتاب الأبيض؟','الثاني من اليسار',['الرابع من اليسار','في أقصى اليمين','في الوسط'],['المواقع 1 و3 و4 معروفة.','بقي 2 و5.','الأصفر ليس بجانب الأزرق، فلا يكون في 2.'],'الأزرق 1، الأحمر 3، الأخضر 4، الأصفر 5 (لأنه لا يجاور الأزرق)، فالأبيض في 2.'],
 ['ثلاثة مجلدات إنجليزية مرصوصة على رف من اليسار لليمين (1، 2، 3) وظهورها للخارج. دودة بدأت من أول صفحة في المجلد 1 وأكلت حتى آخر صفحة في المجلد 3. ماذا أكلت؟','المجلد 2 مع غلافين فقط',['المجلدات الثلاثة كاملة','المجلد 1 و2 فقط','المجلد 3 فقط'],['تخيّل كتابًا إنجليزيًا على الرف وظهره لك.','أول صفحة في المجلد 1 تكون في جهته اليمنى.','وآخر صفحة في المجلد 3 تكون في جهته اليسرى.'],'أول صفحة من المجلد 1 ملاصقة للمجلد 2، وآخر صفحة من المجلد 3 ملاصقة للمجلد 2. فالدودة أكلت غلاف المجلد 1، والمجلد 2 كله، وغلاف المجلد 3.'],
 ['قالت أمينة المكتبة: «كل كتب هذا الرف روايات». تبيّن أن كلامها خطأ. ماذا نستنتج بالتأكيد؟','كتاب واحد على الأقل ليس رواية',['لا توجد أي رواية','كل الكتب ليست روايات','نصف الكتب روايات'],['عكس «كل الكتب روايات» ليس «لا شيء روايات».','يكفي كتاب واحد ليكسر «كل».','ما الحد الأدنى المؤكد؟'],'يكفي كتاب واحد غير رواية لتصبح جملتها خاطئة؛ لا نعرف أكثر من ذلك.'],
 ['كل القرّاء صبورون، وبعض الصبورين رياضيون. هل بعض القراء رياضيون بالتأكيد؟','لا يمكن التأكد',['نعم بالتأكيد','لا، مستحيل','كل القراء رياضيون'],['ارسم دائرة القراء داخل دائرة الصبورين.','الرياضيون يقطعون دائرة الصبورين… لكن أين؟','قد يكونون خارج دائرة القراء تمامًا.'],'الرياضيون الصبورون قد يكونون من غير القراء، فلا نستطيع الجزم.'],
 ['كل كتب الرف العلوي قديمة، وكل الكتب القديمة غالية. ماذا نعرف عن كتب الرف العلوي؟','كلها غالية',['بعضها غالٍ','ليست غالية','لا نعرف شيئًا'],['الرف العلوي داخل «القديمة».','و«القديمة» داخل «الغالية».','الدائرة داخل دائرة داخل دائرة.'],'كتب الرف العلوي قديمة، وكل قديم غالٍ، إذن كلها غالية.'],
 ['أربعة طلاب في المكتبة، كل واحد يقرأ موضوعًا مختلفًا: تاريخ، علوم، شعر، رحلات. علي لا يقرأ الشعر ولا العلوم، وسعود يقرأ الرحلات، ومازن لا يقرأ الشعر. ماذا يقرأ يوسف؟','الشعر',['التاريخ','العلوم','الرحلات'],['سعود أخذ الرحلات.','علي لا شعر ولا علوم، فماذا بقي له؟','علي التاريخ، ومازن لا يقرأ الشعر…'],'سعود: رحلات. علي: تاريخ. مازن ليس شعرًا، فهو علوم. يبقى الشعر ليوسف.'],
 ['له أوراق وليس شجرة، وله ظهر وليس إنسانًا، ويحكي لك دون أن يتكلم. ما هو؟','الكتاب',['الدفتر الفارغ','النخلة','الرسالة'],['تجده كثيرًا في المكان الذي نحن فيه.','ظهره على الرف.','يحكي قصة.'],'الكتاب له أوراق وظهر (كعب)، ويحكي دون صوت.'],
 ['ثلاث خزائن، في واحدة منها مخطوطة نادرة. على الأولى: «المخطوطة ليست هنا». على الثانية: «المخطوطة ليست هنا». على الثالثة: «المخطوطة في الثانية». ملصق واحد فقط صادق. أين المخطوطة؟','في الخزانة الأولى',['في الثانية','في الثالثة','ليست في أي منها'],['جرّب كل خزانة وعدّ الملصقات الصادقة.','لو كانت في الثانية: يصدق ملصقان.','ابحث عن الحالة ذات الملصق الصادق الوحيد.'],'لو كانت في الأولى: ملصق الأولى كاذب، والثانية صادق، والثالثة كاذب، أي صادق واحد فقط.']);

/* ================= v23: generators for 10 more puzzle types (pure, verified) ================= */
const D4=[[0,-1],[1,0],[0,1],[-1,0]];
const inb=(x,y,w,h)=>x>=0&&y>=0&&x<w&&y<h;

/* ---- queens: one per row, column and colour region, none touching ---- */
/* ---- laser & mirrors: '/'=0 '\'=1 ---- */
const lzRef=(m,dx,dy)=>m===0?[-dy,-dx]:[dy,dx];
function lzTrace(P,ori){const{w,h}=P;let x=-1,y=P.sy,dx=1,dy=0;const path=[[x,y]],seen=new Set();
  for(let k=0;k<400;k++){x+=dx;y+=dy;if(!inb(x,y,w,h)){path.push([x,y]);return{path,out:[x,y]}}path.push([x,y]);const key=x+','+y+','+dx+','+dy;if(seen.has(key))return{path,out:null};seen.add(key);const mi=P.mir.findIndex(m=>m.x===x&&m.y===y);if(mi>=0)[dx,dy]=lzRef(ori[mi],dx,dy)}return{path,out:null}}
function lzMake(lv){const w=[5,5,6,6,7,7,8,8][lv-1],h=w,turnsMin=[2,3,3,4,5,5,6,7][lv-1],decoy=[1,2,3,4,5,6,7,8][lv-1],gemN=[1,1,2,2,2,3,3,3][lv-1];
  for(let t=0;t<2000;t++){const sy=rnd(h);let x=-1,y=sy,dx=1,dy=0;const used=new Set(),mir=[],cells=[];let ok=false;
    for(let k=0;k<200;k++){x+=dx;y+=dy;if(!inb(x,y,w,h)){ok=true;break}const key=x+','+y;if(used.has(key))break;used.add(key);
      if(Math.random()<.38&&k>0){const opts=[[-dy,-dx,0],[dy,dx,1]].filter(([ndx,ndy])=>{const nx=x+ndx,ny=y+ndy;return!used.has(nx+','+ny)});if(opts.length){const[ndx,ndy,m]=pick(opts);mir.push({x,y,m});dx=ndx;dy=ndy;continue}}cells.push([x,y])}
    if(!ok||mir.length<turnsMin||cells.length<gemN+2)continue;
    const gems=shuffle(cells.slice()).slice(0,gemN).map(([a,b])=>({x:a,y:b}));const free=[];for(let a=0;a<w;a++)for(let b=0;b<h;b++)if(!used.has(a+','+b))free.push([a,b]);
    shuffle(free).slice(0,decoy).forEach(([a,b])=>mir.push({x:a,y:b,m:rnd(2),decoy:1}));
    const sol=mir.map(m=>m.m),P={w,h,sy,mir,gems,sol};P.out=lzTrace(P,sol).out;let ori=sol.map(()=>rnd(2));if(lzWin(P,ori))ori[0]^=1;P.ori=ori;return P}
  return lzMake(1)}
function lzWin(P,ori){const r=lzTrace(P,ori);if(!r.out||r.out[0]!==P.out[0]||r.out[1]!==P.out[1])return false;return P.gems.every(g=>r.path.some(([a,b])=>a===g.x&&b===g.y))}

/* ---- keys & doors in a maze ---- */
/* ---- sokoban: built by pulling boxes backwards from the goals, then solved forwards ---- */
function skReach(P,boxes,p){const{w,h,wall}=P,seen=new Set([p]),q=[p],B=new Set(boxes);while(q.length){const c=q.shift(),x=c%w,y=c/w|0;for(const[dx,dy]of D4){const a=x+dx,b=y+dy,m=b*w+a;if(!inb(a,b,w,h)||wall[m]||B.has(m)||seen.has(m))continue;seen.add(m);q.push(m)}}return seen}
function skSolve(P,boxes0,p0,cap=60000){const{w,h,wall,goals}=P,G=new Set(goals),key=(bx,pp)=>{const r=skReach(P,bx,pp);return bx.slice().sort((a,b)=>a-b).join(',')+'|'+Math.min(...r)};
  const dead=new Set();for(let c=0;c<w*h;c++){if(wall[c]||G.has(c))continue;const x=c%w,y=c/w|0,W=(a,b)=>!inb(a,b,w,h)||wall[b*w+a];if((W(x-1,y)||W(x+1,y))&&(W(x,y-1)||W(x,y+1)))dead.add(c)}
  const s0={bx:boxes0.slice(),p:p0},par=new Map([[key(s0.bx,s0.p),null]]);let q=[s0];
  while(q.length){const nq=[];for(const s of q){if(s.bx.every(b=>G.has(b))){const out=[];let k=key(s.bx,s.p);while(par.get(k)){const e=par.get(k);out.unshift(e.mv);k=e.from}return out}
    const R=skReach(P,s.bx,s.p),B=new Set(s.bx);
    s.bx.forEach((b,i)=>{const x=b%w,y=b/w|0;D4.forEach(([dx,dy],d)=>{const from=(y-dy)*w+(x-dx),to=(y+dy)*w+(x+dx);if(!inb(x-dx,y-dy,w,h)||!inb(x+dx,y+dy,w,h))return;if(!R.has(from)||wall[to]||B.has(to)||dead.has(to))return;const nb=s.bx.slice();nb[i]=to;const k=key(nb,b);if(par.has(k))return;par.set(k,{from:key(s.bx,s.p),mv:[b,d]});nq.push({bx:nb,p:b})})});if(par.size>cap)return null}q=nq}return null}
function skMake(lv){const T0=Date.now();let best=null;const[w,h,nb,minP,steps]=[[6,6,1,3,40],[6,6,2,4,60],[7,6,2,6,90],[7,7,2,8,120],[7,7,3,8,150],[8,7,3,10,180],[8,8,3,12,220],[8,8,4,13,260]][lv-1];
  for(let t=0;t<200;t++){const wall=new Array(w*h).fill(false);for(let x=0;x<w;x++){wall[x]=wall[(h-1)*w+x]=true}for(let y=0;y<h;y++){wall[y*w]=wall[y*w+w-1]=true}
    for(let k=0;k<Math.floor(w*h/9);k++){const c=(1+rnd(h-2))*w+1+rnd(w-2);wall[c]=true}
    const floor=[];for(let c=0;c<w*h;c++)if(!wall[c])floor.push(c);if(floor.length<nb+6)continue;
    const P={w,h,wall};const all=skReach(P,[],floor[0]);if(all.size!==floor.length)continue;
    const goals=shuffle(floor.slice()).slice(0,nb);let bx=goals.slice(),p=pick(floor.filter(c=>!goals.includes(c)));
    for(let k=0;k<steps;k++){const x=p%w,y=p/w|0,[dx,dy]=pick(D4),a=x+dx,b=y+dy,m=b*w+a;if(wall[m]||bx.includes(m))continue;const back=(y-dy)*w+(x-dx),bi=bx.indexOf(back);
      if(bi>=0&&Math.random()<.75){bx[bi]=p}p=m}
    if(bx.some(b=>goals.includes(b)))continue;P.goals=goals;const sol=skSolve(P,bx,p,lv>=6?40000:60000);if(!sol)continue;const cand={...P,boxes:bx,player:p,min:sol.length};if(sol.length>=minP)return cand;if(!best||cand.min>best.min)best=cand;if(best&&best.min>=2&&Date.now()-T0>1200)return best}
  return best||skMake(Math.max(1,lv-1))}

/* ---- shape sudoku (4x4 and 6x6) ---- */
function sdBox(n){return n===4?[2,2]:[2,3]}
function sdOK(g,n,r,c,v){const[bh,bw]=sdBox(n);for(let i=0;i<n;i++){if(g[r*n+i]===v||g[i*n+c]===v)return false}const r0=r-r%bh,c0=c-c%bw;for(let i=0;i<bh;i++)for(let j=0;j<bw;j++)if(g[(r0+i)*n+c0+j]===v)return false;return true}
function sdCount(g0,n,lim=2){const g=g0.slice();let cnt=0;const rec=()=>{if(cnt>=lim)return;let best=-1,bc=null;for(let i=0;i<n*n;i++){if(g[i]>=0)continue;const c=[];for(let v=0;v<n;v++)if(sdOK(g,n,i/n|0,i%n,v))c.push(v);if(!c.length)return;if(!bc||c.length<bc.length){best=i;bc=c}}if(best<0){cnt++;return}for(const v of bc){g[best]=v;rec();g[best]=-1}};rec();return cnt}
function sdMake(lv){const n=lv<=2?4:6,keep=[8,6,20,18,16,15,14,13][lv-1];const g=new Array(n*n).fill(-1);
  const fill=i=>{if(i===n*n)return true;for(const v of shuffle([...Array(n).keys()]))if(sdOK(g,n,i/n|0,i%n,v)){g[i]=v;if(fill(i+1))return true;g[i]=-1}return false};fill(0);const sol=g.slice();
  const puz=sol.slice();for(const i of shuffle([...Array(n*n).keys()])){if(puz.filter(v=>v>=0).length<=keep)break;const v=puz[i];puz[i]=-1;if(sdCount(puz,n)!==1)puz[i]=v}return{n,sol,puz}}

/* ---- flow: a random Hamiltonian path (backbite moves) cut into coloured segments ---- */
function flMake(lv){const n=[5,5,6,6,7,7,8,8][lv-1],k=[4,5,5,6,6,7,8,9][lv-1];
  for(let t=0;t<200;t++){let p=[];for(let y=0;y<n;y++)for(let x=0;x<n;x++)p.push(y*n+(y%2?n-1-x:x));
    for(let it=0;it<n*n*30;it++){if(Math.random()<.5)p.reverse();const e=p[0],x=e%n,y=e/n|0,nb=D4.map(([dx,dy])=>[x+dx,y+dy]).filter(([a,b])=>inb(a,b,n,n)).map(([a,b])=>b*n+a).filter(v=>v!==p[1]);if(!nb.length)continue;const i=p.indexOf(pick(nb));p=p.slice(0,i).reverse().concat(p.slice(i))}
    const cuts=new Set();let tries=0;while(cuts.size<k-1&&tries++<500){const c=3+rnd(p.length-5);if([...cuts].every(q=>Math.abs(q-c)>=3)&&c>=3&&p.length-c>=3)cuts.add(c)}if(cuts.size<k-1)continue;
    const cs=[0,...[...cuts].sort((a,b)=>a-b),p.length],segs=[];for(let i=0;i<k;i++)segs.push(p.slice(cs[i],cs[i+1]));
    /* reject segments that are trivially straight-adjacent endpoints */
    if(segs.some(s=>{const a=s[0],b=s[s.length-1];return Math.abs(a%n-b%n)+Math.abs((a/n|0)-(b/n|0))===1}))continue;
    return{n,segs,ends:segs.map(s=>[s[0],s[s.length-1]])}}
  return flMake(Math.max(1,lv-1))}

/* ---- sliding picture ---- */
/* ---- block tangram: fill the outline with polyomino pieces ---- */
const tgNorm=cells=>{const mx=Math.min(...cells.map(c=>c[0])),my=Math.min(...cells.map(c=>c[1]));return cells.map(([x,y])=>[x-mx,y-my]).sort((a,b)=>a[1]-b[1]||a[0]-b[0])};
const tgRot=cells=>tgNorm(cells.map(([x,y])=>[-y,x]));const tgFlip=cells=>tgNorm(cells.map(([x,y])=>[-x,y]));
function tgMake(lv){const[n,np]=[[5,3],[5,4],[6,4],[6,5],[6,6],[7,6],[7,7],[7,8]][lv-1];
  for(let t=0;t<400;t++){const sizes=[...Array(np)].map(()=>3+rnd(lv<=2?2:3)),S=sizes.reduce((a,b)=>a+b);if(S>n*n-2)continue;
    const reg=new Set([Math.floor(n/2)*n+Math.floor(n/2)]);while(reg.size<S){const c=pick([...reg]),x=c%n,y=c/n|0,[dx,dy]=pick(D4);if(inb(x+dx,y+dy,n,n))reg.add((y+dy)*n+x+dx)}
    const own=new Map(),pieces=[];let ok=true;
    for(let i=0;i<np&&ok;i++){const free=[...reg].filter(c=>!own.has(c));const start=free.sort((a,b)=>a-b)[0],cells=[start];own.set(start,i);
      while(cells.length<sizes[i]){const opts=[];cells.forEach(c=>{const x=c%n,y=c/n|0;D4.forEach(([dx,dy])=>{const a=x+dx,b=y+dy,m=b*n+a;if(inb(a,b,n,n)&&reg.has(m)&&!own.has(m))opts.push(m)})});if(!opts.length){ok=false;break}const m=pick(opts);own.set(m,i);cells.push(m)}
      pieces.push(cells)}
    if(!ok||own.size!==reg.size)continue;
    return{n,reg:[...reg],pieces:pieces.map(cs=>({sol:cs,shape:tgNorm(cs.map(c=>[c%n,c/n|0]))}))}}
  return tgMake(Math.max(1,lv-1))}

/* ---- tents & trees ---- */
function tnSolve(P,lim=2){const{n,trees,rows,cols}=P,T=new Set(trees),sols=new Set();let nodes=0;const tent=new Set(),rc=new Array(n).fill(0),cc=new Array(n).fill(0);
  const ok=c=>{const x=c%n,y=c/n|0;if(T.has(c)||tent.has(c))return false;if(rc[y]>=rows[y]||cc[x]>=cols[x])return false;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;if(tent.has((y+dy)*n+x+dx)&&inb(x+dx,y+dy,n,n))return false}return true};
  const ord=trees.slice();const rec=i=>{if(sols.size>=lim||++nodes>400000)return;if(i===ord.length){if(rc.every((v,k)=>v===rows[k])&&cc.every((v,k)=>v===cols[k]))sols.add([...tent].sort((a,b)=>a-b).join());return}
    for(let k=0;k<n;k++){let need=rows[k]-rc[k];if(need<0)return}
    const t=ord[i],x=t%n,y=t/n|0;for(const[dx,dy]of D4){const a=x+dx,b=y+dy;if(!inb(a,b,n,n))continue;const c=b*n+a;if(!ok(c))continue;tent.add(c);rc[b]++;cc[a]++;rec(i+1);tent.delete(c);rc[b]--;cc[a]--}};rec(0);return{cnt:nodes>400000?99:sols.size,first:[...sols][0]}}
function tnMake(lv){const n=[5,6,6,7,7,8,8,9][lv-1];
  for(let t=0;t<300;t++){const tents=new Set(),trees=[];const target=Math.round(n*n/5);for(let k=0;k<200&&tents.size<target;k++){const c=rnd(n*n),x=c%n,y=c/n|0;if(tents.has(c)||trees.includes(c))continue;let bad=false;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(tents.has((y+dy)*n+x+dx)&&inb(x+dx,y+dy,n,n))bad=true;if(bad)continue;
      const opts=D4.map(([dx,dy])=>[x+dx,y+dy]).filter(([a,b])=>inb(a,b,n,n)&&!tents.has(b*n+a)&&!trees.includes(b*n+a)).map(([a,b])=>b*n+a);if(!opts.length)continue;tents.add(c);trees.push(pick(opts))}
    if(trees.some(c=>tents.has(c)))continue;const rows=new Array(n).fill(0),cols=new Array(n).fill(0);tents.forEach(c=>{rows[c/n|0]++;cols[c%n]++});const P={n,trees,rows,cols,sol:[...tents]};
    if(tnSolve(P).cnt===1)return P}
  return tnMake(Math.max(1,lv-1))}

/* ---- light up (akari): -1 white, 5 plain wall, 0..4 numbered wall ---- */
/* ================= v23: UIs for the 10 new puzzle types ================= */
const QCOL=['#F2A7A0','#9EC5F0','#B5DE9B','#F3D488','#CDB2EE','#F6B985','#97D9CF','#E9A6CF','#C9C79A'];
const gridBtns=(n,m,fn)=>[...Array(n*m)].map((_,i)=>fn(i)).join('');
const rasterBoardPad=()=>`<div class="mzpad ltr pzpad">${[['ArrowUp','↑','أعلى'],['ArrowLeft','←','يسار'],['ArrowDown','↓','أسفل'],['ArrowRight','→','يمين']].map(([key,icon,label])=>`<button data-d="${key}" aria-label="${label}">${icon}</button>`).join('')}</div>`;
const DK={ArrowUp:0,ArrowRight:1,ArrowDown:2,ArrowLeft:3};
function bindArrows(step){api0Pad(step);keyH=e=>{const d=DK[e.key];if(d!=null){e.preventDefault();step(d)}}}
function api0Pad(step){document.querySelectorAll('.pzpad button').forEach(b=>b.onclick=()=>step(DK[b.dataset.d]))}

/* ---------- الملكات ---------- */
/* ---------- الليزر والمرايا ---------- */


/* ---------- المفتاح والأبواب ---------- */
/* ---------- صناديق المخزن ---------- */


/* ---------- سودوكو الأشكال ---------- */
const SDS=[['c','#FF5F7A'],['s','#3FD0E8'],['t','#8BE36A'],['d','#FFD45A'],['h','#B48CFF'],['x','#FF8A3D']];
const sdIco=(v,sz=26)=>v<0?'':`<svg viewBox="-20 -20 40 40" width="${sz}" height="${sz}">${SHP[SDS[v][0]](0,0,14,SDS[v][1])}</svg>`;


/* ---------- وصّل الألوان ---------- */
const FCOL=['#FF5F7A','#3FD0E8','#8BE36A','#FFD45A','#B48CFF','#FF8A3D','#5EE6C0','#FF8FD1','#7DA2FF'];


/* ---------- الصورة المنزلقة ---------- */
/* ---------- تانغرام المربعات ---------- */


/* ---------- الخيام والأشجار ---------- */


/* ---------- أنوار القصر ---------- */
/* ---------- registry ---------- */

Object.assign(I,{
 });

/* ================= v23: hand-drawn look + drawn chapter maps ================= */
const applyLook=()=>{const l=S.st.look||'classic',r=document.documentElement;if(S.st.skbg)r.dataset.skbg=S.st.skbg;else delete r.dataset.skbg;if(l!=='sketch'){delete r.dataset.look;return}r.dataset.look='sketch';if(!document.getElementById('skfonts')){const k=document.createElement('link');k.id='skfonts';k.rel='stylesheet';k.href='https://fonts.googleapis.com/css2?family=Lemonada:wght@400;600;700&family=Reem+Kufi+Fun:wght@500;700&display=swap';document.head.appendChild(k)}};
applyLook();

/* tiny seeded sketch pen */
let SKS=7;const skR=()=>{SKS=(SKS*16807)%2147483647;return(SKS-1)/2147483646},skJ=a=>(skR()-.5)*2*a;
function skLine(x1,y1,x2,y2,a=1.4){let d='';for(let p=0;p<2;p++){const mx=(x1+x2)/2+skJ(a*1.3),my=(y1+y2)/2+skJ(a*1.3);d+=`M${(x1+skJ(a)).toFixed(1)} ${(y1+skJ(a)).toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${(x2+skJ(a)).toFixed(1)} ${(y2+skJ(a)).toFixed(1)}`}return d}
function skEll(cx,cy,rx,ry,a=1.3){let d='';for(let p=0;p<2;p++){const st=skR()*6.28,n=16;for(let i=0;i<=n+2;i++){const t=st+i/n*6.6;d+=(i?'L':'M')+(cx+(rx+skJ(a))*Math.cos(t)).toFixed(1)+' '+(cy+(ry+skJ(a))*Math.sin(t)).toFixed(1)}}return d}
function skBlob(cx,cy,r){let d='';for(let i=0;i<=10;i++){const t=i/10*6.283,rr=r*(.85+skR()*.3);d+=(i?'L':'M')+(cx+rr*Math.cos(t)).toFixed(1)+' '+(cy+rr*Math.sin(t)*.9).toFixed(1)}return d+'Z'}
const skW=(d,c,o=.32)=>`<path d="${d}" style="fill:${c};fill-opacity:${o}" stroke="none"/>`;
const CH_EMO=['🏡🌴🐐','🏝️🌊🐚','🏙️🚦🏢','🏰👑🗝️','⚓⛵🐟','⛏️💎🪨','🔭⭐🌙','🚂🛤️🧳','📚🕯️📜'];
const CH_COL=['#8CCB72','#3FD0E8','#B48CFF','#FFD45A','#7DA2FF','#C9A06A','#9FB6F0','#FF8A3D','#E58CFF'];
const skP=(d,c='var(--ink)',w=1.8,x='')=>`<path d="${d}" fill="none" style="stroke:${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;

let PZ_CH_SEL=null;
function pzCurCh(){if(PZ_CH_SEL!=null)return PZ_CH_SEL;const i=ridNext();return Math.min(RID_CH.length-1,Math.floor(i/RID_PER))}
function pzNodes(ch){SKS=101+ch*37;const base=[[55,262],[160,250],[262,228],[228,172],[122,160],[48,112],[140,66],[255,40]];return base.map(([x,y])=>[x+skJ(14),y+skJ(8)])}
function pzMapHTML(){const ch=pzCurCh(),p=pzState(),un=ridUnlocked(ch),nodes=pzNodes(ch),first=ch*RID_PER,cur=[...Array(RID_PER).keys()].find(k=>!p.rid[first+k]),solved=[...Array(RID_PER).keys()].filter(k=>p.rid[first+k]).length;
  SKS=900+ch*11;let g='';
  g+=skW(skBlob(70,215,58),CH_COL[ch],.22)+skW(skBlob(250,110,52),CH_COL[(ch+3)%9],.18);
  const emo=[...CH_EMO[ch]];const deco=[[285,280],[30,175],[290,150],[200,110],[40,40],[190,15],[95,220],[300,60]];deco.forEach(([x,y],i)=>{g+=`<text x="${x}" y="${y}" font-size="${16+skR()*8|0}" text-anchor="middle" style="opacity:.85">${emo[i%emo.length]}</text>`});
  let d='';for(let i=0;i<nodes.length-1;i++){const[a,b]=nodes[i],[c,e]=nodes[i+1];d+=`M${a.toFixed(1)} ${b.toFixed(1)}Q${((a+c)/2+skJ(26)).toFixed(1)} ${((b+e)/2+skJ(16)).toFixed(1)} ${c.toFixed(1)} ${e.toFixed(1)}`}
  g+=skP(d,'var(--ink)',2,'stroke-dasharray="2 7" opacity=".8"');
  nodes.forEach(([x,y],k)=>{const s=p.rid[first+k],c=un&&k===cur;if(s)g+=skW(skBlob(x,y,17),'#F3D488',.75);if(c)g+=`<g class="pulse">${skW(skBlob(x,y,21),'#FF5F7A',.35)}${skP(skEll(x,y,19,19),'#FF5F7A',2.4)}</g>`;g+=skP(skEll(x,y,15,15),'var(--ink)',1.9)});
  g+=skP(skLine(240,292,300,292,1)+skLine(296,286,302,292,.5)+skLine(296,298,302,292,.5),'var(--ink)',1.4);
  const btns=nodes.map(([x,y],k)=>{const i=first+k,s=p.rid[i],can=un&&i<RIDDLES.length;return`<button class="pznode" style="left:${x/3.2}%;top:${y/3}%" data-rid="${i}" ${can?'':'disabled'} aria-label="لغز ${i+1}${s?' محلول':''}">${s?'✓':can?(i+1):'🔒'}</button>`}).join('');
  return`<section class="gsec"><div class="sec-h"><h2>القصة</h2><span>${Object.keys(p.rid).length} من ${RIDDLES.length} لغزًا</span></div>
   <div class="pzchips" id="pzchips">${RID_CH.map((nm,i)=>`<button class="${i===ch?'on':''}" data-ch="${i}">${i+1}. ${nm}${ridUnlocked(i)?'':' 🔒'}</button>`).join('')}</div>
   <div class="card pzmap"><div class="pzmapnav"><button id="pzchp" ${ch?'':'disabled'} aria-label="الفصل السابق">›</button><div style="text-align:center"><b>الفصل ${ch+1}: ${RID_CH[ch]}</b><small>${un?`حللت ${solved} من ${RID_PER}`:'🔒 حل 5 ألغاز من الفصل السابق ليُفتح'}</small></div><button id="pzchn" ${ch<RID_CH.length-1?'':'disabled'} aria-label="الفصل التالي">‹</button></div>
   <div style="position:relative"><svg class="mapsv" viewBox="0 0 320 300" aria-hidden="true">${g}</svg>${btns}${un?'':'<div class="pzmaplock">هذا الحي مقفل.<br>حل 5 ألغاز من الفصل السابق ليُفتح.</div>'}</div></div></section>`}
function pzMapBind(){const v=$('#v-puz');v.querySelectorAll('[data-ch]').forEach(b=>b.onclick=()=>{PZ_CH_SEL=+b.dataset.ch;renderPuz()});
  const pv=$('#pzchp'),nx=$('#pzchn');if(pv)pv.onclick=()=>{PZ_CH_SEL=Math.max(0,pzCurCh()-1);renderPuz()};if(nx)nx.onclick=()=>{PZ_CH_SEL=Math.min(RID_CH.length-1,pzCurCh()+1);renderPuz()}}
function pzStamp(txt){const s=document.createElement('div');s.className='pzstamp';s.textContent=txt;document.body.appendChild(s);setTimeout(()=>s.remove(),1150)}


/* ================= v24: watercolour paintings for every puzzle and chapter (painted once on canvas, cached) ================= */
const ARTV='a3',ART={},ART_W=420,ART_H=300,INKC='#3A2E28';
const ARTC={ochre:'#E2A93B',terra:'#D2694B',rose:'#E48C8C',sage:'#86AE6E',moss:'#5E8B4E',teal:'#4E9E99',sky:'#7FB3D8',indigo:'#3F5E96',plum:'#8E5F8E',sand:'#E8CF9E',wood:'#9A6A42',stone:'#9C9C94',cream:'#F6EEDC',night:'#2C3B5E',red:'#C9493B',gold:'#F0C25A',white:'#FBF7EE'};
function artRng(key){let h=2166136261;for(const ch of key)h=Math.imul(h^ch.charCodeAt(0),16777619);let a=h>>>0||1;return()=>{a=(a*16807)%2147483647;return(a-1)/2147483646}}
let ARTGRAIN=null;
function artGrain(){if(ARTGRAIN)return ARTGRAIN;const c=document.createElement('canvas');c.width=c.height=160;const x=c.getContext('2d'),d=x.createImageData(160,160);for(let i=0;i<d.data.length;i+=4){const v=Math.random()*255|0;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=Math.random()<.5?18:0}x.putImageData(d,0,0);return ARTGRAIN=c}
function artBrush(ctx,R){
  const org=(pts,amp)=>{const o=[];for(let i=0;i<pts.length;i++){const[a,b]=pts[i],[c,d]=pts[(i+1)%pts.length];for(let k=0;k<3;k++){const t=k/3;o.push([a+(c-a)*t+(R()-.5)*amp,b+(d-b)*t+(R()-.5)*amp])}}return o};
  const path=(p,close=true)=>{ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));if(close)ctx.closePath()};
  const B={R,ctx,
    wc(pts,col,{amp=5,layers=5,a=.17,edge=.32}={}){ctx.save();ctx.fillStyle=col;for(let i=0;i<layers;i++){ctx.globalAlpha=a;path(org(pts,amp*(1+i*.2)));ctx.fill()}ctx.globalAlpha=edge;ctx.strokeStyle=col;ctx.lineWidth=1.3;path(org(pts,amp*.6));ctx.stroke();ctx.restore()},
    ell(cx,cy,rx,ry,n=18){return[...Array(n)].map((_,i)=>[cx+rx*Math.cos(i/n*6.283),cy+ry*Math.sin(i/n*6.283)])},
    rect(x,y,w,h){return[[x,y],[x+w,y],[x+w,y+h],[x,y+h]]},
    ink(pts,{w=1.6,close=false,a=.85,j=.8}={}){ctx.save();ctx.strokeStyle=INKC;ctx.lineCap=ctx.lineJoin='round';for(let p=0;p<2;p++){ctx.globalAlpha=p?a*.45:a;ctx.lineWidth=p?w*.6:w;ctx.beginPath();pts.forEach(([x,y],i)=>{const X=x+(R()-.5)*j,Y=y+(R()-.5)*j;i?ctx.lineTo(X,Y):ctx.moveTo(X,Y)});if(close)ctx.closePath();ctx.stroke()}ctx.restore()},
    sky(top,bot,h=ART_H){const g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,top);g.addColorStop(1,bot);ctx.save();ctx.globalAlpha=.55;ctx.fillStyle=g;ctx.fillRect(0,0,ART_W,h);ctx.restore();for(let i=0;i<5;i++)B.wc(B.ell(R()*ART_W,R()*h*.6,60+R()*80,25+R()*30),top,{a:.08,layers:3,edge:0,amp:12})},
    hills(y,col,amp=30){const p=[[-10,ART_H+10],[-10,y]];for(let x=0;x<=ART_W+20;x+=35)p.push([x,y-Math.sin(x/90+R()*2)*amp*.5-R()*amp*.4]);p.push([ART_W+10,ART_H+10]);B.wc(p,col,{amp:6});B.ink(p.slice(1,-1),{w:1.1,a:.45})},
    water(y0,y1,col=ARTC.sky){B.wc([[-10,y0],[ART_W+10,y0-4],[ART_W+10,y1],[-10,y1]],col,{amp:5,a:.2});ctx.save();ctx.globalAlpha=.5;ctx.strokeStyle='#fff';ctx.lineWidth=1.4;for(let i=0;i<12;i++){const x=R()*ART_W,y=y0+8+R()*(y1-y0-12);ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+10,y-3,x+22,y);ctx.stroke()}ctx.restore()},
    sun(x,y,r,col=ARTC.gold){B.wc(B.ell(x,y,r*1.8,r*1.8),col,{a:.06,layers:3,edge:0});B.wc(B.ell(x,y,r,r),col,{a:.3});B.ink(B.ell(x,y,r,r,20),{close:true,w:1.2,a:.5})},
    moon(x,y,r){B.wc(B.ell(x,y,r,r),ARTC.cream,{a:.45});B.wc(B.ell(x+r*.45,y-r*.2,r*.85,r*.85),ARTC.night,{a:.5,edge:0})},
    stars(n,yMax){ctx.save();ctx.fillStyle='#FFF6D8';for(let i=0;i<n;i++){ctx.globalAlpha=.4+R()*.5;const x=R()*ART_W,y=R()*yMax,s=.8+R()*1.6;ctx.beginPath();ctx.arc(x,y,s,0,7);ctx.fill()}ctx.restore()},
    tree(x,y,s,col=ARTC.sage){B.wc(B.rect(x-3*s,y-22*s,6*s,24*s),ARTC.wood,{amp:2});B.wc(B.ell(x,y-34*s,18*s,20*s),col,{amp:7});B.wc(B.ell(x-8*s,y-28*s,10*s,9*s),ARTC.moss,{amp:4,a:.15});B.ink(B.ell(x,y-34*s,18*s,20*s,14),{close:true,w:1.1,a:.55,j:2})},
    palm(x,y,s){const t=[[x,y],[x+4*s,y-25*s],[x+2*s,y-48*s]];B.ink(t,{w:5*s,a:.7});for(let k=0;k<5;k++){const a=-2.6+k*.55,ex=x+2*s+Math.cos(a)*28*s,ey=y-48*s+Math.sin(a)*14*s+8*s;B.wc([[x+2*s,y-48*s],[ex,ey-6*s],[ex+4*s,ey+3*s]],ARTC.moss,{amp:3,layers:3})}},
    house(x,y,s,col=ARTC.terra,roof=ARTC.red){B.wc(B.rect(x-18*s,y-26*s,36*s,26*s),col);B.wc([[x-22*s,y-25*s],[x,y-44*s],[x+22*s,y-25*s]],roof);B.wc(B.rect(x-5*s,y-14*s,10*s,14*s),ARTC.wood,{amp:2});B.wc(B.rect(x+8*s,y-20*s,7*s,7*s),ARTC.sky,{amp:1.5});B.ink([[x-18*s,y],[x-18*s,y-26*s],[x+18*s,y-26*s],[x+18*s,y]],{w:1.2,a:.6});B.ink([[x-22*s,y-25*s],[x,y-44*s],[x+22*s,y-25*s]],{w:1.3,a:.7})},
    figure(x,y,s,col=ARTC.indigo){B.wc([[x-8*s,y],[x-6*s,y-22*s],[x+6*s,y-22*s],[x+8*s,y]],col,{amp:2});B.wc(B.ell(x,y-28*s,6*s,6.5*s),'#E9C3A0',{amp:1.5});B.ink(B.ell(x,y-28*s,6*s,6.5*s,12),{close:true,w:1,a:.6})},
    crate(x,y,w,h,col=ARTC.wood){B.wc(B.rect(x,y,w,h),col,{amp:2.5});B.ink([[x,y],[x+w,y],[x+w,y+h],[x,y+h],[x,y],[x+w,y+h]],{w:1.3,a:.7});B.ink([[x+w,y],[x,y+h]],{w:1.1,a:.5})},
    coin(x,y,r){B.wc(B.ell(x,y,r,r*.9),ARTC.gold,{amp:1.5,a:.35});B.ink(B.ell(x,y,r,r*.9,14),{close:true,w:1.1,a:.7})},
    key(x,y,s,col=ARTC.gold){B.wc(B.ell(x,y,9*s,9*s),col,{amp:2});B.wc(B.rect(x+8*s,y-2.5*s,26*s,5*s),col,{amp:1.5});B.wc(B.rect(x+26*s,y,4*s,8*s),col,{amp:1});B.ink(B.ell(x,y,9*s,9*s,14),{close:true,w:1.2,a:.7});B.ink([[x+9*s,y],[x+34*s,y],[x+34*s,y+8*s]],{w:1.2,a:.6})},
    lamp(x,y,s){B.wc(B.ell(x,y,30*s,30*s),ARTC.gold,{a:.07,layers:4,edge:0});B.wc([[x-8*s,y-10*s],[x+8*s,y-10*s],[x+11*s,y+8*s],[x-11*s,y+8*s]],ARTC.gold,{amp:2,a:.3});B.ink([[x,y-26*s],[x,y-10*s]],{w:1.2,a:.7});B.ink([[x-8*s,y-10*s],[x+8*s,y-10*s],[x+11*s,y+8*s],[x-11*s,y+8*s]],{close:true,w:1.2,a:.7})},
    tent(x,y,s,col=ARTC.terra){B.wc([[x-30*s,y],[x,y-40*s],[x+30*s,y]],col,{amp:3});B.wc([[x-6*s,y],[x,y-22*s],[x+6*s,y]],'#5A3A2A',{amp:1.5,a:.3});B.ink([[x-34*s,y],[x,y-44*s],[x+34*s,y]],{w:1.4,a:.75})},
    car(x,y,w,h,col){B.wc(B.rect(x,y,w,h),col,{amp:2,a:.28});const v=w>h,ww=v?w*.22:w*.7,wh=v?h*.7:h*.22;B.wc(B.rect(v?x+w*.22:x+(w-ww)/2,v?y+(h-wh)/2:y+h*.2,ww,wh),ARTC.sky,{amp:1,a:.3});B.ink([[x+2,y],[x+w-2,y],[x+w,y+2],[x+w,y+h-2],[x+w-2,y+h],[x+2,y+h],[x,y+h-2],[x,y+2]],{close:true,w:1.3,a:.75})},
    book(x,y,w,h,col){B.wc(B.rect(x,y,w,h),col,{amp:1.5,a:.3});B.ink([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],{close:true,w:1.1,a:.6});B.ink([[x+3,y+h*.2],[x+w-3,y+h*.2]],{w:.9,a:.4})},
    bg(col,a=.22){B.wc(B.rect(-10,-10,ART_W+20,ART_H+20),col,{a,amp:3,layers:3,edge:0});for(let i=0;i<9;i++){B.wc(B.ell(R()*ART_W,R()*ART_H,40+R()*70,30+R()*50),col,{a:a*.35,layers:2,edge:0,amp:14})}ctx.save();ctx.globalAlpha=.05;ctx.fillStyle='#fff';for(let i=0;i<4;i++){ctx.beginPath();ctx.ellipse(R()*ART_W,R()*ART_H,20+R()*40,10+R()*25,R()*3,0,7);ctx.fill()}ctx.restore()},
    frame(){ctx.save();ctx.globalAlpha=.16;const g=ctx.createRadialGradient(ART_W/2,ART_H/2,ART_H*.35,ART_W/2,ART_H/2,ART_W*.7);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'#3A2E28');ctx.fillStyle=g;ctx.fillRect(0,0,ART_W,ART_H);ctx.restore()}};
  return B}

const ART_FN={
 };
/* chapter landscapes: painted maps for the story */
const CH_SCENE=[
 B=>{B.bg(ARTC.sage,.22);for(let r=0;r<4;r++)B.wc(B.rect(150+r*8,170+r*22,120,14),r%2?ARTC.ochre:ARTC.moss,{a:.18,amp:3});B.wc(B.ell(90,230,90,50),ARTC.moss,{a:.15});B.house(250,60,.6,ARTC.sand);B.house(330,90,.8);B.house(70,70,.7,ARTC.ochre);B.palm(360,250,1);B.palm(30,200,.9);B.tree(250,30,.6)},
 B=>{B.bg(ARTC.sky,.3);B.wc(B.ell(200,160,170,120),ARTC.sand,{a:.4,amp:14});B.wc(B.ell(200,170,130,90),ARTC.sage,{a:.2,amp:10});B.palm(320,120,.9);B.palm(80,220,.8);B.ctx.save();B.ctx.globalAlpha=.5;B.ctx.strokeStyle='#fff';for(let i=0;i<8;i++){B.ctx.beginPath();const x=30+i*50,y=i%2?20:285;B.ctx.moveTo(x,y);B.ctx.quadraticCurveTo(x+10,y-3,x+22,y);B.ctx.stroke()}B.ctx.restore()},
 B=>{B.bg(ARTC.stone,.18);[[40,40,50,90],[340,20,60,110],[300,200,70,80],[20,200,60,90],[110,20,40,60]].forEach(([x,y,w,h])=>{B.wc(B.rect(x,y,w,h),ARTC.plum,{a:.18});for(let r=0;r<3;r++)B.wc(B.rect(x+8,y+10+r*24,12,12),ARTC.gold,{a:.3,amp:1})});B.ink([[0,150],[420,170]],{w:8,a:.15})},
 B=>{B.bg('#D8C6A2',.25);B.wc(B.rect(300,30,90,90),ARTC.stone,{a:.3});[300,345,390].forEach(x=>B.wc(B.rect(x-8,14,16,20),ARTC.stone,{a:.3}));B.wc([[330,30],[345,0],[360,30]],ARTC.red,{a:.35});B.tree(60,250,.8);B.wc(B.ell(70,90,50,30),ARTC.sky,{a:.25})},
 B=>{B.bg(ARTC.sky,.32);B.wc(B.rect(-10,180,200,130),ARTC.sand,{a:.4});B.wc([[300,90],[380,90],[365,110],[315,110]],ARTC.wood,{a:.35});B.ink([[340,90],[340,40]],{w:2});B.wc([[342,42],[342,85],[372,85]],ARTC.white,{a:.6});B.crate(40,200,30,30);B.crate(75,210,24,24)},
 B=>{B.bg('#8C7A64',.3);B.wc([[0,120],[120,40],[240,110],[420,30],[420,0],[0,0]],'#6E5D4C',{a:.3});[[70,230],[330,220],[200,40]].forEach(([x,y])=>B.wc([[x,y-14],[x+12,y],[x,y+14],[x-12,y]],'#8FD3E8',{a:.45,amp:2}));B.ink([[20,280],[400,260]],{w:3,a:.4});B.ink([[20,288],[400,268]],{w:3,a:.4})},
 B=>{B.bg(ARTC.night,.55);B.stars(70,300);B.moon(70,60,20);B.wc(B.ell(330,250,50,40),ARTC.stone,{a:.3});B.ink([[320,220],[370,170]],{w:7,a:.7})},
 B=>{B.bg('#D9C7A0',.25);B.hills(90,ARTC.sage,20);for(let x=0;x<420;x+=22)B.ink([[x,282],[x+10,296]],{w:2,a:.45});B.ink([[0,284],[420,284]],{w:2,a:.6});B.ink([[0,294],[420,294]],{w:2,a:.6});B.wc(B.rect(300,240,90,36),ARTC.red,{a:.35});B.wc(B.rect(200,246,90,30),ARTC.indigo,{a:.32});B.wc(B.rect(300,220,24,22),ARTC.night,{a:.4});B.ink([[200,246],[390,246],[390,276],[200,276]],{close:true,w:1.3,a:.6});[230,260,330,360].forEach(x=>B.ink(B.ell(x,280,7,7,10),{close:true,w:1.4}));B.wc(B.ell(310,200,18,10),ARTC.white,{a:.4});B.wc(B.ell(330,180,24,12),ARTC.white,{a:.3});B.house(80,80,.7);B.tree(150,80,.6)},
 B=>{B.bg('#C9A87C',.28);for(let s=0;s<3;s++){B.ink([[0,90+s*90],[420,90+s*90]],{w:3,a:.5});for(let x=10;x<420;x+=16+((x*7)%9))B.book(x,52+s*90,12,38-((x*3)%12),[ARTC.red,ARTC.indigo,ARTC.sage,ARTC.ochre,ARTC.plum][(x+s)%5])}}];
function artPaint(key){const fn=ART_FN[key]||(key.startsWith('ch')?CH_SCENE[+key.slice(2)]:null);if(!fn)return null;const c=document.createElement('canvas');c.width=ART_W;c.height=ART_H;const x=c.getContext('2d');x.fillStyle=ARTC.cream;x.fillRect(0,0,ART_W,ART_H);
  const B=artBrush(x,artRng(key));try{fn(B)}catch(e){}x.save();x.globalCompositeOperation='multiply';x.fillStyle=x.createPattern(artGrain(),'repeat');x.fillRect(0,0,ART_W,ART_H);x.restore();let url;try{url=c.toDataURL('image/jpeg',.8)}catch(e){return null}ART[key]=url;try{localStorage.setItem('classic-brain:v1:art:'+ARTV+':'+key,url)}catch(e){}return url}
function artCached(key){if(ART[key])return ART[key];try{const v=localStorage.getItem('classic-brain:v1:art:'+ARTV+':'+key);if(v)return ART[key]=v}catch(e){}return null}
const ART_BLANK='data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
const artImg=(key,cls='')=>{const u=artCached(key);return`<img class="art ${cls}" data-art="${key}" alt="" src="${u||ART_BLANK}"${u?'':' data-pending="1"'} draggable="false">`};
function artFill(root){const q=[...(root||document).querySelectorAll('img.art[data-pending]')];if(!q.length)return;const step=()=>{const img=q.shift();if(!img)return;const u=artPaint(img.dataset.art);if(u){document.querySelectorAll(`img.art[data-art="${img.dataset.art}"]`).forEach(e=>{e.src=u;e.removeAttribute('data-pending')})}if(q.length)(window.requestIdleCallback||setTimeout)(step,{timeout:200})};(window.requestIdleCallback||setTimeout)(step,{timeout:120})}
/* clear art cached by older versions */
try{Object.keys(localStorage).filter(k=>k.startsWith('classic-brain:v1:art:')&&!k.startsWith('classic-brain:v1:art:'+ARTV+':')).forEach(k=>localStorage.removeItem(k))}catch(e){}

/* ================= v25: drawn, animated sprites inside the puzzles (no emoji) ================= */
const SK='stroke="#2F2A24" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';
const SPR={
 farmer:`<svg viewBox="0 0 64 64"><path d="M20 62V44q12-8 24 0v18z" fill="#4E7FB8" ${SK}/><circle cx="32" cy="30" r="11" fill="#F0C9A0" ${SK}/><path d="M14 24q18-10 36 0l-4 2q-14-6-28 0z" fill="#E2B04B" ${SK}/><path d="M22 21q10-12 20 0z" fill="#E2B04B" ${SK}/><circle cx="28" cy="31" r="1.6" fill="#2F2A24"/><circle cx="36" cy="31" r="1.6" fill="#2F2A24"/><path d="M29 36q3 2 6 0" fill="none" ${SK}/></svg>`,
 wolf:`<svg viewBox="0 0 64 64"><path d="M14 18l6 14M50 18l-6 14" ${SK}/><path d="M12 14l10 12-6 6zM52 14L42 26l6 6z" fill="#7C8796" ${SK}/><path d="M14 34q0-16 18-16t18 16q0 12-18 20Q14 46 14 34z" fill="#9AA4B2" ${SK}/><path d="M24 42q8 10 16 0q-8 4-16 0z" fill="#E8EDF2" ${SK}/><circle cx="25" cy="33" r="2" fill="#2F2A24"/><circle cx="39" cy="33" r="2" fill="#2F2A24"/><circle cx="32" cy="42" r="2.6" fill="#2F2A24"/></svg>`,
 sheep:`<svg viewBox="0 0 64 64"><path d="M14 40a8 8 0 0 1 4-14a9 9 0 0 1 14-6a9 9 0 0 1 14 6a8 8 0 0 1 4 14a8 8 0 0 1-12 6a9 9 0 0 1-12 0a8 8 0 0 1-12-6z" fill="#FBF7EE" ${SK}/><ellipse cx="32" cy="36" rx="8" ry="10" fill="#4A3F3A" ${SK}/><circle cx="29" cy="34" r="1.4" fill="#fff"/><circle cx="35" cy="34" r="1.4" fill="#fff"/><path d="M24 30l-5-3M40 30l5-3" ${SK}/></svg>`,
 grass:`<svg viewBox="0 0 64 64"><path d="M14 56q2-22 8-30q-2 18 4 30M26 56q0-28 6-40q2 22 0 40M36 56q2-20 10-28q-4 16-4 28M46 56q2-14 8-20q-2 12-2 20" fill="#86AE6E" ${SK}/><path d="M10 57h44" ${SK}/></svg>`,
 cat:`<svg viewBox="0 0 64 64"><path d="M14 30l2-16 10 8M50 30l-2-16-10 8" fill="#E9A15A" ${SK}/><circle cx="32" cy="36" r="18" fill="#E9A15A" ${SK}/><ellipse cx="25" cy="34" rx="2.4" ry="3.2" fill="#2F2A24"/><ellipse cx="39" cy="34" rx="2.4" ry="3.2" fill="#2F2A24"/><path d="M30 41l2 2 2-2M18 42l-8-1M18 46l-8 2M46 42l8-1M46 46l8 2" fill="none" ${SK}/></svg>`,
 mouse:`<svg viewBox="0 0 64 64"><circle cx="18" cy="24" r="10" fill="#B9B4AE" ${SK}/><circle cx="46" cy="24" r="10" fill="#B9B4AE" ${SK}/><circle cx="18" cy="24" r="5" fill="#F1B7B7"/><circle cx="46" cy="24" r="5" fill="#F1B7B7"/><ellipse cx="32" cy="40" rx="15" ry="14" fill="#C9C4BE" ${SK}/><circle cx="27" cy="38" r="2" fill="#2F2A24"/><circle cx="37" cy="38" r="2" fill="#2F2A24"/><circle cx="32" cy="45" r="2.4" fill="#E58C8C" ${SK}/></svg>`,
 cheese:`<svg viewBox="0 0 64 64"><path d="M8 46l40-26 8 8v18z" fill="#F2C94C" ${SK}/><path d="M8 46h48" ${SK}/><circle cx="26" cy="40" r="3.5" fill="#D9A93A"/><circle cx="40" cy="33" r="3" fill="#D9A93A"/><circle cx="46" cy="42" r="2.5" fill="#D9A93A"/></svg>`,
 dog:`<svg viewBox="0 0 64 64"><path d="M12 22q-6 16 4 22l6-18zM52 22q6 16-4 22l-6-18z" fill="#8A5A33" ${SK}/><circle cx="32" cy="34" r="17" fill="#C99063" ${SK}/><ellipse cx="32" cy="42" rx="9" ry="7" fill="#F2DCC4" ${SK}/><circle cx="26" cy="31" r="2.2" fill="#2F2A24"/><circle cx="38" cy="31" r="2.2" fill="#2F2A24"/><ellipse cx="32" cy="39" rx="3.4" ry="2.6" fill="#2F2A24"/></svg>`,
 hen:`<svg viewBox="0 0 64 64"><path d="M24 14q4-6 8 0q4-6 8 0q-2 6-8 6t-8-6z" fill="#D94A3B" ${SK}/><path d="M18 44q-4-22 14-24q18 2 14 24q-4 12-14 12T18 44z" fill="#FBF7EE" ${SK}/><path d="M32 30l8 3-8 3z" fill="#F0B43C" ${SK}/><circle cx="28" cy="29" r="2" fill="#2F2A24"/><path d="M28 56v5M36 56v5" ${SK}/></svg>`,
 corn:`<svg viewBox="0 0 64 64"><path d="M32 6q12 12 8 40q-4 10-8 10t-8-10Q20 18 32 6z" fill="#F2C94C" ${SK}/><path d="M28 18h8M27 26h10M27 34h10M28 42h8M32 10v40" stroke="#C99A2E" stroke-width="1.6"/><path d="M24 58q-10-14-6-30q6 12 14 30M40 58q10-14 6-30q-6 12-14 30" fill="#86AE6E" ${SK}/></svg>`,
 fox:`<svg viewBox="0 0 64 64"><path d="M12 12l14 14-10 6zM52 12L38 26l10 6z" fill="#E07A3A" ${SK}/><path d="M12 32q2-14 20-14t20 14L32 56z" fill="#E8894A" ${SK}/><path d="M18 36q8 4 14 20q6-16 14-20q-6 8-14 8t-14-8z" fill="#FBF7EE" ${SK}/><circle cx="25" cy="32" r="2" fill="#2F2A24"/><circle cx="39" cy="32" r="2" fill="#2F2A24"/><circle cx="32" cy="53" r="2.4" fill="#2F2A24"/></svg>`,
 hero:`<svg viewBox="0 0 64 64"><path d="M18 62V46q14-9 28 0v16z" fill="#4E9E99" ${SK}/><circle cx="32" cy="32" r="12" fill="#F0C9A0" ${SK}/><path d="M18 26q14-14 28 0l3 2H15z" fill="#8A5A33" ${SK}/><circle cx="28" cy="33" r="1.7" fill="#2F2A24"/><circle cx="36" cy="33" r="1.7" fill="#2F2A24"/><path d="M28 38q4 3 8 0" fill="none" ${SK}/></svg>`,
 crate:`<svg viewBox="0 0 64 64"><rect x="6" y="6" width="52" height="52" rx="4" fill="#C98E58" ${SK}/><rect x="12" y="12" width="40" height="40" fill="none" stroke="#8A5A33" stroke-width="2.5"/><path d="M12 12l40 40M52 12L12 52" stroke="#8A5A33" stroke-width="3"/></svg>`,
 tree:`<svg viewBox="0 0 64 64"><rect x="28" y="40" width="8" height="18" fill="#8A5A33" ${SK}/><g class="sway"><circle cx="32" cy="28" r="18" fill="#6FA35C" ${SK}/><circle cx="24" cy="24" r="6" fill="#86BB72"/><circle cx="38" cy="32" r="5" fill="#5E8B4E"/></g></svg>`,
 tent:`<svg viewBox="0 0 64 64"><path d="M6 56L32 10l26 46z" fill="#E2A93B" ${SK}/><path d="M32 10v46M24 56l8-18 8 18z" fill="#8A5A33" ${SK}/><path d="M32 10l-4-6M32 10l4-6" ${SK}/></svg>`,
 bulb:`<svg viewBox="0 0 64 64"><circle class="glow" cx="32" cy="26" r="22" fill="#FFE08A" opacity=".45"/><path d="M32 8a16 16 0 0 0-9 29v7h18v-7A16 16 0 0 0 32 8z" fill="#FFD45A" ${SK}/><path d="M24 50h16M26 56h12" ${SK}/><path d="M28 36q4-8 8 0" fill="none" stroke="#C9963A" stroke-width="2"/></svg>`,
 torch:`<svg viewBox="0 0 64 64" style="overflow:visible"><defs><radialGradient id="trg"><stop offset="0" stop-color="#FFF"/><stop offset=".3" stop-color="#FF7A7A"/><stop offset="1" stop-color="#FF3B3B" stop-opacity="0"/></radialGradient><linearGradient id="trb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5B6478"/><stop offset=".45" stop-color="#9AA6BC"/><stop offset="1" stop-color="#2E3444"/></linearGradient></defs><circle class="glow trp" cx="32" cy="32" r="20" fill="url(#trg)"/><rect x="-14" y="18" width="38" height="28" rx="7" fill="url(#trb)" ${SK}/><rect x="-6" y="18" width="6" height="28" fill="#E5484D" opacity=".85"/><circle cx="8" cy="25" r="2" fill="#8BE36A"/><path d="M22 20l6-4h5v32h-5l-6-4z" fill="#C9D2DE" ${SK}/><circle cx="32" cy="32" r="8" fill="#FF3B3B" ${SK}/><circle cx="32" cy="32" r="3.5" fill="#FFF"/></svg>`,
 target:`<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="24" fill="#FBF7EE" ${SK}/><circle cx="32" cy="32" r="16" fill="#E48C8C" ${SK}/><circle cx="32" cy="32" r="8" fill="#FBF7EE" ${SK}/><circle cx="32" cy="32" r="3" fill="#C9493B"/></svg>`,
 gem:`<svg viewBox="0 0 64 64"><path d="M14 24l10-12h16l10 12-18 28z" fill="#7FE3F0" ${SK}/><path d="M14 24h36M24 12l8 40 8-40" fill="none" stroke="#2F2A24" stroke-width="1.4"/><path class="spark" d="M48 8v8M44 12h8" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/></svg>`,
 door:c=>`<svg viewBox="0 0 64 64"><rect x="10" y="6" width="44" height="54" rx="3" fill="#6B4A32" ${SK}/><g class="leaf"><rect x="14" y="10" width="36" height="50" rx="2" fill="${c}" ${SK}/><circle cx="42" cy="36" r="3" fill="#FFD45A" ${SK}/><path d="M20 18h24M20 26h24" stroke="#2F2A24" stroke-width="1.4" opacity=".5"/></g></svg>`};



/* ================= v26: generators for 8 more puzzle types ================= */
/* ---- doors: signs, a rule about how many signs tell the truth, one safe door ---- */
const DR_RULES=[{id:'one',t:'لافتة واحدة فقط صادقة.',ok:v=>v.filter(Boolean).length===1},{id:'onef',t:'لافتة واحدة فقط كاذبة.',ok:v=>v.filter(x=>!x).length===1},{id:'two',t:'لافتتان فقط صادقتان.',ok:v=>v.filter(Boolean).length===2},
 {id:'lady',t:'لافتة باب الكنز صادقة، ولافتات أبواب الفخ كلها كاذبة.',ok:(v,t)=>v.every((x,i)=>x===(i===t))},{id:'none',t:'كل اللافتات كاذبة.',ok:v=>v.every(x=>!x)},{id:'mix',t:'لافتة باب الكنز صادقة، وعلى الأقل لافتة فخ واحدة كاذبة.',ok:(v,t)=>v[t]&&v.some((x,i)=>i!==t&&!x)}];
const DRN=['الأول','الثاني','الثالث','الرابع','الخامس'];
function drEval(st,t,vals){switch(st.k){case 'here':return t===st.d;case 'nothere':return t!==st.d;case 'at':return t===st.x;case 'notat':return t!==st.x;case 'side':return st.x<st.d?t<st.d:t>st.d;case 'either':return t===st.x||t===st.y;case 'liar':return!vals[st.x];case 'true':return!!vals[st.x]}}
function drText(st){switch(st.k){case 'here':return'الكنز خلف هذا الباب.';case 'nothere':return'الكنز ليس خلف هذا الباب.';case 'at':return`الكنز خلف الباب ${DRN[st.x]}.`;case 'notat':return`الكنز ليس خلف الباب ${DRN[st.x]}.`;case 'side':return st.x<st.d?'الكنز خلف باب قبل هذا الباب.':'الكنز خلف باب بعد هذا الباب.';case 'either':return`الكنز خلف الباب ${DRN[st.x]} أو ${DRN[st.y]}.`;case 'liar':return`لافتة الباب ${DRN[st.x]} كاذبة.`;case 'true':return`لافتة الباب ${DRN[st.x]} صادقة.`}}
function drVals(P,t){const v=P.st.map(s=>s.k==='liar'||s.k==='true'?null:drEval(s,t));P.st.forEach((s,i)=>{if(v[i]===null)v[i]=drEval(s,t,v)});return v}
function drMake(lv){const n=[3,3,3,4,4,4,5,5][lv-1],rules=lv<=2?['one','onef']:lv<=4?['one','onef','two','lady']:['two','lady','none','mix','one'],meta=lv>=4;
  for(let tr=0;tr<3000;tr++){const rid=pick(rules),rule=DR_RULES.find(r=>r.id===rid),st=[];
    for(let d=0;d<n;d++){const kinds=['here','nothere','at','notat','side','either'];if(meta&&d>0)kinds.push('liar','true');let k=pick(kinds),s={k,d};
      if(k==='at'||k==='notat'||k==='side'){let x=rnd(n);if(x===d)x=(x+1)%n;s.x=x}if(k==='either'){const o=shuffle([...Array(n).keys()].filter(i=>i!==d));s.x=o[0];s.y=o[1]}if(k==='liar'||k==='true'){const o=[...Array(d).keys()].filter(i=>st[i].k!=='liar'&&st[i].k!=='true');if(!o.length){s={k:'here',d}}else s.x=pick(o)}st.push(s)}
    const P={n,st,rule};const ok=[...Array(n).keys()].filter(t=>rule.ok(drVals(P,t),t));if(ok.length!==1)continue;P.t=ok[0];
    if(lv>=3&&st.filter(s=>s.k==='here'||s.k==='nothere').length===n)continue;return P}
  return drMake(Math.max(1,lv-1))}

/* ---- lights out: GF(2) solver gives the fewest presses ---- */
function loSolve(n,on){const N=n*n,rows=[];for(let i=0;i<N;i++){let m=0n;const x=i%n,y=i/n|0;[[0,0],[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy])=>{const a=x+dx,b=y+dy;if(inb(a,b,n,n))m|=1n<<BigInt(b*n+a)});rows.push({m,r:on[i]?1:0})}
  /* columns = press variables; row i: sum over presses j that affect i (symmetric) */
  const A=rows.map(r=>({m:r.m,r:r.r}));let piv=[],row=0;for(let c=0;c<N&&row<N;c++){const bit=1n<<BigInt(c);let p=-1;for(let r=row;r<N;r++)if(A[r].m&bit){p=r;break}if(p<0)continue;[A[row],A[p]]=[A[p],A[row]];for(let r=0;r<N;r++)if(r!==row&&A[r].m&bit){A[r]={m:A[r].m^A[row].m,r:A[r].r^A[row].r}}piv.push(c);row++}
  for(let r=row;r<N;r++)if(A[r].r)return null;const free=[...Array(N).keys()].filter(c=>!piv.includes(c));let best=null;
  for(let mask=0;mask<1<<Math.min(free.length,12);mask++){const x=new Array(N).fill(0);free.forEach((c,k)=>x[c]=mask>>k&1);for(let k=piv.length-1;k>=0;k--){const c=piv[k],R=A[k];let v=R.r;for(let j=0;j<N;j++)if(j!==c&&R.m>>BigInt(j)&1n)v^=x[j];x[c]=v}const w=x.reduce((a,b)=>a+b,0);if(!best||w<best.w)best={x,w}}return best}
function loMake(lv){const n=[3,4,4,5,5,5,6,6][lv-1],k=[3,3,5,5,7,9,9,12][lv-1];for(let t=0;t<50;t++){const on=new Array(n*n).fill(0);const ps=shuffle([...Array(n*n).keys()]).slice(0,k);ps.forEach(i=>{const x=i%n,y=i/n|0;[[0,0],[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy])=>{if(inb(x+dx,y+dy,n,n))on[(y+dy)*n+x+dx]^=1})});if(!on.some(Boolean))continue;const s=loSolve(n,on);if(!s||s.w<Math.min(k,3))continue;return{n,on,min:s.w}}return loMake(1)}

/* ---- untangle: a planar graph (greedy non-crossing edges), then scrambled ---- */
const segX=(a,b,c,d)=>{if(a===c||a===d||b===c||b===d)return false;const o=(p,q,r)=>Math.sign((q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]));return o(a,b,c)*o(a,b,d)<0&&o(c,d,a)*o(c,d,b)<0};
function unCross(P,pos){let c=0;const bad=new Set(),E=P.e,N=pos.length;
  const near=(p,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],L=dx*dx+dy*dy;if(!L)return Math.hypot(p[0]-a[0],p[1]-a[1]);const t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/L));return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy)};
  for(let i=0;i<E.length;i++)for(let j=i+1;j<E.length;j++){const[a,b]=E[i],[x,y]=E[j];const shared=a===x||a===y||b===x||b===y;
    if(shared){/* edges meeting at their common node are fine, unless they lie on top of each other */const s=a===x||a===y?a:b,o1=s===a?b:a,o2=s===x?y:x;const v1=[pos[o1][0]-pos[s][0],pos[o1][1]-pos[s][1]],v2=[pos[o2][0]-pos[s][0],pos[o2][1]-pos[s][1]];const l1=Math.hypot(...v1),l2=Math.hypot(...v2);
      if(l1&&l2&&(v1[0]*v2[0]+v1[1]*v2[1])/(l1*l2)>.9995){c++;bad.add(i);bad.add(j)}continue}
    if(segX(pos[a],pos[b],pos[x],pos[y])||near(pos[a],pos[x],pos[y])<1.2||near(pos[b],pos[x],pos[y])<1.2||near(pos[x],pos[a],pos[b])<1.2||near(pos[y],pos[a],pos[b])<1.2){c++;bad.add(i);bad.add(j)}}
  /* a node stacked on another node, or sitting on an edge it does not belong to, is not an untangled drawing */
  for(let k=0;k<N;k++){for(let m=k+1;m<N;m++)if(Math.hypot(pos[k][0]-pos[m][0],pos[k][1]-pos[m][1])<6){c++;E.forEach(([a,b],i)=>{if(a===k||b===k||a===m||b===m)bad.add(i)})}
    E.forEach(([a,b],i)=>{if(a!==k&&b!==k&&near(pos[k],pos[a],pos[b])<3.4){c++;bad.add(i)}})}
  return{c,bad}}
function unMake(lv){const n=[6,7,8,9,10,12,14,16][lv-1];for(let t=0;t<60;t++){const pts=[];while(pts.length<n){const p=[10+Math.random()*80,10+Math.random()*80];if(pts.every(q=>Math.hypot(q[0]-p[0],q[1]-p[1])>14))pts.push(p)}
    const cand=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)cand.push([i,j,Math.hypot(pts[i][0]-pts[j][0],pts[i][1]-pts[j][1])]);cand.sort((a,b)=>a[2]-b[2]);const e=[],deg=new Array(n).fill(0);
    const thru=(i,j)=>pts.some((q,k)=>{if(k===i||k===j)return false;const a=pts[i],b=pts[j],dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((q[0]-a[0])*dx+(q[1]-a[1])*dy)/(dx*dx+dy*dy)));return Math.hypot(q[0]-a[0]-t*dx,q[1]-a[1]-t*dy)<5});
    for(const[i,j]of cand){if(deg[i]>=4||deg[j]>=4)continue;if(thru(i,j))continue;if(e.some(([a,b])=>segX(pts[i],pts[j],pts[a],pts[b])))continue;e.push([i,j]);deg[i]++;deg[j]++}if(deg.some(d=>d<2))continue;
    const P={n,e,sol:pts};const ord=shuffle([...Array(n).keys()]),pos=[];ord.forEach((v,k)=>{const a=k/n*6.283;pos[v]=[50+38*Math.cos(a),50+38*Math.sin(a)]});const c=unCross(P,pos).c;if(c<Math.max(2,lv))continue;P.pos=pos;return P}return unMake(Math.max(1,lv-1))}

/* ---- peg solitaire: built backwards from a single peg ---- */
/* ---- knight's tour on a board with holes (the holes come from a random tour) ---- */
/* ---- one stroke: the figure is a random trail on a dot lattice, so an Euler path exists ---- */
function osMake(lv){const[c,r,L]=[[3,3,6],[3,3,8],[4,3,10],[4,4,12],[4,4,15],[5,4,17],[5,5,20],[5,5,24]][lv-1];
  for(let t=0;t<500;t++){let v=rnd(c*r);const used=new Set(),trail=[v],ek=(a,b)=>a<b?a+'-'+b:b+'-'+a;
    for(let k=0;k<L*3&&used.size<L;k++){const x=v%c,y=v/c|0,nb=[];for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const a=x+dx,b=y+dy;if(!inb(a,b,c,r))continue;const m=b*c+a;if(used.has(ek(v,m)))continue;if(dx&&dy){const o1=y*c+a,o2=b*c+x;if(used.has(ek(o1,o2)))continue}nb.push(m)}if(!nb.length)break;const m=pick(nb);used.add(ek(v,m));trail.push(m);v=m}
    if(used.size<L)continue;const deg={};[...used].forEach(e=>e.split('-').forEach(q=>deg[q]=(deg[q]||0)+1));const odd=Object.keys(deg).filter(q=>deg[q]%2).length;if(odd===0&&lv>2)continue;
    return{c,r,edges:[...used].map(e=>e.split('-').map(Number)),start:trail[0],trail}}return osMake(Math.max(1,lv-1))}
function osNext(P,usedSet,cur){const left=P.edges.filter(([a,b])=>!usedSet.has(a+'-'+b));if(!left.length)return null;const adj=v=>left.filter(([a,b])=>a===v||b===v);
  const conn=(edges,from)=>{const seen=new Set([from]),q=[from];while(q.length){const v=q.pop();edges.forEach(([a,b])=>{const o=a===v?b:b===v?a:-1;if(o>=0&&!seen.has(o)){seen.add(o);q.push(o)}})}return seen};
  const cand=adj(cur);for(const e of cand){const o=e[0]===cur?e[1]:e[0];const rest=left.filter(x=>x!==e);if(!rest.length)return o;const touched=new Set(rest.flat());if(conn(rest,o).size>=touched.size&&touched.has(o)||cand.length===1)return o}return cand.length?(cand[0][0]===cur?cand[0][1]:cand[0][0]):null}

/* ---- binary (Unruly/Takuzu): no three in a row, equal counts, unique by search ---- */
function biOK(g,n,i){const r=i/n|0,c=i%n,v=g[i];if(v<0)return true;const at=(y,x)=>g[y*n+x];
  for(let k=-2;k<=0;k++){if(c+k>=0&&c+k+2<n&&at(r,c+k)===v&&at(r,c+k+1)===v&&at(r,c+k+2)===v)return false;if(r+k>=0&&r+k+2<n&&at(r+k,c)===v&&at(r+k+1,c)===v&&at(r+k+2,c)===v)return false}
  let rc=0,cc=0;for(let k=0;k<n;k++){if(at(r,k)===v)rc++;if(at(k,c)===v)cc++}return rc<=n/2&&cc<=n/2}
function biCount(g0,n,lim=2){const g=g0.slice();let cnt=0,nodes=0;const rec=()=>{if(cnt>=lim||++nodes>200000)return;const i=g.indexOf(-1);if(i<0){cnt++;return}for(const v of[0,1]){g[i]=v;if(biOK(g,n,i))rec();g[i]=-1}};rec();return nodes>200000?99:cnt}
function biMake(lv){const n=[6,6,6,8,8,8,10,10][lv-1],keep=[16,13,11,24,20,18,34,30][lv-1];
  for(let t=0;t<30;t++){const g=new Array(n*n).fill(-1);const fill=i=>{if(i===n*n)return true;for(const v of shuffle([0,1])){g[i]=v;if(biOK(g,n,i)&&fill(i+1))return true}g[i]=-1;return false};if(!fill(0))continue;const sol=g.slice(),puz=sol.slice();
    for(const i of shuffle([...Array(n*n).keys()])){if(puz.filter(v=>v>=0).length<=keep)break;const v=puz[i];puz[i]=-1;if(biCount(puz,n)!==1)puz[i]=v}return{n,sol,puz}}return biMake(Math.max(1,lv-1))}

/* ---- ice: slide until you hit a rock; reach the exit ---- */
function icSlide(P,p,d){const{w,h,rock}=P;let x=p%w,y=p/w|0;const[dx,dy]=D4[d];while(inb(x+dx,y+dy,w,h)&&!rock[(y+dy)*w+x+dx]){x+=dx;y+=dy;if(y*w+x===P.goal)break}return y*w+x}
function icSolve(P,from){const par=new Map([[from,null]]),q=[from];while(q.length){const p=q.shift();if(p===P.goal){const o=[];let k=p;while(par.get(k)){o.unshift(par.get(k)[1]);k=par.get(k)[0]}return o}for(let d=0;d<4;d++){const m=icSlide(P,p,d);if(m!==p&&!par.has(m)){par.set(m,[p,d]);q.push(m)}}}return null}
function icMake(lv){const[w,h,minM]=[[6,6,3],[7,7,4],[7,7,5],[8,8,6],[8,8,7],[9,9,8],[9,9,9],[10,10,10]][lv-1];let best=null;
  for(let t=0;t<300;t++){const rock=new Array(w*h).fill(false);for(let i=0;i<w*h;i++)if(Math.random()<.13)rock[i]=true;const start=pick([...Array(w*h).keys()].filter(i=>!rock[i]));const P={w,h,rock,goal:-1};
    const dist=new Map([[start,0]]),q=[start];while(q.length){const p=q.shift();for(let d=0;d<4;d++){const m=icSlide(P,p,d);if(!dist.has(m)){dist.set(m,dist.get(p)+1);q.push(m)}}}
    let g=start;dist.forEach((v,k)=>{if(v>dist.get(g))g=k});P.goal=g;P.start=start;const s=icSolve(P,start);if(!s)continue;P.min=s.length;if(P.min>=minM)return P;if(!best||P.min>best.min)best=P}return best}

/* ---------- v26: 40 more riddles, 5 chapters (doors first) ---------- */
RID_CH.push('الأبواب','السيرك','الصحراء','المتحف','الحديقة');
CH_EMO.push('🚪🗝️🛡️','🎪🤡🐘','🐪🌵☀️','🏛️🖼️🏺','🌷🌳🐝');CH_COL.push('#C9A06A','#FF5F7A','#E2A93B','#9C9C94','#8BE36A');
RIDDLES.push(
 /* الأبواب */
 ['على باب مكتوب: «هذه اللافتة كاذبة، أو الكنز خلف هذا الباب». ماذا تستنتج؟','الكنز خلف الباب بالتأكيد',['لا كنز خلف الباب','اللافتة كاذبة','لا يمكن المعرفة'],['جرّب أن اللافتة كاذبة.','لو كانت كاذبة فجزؤها الأول «هذه اللافتة كاذبة» صحيح… فتصير صادقة!','إذن اللافتة صادقة، وجزؤها الأول خطأ.'],'اللافتة لا يمكن أن تكون كاذبة (لأن جزأها الأول سيصبح صحيحًا). فهي صادقة، وبما أن «هذه اللافتة كاذبة» خطأ، فالكنز خلف الباب.'],
 ['غرفتان، في كل غرفة كنز أو فخ. على الأولى: «هنا كنز، وفي الثانية فخ». على الثانية: «في إحدى الغرفتين كنز وفي الأخرى فخ». لافتة واحدة صادقة والأخرى كاذبة. أين الكنز؟','في الغرفة الثانية',['في الغرفة الأولى','في الغرفتين','لا كنز في أي منهما'],['لو كانت لافتة الأولى صادقة، ماذا عن الثانية؟','ستكون صادقة أيضًا، وهذا ممنوع.','إذن الأولى كاذبة والثانية صادقة.'],'لو صدقت الأولى لصدقت الثانية معها. فالأولى كاذبة والثانية صادقة: في غرفة كنز وفي الأخرى فخ، وبما أن الأولى كاذبة فالكنز ليس فيها.'],
 ['غرفتان، في كل غرفة كنز أو فخ. على الأولى: «في غرفة واحدة على الأقل كنز». على الثانية: «في الغرفة الأولى فخ». اللافتتان إما صادقتان معًا أو كاذبتان معًا. أين الكنز؟','في الغرفة الثانية',['في الغرفة الأولى','في الغرفتين','لا يوجد كنز'],['جرّب أنهما كاذبتان معًا.','كذب الأولى يعني لا كنز أبدًا، وكذب الثانية يعني كنز في الأولى: تناقض.','إذن هما صادقتان معًا.'],'لو كذبتا معًا لكان «لا كنز في أي غرفة» و«كنز في الأولى» معًا: مستحيل. فهما صادقتان: الأولى فيها فخ، وفي غرفة كنز، فهو في الثانية.'],
 ['ثلاثة حراس عند ثلاثة أبواب، باب واحد فقط آمن، وحارس واحد فقط صادق. قال (أ): «بابي آمن». قال (ب): «باب (أ) ليس آمنًا». قال (ج): «بابي ليس آمنًا». أي باب آمن؟','باب (ج)',['باب (أ)','باب (ب)','لا يوجد باب آمن'],['جرّب كل باب وعدّ الجمل الصادقة.','لو كان باب (أ): يصدق (أ) و(ج).','ابحث عن الحالة التي فيها صادق واحد فقط.'],'لو كان الآمن باب (ج): جملة (أ) كاذبة، و(ب) صادقة، و(ج) كاذبة، أي صادق واحد فقط.'],
 ['حارس واحد عند بابين، ولا تعرف هل يصدق دائمًا أم يكذب دائمًا. أي سؤال واحد يكشف لك باب الخروج؟','«لو سألتك: هل هذا باب الخروج؟ هل ستقول نعم؟»',['«هل هذا باب الخروج؟»','«هل أنت صادق؟»','«ما لون الباب؟»'],['السؤال العادي لا ينفع مع الكاذب.','اجعل الكاذب يكذب مرتين.','الكذب على الكذب يصير صدقًا.'],'الصادق يجيب بالحقيقة مباشرة، والكاذب يكذب في جوابه عن جوابه فيرجع للحقيقة. فـ«نعم» تعني أنه باب الخروج في الحالتين.'],
 ['دخلت القصر من البوابة الشمالية متجهًا للداخل، ثم لففت يمينًا، ثم يمينًا، ثم يسارًا. إلى أي جهة تتجه الآن؟','الغرب',['الشرق','الشمال','الجنوب'],['من البوابة الشمالية للداخل يعني أنك تمشي جنوبًا.','يمين من يتجه جنوبًا هو الغرب.','ثم يمين يرجعك للشمال، ثم يسار…'],'تبدأ متجهًا جنوبًا، يمينًا إلى الغرب، يمينًا إلى الشمال، يسارًا إلى الغرب.'],
 ['قفل له 3 أزرار تُضغط بالترتيب: الأحمر ليس أولًا، والأزرق قبل الأخضر مباشرة. ما الترتيب الصحيح؟','الأزرق ثم الأخضر ثم الأحمر',['الأحمر ثم الأزرق ثم الأخضر','الأخضر ثم الأزرق ثم الأحمر','الأزرق ثم الأحمر ثم الأخضر'],['الأزرق والأخضر متلاصقان بهذا الترتيب.','إما في البداية أو في النهاية.','لو كانا في النهاية لصار الأحمر أولًا.'],'الأزرق والأخضر متتاليان؛ لو كانا آخرًا لكان الأحمر أولًا وهذا ممنوع، فهما أولًا والأحمر أخيرًا.'],
 ['بابان والكنز خلف أحدهما. على الأول: «اللافتتان كلتاهما كاذبتان». على الثاني: «الكنز خلف الباب الأول». خلف أي باب الكنز؟','الباب الأول',['الباب الثاني','لا يوجد كنز','لا يمكن المعرفة'],['هل يمكن أن تكون لافتة الأول صادقة؟','لو صدقت لكانت هي نفسها كاذبة: تناقض.','إذن ليست الاثنتان كاذبتين، فالثانية صادقة.'],'لافتة الأول لا تصدق أبدًا (تكذّب نفسها)، فهي كاذبة، أي ليست اللافتتان كاذبتين، فلافتة الثاني صادقة: الكنز خلف الأول.'],
 /* السيرك */
 ['أربعة مهرجين في صف من اليسار: الأصفر في أقصى اليسار، والأحمر بين الأزرق والأخضر، والأزرق ليس بجانب الأصفر. من في أقصى اليمين؟','الأزرق',['الأخضر','الأحمر','الأصفر'],['الأصفر ثابت في المكان الأول.','الأحمر في وسط الثلاثة الباقين.','الأزرق لا يجاور الأصفر، فلا يكون الثاني.'],'الأصفر 1، الأحمر 3، والأزرق لا يجاور الأصفر فهو 4، والأخضر 2.'],
 ['في طابور السيرك: أمام شخصٍ شخصان، وخلف شخصٍ شخصان، وشخصٌ في المنتصف. ما أقل عدد ممكن في الطابور؟','ثلاثة',['خمسة','ستة','أربعة'],['لا تفترض أنهم أشخاص مختلفون.','الأخير أمامه اثنان.','الأول خلفه اثنان.'],'ثلاثة يكفون: الأخير أمامه شخصان، والأول خلفه شخصان، والثاني في المنتصف.'],
 ['على الأرجوحة: الفيل أثقل من الحصان، والحصان أخف من الدب، والدب أخف من الفيل. من الأثقل؟','الفيل',['الدب','الحصان','لا يمكن المعرفة'],['رتّب من الأثقل.','الدب أخف من الفيل.','والحصان أخف من الاثنين.'],'الترتيب: الفيل، ثم الدب، ثم الحصان.'],
 ['مكعب السيرك: الأحمر مقابل الأزرق، والأخضر مقابل الأصفر، والأبيض مقابل الأسود. الأحمر للأعلى والأخضر للأمام. ما اللون للأسفل؟','الأزرق',['الأصفر','الأسود','الأبيض'],['الأسفل مقابل الأعلى.','ما المقابل للأحمر؟','المقابل للأحمر هو…'],'الأسفل يقابل الأعلى، والمقابل للأحمر هو الأزرق.'],
 ['المكعب نفسه: الأحمر للأعلى والأخضر للأمام. دحرجته للأمام مرة واحدة (الأعلى ينقلب نحوك). ما اللون الذي صار للأعلى؟','الأصفر',['الأخضر','الأزرق','الأحمر'],['عند الدحرجة للأمام، الوجه الخلفي يصعد للأعلى.','ما الوجه الخلفي؟','الخلف يقابل الأمام الأخضر.'],'الوجه الخلفي يصير للأعلى، والخلفي هو المقابل للأخضر: الأصفر.'],
 ['ثلاثة بهلوانات فوق بعض: سامي ليس في الأعلى، ورامي فوق سامي، وهاني ليس في الأسفل. من في الأسفل؟','سامي',['رامي','هاني','لا يمكن المعرفة'],['جرّب سامي في الوسط.','عندها رامي في الأعلى وهاني في الأسفل، وهذا ممنوع.','إذن سامي في…'],'لو كان سامي في الوسط لكان هاني في الأسفل وهذا ممنوع، فسامي في الأسفل.'],
 ['عروض السيرك الليلة: الأسود بعد الفيلة، والبهلوانات قبل الفيلة، والمهرجون آخر عرض. ما العرض الأول؟','البهلوانات',['الفيلة','الأسود','المهرجون'],['المهرجون ثابتون آخرًا.','البهلوانات قبل الفيلة، والفيلة قبل الأسود.','رتّب الثلاثة.'],'الترتيب: البهلوانات، الفيلة، الأسود، المهرجون.'],
 ['قال الساحر: «كل ما أقوله الآن كذب». هل جملته صادقة أم كاذبة؟','لا يمكن أن تكون صادقة ولا كاذبة',['صادقة','كاذبة','صادقة نصفها'],['افترض أنها صادقة.','إذن كل ما يقوله كذب، فهي كذب…','وإن كانت كذبًا فهي صادقة.'],'هذه «مفارقة الكذاب»: صدقها يجعلها كاذبة، وكذبها يجعلها صادقة، فلا يمكن الحكم عليها.'],
 /* الصحراء */
 ['سباق جمال غريب: الفائز من يصل جمله آخرًا. ظل أخوان يمشيان ببطء أيامًا، فهمس لهما حكيم بكلمتين، فانطلقا بأقصى سرعة. ماذا قال؟','«تبادلا الجملين»',['«الجائزة كبيرة»','«الشمس حارقة»','«انتهى السباق»'],['كل واحد يريد أن يتأخر جمله هو.','ماذا لو ركب كل واحد جمل أخيه؟','عندها يريد أن يسبق الجمل الذي يركبه.'],'بعد التبادل، كل واحد يركب جمل أخيه ويريد أن يصل به أولًا ليصل جمله هو آخرًا.'],
 ['انطلقت من الواحة شمالًا مسافة ما، ثم شرقًا بالمسافة نفسها، ثم جنوبًا بالمسافة نفسها. أين أنت من الواحة؟','شرق الواحة',['في الواحة نفسها','شمال الواحة','غرب الواحة'],['ارسمها على ورقة.','الشمال ثم الجنوب يلغي بعضه.','يبقى الشرق.'],'الذهاب شمالًا ثم جنوبًا بالمسافة نفسها يلغي بعضه، فتبقى شرق الواحة.'],
 ['ثلاثة مسافرين: واحد على جمل، وواحد على حصان، وواحد يمشي. سالم لا يركب، وفيصل لا يركب الجمل، وناصر ليس الماشي. من يركب الجمل؟','ناصر',['فيصل','سالم','لا يمكن المعرفة'],['سالم لا يركب، فهو…','فيصل لا يركب الجمل، والمشي أُخذ.','يبقى الجمل لمن؟'],'سالم يمشي، وفيصل على الحصان، فالجمل لناصر.'],
 ['في بئر دلوان مربوطان بحبل واحد على بكرة؛ كلما نزل واحد صعد الآخر. الدلو الأيمن في الأعلى، فأنزلته إلى الماء. أين الدلو الأيسر الآن؟','في الأعلى',['في الماء','في المنتصف','سقط في البئر'],['الحبل واحد.','نزول أحدهما يرفع الآخر.','الأيمن نزل…'],'نزول الدلو الأيمن رفع الأيسر إلى الأعلى.'],
 ['مرشدان، أحدهما صادق دائمًا والآخر كاذب دائمًا. قال (أ): «طريق الشمال يؤدي إلى الواحة». وقال (ب): «أنا و(أ) كلانا صادقان». أي طريق تسلك؟','طريق الشمال',['الطريق المعاكس للشمال','لا يمكن المعرفة','لا طريق يؤدي'],['واحد فقط منهما صادق.','لو كان (ب) صادقًا لكانا صادقين معًا: ممنوع.','إذن (ب) الكاذب و(أ) الصادق.'],'(ب) لا يمكن أن يصدق لأن جملته تجعلهما صادقين معًا، فهو الكاذب، و(أ) الصادق: طريق الشمال يؤدي للواحة.'],
 ['وجدت آثار أقدام في الرمل تتجه نحو خيمة ولا تخرج منها، ومع ذلك الخيمة فارغة ولا مخرج آخر. كيف؟','خرج صاحبها ماشيًا إلى الخلف',['طار من الخيمة','الريح مسحت الآثار','دخل ولم يخرج'],['الآثار تُقرأ من اتجاه الأصابع.','ماذا لو مشى بطريقة غير عادية؟','للخلف!'],'مشى إلى الخلف وهو يخرج، فبدت آثاره كأنها داخلة.'],
 ['أربعة جمال في قافلة: الأبيض أمام البني، والأسود خلف الأبيض مباشرة، والبني ليس الأخير، والذهبي ليس الأول. ما ترتيب القافلة من الأمام؟','الأبيض، الأسود، البني، الذهبي',['الأبيض، البني، الأسود، الذهبي','الذهبي، الأبيض، الأسود، البني','الأسود، الأبيض، البني، الذهبي'],['من يمكن أن يكون الأول؟','البني والأسود بعد الأبيض، والذهبي ليس الأول.','الأبيض أولًا، والأسود بعده مباشرة.'],'الأبيض أولًا، الأسود ثانيًا، والبني ليس الأخير فهو الثالث، والذهبي الأخير.'],
 ['في منتصف النهار تمامًا، والشمس فوق رأسك مباشرة، أين يكون ظلك؟','تحت قدميك تقريبًا',['أمامك طويلًا','خلفك طويلًا','على يمينك'],['الظل في الجهة المقابلة للشمس.','الشمس فوقك تمامًا.','فالظل…'],'عندما تكون الشمس فوق الرأس تمامًا يقع الظل تحت القدمين تقريبًا.'],
 /* المتحف */
 ['سُرقت لوحة. قال الحارس: «لم يسرقها المرمم». وقال المرمم: «سرقها الزائر». وقال الزائر: «المرمم يكذب». واحد فقط صادق. من السارق؟','المرمم',['الحارس','الزائر','لا أحد'],['جرّب كل متهم وعدّ الصادقين.','لو كان الحارس: يصدق الحارس والزائر.','ابحث عن صادق واحد فقط.'],'لو كان المرمم السارق: الحارس كاذب، والمرمم كاذب، والزائر صادق، أي صادق واحد.'],
 ['أربعة تماثيل في قاعة: الصيني قبل الفرعوني مباشرة، والفرعوني قبل الروماني، والإغريقي آخرًا. ما التمثال الثاني؟','الفرعوني',['الصيني','الروماني','الإغريقي'],['الإغريقي في الرابع.','الصيني والفرعوني متتاليان وقبل الروماني.','فالروماني الثالث.'],'الترتيب: الصيني، الفرعوني، الروماني، الإغريقي.'],
 ['تقف أمام تمثال وجهه نحوك، وهو يرفع يده اليمنى. في أي جهة من جهتك ترى يده المرفوعة؟','على يساري',['على يميني','فوق رأسه','لا يمكن المعرفة'],['التمثال يقابلك.','يمينه يقع مقابل يسارك.','تخيّل نفسك تصافح شخصًا.'],'من يقابلك تكون يمناه في الجهة اليسرى منك.'],
 ['صورة في إطار مربع. أدرتها ربع لفة مع عقارب الساعة، فصار رأس الشخص في جهة اليمين. أين كان رأسه قبل التدوير؟','في الأعلى',['في الأسفل','في اليسار','في اليمين'],['ربع لفة مع العقارب تنقل الأعلى إلى…','الأعلى يصير يمينًا.','فالرأس كان…'],'التدوير ربع لفة مع العقارب ينقل الأعلى إلى اليمين، فالرأس كان في الأعلى.'],
 ['قال حارس الليل لمدير المتحف صباحًا: «حلمت البارحة أن اللوحة ستُسرق». فشكره المدير ثم فصله من العمل. لماذا؟','لأنه نام أثناء نوبة الحراسة',['لأن الحلم كان كاذبًا','لأنه سرق اللوحة','لأنه تأخر صباحًا'],['متى يحلم الإنسان؟','الحارس كان في نوبة ليلية.','الحلم يعني أنه…'],'ليحلم لا بد أن ينام، وهو حارس ليل، فقد نام أثناء عمله.'],
 ['ثلاث خزائن زجاجية، في واحدة جوهرة. على الحمراء: «الجوهرة ليست في الزرقاء». على الزرقاء: «الجوهرة ليست هنا». على الخضراء: «الجوهرة هنا». ملصق واحد فقط كاذب. أين الجوهرة؟','في الحمراء',['في الزرقاء','في الخضراء','ليست في أي منها'],['جرّب كل خزانة وعدّ الكاذب.','لو كانت في الخضراء: كل الملصقات صادقة.','ابحث عن كاذب واحد بالضبط.'],'لو كانت في الحمراء: ملصق الحمراء صادق، والزرقاء صادق، والخضراء كاذب، أي كاذب واحد.'],
 ['دخل المتحف أربعة: ميار أولًا، وهالة قبل جود، ولين بعد جود مباشرة. من الأخير؟','لين',['جود','هالة','ميار'],['ميار ثابتة أولًا.','جود ولين متتاليان.','وهالة قبل جود.'],'الترتيب: ميار، هالة، جود، لين.'],
 ['قطعة نقدية في المتحف مكتوب عليها «سنة 200 قبل الميلاد». قال الخبير فورًا إنها مزوّرة. كيف عرف؟','من صنعها لم يكن يعرف أنه «قبل الميلاد»',['لأن المعدن جديد','لأن الرقم خاطئ','لأنها لامعة'],['فكّر في من كتب التاريخ على العملة.','هل كان الناس وقتها يعرفون ما سيحدث بعد 200 سنة؟','«قبل الميلاد» تسمية جاءت لاحقًا.'],'لا أحد في ذلك الزمن يكتب «قبل الميلاد»؛ هذه التسمية وُضعت بعد قرون.'],
 /* الحديقة */
 ['الوردة أطول من الزنبقة، والياسمين أقصر من الزنبقة. أي زهرة الأقصر؟','الياسمين',['الزنبقة','الوردة','لا يمكن المعرفة'],['رتّبها من الأطول.','الوردة > الزنبقة.','والياسمين أقصر من الزنبقة.'],'الترتيب: الوردة، الزنبقة، الياسمين.'],
 ['بستانيان، واحد فقط منهما صادق. قال الأول: «سقيت الشجرة». وقال الثاني: «الأول لم يسقها». هل سُقيت الشجرة؟','لا يمكن معرفة ذلك',['نعم سُقيت','لا لم تُسقَ','سقاها الثاني'],['جرّب أن الأول صادق.','ثم جرّب أن الثاني صادق.','الحالتان ممكنتان!'],'الجملتان متناقضتان دائمًا، فواحد منهما صادق مهما حدث؛ لذلك الشرط لا يخبرنا شيئًا.'],
 ['على شجرة ثلاثة عصافير: الأحمر فوق الأزرق، والأصفر تحت الأزرق. من في الأعلى؟','الأحمر',['الأزرق','الأصفر','لا يمكن المعرفة'],['الأزرق في الوسط.','الأحمر فوقه.','والأصفر تحته.'],'الترتيب من الأعلى: الأحمر، الأزرق، الأصفر.'],
 ['ممر الحديقة على شكل حرف L: تمشي نحو الأسفل أولًا ثم تلف مرة واحدة لتكمل نحو اليمين. هل لففت يمينًا أم يسارًا؟','يسارًا',['يمينًا','لم ألف','نصف لفة'],['تخيّل أنك تمشي جنوبًا.','الآن تريد أن تتجه شرقًا.','من يتجه جنوبًا، الشرق على يساره.'],'من يمشي نحو الأسفل (الجنوب) يكون الشرق (يمين الخريطة) على يساره، فلفّ يسارًا.'],
 ['ظل الشجرة يمتد نحو الغرب. في أي جهة الشمس؟','الشرق',['الغرب','الشمال','فوق الشجرة تمامًا'],['الظل يمتد عكس الشمس.','الظل غربًا.','فالشمس…'],'الظل يكون في الجهة المقابلة للشمس، فالشمس في الشرق (وقت الصباح).'],
 ['أربعة أحواض في صف: الطماطم في أحد الطرفين، والخس ليس بجانب الطماطم، والريحان ليس في طرف، والنعناع بجانب الريحان. أين الخس؟','في الطرف المقابل للطماطم',['بجانب الطماطم','في الوسط','بجانب النعناع دائمًا'],['ضع الطماطم في المكان الأول.','الخس في 3 أو 4.','لو كان في 3، أين يذهب الريحان والنعناع؟'],'لو كان الخس ثالثًا لصار الريحان ثانيًا والنعناع رابعًا لا يجاوره. إذن الخس في الطرف الآخر دائمًا.'],
 ['خرج رجل في المطر بلا مظلة ولا قبعة، فعاد مبتلًا كله، ومع ذلك لم تبتل شعرة واحدة من رأسه. كيف؟','لأنه أصلع',['لأنه ركض بسرعة','لأن المطر خفيف','لأنه غطى رأسه بيده'],['ليس هناك ما يغطي رأسه.','لم تبتل «شعرة».','ماذا لو لم يكن هناك شعر أصلًا؟'],'لا شعر على رأسه أصلًا، فلا شعرة تبتل.'],
 ['نحلة زارت ثلاث زهور: الحمراء قبل البيضاء، والصفراء بين الحمراء والبيضاء. ما الزهرة الثانية؟','الصفراء',['الحمراء','البيضاء','لا يمكن المعرفة'],['الحمراء قبل البيضاء.','الصفراء بينهما.','فالترتيب…'],'الترتيب: الحمراء، الصفراء، البيضاء.']);

/* ================= v26: UIs for 8 more puzzle types, with drawn animated pieces ================= */
Object.assign(SPR,{
 chest:`<svg viewBox="0 0 64 64"><path d="M10 30h44v24H10z" fill="#B07C4A" ${SK}/><path d="M10 30q0-14 22-14t22 14z" fill="#C98E58" ${SK}/><rect x="28" y="28" width="8" height="10" rx="2" fill="#FFD45A" ${SK}/><path class="spark" d="M50 10v8M46 14h8" stroke="#FFD45A" stroke-width="3" stroke-linecap="round"/><circle cx="18" cy="24" r="3" fill="#FFD45A"/><circle cx="44" cy="22" r="3" fill="#FFD45A"/></svg>`,
 ghost:`<svg viewBox="0 0 64 64"><path d="M14 58V28q0-18 18-18t18 18v30l-6-5-6 5-6-5-6 5-6-5z" fill="#E8ECF4" ${SK}/><ellipse cx="25" cy="30" rx="3.5" ry="5" fill="#2F2A24"/><ellipse cx="39" cy="30" rx="3.5" ry="5" fill="#2F2A24"/><ellipse cx="32" cy="42" rx="5" ry="4" fill="#2F2A24"/></svg>`,
 lampOff:`<svg viewBox="0 0 64 64"><path d="M32 8a16 16 0 0 0-9 29v7h18v-7A16 16 0 0 0 32 8z" fill="#5D6694" ${SK}/><path d="M24 50h16M26 56h12" ${SK}/></svg>`,
 penguin:`<svg viewBox="0 0 64 64"><ellipse cx="32" cy="36" rx="18" ry="22" fill="#2F3A56" ${SK}/><ellipse cx="32" cy="40" rx="12" ry="16" fill="#FBF7EE"/><circle cx="26" cy="26" r="2.6" fill="#2F2A24"/><circle cx="38" cy="26" r="2.6" fill="#2F2A24"/><path d="M28 32l4 4 4-4z" fill="#F0B43C" ${SK}/><path d="M22 58h8M34 58h8" stroke="#F0B43C" stroke-width="4" stroke-linecap="round"/></svg>`,
 rock:`<svg viewBox="0 0 64 64"><path d="M8 50q-2-16 10-24q6-16 20-12q16 0 18 16q8 10 0 20z" fill="#9C9C94" ${SK}/><path d="M20 30q6-4 12 0M36 22q6 2 8 8" fill="none" stroke="#fff" stroke-width="2" opacity=".5"/></svg>`,
 flag:`<svg viewBox="0 0 64 64"><ellipse cx="32" cy="54" rx="20" ry="6" fill="#2F2A24" opacity=".35"/><path d="M24 54V10" ${SK}/><path class="wave" d="M24 10l24 8-24 8z" fill="#D94A3B" ${SK}/></svg>`,
 sun:`<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="14" fill="#F2B03C" ${SK}/><path d="M32 6v8M32 50v8M6 32h8M50 32h8M13 13l6 6M45 45l6 6M13 51l6-6M45 19l6-6" stroke="#F2B03C" stroke-width="4" stroke-linecap="round"/></svg>`,
 moon:`<svg viewBox="0 0 64 64"><path d="M40 10a22 22 0 1 0 14 34A18 18 0 0 1 40 10z" fill="#5B6FB8" ${SK}/><circle cx="30" cy="40" r="3" fill="#8FA0E0"/></svg>`});

/* ---------- أبواب القصر ---------- */


/* ---------- أطفئ الأنوار ---------- */


/* ---------- فك التشابك ---------- */


/* ---------- القفز ---------- */
/* ---------- رحلة الحصان ---------- */
/* ---------- بخط واحد ---------- */


/* ---------- شمس وقمر (Takuzu) ---------- */


/* ---------- الجليد المنزلق ---------- */


/* ---------- registry ---------- */

Object.assign(I,{
 });

/* ---------- v26: paintings for the new puzzles and chapters ---------- */
Object.assign(ART_FN,{
 });
CH_SCENE.push(
 B=>{B.bg('#BFA581',.25);[90,210,330].forEach((x,k)=>{B.wc([[x-35,240],[x-35,110],[x,80],[x+35,110],[x+35,240]],[ARTC.red,ARTC.indigo,ARTC.sage][k],{a:.25});B.ink([[x-35,240],[x-35,110],[x,80],[x+35,110],[x+35,240]],{w:1.2,a:.5})})},
 B=>{B.bg('#F3E4C8',.2);B.wc([[60,240],[210,40],[360,240]],ARTC.red,{a:.25});B.wc([[110,240],[210,40],[310,240]],ARTC.white,{a:.35});B.ink([[60,240],[210,40],[360,240]],{w:1.5,a:.6});B.wc(B.ell(210,30,8,8),ARTC.gold,{a:.5})},
 B=>{B.sky('#F2D6A0','#F6E8C8');B.sun(330,60,26);B.hills(170,ARTC.sand,40);B.hills(220,'#E2BE7E',30);B.palm(80,230,1)},
 B=>{B.bg('#D8D0C0',.25);[60,140,280,360].forEach(x=>{B.wc(B.rect(x-14,60,28,190),'#E8E2D4',{a:.4});B.ink([[x-14,250],[x-14,60],[x+14,60],[x+14,250]],{w:1,a:.4})});B.wc(B.rect(170,100,80,70),ARTC.ochre,{a:.3});B.ink([[170,100],[250,100],[250,170],[170,170]],{close:true,w:1.6})},
 B=>{B.bg(ARTC.sage,.24);[[80,90,ARTC.rose],[150,200,ARTC.gold],[300,100,ARTC.plum],[340,230,ARTC.rose],[220,140,ARTC.white]].forEach(([x,y,c])=>{for(let k=0;k<5;k++){const a=k/5*6.283;B.wc(B.ell(x+Math.cos(a)*9,y+Math.sin(a)*9,8,8),c,{a:.35,layers:3})}B.wc(B.ell(x,y,5,5),ARTC.gold,{a:.6})});B.tree(380,120,.8)});


/* ================= v27: redesigned statues, scale, laser, warehouse, tents, ice ================= */
const ARW_SVG=d=>`<svg viewBox="0 0 24 24" style="transform:rotate(${d*90}deg)"><path d="M12 4l7.5 8.5H15V20H9v-7.5H4.5z" fill="currentColor"/></svg>`;
function arrowPad(){return`<div class="mzpad ltr pzpad"><button data-d="ArrowUp" aria-label="أعلى">${ARW_SVG(0)}</button><button data-d="ArrowLeft" aria-label="يسار">${ARW_SVG(3)}</button><button data-d="ArrowDown" aria-label="أسفل">${ARW_SVG(2)}</button><button data-d="ArrowRight" aria-label="يمين">${ARW_SVG(1)}</button></div>`}
const GDEFS=`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
 <radialGradient id="gStone" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="#E9E4D8"/><stop offset=".55" stop-color="#B9B2A3"/><stop offset="1" stop-color="#7D776B"/></radialGradient>
 <radialGradient id="gDais" cx="50%" cy="40%" r="70%"><stop offset="0" stop-color="#8C8679"/><stop offset=".7" stop-color="#5E594F"/><stop offset="1" stop-color="#3F3B34"/></radialGradient>
 <linearGradient id="gWood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E0A869"/><stop offset=".5" stop-color="#C08447"/><stop offset="1" stop-color="#93602E"/></linearGradient>
 <linearGradient id="gWoodOk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#B9E39A"/><stop offset=".5" stop-color="#7FBF5E"/><stop offset="1" stop-color="#4E8A3A"/></linearGradient>
 <linearGradient id="gMetal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E8ECF2"/><stop offset="1" stop-color="#8A93A3"/></linearGradient>
 <radialGradient id="gLeaf" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#9FD27F"/><stop offset=".6" stop-color="#5E9C49"/><stop offset="1" stop-color="#3C6E30"/></radialGradient>
 <linearGradient id="gCanvas" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#F2B24C"/><stop offset=".5" stop-color="#E9963A"/><stop offset=".5" stop-color="#C9742A"/><stop offset="1" stop-color="#B8662A"/></linearGradient> <radialGradient id="gSnow" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".6" stop-color="#C9D6E2"/><stop offset="1" stop-color="#8797A8"/></radialGradient>
 <linearGradient id="gBelly" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#DCE6EF"/></linearGradient>
 <radialGradient id="gGold" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#FFF3B8"/><stop offset=".5" stop-color="#F2C24C"/><stop offset="1" stop-color="#B9851A"/></radialGradient>
</defs></svg>`;
(()=>{const d=document.createElement('div');d.innerHTML=GDEFS;document.body.appendChild(d.firstChild)})();
const INK2='stroke="#2B2520" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"';
Object.assign(SPR,{
 crate2:`<svg viewBox="0 0 64 64"><rect x="5" y="7" width="54" height="54" rx="5" fill="rgba(0,0,0,.25)"/><rect class="cbody" x="4" y="4" width="54" height="54" rx="5" fill="url(#gWood)" ${INK2}/><path d="M12 12h38v38H12z" fill="none" stroke="#7A4E25" stroke-width="2.5"/><path d="M12 12l38 38M50 12L12 50" stroke="#7A4E25" stroke-width="4" stroke-linecap="round"/><path d="M4 18h54M4 44h54" stroke="#A36D38" stroke-width="1.5" opacity=".6"/>${[[8,8],[54,8],[8,54],[54,54]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3" fill="url(#gMetal)" stroke="#2B2520" stroke-width="1.2"/>`).join('')}<path class="ccheck" d="M20 32l8 8 16-17" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
 worker:`<svg viewBox="0 0 64 64"><ellipse cx="32" cy="58" rx="16" ry="4" fill="rgba(0,0,0,.25)"/><g class="wbody"><path d="M18 58V40q14-10 28 0v18z" fill="#E07A3A" ${INK2}/><path d="M22 44h20" stroke="#FFD45A" stroke-width="3"/><circle cx="32" cy="27" r="12" fill="#F0C9A0" ${INK2}/><path d="M19 24q2-12 13-12t13 12z" fill="#F2B03C" ${INK2}/><path d="M17 24h30" ${INK2}/><circle class="weye" cx="28" cy="28" r="1.8" fill="#2B2520"/><circle class="weye" cx="36" cy="28" r="1.8" fill="#2B2520"/><path d="M29 33q3 2 6 0" fill="none" ${INK2}/></g></svg>`,
 tree2:`<svg viewBox="0 0 64 64"><ellipse cx="34" cy="57" rx="16" ry="4" fill="rgba(0,0,0,.28)"/><path d="M29 58l1-16h4l1 16z" fill="#7A4E25" ${INK2}/><g class="sway"><circle cx="32" cy="30" r="18" fill="url(#gLeaf)" ${INK2}/><circle cx="21" cy="34" r="10" fill="url(#gLeaf)" ${INK2}/><circle cx="43" cy="34" r="10" fill="url(#gLeaf)" ${INK2}/><circle cx="26" cy="23" r="4" fill="#B8E39A" opacity=".7"/><circle cx="38" cy="38" r="2.4" fill="#D94A3B"/><circle cx="24" cy="38" r="2.4" fill="#D94A3B"/></g></svg>`,
 tent2:`<svg viewBox="0 0 64 64"><ellipse cx="32" cy="57" rx="26" ry="4" fill="rgba(0,0,0,.28)"/><g class="tbody"><path d="M4 56L32 10l28 46z" fill="url(#gCanvas)" ${INK2}/><path class="tflap" d="M32 26l-11 30h22z" fill="#5A3A22" ${INK2}/><path d="M32 10v46" stroke="#2B2520" stroke-width="1.6" opacity=".5"/><path d="M32 10l-5-7M32 10l5-7" ${INK2}/><path class="tflag" d="M32 3l9 3-9 3z" fill="#D94A3B"/></g></svg>`,
 tuft:`<svg viewBox="0 0 64 64"><path d="M20 46q2-14 6-18q-1 10 2 18M30 46q0-18 4-24q1 14-1 24M38 46q3-12 8-16q-3 8-3 16" fill="#6FA35C" stroke="#3C6E30" stroke-width="1.6" stroke-linejoin="round"/></svg>`,
 penguin2:`<svg viewBox="0 0 64 64"><ellipse cx="32" cy="58" rx="15" ry="3.5" fill="rgba(0,0,0,.22)"/><g class="pbody"><path d="M14 40q0-26 18-30q18 4 18 30q-2 16-18 18q-16-2-18-18z" fill="#2E3A57" ${INK2}/><path d="M20 42q0-18 12-22q12 4 12 22q-2 12-12 13q-10-1-12-13z" fill="url(#gBelly)"/><path class="pwing" d="M14 34q-8 8-6 16q6-2 9-8" fill="#2E3A57" ${INK2}/><path class="pwing r" d="M50 34q8 8 6 16q-6-2-9-8" fill="#2E3A57" ${INK2}/><circle cx="26" cy="24" r="3.2" fill="#fff"/><circle cx="38" cy="24" r="3.2" fill="#fff"/><circle cx="26.8" cy="24.6" r="1.8" fill="#2B2520"/><circle cx="38.8" cy="24.6" r="1.8" fill="#2B2520"/><path d="M28 30l4 5 4-5z" fill="#F2A23C" ${INK2}/><circle cx="21" cy="31" r="2.6" fill="#F4A3A3" opacity=".7"/><circle cx="43" cy="31" r="2.6" fill="#F4A3A3" opacity=".7"/><path d="M22 57q4 3 8 0M34 57q4 3 8 0" fill="#F2A23C" ${INK2}/></g></svg>`,
 boulder:`<svg viewBox="0 0 64 64"><ellipse cx="34" cy="55" rx="24" ry="5" fill="rgba(0,0,0,.25)"/><path d="M8 50q-4-18 10-28q8-14 24-10q16 4 16 20q6 10-2 18z" fill="#8E96A3" ${INK2}/><path d="M14 30q6-10 18-10q-4 6-14 12zM32 18q12-2 18 8q-8-3-18-2z" fill="url(#gSnow)" stroke="#2B2520" stroke-width="1.4"/><path d="M22 42q8-4 14 2M40 34q6 2 8 8" fill="none" stroke="#5E6672" stroke-width="2" stroke-linecap="round"/></svg>`,
 igloo:`<svg viewBox="0 0 64 64"><ellipse cx="32" cy="56" rx="26" ry="4" fill="rgba(0,0,0,.2)"/><path d="M6 54q0-36 26-36t26 36z" fill="url(#gSnow)" ${INK2}/><path d="M12 42h40M9 50h46M20 30h24M24 18v12M40 18v12M18 42v8M32 30v12M46 42v8" stroke="#8797A8" stroke-width="1.6"/><path d="M24 54q0-12 8-12t8 12z" fill="#2E3A57" ${INK2}/><path class="tflag" d="M32 6v12M32 6l10 3-10 3" fill="#D94A3B" ${INK2}/></svg>`});


function stGuardian(tgt){return`<svg viewBox="-50 -50 100 100" class="stsv"><circle r="47" fill="url(#gDais)" stroke="#2B2520" stroke-width="2"/><circle r="40" fill="none" stroke="#2B2520" stroke-opacity=".35" stroke-width="1.5" stroke-dasharray="3 5"/>
  ${[0,1,2,3].map(k=>`<path transform="rotate(${k*90})" d="M0-46v6" stroke="#C9C2B2" stroke-width="2" stroke-linecap="round" opacity=".6"/>`).join('')}
  <g transform="rotate(${tgt*90})"><path class="strune" d="M0-47l5.5 7-5.5 7-5.5-7z" stroke="#2B2520" stroke-width="1.2"/></g>
  <g class="sthead2"><ellipse cx="3" cy="5" rx="25" ry="24" fill="rgba(0,0,0,.3)"/><path d="M-24 6q0-30 24-34q24 4 24 34q-4 20-24 22q-20-2-24-22z" fill="url(#gStone)" ${INK2}/>
   <path d="M-17-9q17-12 34 0" fill="none" stroke="#6E685D" stroke-width="2.2" stroke-linecap="round"/><path d="M0-36l7 11h-14z" fill="#C9C2B2" ${INK2}/>
   <circle class="steye" cx="-8.5" cy="-4" r="3.6"/><circle class="steye" cx="8.5" cy="-4" r="3.6"/><path d="M-15 10q15 10 30 0M-11 17q11 6 22 0" fill="none" stroke="#6E685D" stroke-width="2" stroke-linecap="round"/></g>
  <circle class="stpulse" r="44"/></svg>`}

S.connect();
/* ================= v28: drawn icon set — every emoji in the app is swapped for one of these ================= */
const IK='#2B2520';
const _c=(x,y,r,f,o='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${IK}" stroke-width="2" ${o}/>`;
const _e=(x,y,rx,ry,f,o='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${IK}" stroke-width="2" ${o}/>`;
const _p=(d,f='none',o='')=>`<path d="${d}" fill="${f}" stroke="${IK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" ${o}/>`;
const _r=(x,y,w,h,rx,f,o='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" stroke="${IK}" stroke-width="2" ${o}/>`;
const _d=(x,y,r=1.8)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${IK}"/>`;
const _h=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity=".55"/>`;
const _sv=b=>`<svg viewBox="0 0 48 48">${b}</svg>`;
const face=(x,y,s=1)=>_d(x-5*s,y)+_d(x+5*s,y)+`<path d="M${x-3*s} ${y+5*s}q${3*s} ${2.5*s} ${6*s} 0" fill="none" stroke="${IK}" stroke-width="2" stroke-linecap="round"/>`;
const ICN={
 apple:c=>_p('M24 14c-9-5-17 1-17 11s7 18 12 18c3 0 3-1 5-1s2 1 5 1c5 0 12-8 12-18s-8-16-17-11z',c)+_p('M24 14c0-4 2-7 5-9')+_p('M26 9c3-4 8-3 9-2c-2 4-6 5-9 2z','#6FA35C')+_h(15,22,3),
 watermelon:()=>_p('M4 18a20 20 0 0 0 40 0z','#5E9C49')+_p('M8 18a16 16 0 0 0 32 0z','#F25F5C')+[14,20,26,32].map((x,i)=>_d(x,23+i%2*4,1.4)).join(''),
 melon:()=>_e(24,26,18,15,'#C9E58A')+_p('M10 20q14 8 28 0M8 28q16 8 32 0','none','stroke-width="1.4"')+_h(16,19,3),
 banana:()=>_p('M8 12c4 18 18 26 32 22c-2 4-8 8-16 7C12 39 5 26 8 12z','#F6D34B')+_p('M8 12l-2-4'),
 strawberry:()=>_p('M24 44C12 36 8 24 12 18c4-4 20-4 24 0c4 6 0 18-12 26z','#E5484D')+_p('M14 16l4-6 6 4 6-4 4 6z','#6FA35C')+[[18,24],[26,22],[30,28],[22,31],[26,36],[18,32]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.2" fill="#FFE9A8"/>`).join(''),
 pizza:()=>_p('M6 10q18-8 36 0L24 44z','#F6C35A')+_p('M6 10q18-8 36 0l-2 5q-16-7-32 0z','#D9863B')+_c(20,20,3,'#D9483B')+_c(28,26,3,'#D9483B')+_c(24,34,2.5,'#D9483B'),
 cupcake:()=>_p('M12 26h24l-4 16H16z','#7DA2FF')+_p('M10 26c0-8 6-13 14-13s14 5 14 13z','#FF9EC4')+_c(24,11,3,'#E5484D'),
 cake:()=>_r(8,22,32,18,3,'#F7D9A8')+_p('M8 28q4 4 8 0t8 0 8 0 8 0','none')+_r(8,16,32,8,3,'#FF9EC4')+_r(22,6,4,10,2,'#7DA2FF')+_p('M24 2q3 3 0 5q-3-2 0-5z','#F6C35A'),
 pepper:()=>_p('M30 12c-8 0-22 10-24 26c8-2 22-8 28-20z','#E5484D')+_p('M30 12c2-4 6-6 10-5c0 4-3 7-7 7','#6FA35C'),
 carrot:()=>_p('M30 14L8 42l-2-2 22-30z','#F08A3C')+_p('M14 30l4 2M20 22l4 2','none','stroke-width="1.6"')+_p('M30 14c2-6 6-8 10-8M30 14c6-2 10 0 12 4M30 14c-2-4 0-8 4-10','none','stroke="#5E9C49"'),
 cheese:()=>_p('M4 34l30-20 10 8v14H4z','#F6D34B')+_p('M4 34h40','none')+_c(18,30,3,'#E0B43A','stroke-width="0"')+_c(30,25,2.5,'#E0B43A','stroke-width="0"')+_c(36,32,2,'#E0B43A','stroke-width="0"'),
 corn:()=>_p('M24 4c8 8 8 28 0 36c-8-8-8-28 0-36z','#F6D34B')+_p('M20 14h8M19 22h10M20 30h8','none','stroke-width="1.4"')+_p('M24 44c-8-6-12-16-10-26c4 8 8 16 10 26zM24 44c8-6 12-16 10-26c-4 8-8 16-10 26z','#6FA35C'),
 cup:c=>_p('M8 16h26v12a13 13 0 0 1-26 0z',c)+_p('M34 19h4a5 5 0 0 1 0 10h-4','none')+_p('M16 6q3 3 0 6M24 6q3 3 0 6','none','stroke-width="1.6"')+_p('M6 42h30','none'),
 juice:()=>_r(12,12,22,30,3,'#F6A93B')+_p('M12 22h22','none')+_p('M28 12l4-8h6','none')+_c(23,32,4,'#6FA35C'),
 milk:()=>_p('M14 14l4-8h12l4 8v28H14z','#F5F2EA')+_p('M14 24h20v10H14z','#7DA2FF'),
 dog:()=>_p('M10 14c-6 6-6 16 0 18l4-14zM38 14c6 6 6 16 0 18l-4-14z','#8A5A33')+_c(24,26,15,'#D9A26B')+_e(24,32,8,6,'#F5E1C8')+face(24,24)+_e(24,29,3,2.2,IK),
 cat:()=>_p('M10 22l2-14 10 8M38 22l-2-14-10 8','#F2A65A')+_c(24,27,15,'#F2A65A')+face(24,26)+_p('M10 30h-6M10 34h-6M38 30h6M38 34h6','none','stroke-width="1.4"'),
 rabbit:()=>_e(17,12,4,10,'#F5F2EA')+_e(31,12,4,10,'#F5F2EA')+_c(24,30,14,'#F5F2EA')+face(24,29)+_e(17,12,1.6,6,'#F4A3B4','stroke-width="0"')+_e(31,12,1.6,6,'#F4A3B4','stroke-width="0"'),
 lion:()=>_c(24,25,20,'#C9742A')+_c(24,26,13,'#F2B24C')+face(24,25)+_e(24,30,3,2,IK),
 frog:()=>_c(15,14,6,'#7BC86C')+_c(33,14,6,'#7BC86C')+_e(24,28,18,14,'#7BC86C')+_d(15,14,2.2)+_d(33,14,2.2)+_p('M14 30q10 7 20 0','none'),
 monkey:()=>_c(9,24,6,'#C99063')+_c(39,24,6,'#C99063')+_c(24,24,15,'#8A5A33')+_e(24,28,10,9,'#F0C9A0')+face(24,25),
 elephant:()=>_c(10,22,9,'#9AA4B2')+_c(38,22,9,'#9AA4B2')+_c(24,22,13,'#B8C0CC')+_p('M20 28q0 12 4 16q4-4 4-16','#B8C0CC')+_d(19,19)+_d(29,19),
 giraffe:()=>_p('M16 44V18q0-10 8-12l2 2q6 2 6 10v8h-6V44z','#F2C24C')+_c(20,24,2,'#B8742A','stroke-width="0"')+_c(23,34,2.4,'#B8742A','stroke-width="0"')+_c(19,40,2,'#B8742A','stroke-width="0"')+_e(30,12,9,6,'#F2C24C')+_d(31,10)+_p('M26 6l-1-4M30 6l1-4','none'),
 turtle:()=>_e(22,28,16,11,'#6FA35C')+_p('M14 28l8-6 8 6-8 6zM10 28h4M30 28h4','none','stroke-width="1.4"')+_c(40,26,5,'#9BD27F')+_d(41,25,1.2)+_p('M12 38l-2 4M32 38l2 4','none'),
 fish:c=>_p('M6 24c8-12 24-12 30 0c-6 12-22 12-30 0z',c)+_p('M36 24l8-7v14z',c)+_d(14,22,2)+_p('M22 16q4 8 0 16','none','stroke-width="1.4"'),
 butterfly:()=>_p('M24 22C18 6 4 8 6 18c1 6 10 8 18 4zM24 22c6-16 20-14 18-4c-1 6-10 8-18 4z','#B48CFF')+_p('M24 24c-8 2-14 10-10 16c4 2 10-6 10-16zM24 24c8 2 14 10 10 16c-4 2-10-6-10-16z','#FF9EC4')+_r(22,14,4,24,2,'#2B2520'),
 ladybug:()=>_c(24,27,15,'#E5484D')+_p('M24 12v30','none')+_p('M14 18a10 10 0 0 1 20 0z','#2B2520')+_c(17,28,2.5,IK)+_c(31,28,2.5,IK)+_c(19,36,2,IK)+_c(29,36,2,IK),
 penguin:()=>_e(24,27,14,17,'#2E3A57')+_e(24,30,9,12,'#F5F2EA')+_d(20,20)+_d(28,20)+_p('M21 25l3 4 3-4z','#F2A23C'),
 cow:()=>_p('M10 14l-6-4M38 14l6-4','none')+_c(24,22,14,'#F5F2EA')+_c(16,16,4,'#2B2520','stroke-width="0"')+_e(24,32,10,7,'#F4B6C2')+_d(20,32,1.4)+_d(28,32,1.4)+_d(18,20)+_d(30,20),
 duck:()=>_e(24,32,16,10,'#F6D34B')+_c(30,18,8,'#F6D34B')+_p('M37 18l7 2-7 3z','#F2A23C')+_d(31,16),
 rooster:()=>_p('M18 12q2-8 6-4q4-6 6 2q4-2 3 4H18z','#E5484D')+_e(24,30,12,13,'#F5F2EA')+_p('M34 28l8-8 0 14z','#4E7FB8')+_p('M28 18l6 2-6 2z','#F2A23C')+_d(26,17),
 camel:()=>_p('M6 40V28q4-12 10-4q4-10 10 0q6-4 8 2l4-10h6l-2 6v18M14 40v4M34 40v4','#E2B46B')+_d(40,15,1.4),
 horse:()=>_p('M12 44V30q0-14 12-20l4-6 3 6q8 6 8 16l-6 2-4-6v22z','#A86E3A')+_p('M24 10q-6 4-6 14','none','stroke="#5A3A22" stroke-width="3"')+_d(30,16),
 lizard:()=>_p('M8 30q8-14 20-10t16 4q-4 4-12 2-6 2-8 8-6 4-16-4z','#7BC86C')+_d(38,24,1.4)+_p('M14 34l-4 6M22 34l2 6','none'),
 bird:()=>_e(22,28,14,11,'#7DA2FF')+_p('M20 26q8 -2 12 6','none')+_c(32,18,7,'#7DA2FF')+_p('M38 18l6 2-6 2z','#F2A23C')+_d(33,17),
 parrot:()=>_e(24,28,11,15,'#5FC26A')+_c(24,14,9,'#E5484D')+_p('M30 14q8 2 4 10q-2-6-4-6z','#F6D34B')+_d(22,13),
 mouse:()=>_c(13,16,8,'#B9B4AE')+_c(35,16,8,'#B9B4AE')+_e(24,30,14,12,'#C9C4BE')+face(24,29,.8)+_c(24,33,2,'#E58C8C','stroke-width="1"'),
 panda:()=>_c(12,14,6,IK)+_c(36,14,6,IK)+_c(24,26,15,'#F5F2EA')+_e(18,24,4,5,IK)+_e(30,24,4,5,IK)+_c(18,24,1.4,'#fff','stroke-width="0"')+_c(30,24,1.4,'#fff','stroke-width="0"')+_e(24,32,3,2,IK),
 tiger:()=>_c(12,14,5,'#F08A3C')+_c(36,14,5,'#F08A3C')+_c(24,26,16,'#F08A3C')+_p('M24 10v6M12 22h5M31 22h5M14 30h4M30 30h4','none','stroke-width="2.4"')+_e(24,33,7,5,'#F5F2EA')+face(24,24),
 koala:()=>_c(10,18,8,'#9AA4B2')+_c(38,18,8,'#9AA4B2')+_c(24,26,15,'#B8C0CC')+_e(24,29,4,6,IK)+_d(18,23)+_d(30,23),
 unicorn:()=>_p('M24 4l3 12h-6z','#F6D34B')+_c(24,26,15,'#F5F2EA')+_p('M10 20q-2-10 8-8M38 20q2-10-8-8','#FF9EC4')+face(24,25),
 flamingo:()=>_e(26,22,10,8,'#FF8FB1')+_p('M22 26v18M18 44h8','none')+_p('M32 18q8-10 4-14q-6 0-4 6','none','stroke="#FF8FB1" stroke-width="4"')+_p('M36 4l4 3-4 2z','#2B2520'),
 bear:()=>_c(12,14,6,'#8A5A33')+_c(36,14,6,'#8A5A33')+_c(24,26,15,'#A86E3A')+_e(24,31,7,5,'#D9A26B')+_e(24,29,2.6,2,IK)+_d(18,23)+_d(30,23),
 bee:()=>_e(16,16,7,5,'#DDEBFF','opacity=".9"')+_e(32,16,7,5,'#DDEBFF','opacity=".9"')+_e(24,28,14,11,'#F6D34B')+_p('M18 18v20M26 17v22M32 19v18','none','stroke-width="3"')+_d(14,26),
 goat:()=>_p('M14 12q-4-6 2-8M34 12q4-6-2-8','none','stroke-width="3"')+_c(24,24,13,'#F5F2EA')+_p('M20 34q4 8 8 0','#E8E2D4')+_d(19,22)+_d(29,22),
 shell:()=>_p('M24 8L6 34q18 10 36 0z','#FFC1A1')+_p('M24 8L14 36M24 8v30M24 8l10 28','none','stroke-width="1.6"'),
 key:c=>_c(14,24,9,c)+_c(14,24,3,'#fff')+_p('M23 21h20v6H23zM36 27v6M42 27v5',c),
 oldkey:()=>_c(13,24,8,'#C9A06A')+_c(13,24,3.5,'#fff')+_p('M21 22h22v4H21zM34 26v8h4v-8M40 26v6','#C9A06A'),
 phone:()=>_r(14,4,20,40,4,'#4A5470')+_r(17,9,14,26,2,'#9FD6FF')+_c(24,39,1.8,'#fff'),
 landline:()=>_p('M8 20q16-12 32 0l-6 6-4-4H18l-4 4z','#E5484D')+_r(12,26,24,16,4,'#E5484D')+_c(24,34,4,'#fff'),
 balloon:c=>_e(24,18,13,15,c)+_p('M24 33l-2 3h4zM24 36q-4 4 0 8','none')+_h(18,12,3),
 teddy:()=>_c(13,12,5,'#B07C4A')+_c(35,12,5,'#B07C4A')+_c(24,20,11,'#C98E58')+_e(24,36,12,9,'#C98E58')+face(24,19,.8)+_e(24,37,6,5,'#E8C49A','stroke-width="1.4"'),
 bike:()=>_c(11,32,8,'none')+_c(37,32,8,'none')+_p('M11 32l9-14h12l5 14M20 18l6 14h-15M30 12h6','none'),
 scooter:()=>_c(12,36,5,'#2B2520')+_c(36,36,5,'#2B2520')+_p('M12 36h12l4-12h8l4 12M32 24l2-12h6','#E5484D'),
 book:c=>_p('M8 8h26a4 4 0 0 1 4 4v28H12a4 4 0 0 1-4-4z',c)+_p('M12 40a4 4 0 0 1 0-8h26','#F5F2EA')+_p('M16 14h14','none'),
 notebook:()=>_r(10,6,28,36,3,'#7DA2FF')+[12,20,28].map(y=>_p(`M8 ${y}h6`,'none')).join('')+_r(18,12,14,6,1,'#F5F2EA','stroke-width="1.4"'),
 glasses:()=>_c(14,26,8,'#2B2520')+_c(34,26,8,'#2B2520')+_p('M22 26h4M6 24l-3-6M42 24l3-6','none')+_h(11,23,2)+_h(31,23,2),
 guitar:()=>_c(18,32,9,'#E08A3C')+_c(24,24,7,'#E08A3C')+_p('M27 21l14-14 3 3-14 14','#8A5A33')+_c(19,31,2.6,IK),
 violin:()=>_p('M20 22c-6 0-8 6-4 9c-5 3-3 11 4 11h8c7 0 9-8 4-11c4-3 2-9-4-9z','#B8662A')+_r(22,4,4,20,2,'#5A3A22')+_p('M24 26v14','none','stroke-width="1"'),
 cactus:()=>_p('M20 44V12a4 4 0 0 1 8 0v32M20 30h-6a4 4 0 0 1-4-4v-6a3 3 0 0 1 6 0v4h4M28 24h6v-6a3 3 0 0 1 6 0v6a4 4 0 0 1-4 4h-8','#6FA35C')+_p('M12 44h24','none'),
 palm:()=>_p('M24 44q-2-16 2-26','none','stroke="#8A5A33" stroke-width="4"')+_p('M26 18Q14 8 4 16q10-2 22 2zM26 18q10-10 20-4q-10 0-20 4zM26 18q-4-12 4-16q-2 8-4 16z','#5E9C49'),
 tophat:()=>_r(14,8,20,26,3,'#2B2520')+_e(24,36,20,5,'#2B2520')+_r(14,26,20,5,0,'#E5484D'),
 sunhat:()=>_e(24,30,20,8,'#F2C24C')+_p('M14 30q0-14 10-14t10 14z','#F2C24C')+_p('M14 28q10 4 20 0','none','stroke="#E5484D" stroke-width="3"'),
 flashlight:()=>_r(6,20,24,10,3,'#4A5470')+_p('M30 18l10-6v26l-10-6z','#9AA4B2')+_p('M42 18l4-2M42 25h4M42 32l4 2','none','stroke="#F6D34B" stroke-width="2.4"'),
 candle:()=>_r(18,18,12,24,2,'#F5F2EA')+_p('M24 4q6 6 0 12q-6-6 0-12z','#F6A93B')+_p('M24 16v2','none'),
 gift:()=>_r(8,18,32,24,2,'#E5484D')+_r(6,12,36,8,2,'#FF7A7A')+_p('M24 12v30','none','stroke="#F6D34B" stroke-width="4"')+_p('M24 12c-6-8-14-2-8 0zM24 12c6-8 14-2 8 0z','#F6D34B'),
 box:()=>_p('M6 16l18-8 18 8v20l-18 8-18-8z','#D9A066')+_p('M6 16l18 8 18-8M24 24v20','none'),
 scissors:()=>_c(13,36,6,'#E5484D')+_c(35,36,6,'#E5484D')+_p('M17 31L34 6M31 31L14 6','none','stroke-width="2.6"'),
 drum:()=>_e(24,16,16,6,'#F5F2EA')+_p('M8 16v18q16 10 32 0V16','#E5484D')+_p('M8 22l8 14M40 22l-8 14M16 22l8 14 8-14','none','stroke-width="1.4"')+_p('M30 4l-8 10M40 6l-12 8','none'),
 soccer:()=>_c(24,24,19,'#F5F2EA')+_p('M24 16l7 5-3 8h-8l-3-8z','#2B2520')+_p('M24 16V6M31 21l9-3M28 29l5 8M20 29l-5 8M17 21l-9-3','none'),
 basketball:()=>_c(24,24,19,'#F08A3C')+_p('M5 24h38M24 5v38M10 11q10 13 0 26M38 11q-10 13 0 26','none'),
 rocket:()=>_p('M24 4c8 6 10 18 6 28h-12c-4-10-2-22 6-28z','#F5F2EA')+_c(24,18,4,'#7DA2FF')+_p('M18 32l-6 8 8-2M30 32l6 8-8-2','#E5484D')+_p('M21 34q3 10 6 0','#F6A93B'),
 plane:()=>_p('M4 26l40-14-6 8-14 4 8 14-6 2-10-12-10 2z','#9FD6FF'),
 car:c=>_p('M6 30l4-10q2-4 6-4h14q4 0 7 4l5 10v6H6z',c)+_p('M14 20l-2 6h22l-3-6z','#BFE3F2')+_c(14,36,5,'#2B2520')+_c(34,36,5,'#2B2520'),
 moon:()=>_p('M32 6a18 18 0 1 0 10 28A15 15 0 0 1 32 6z','#F6D34B'),
 star:()=>_p('M24 4l6 13 14 2-10 10 2 14-12-7-12 7 2-14L4 19l14-2z','#F6D34B')+_h(19,17,2.5),
 sunflower:()=>[0,1,2,3,4,5,6,7].map(k=>`<ellipse cx="24" cy="10" rx="5" ry="8" fill="#F6D34B" stroke="${IK}" stroke-width="1.6" transform="rotate(${k*45} 24 22)"/>`).join('')+_c(24,22,7,'#8A5A33')+_p('M24 30v16','none','stroke="#5E9C49" stroke-width="3"'),
 rose:()=>_p('M24 30v16','none','stroke="#5E9C49" stroke-width="3"')+_p('M28 38q8-4 8-10q-6 0-8 6','#6FA35C')+_c(24,18,11,'#E5484D')+_p('M18 16q6-6 12 0q-6 6-12 0zM20 22q4 4 8 0','none','stroke-width="1.6"'),
 tulip:()=>_p('M24 30v16','none','stroke="#5E9C49" stroke-width="3"')+_p('M14 10l5 6 5-8 5 8 5-6v12a10 10 0 0 1-20 0z','#FF8FB1'),
 tree:()=>_r(21,30,6,14,2,'#8A5A33')+_c(24,20,14,'#6FA35C')+_c(16,24,7,'#86BB72','stroke-width="0"')+_c(31,15,5,'#86BB72','stroke-width="0"'),
 umbrella:()=>_p('M4 24a20 18 0 0 1 40 0q-5-4-10 0q-5-4-10 0q-5-4-10 0q-5-4-10 0z','#7DA2FF')+_p('M24 24v16a4 4 0 0 1-8 0','none'),
 shop:()=>_r(8,20,32,22,2,'#F5F2EA')+_p('M6 12h36l-2 10H8z','#E5484D')+_p('M12 12v10M18 12v10M24 12v10M30 12v10M36 12v10','none','stroke="#fff" stroke-width="2"')+_r(18,28,12,14,1,'#9FD6FF'),
 beach:()=>_p('M2 40q22-10 44 0v6H2z','#F6D9A0')+_p('M24 40L20 12','none','stroke-width="2.4"')+_p('M20 12q-12 0-14 8q8-4 14-8zM20 12q10-4 16 4q-8-2-16-4z','#E5484D')+_c(38,12,5,'#F6D34B'),
 city:()=>_r(6,18,10,26,1,'#7DA2FF')+_r(18,8,12,36,1,'#9FD6FF')+_r(32,22,10,22,1,'#4E7FB8')+[12,18,24,30].map(y=>`<rect x="21" y="${y}" width="6" height="3" fill="#fff"/>`).join(''),
 mountain:()=>_p('M2 42L18 14l8 12 6-8 14 24z','#9AA4B2')+_p('M18 14l-5 9 4-2 3 3 3-4z','#F5F2EA'),
 wave:()=>_p('M2 30q6-10 12-4t12 0 12 0 10 0v14H2z','#4E95C0')+_p('M2 24q6-8 12-2t12 0','none','stroke="#BFE3F2" stroke-width="2.4"'),
 house:()=>_p('M8 22L24 8l16 14v20H8z','#F2A7A0')+_p('M4 24L24 6l20 18','none','stroke-width="2.6"')+_r(20,30,8,12,1,'#8A5A33')+_r(30,24,6,6,1,'#9FD6FF'),
 island:()=>_e(24,38,20,6,'#F6D9A0')+_p('M24 36q-1-14 3-20','none','stroke="#8A5A33" stroke-width="3"')+_p('M27 16q-10-6-18 0q8 0 18 0zM27 16q8-8 16-2q-8 0-16 2z','#5E9C49')+_p('M2 44q10-4 22 0t22 0','none','stroke="#4E95C0" stroke-width="2.4"'),
 castle:()=>_p('M6 44V16h6v4h4v-4h6v4h4v-4h6v4h4v-4h6v28z','#C9C4BE')+_p('M20 44V32a4 4 0 0 1 8 0v12z','#8A5A33')+_p('M24 16V4l8 3-8 3','#E5484D'),
 crown:()=>_p('M6 38L4 14l10 10 10-16 10 16 10-10-2 24z','#F6D34B')+_r(6,36,36,6,2,'#E2A93B')+_c(24,8,2.4,'#E5484D'),
 anchor:()=>_c(24,9,4,'none')+_p('M24 13v29M14 20h20M8 30q2 12 16 12t16-12M8 30l-3 4M40 30l3 4','none','stroke-width="2.6"'),
 boat:()=>_p('M6 30h36l-6 10H12z','#A86E3A')+_p('M24 30V6l14 20H24','#F5F2EA')+_p('M24 8L12 26h12','#FF8FB1'),
 pick:()=>_p('M8 14q16-12 32 0q-16-6-32 0z','#9AA4B2')+_p('M24 10L14 44','none','stroke="#8A5A33" stroke-width="4"'),
 gem:()=>_p('M10 18l6-10h16l6 10-14 24z','#7FE3F0')+_p('M10 18h28M16 8l8 34 8-34','none','stroke-width="1.4"'),
 rock:()=>_p('M6 38q-2-14 8-20q6-10 18-6q12 4 12 16q4 8-2 12z','#9AA4B2')+_p('M16 26q6-4 10 0','none','stroke="#fff" stroke-width="1.6" opacity=".6"'),
 telescope:()=>_p('M8 22l26-12 4 8-26 12z','#7DA2FF')+_p('M22 26l-6 18M24 26l8 18','none'),
 train:()=>_r(8,8,32,28,6,'#E5484D')+_r(13,13,22,10,2,'#BFE3F2')+_c(16,30,3,'#F6D34B')+_c(32,30,3,'#F6D34B')+_p('M12 40l-4 6M36 40l4 6M16 36v4h16v-4','none'),
 tracks:()=>_p('M14 4L8 44M34 4l6 40','none','stroke-width="2.4"')+[10,18,26,34,42].map(y=>_p(`M${12-y/8} ${y}h${24+y/4}`,'none','stroke="#8A5A33" stroke-width="3"')).join(''),
 suitcase:()=>_r(6,14,36,26,4,'#C9742A')+_p('M18 14V8h12v6','none')+_p('M6 24h36','none'),
 scroll:()=>_p('M10 10h26v28H14a4 4 0 0 1-4-4z','#F5E1B8')+_c(10,10,4,'#E8C88A')+_c(36,38,4,'#E8C88A')+_p('M16 18h14M16 24h14M16 30h10','none','stroke-width="1.6"'),
 door:()=>_p('M10 44V10q14-8 28 0v34z','#A86E3A')+_c(32,28,2.4,'#F6D34B'),
 shield:()=>_p('M24 4l16 6v12c0 12-8 18-16 22c-8-4-16-10-16-22V10z','#4E7FB8')+_p('M24 10v28M14 20h20','none','stroke="#F6D34B" stroke-width="3"'),
 circus:()=>_p('M4 40l20-30 20 30z','#E5484D')+_p('M12 40l12-30M36 40L24 10','none','stroke="#fff" stroke-width="3"')+_p('M24 10V2l6 3-6 3','#F6D34B'),
 clown:()=>_c(24,26,14,'#F5E1C8')+_c(12,18,6,'#E5484D')+_c(36,18,6,'#E5484D')+_c(24,28,3.5,'#E5484D')+face(24,24)+_p('M18 8l6-6 6 6z','#7DA2FF'),
 temple:()=>_p('M4 16L24 4l20 12z','#E8E2D4')+[10,18,26,34].map(x=>_r(x,18,5,20,1,'#E8E2D4')).join('')+_r(4,38,40,6,1,'#C9C4BE'),
 painting:()=>_r(6,8,36,30,2,'#C9A06A')+_r(11,13,26,20,1,'#BFE3F2')+_p('M11 33l9-10 6 6 4-4 7 8z','#6FA35C')+_c(30,19,3,'#F6D34B'),
 vase:()=>_p('M18 6h12l-2 6q10 6 8 18q-2 12-12 14q-10-2-12-14q-2-12 8-18z','#C9742A')+_p('M14 24h20M16 32h16','none','stroke="#F5E1C8" stroke-width="2"'),
 sun:()=>[0,1,2,3,4,5,6,7].map(k=>`<path d="M24 2v6" stroke="#F2B03C" stroke-width="3.5" stroke-linecap="round" transform="rotate(${k*45} 24 24)"/>`).join('')+_c(24,24,11,'#F6C23C'),
 bee2:()=>ICN.bee(),
 eye:()=>_p('M4 24q20-20 40 0q-20 20-40 0z','#F5F2EA')+_c(24,24,7,'#4E7FB8')+_d(24,24,3)+_h(21,21,1.5),
 heart:()=>_p('M24 42C6 30 4 20 8 13c4-6 12-6 16 1c4-7 12-7 16-1c4 7 2 17-16 29z','#E5484D')+_h(14,16,3),
 lock:()=>_p('M16 20v-6a8 8 0 0 1 16 0v6','none','stroke-width="3"')+_r(10,20,28,22,4,'#F6C23C')+_c(24,30,3,IK),
 unlock:()=>_p('M16 20v-6a8 8 0 0 1 16 0','none','stroke-width="3"')+_r(10,20,28,22,4,'#8BE36A')+_c(24,30,3,IK),
 speaker:()=>_p('M6 18h8l10-8v28l-10-8H6z','#9FD6FF')+_p('M30 16q6 8 0 16M35 11q10 13 0 26','none','stroke-width="2.4"'),
 mute:()=>_p('M6 18h8l10-8v28l-10-8H6z','#C9C4BE')+_p('M30 18l10 12M40 18L30 30','none','stroke="#E5484D" stroke-width="3"'),
 refresh:()=>_p('M38 20a15 15 0 1 0 1 10','none','stroke-width="3.5"')+_p('M40 8v12H28z','#2B2520'),
 gamepad:()=>_p('M10 16h28a8 8 0 0 1 8 8l-2 10a5 5 0 0 1-9 2l-3-4H16l-3 4a5 5 0 0 1-9-2L2 24a8 8 0 0 1 8-8z','#7DA2FF')+_p('M12 22v8M8 26h8','none','stroke-width="2.6"')+_c(32,24,2.4,'#E5484D')+_c(37,28,2.4,'#F6D34B'),
 brain:()=>_p('M24 8c-4-4-12-2-12 4c-6 0-8 8-4 12c-4 4-2 12 4 12c0 6 8 8 12 4c4 4 12 2 12-4c6 0 8-8 4-12c4-4 2-12-4-12c0-6-8-8-12-4z','#FF9EC4')+_p('M24 8v32M16 16q4 4 0 8M32 16q-4 4 0 8M16 30q4-2 8 0M32 30q-4-2-8 0','none','stroke-width="1.6"'),
 child:()=>_c(24,16,10,'#F0C9A0')+_p('M14 14q2-10 10-10t10 10q-4-4-10-4t-10 4z','#8A5A33')+face(24,17,.7)+_p('M12 46q0-16 12-16t12 16z','#7DA2FF'),
 tv:()=>_r(4,10,40,28,4,'#4A5470')+_r(8,14,32,20,2,'#9FD6FF')+_p('M18 4l6 6 6-6M16 44h16','none'),
 trophy:()=>_p('M14 6h20v10a10 10 0 0 1-20 0z','#F6C23C')+_p('M14 10H8a6 6 0 0 0 6 8M34 10h6a6 6 0 0 1-6 8','none')+_p('M20 26h8v8h-8zM14 34h20v8H14z','#E2A93B'),
 medal:()=>_p('M16 4l8 14 8-14','none','stroke="#7DA2FF" stroke-width="4"')+_c(24,30,12,'#F6C23C')+_p('M24 24l2 4h4l-3 3 1 4-4-2-4 2 1-4-3-3h4z','#fff','stroke-width="1"'),
 magnifier:()=>_c(20,20,12,'#BFE3F2')+_p('M29 29l12 12','none','stroke-width="5"'),
 puzzle:()=>_p('M8 14h10a4 4 0 1 1 8 0h10v10a4 4 0 1 0 0 8v10H8V32a4 4 0 1 1 0-8z','#8BE36A'),
 palette:()=>_p('M24 4C12 4 4 13 4 24s9 20 18 20c4 0 4-4 2-6s0-6 4-6h6c6 0 10-4 10-10C44 12 35 4 24 4z','#F5E1B8')+_c(14,20,3,'#E5484D','stroke-width="0"')+_c(22,12,3,'#F6D34B','stroke-width="0"')+_c(32,14,3,'#7DA2FF','stroke-width="0"')+_c(36,24,3,'#6FA35C','stroke-width="0"'),
 map:()=>_p('M4 10l12-4 16 6 12-4v30l-12 4-16-6-12 4z','#F5E1B8')+_p('M16 6v30M32 12v30','none','stroke-width="1.4"')+_p('M22 26l4 4M26 26l-4 4','none','stroke="#E5484D" stroke-width="2.4"'),
 paw:()=>_e(24,32,10,8,'#A86E3A')+_c(12,20,4,'#A86E3A')+_c(19,12,4,'#A86E3A')+_c(29,12,4,'#A86E3A')+_c(36,20,4,'#A86E3A'),
 bulb:()=>_p('M24 4a14 14 0 0 0-8 25v7h16v-7A14 14 0 0 0 24 4z','#F6D34B')+_p('M18 40h12M20 44h8','none'),
 diamond:()=>_p('M24 4l18 20-18 20L6 24z','#7DA2FF'),
 newmoon:()=>_c(24,24,18,'#4A5470')+_c(18,18,4,'#5D6694','stroke-width="0"'),
 cards:()=>_r(6,8,22,30,3,'#7DA2FF','transform="rotate(-10 17 23)"')+_r(20,10,22,30,3,'#F5F2EA','transform="rotate(8 31 25)"')+_p('M30 20l3 6h6l-5 4 2 6-6-4-6 4 2-6-5-4h6z','#E5484D','stroke-width="1.2"'),
 dance:()=>_c(24,8,5,'#F0C9A0')+_p('M24 14l-2 14 -8 14M22 28l8 14M22 18l-10-4M24 18l10 6','none','stroke-width="3"')+_p('M18 28h12l-2-10h-8z','#E5484D'),
 ice:()=>_p('M10 14l14-8 14 8v20l-14 8-14-8z','#BFE3F2')+_p('M10 14l14 8 14-8M24 22v20','none','stroke-width="1.6"')+_h(16,16,2.5),
 stretch:()=>_c(24,8,5,'#F0C9A0')+_p('M24 14v14M24 28l-8 16M24 28l8 16M10 10l14 8 14-8','none','stroke-width="3"'),
 party:()=>_p('M6 42l10-26 16 16z','#F6D34B')+_p('M30 8q4 4 0 8M38 14l4-4M36 22q4-2 8 0','none','stroke="#E5484D" stroke-width="2.4"')+_c(36,6,2,'#7DA2FF','stroke-width="0"'),
 thumbUp:()=>_p('M14 22h6l6-14q4 0 4 6v6h10q4 0 3 5l-3 14q-1 3-4 3H14z','#F0C9A0')+_r(6,22,8,20,2,'#7DA2FF'),
 thumbDown:()=>`<g transform="rotate(180 24 24)">${ICN.thumbUp()}</g>`,
 arrowR:()=>_p('M6 20h24v-8l14 12-14 12v-8H6z','#7DA2FF'),
 rockplain:()=>ICN.rock(),
 square:c=>_r(8,8,32,32,6,c)};
const CHOICE=(k,...a)=>_sv(ICN[k](...a));
const EMAP0={'🍎':['apple','#E5484D'],'🍏':['apple','#8BCB5A'],'🍉':['watermelon'],'🍈':['melon'],'🍌':['banana'],'🍓':['strawberry'],'🍕':['pizza'],'🧁':['cupcake'],'🍰':['cake'],'🌶':['pepper'],'🥕':['carrot'],'🧀':['cheese'],'🌽':['corn'],'☕':['cup','#C98E58'],'🍵':['cup','#8BCB5A'],'🧃':['juice'],'🥛':['milk'],
 '🐶':['dog'],'🐕':['dog'],'🐱':['cat'],'🐰':['rabbit'],'🦁':['lion'],'🐸':['frog'],'🐵':['monkey'],'🐘':['elephant'],'🦒':['giraffe'],'🐢':['turtle'],'🐟':['fish','#7DA2FF'],'🐠':['fish','#F6A93B'],'🦋':['butterfly'],'🐞':['ladybug'],'🐧':['penguin'],'🐮':['cow'],'🦆':['duck'],'🐓':['rooster'],'🐔':['rooster'],'🐫':['camel'],'🐪':['camel'],'🐎':['horse'],'🦎':['lizard'],'🐦':['bird'],'🦜':['parrot'],'🐭':['mouse'],'🐼':['panda'],'🐯':['tiger'],'🐨':['koala'],'🦄':['unicorn'],'🦩':['flamingo'],'🐻':['bear'],'🐝':['bee'],'🐐':['goat'],'🐚':['shell'],'🦊':['tiger'],'🐺':['koala'],'🐑':['goat'],'🌿':['palm'],
 '🔑':['key','#F6C23C'],'🗝':['oldkey'],'📱':['phone'],'☎':['landline'],'🎈':['balloon','#E5484D'],'🧸':['teddy'],'🚲':['bike'],'🛵':['scooter'],'📚':['book','#7DA2FF'],'📓':['notebook'],'🕶':['glasses'],'🎸':['guitar'],'🎻':['violin'],'🌵':['cactus'],'🌴':['palm'],'🎩':['tophat'],'👒':['sunhat'],'🔦':['flashlight'],'🕯':['candle'],'🎁':['gift'],'📦':['box'],'✂':['scissors'],'🥁':['drum'],'⚽':['soccer'],'🏀':['basketball'],'🚀':['rocket'],'✈':['plane'],'🚗':['car','#E5484D'],'🌙':['moon'],'⭐':['star'],'🌻':['sunflower'],'🌹':['rose'],'🌷':['tulip'],'🌳':['tree'],'☂':['umbrella'],'🏪':['shop'],'🏖':['beach'],'🏙':['city'],'⛰':['mountain'],'🌊':['wave'],'🏡':['house'],'🏝':['island'],'🏰':['castle'],'👑':['crown'],'⚓':['anchor'],'⛵':['boat'],'⛏':['pick'],'💎':['gem'],'🪨':['rock'],'🔭':['telescope'],'🚂':['train'],'🚆':['train'],'🛤':['tracks'],'🧳':['suitcase'],'📜':['scroll'],'🚪':['door'],'🛡':['shield'],'🎪':['circus'],'🤡':['clown'],'🏛':['temple'],'🖼':['painting'],'🏺':['vase'],'☀':['sun'],'🏢':['city'],'🚦':['city'],
 '👀':['eye'],'👁':['eye'],'❤':['heart'],'🔒':['lock'],'🔓':['unlock'],'🔊':['speaker'],'🔇':['mute'],'🔄':['refresh'],'🎮':['gamepad'],'🧠':['brain'],'🧒':['child'],'📺':['tv'],'🏆':['trophy'],'🏅':['medal'],'🔎':['magnifier'],'🧩':['puzzle'],'🎨':['palette'],'🗺':['map'],'🐾':['paw'],'💡':['bulb'],'🔷':['diamond'],'🌑':['newmoon'],'🃏':['cards'],'💃':['dance'],'🧊':['ice'],'🤸':['stretch'],'🎉':['party'],'👍':['thumbUp'],'👎':['thumbDown'],'➜':['arrowR'],'🟥':['square','#E5484D'],'🟦':['square','#4E7FB8'],'🟩':['square','#6FA35C'],'🟨':['square','#F6D34B'],'🙂':['child'],'🎯':['star'],
 '⬆':['A0'],'➡':['A1'],'⬇':['A2'],'⬅':['A3']};
const EMAP={};for(const[k,[n,...a]]of Object.entries(EMAP0))EMAP[k]=n[0]==='A'&&n.length===2?ARW_SVG(+n[1]):CHOICE(n,...a);
const EMO_RE=new RegExp(Object.keys(EMAP).sort((a,b)=>b.length-a.length).map(k=>k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'gu');
function deEmo(root){if(!root)return;const test=n=>{EMO_RE.lastIndex=0;return EMO_RE.test(n.data)};
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>{const p=n.parentNode;if(!p||!p.closest||p.closest('svg,script,style,textarea,title'))return 2;n.data.indexOf('️')>=0&&(n.data=n.data.replace(/️/g,''));return test(n)?1:2}});
  const list=[];while(w.nextNode())list.push(w.currentNode);
  list.forEach(n=>{const f=document.createElement('span');f.innerHTML=esc(n.data).replace(EMO_RE,m=>`<i class="emo" aria-hidden="true">${EMAP[m]}</i>`);n.replaceWith(...f.childNodes)})}
new MutationObserver(ms=>{for(const m of ms){if(m.type==='characterData'){const p=m.target.parentNode;if(p)deEmo(p);continue}m.addedNodes.forEach(n=>{if(n.nodeType===1)deEmo(n);else if(n.nodeType===3&&n.parentNode)deEmo(n.parentNode)})}}).observe(document.body,{childList:true,subtree:true,characterData:true});
deEmo(document.body);

/* ================= v29 ================= */
/* shared frame: coins, 3 hints that cost coins, wrong answers cost coins, give up → level down, solve → level up, ↺ restart the same puzzle */
const RE_SVG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v5h5"/></svg>';
const PZ_NORESTART=['pz_rid','pz_door'];
/* ================= v29: river crossing — dry bank, green meadow, full-body animals, rowing boat ================= */
const RK='stroke="#2B2520" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';
function quad(o){/* side view facing right, viewBox 0 0 80 64 */
  const legs=o.legs.map(([x,c],k)=>`<path class="lg lg${k}" d="M${x} ${o.ly}v${o.ll}" stroke="${c||o.lc}" stroke-width="${o.lw}" stroke-linecap="round" style="transform-origin:${x}px ${o.ly}px"/>`).join('');
  return`<svg viewBox="0 0 80 64" class="beast"><ellipse cx="40" cy="61" rx="${o.sw||24}" ry="2.6" fill="rgba(0,0,0,.25)"/><g class="bd">${o.tail?`<g class="tail" style="transform-origin:${o.tx}px ${o.ty}px">${o.tail}</g>`:''}${legs}${o.body}<g class="hd" style="transform-origin:${o.hx}px ${o.hy}px">${o.head}<g class="eye"><circle cx="${o.ex}" cy="${o.ey}" r="${o.er||2}" fill="#2B2520"/><circle cx="${o.ex+.7}" cy="${o.ey-.7}" r=".7" fill="#fff"/></g></g></g></svg>`}
const BEAST={
 wolf:quad({lc:'#6E7684',lw:4.6,ly:44,ll:15,legs:[[22],[30,'#59616E'],[48],[56,'#59616E']],tx:14,ty:34,tail:`<path d="M15 34q-12 2-13 14q8-2 14-10z" fill="#8E96A3" ${RK}/><path d="M4 46q2-4 6-6" stroke="#E8EDF2" stroke-width="3" stroke-linecap="round"/>`,
   body:`<path d="M14 36q2-12 20-12h18q12 0 14 10q1 10-10 12H24q-10 0-10-10z" fill="#8E96A3" ${RK}/><path d="M28 44q10 3 22 0" stroke="#E8EDF2" stroke-width="3" fill="none" stroke-linecap="round"/>`,
   hx:62,hy:30,head:`<path d="M58 22l2-12 6 9zM66 21l4-10 4 11z" fill="#6E7684" ${RK}/><path d="M56 24q4-6 14-4l10 8q-2 6-8 6h-8q-8 0-8-10z" fill="#8E96A3" ${RK}/><path d="M72 32q4 0 7-3" stroke="#E8EDF2" stroke-width="2.4" fill="none"/><circle cx="79" cy="28" r="2" fill="#2B2520"/>`,ex:66,ey:25}),
 dog:quad({lc:'#9A6A42',lw:4.8,ly:44,ll:14,legs:[[22],[30,'#7A4E25'],[48],[56,'#7A4E25']],tx:14,ty:32,tail:`<path d="M16 34q-8-6-6-16" stroke="#C99063" stroke-width="5" fill="none" stroke-linecap="round"/>`,
   body:`<path d="M14 36q0-12 18-12h20q14 0 14 10q0 10-12 12H24q-10 0-10-10z" fill="#C99063" ${RK}/><path d="M34 26q8 6 16 0" fill="#E8C49A" opacity=".8"/>`,
   hx:62,hy:28,head:`<path d="M56 22q2-10 12-10q10 0 12 10l0 6q-2 8-12 8q-12 0-12-14z" fill="#C99063" ${RK}/><path d="M58 14q-6 2-6 14q4-1 6-6z" fill="#7A4E25" ${RK}/><ellipse cx="78" cy="26" rx="3" ry="2.4" fill="#2B2520"/><path d="M72 32q4 2 7 0" stroke="#2B2520" stroke-width="1.6" fill="none"/><path d="M42 26l2 6M46 26l1 6" stroke="#E5484D" stroke-width="2.4"/>`,ex:68,ey:21}),
 fox:quad({lc:'#2B2520',lw:4,ly:44,ll:15,legs:[[23],[31],[47],[55]],tx:14,ty:32,tail:`<path d="M16 34q-14-2-15 12q10 2 17-6z" fill="#E8894A" ${RK}/><path d="M2 46q2-5 7-6l-1 6z" fill="#fff"/>`,
   body:`<path d="M15 36q2-12 18-12h18q12 0 14 10q0 10-10 12H25q-10 0-10-10z" fill="#E8894A" ${RK}/><path d="M50 44q8-2 12-8q-8 2-12 8z" fill="#fff"/>`,
   hx:62,hy:28,head:`<path d="M58 22l1-13 7 9zM67 20l5-11 3 13z" fill="#E07A3A" ${RK}/><path d="M56 24q4-7 14-5l11 9q-3 5-9 5h-8q-8 0-8-9z" fill="#E8894A" ${RK}/><path d="M66 31q6 3 14-2" fill="#fff"/><circle cx="80" cy="27.5" r="1.8" fill="#2B2520"/>`,ex:67,ey:24}),
 sheep:quad({lc:'#3A3330',lw:4,ly:44,ll:15,legs:[[24],[31],[47],[54]],tx:15,ty:34,tail:`<circle cx="13" cy="34" r="4" fill="#FBF7EE" ${RK}/>`,
   body:`<path d="M14 36a8 8 0 0 1 6-12a9 9 0 0 1 14-4a9 9 0 0 1 14 2a8 8 0 0 1 12 6a8 8 0 0 1-2 14a8 8 0 0 1-12 4a9 9 0 0 1-14 0a8 8 0 0 1-14-4a8 8 0 0 1-4-6z" fill="#FBF7EE" ${RK}/>`,
   hx:62,hy:30,head:`<ellipse cx="66" cy="30" rx="8" ry="10" fill="#4A3F3A" ${RK} transform="rotate(20 66 30)"/><path d="M58 22q-6-2-8 2q4 2 8 2z" fill="#4A3F3A" ${RK}/><path d="M60 20a6 6 0 0 1 10-2" fill="#FBF7EE" ${RK}/>`,ex:69,ey:28,er:1.8}),
 cat:quad({lc:'#E9A15A',lw:3.8,ly:44,ll:14,legs:[[25],[31,'#C9823F'],[47],[53,'#C9823F']],tx:16,ty:34,tail:`<path d="M17 36q-12-2-10-18q2-6 6-4" stroke="#E9A15A" stroke-width="4.5" fill="none" stroke-linecap="round"/>`,
   body:`<path d="M16 38q0-12 16-12h16q12 0 13 9q0 9-10 11H26q-10 0-10-8z" fill="#E9A15A" ${RK}/><path d="M30 28v6M36 27v7M42 27v7" stroke="#C9823F" stroke-width="2"/>`,
   hx:62,hy:28,head:`<path d="M56 20l2-10 6 6zM68 16l6-6 1 10z" fill="#E9A15A" ${RK}/><circle cx="66" cy="26" r="11" fill="#E9A15A" ${RK}/><path d="M72 30l2 1M70 31h8M70 33l7 2" stroke="#2B2520" stroke-width="1"/><path d="M74 28l2 1.5-2 1z" fill="#E5848C"/>`,ex:69,ey:24}),
 mouse:quad({lc:'#8E8780',lw:3,ly:46,ll:10,sw:16,legs:[[32],[36],[48],[52]],tx:22,ty:40,tail:`<path d="M24 42q-14 4-20-6" stroke="#E5A4A4" stroke-width="2.2" fill="none" stroke-linecap="round"/>`,
   body:`<ellipse cx="42" cy="40" rx="18" ry="11" fill="#B9B4AE" ${RK}/>`,
   hx:58,hy:36,head:`<circle cx="56" cy="26" r="7" fill="#B9B4AE" ${RK}/><circle cx="56" cy="26" r="3.6" fill="#F1B7B7"/><path d="M54 34q8-6 16 2l-4 6q-8 2-12-8z" fill="#C9C4BE" ${RK}/><circle cx="70" cy="37" r="2" fill="#E5848C"/>`,ex:62,ey:35,er:1.6}),
 hen:`<svg viewBox="0 0 80 64" class="beast bird"><ellipse cx="40" cy="61" rx="16" ry="2.4" fill="rgba(0,0,0,.25)"/><g class="bd"><path class="lg lg0" d="M36 46v13" stroke="#F0B43C" stroke-width="3" stroke-linecap="round" style="transform-origin:36px 46px"/><path class="lg lg1" d="M44 46v13" stroke="#F0B43C" stroke-width="3" stroke-linecap="round" style="transform-origin:44px 46px"/>
   <g class="tail" style="transform-origin:22px 34px"><path d="M24 34q-12-10-8-20q6 6 10 14z" fill="#6E5A4A" ${RK}/></g><path d="M22 36q2-14 20-14q14 0 16 12q2 14-18 14q-16 0-18-12z" fill="#FBF7EE" ${RK}/><g class="wing" style="transform-origin:36px 32px"><path d="M30 32q8-6 16 2q-6 8-16-2z" fill="#E8E2D4" ${RK}/></g>
   <g class="hd" style="transform-origin:54px 28px"><circle cx="56" cy="20" r="8" fill="#FBF7EE" ${RK}/><path d="M50 13q2-6 5-2q2-5 5 0q3-3 4 2z" fill="#D94A3B" ${RK}/><path d="M63 19l7 2-7 3z" fill="#F0B43C" ${RK}/><path d="M60 25q2 5-1 6q-3-3 1-6z" fill="#D94A3B"/><g class="eye"><circle cx="58" cy="18" r="1.8" fill="#2B2520"/></g></g></g></svg>`,
 grass:`<svg viewBox="0 0 80 64" class="beast item"><ellipse cx="40" cy="61" rx="22" ry="2.6" fill="rgba(0,0,0,.25)"/><g class="bd"><path d="M20 42h40l-5 18H25z" fill="#C98E58" ${RK}/><path d="M22 48h36M24 54h32" stroke="#8A5A33" stroke-width="1.4"/><g class="sway" style="transform-origin:40px 42px"><path d="M24 42q-2-18 6-26q-2 14 2 26M34 42q0-24 6-32q2 18-2 32M44 42q2-22 10-28q-4 16-6 28M52 42q4-14 10-18q-4 10-4 18" fill="#6FAF55" stroke="#3C6E30" stroke-width="1.6" stroke-linejoin="round"/></g><circle cx="30" cy="22" r="2.4" fill="#FFD45A"/><circle cx="50" cy="20" r="2.4" fill="#FF8FD1"/></g></svg>`,
 cheese:`<svg viewBox="0 0 80 64" class="beast item"><ellipse cx="40" cy="61" rx="24" ry="2.6" fill="rgba(0,0,0,.25)"/><g class="bd"><ellipse cx="40" cy="54" rx="26" ry="6" fill="#E8ECF2" ${RK}/><path d="M16 50l40-26 10 10v16z" fill="#F6D34B" ${RK}/><path d="M16 50h50" stroke="#2B2520" stroke-width="2"/><circle cx="34" cy="44" r="3.6" fill="#E0B43A"/><circle cx="50" cy="38" r="3" fill="#E0B43A"/><circle cx="58" cy="46" r="2.4" fill="#E0B43A"/><path class="sparkle" d="M62 16v6M59 19h6" stroke="#fff" stroke-width="2" stroke-linecap="round"/></g></svg>`,
 corn:`<svg viewBox="0 0 80 64" class="beast item"><ellipse cx="40" cy="61" rx="22" ry="2.6" fill="rgba(0,0,0,.25)"/><g class="bd"><rect x="18" y="38" width="44" height="21" rx="2" fill="#B07C4A" ${RK}/><path d="M18 46h44M18 52h44" stroke="#7A4E25" stroke-width="1.4"/>
   ${[[28,-8],[40,0],[52,8]].map(([x,r])=>`<g transform="rotate(${r} ${x} 38)"><path d="M${x} 8q7 10 0 32q-7-22 0-32z" fill="#F6D34B" ${RK}/><path d="M${x-3} 18h6M${x-4} 26h8M${x-3} 34h6" stroke="#C99A2E" stroke-width="1.2"/><path d="M${x} 40q-10-6-8-18q4 10 8 18M${x} 40q10-6 8-18q-4 10-8 18" fill="#86AE6E" stroke="#3C6E30" stroke-width="1.4"/></g>`).join('')}</g></svg>`,
 farmer:`<svg viewBox="0 0 64 64" class="beast rower"><g class="bd"><path d="M20 58V40q12-8 24 0v18z" fill="#4E7FB8" ${RK}/><path d="M24 44h16" stroke="#3B6698" stroke-width="2"/><g class="arm" style="transform-origin:40px 44px"><path d="M40 44l14-4" stroke="#F0C9A0" stroke-width="5" stroke-linecap="round"/></g>
   <circle cx="32" cy="28" r="11" fill="#F0C9A0" ${RK}/><path d="M18 24q2-12 14-12t14 12z" fill="#F2B03C" ${RK}/><path d="M14 24h36" stroke="#C9882A" stroke-width="3.4" stroke-linecap="round"/><path d="M24 32q8 8 16 0q-2 6-8 6t-8-6z" fill="#8A5A33"/><g class="eye"><circle cx="28" cy="27" r="1.8" fill="#2B2520"/><circle cx="36" cy="27" r="1.8" fill="#2B2520"/></g></g></svg>`};
const RV_DECOR={
 house:`<svg viewBox="0 0 64 64"><path d="M8 34h48v26H8z" fill="#E9D3A8" ${RK}/><path d="M4 36L32 12l28 24z" fill="#C0523D" ${RK}/><rect x="26" y="44" width="12" height="16" fill="#8A5A33" ${RK}/><rect x="12" y="40" width="9" height="8" fill="#9FD6FF" ${RK}/><rect x="43" y="40" width="9" height="8" fill="#9FD6FF" ${RK}/></svg>`,
 cactus:`<svg viewBox="0 0 64 64"><path d="M28 60V14q4-6 8 0v46z" fill="#6FA35C" ${RK}/><path d="M28 36h-8q-4 0-4-6v-8q4-4 6 0v6h6M36 30h8v-8q2-4 6 0v10q0 6-6 6h-8" fill="#6FA35C" ${RK}/><path d="M32 18v40" stroke="#4E7F3E" stroke-width="1.4"/></svg>`,
 fence:`<svg viewBox="0 0 80 40"><path d="M4 18h72M4 30h72" stroke="#8A5A33" stroke-width="3"/>${[8,24,40,56,72].map(x=>`<path d="M${x} 38V10l3-4 3 4v28z" fill="#C98E58" ${RK}/>`).join('')}</svg>`,
 tree:`<svg viewBox="0 0 64 64"><path d="M29 62V36h6v26z" fill="#7A4E25" ${RK}/><g class="sway" style="transform-origin:32px 40px"><circle cx="32" cy="24" r="18" fill="#5E9C49" ${RK}/><circle cx="20" cy="30" r="10" fill="#6FAF55" ${RK}/><circle cx="44" cy="30" r="10" fill="#6FAF55" ${RK}/><circle cx="26" cy="18" r="4" fill="#9FD27F" opacity=".8"/><circle cx="38" cy="30" r="2.6" fill="#E5484D"/><circle cx="24" cy="34" r="2.6" fill="#E5484D"/></g></svg>`,
 bfly:`<svg viewBox="0 0 32 32"><g class="wings"><path d="M16 16q-10-12-14-4q2 8 14 4zM16 16q10-12 14-4q-2 8-14 4z" fill="#FF8FD1" stroke="#2B2520" stroke-width="1.2"/><path d="M16 16q-8 10-12 6q2-6 12-6zM16 16q8 10 12 6q-2-6-12-6z" fill="#FFD45A" stroke="#2B2520" stroke-width="1.2"/></g><path d="M16 10v12" stroke="#2B2520" stroke-width="2" stroke-linecap="round"/></svg>`,
 fish:`<svg viewBox="0 0 48 32"><path d="M8 16q12-12 28-2l8-6v16l-8-6Q20 28 8 16z" fill="#F6A93B" stroke="#2B2520" stroke-width="1.6" stroke-linejoin="round"/><circle cx="14" cy="14" r="1.6" fill="#2B2520"/></svg>`,
 lily:`<svg viewBox="0 0 48 24"><ellipse cx="24" cy="12" rx="20" ry="9" fill="#5E9C49" stroke="#3C6E30" stroke-width="1.4"/><path d="M24 12l18-6" stroke="#3C6E30" stroke-width="1.4"/><circle cx="18" cy="9" r="4" fill="#FF8FD1"/><circle cx="18" cy="9" r="1.6" fill="#FFD45A"/></svg>`,
 reeds:`<svg viewBox="0 0 40 60"><g class="sway" style="transform-origin:20px 60px"><path d="M8 60q-2-30 4-46M16 60q0-36 2-52M26 60q2-30 8-44" stroke="#6E8C3C" stroke-width="2.4" fill="none" stroke-linecap="round"/><rect x="10" y="10" width="4" height="12" rx="2" fill="#7A4E25"/><rect x="31" y="14" width="4" height="12" rx="2" fill="#7A4E25"/></g></svg>`,
 sun:`<svg viewBox="0 0 64 64"><g class="sunr">${[...Array(10)].map((_,k)=>`<path transform="rotate(${k*36} 32 32)" d="M32 4v8" stroke="#FFC93C" stroke-width="3" stroke-linecap="round"/>`).join('')}</g><circle cx="32" cy="32" r="14" fill="#FFD45A" stroke="#E2A93B" stroke-width="2"/></svg>`,
 cloud:`<svg viewBox="0 0 80 32"><path d="M10 26q-8 0-8-7t9-7q2-9 13-9q8 0 12 6q4-3 9-3q10 0 12 9q10-1 12 6t-8 5z" fill="#fff" opacity=".9"/></svg>`,
 bird:`<svg viewBox="0 0 32 16"><path class="flap" d="M2 8q7-7 14 0q7-7 14 0" fill="none" stroke="#2B2520" stroke-width="2" stroke-linecap="round"/></svg>`,
 hull:`<svg viewBox="0 0 120 40" preserveAspectRatio="none"><path d="M2 6h116l-12 30H14z" fill="#9A6A42" ${RK}/><path d="M6 14h108M10 22h100M13 30h94" stroke="#7A4E25" stroke-width="1.6"/><path d="M2 6h116" stroke="#5A3A22" stroke-width="5" stroke-linecap="round"/><circle cx="60" cy="6" r="2.4" fill="#E2B04B"/></svg>`,
 oar:`<svg viewBox="0 0 60 16"><path d="M2 8h40" stroke="#8A5A33" stroke-width="3.4" stroke-linecap="round"/><path d="M40 8q8-7 18-2v4q-10 5-18-2z" fill="#B07C4A" ${RK}/></svg>`,
 boatI:'<svg viewBox="0 0 24 24" width="20" height="20" style="vertical-align:-4px"><path d="M3 14h18l-3 6H6z" fill="currentColor"/><path d="M12 3v10M12 4l6 7h-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>'};


/* ================= v29: rush hour — asphalt lot, detailed cars, exit gate ================= */
/* ================= v30: جزيرة الكنز — hand-drawn parchment art ================= */
const XK='#3A2616',XR='#9B2B1F',XG='#C9962E',XS='#7E9C8E',XP='#EBD7A9';
const XI=`stroke="${XK}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"`;
const XI2=`stroke="${XK}" stroke-width="1.1" stroke-linejoin="round" stroke-linecap="round"`;
let XDEFS=` <filter id="xInk" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="7" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="2.6" xChannelSelector="R" yChannelSelector="G"/></filter>
 <radialGradient id="xGlow"><stop offset="0" stop-color="#FFF4C4" stop-opacity=".95"/><stop offset=".5" stop-color="#F2C553" stop-opacity=".45"/><stop offset="1" stop-color="#F2C553" stop-opacity="0"/></radialGradient>
 <linearGradient id="xWood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9A6230"/><stop offset="1" stop-color="#6E4320"/></linearGradient>
 <linearGradient id="xGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F6DA7A"/><stop offset=".5" stop-color="#D9A93E"/><stop offset="1" stop-color="#A9772A"/></linearGradient>
 <linearGradient id="xIron" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3B3836"/><stop offset=".5" stop-color="#5C5754"/><stop offset="1" stop-color="#3B3836"/></linearGradient>
 <pattern id="xHatch" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><path d="M0 0v4" stroke="${XK}" stroke-width=".7" opacity=".55"/></pattern>
`;

/* ---------- ink sprites (40×40) ---------- */
const XS_={
 well:`<svg viewBox="0 0 40 40"><path d="M11 15v14M29 15v14" ${XI}/><path d="M6 16l14-8 14 8z" fill="#B65A3E" ${XI}/><path d="M20 16v6" ${XI2}/><path d="M17 22h6l-1 4h-4z" fill="#8A5A33" ${XI2}/><path d="M8 28h24v6q-12 5-24 0z" fill="#CDBF9F" ${XI}/><ellipse cx="20" cy="28" rx="12" ry="3.4" fill="#5E7F86" ${XI}/><path d="M11 31h3M18 32.5h4M26 31h3" ${XI2}/></svg>`,
 hut:`<svg viewBox="0 0 40 40"><rect x="9" y="20" width="22" height="15" fill="#C99A62" ${XI}/><path d="M9 25h22M9 30h22" ${XI2} opacity=".6"/><path d="M17 35v-7q3-3 6 0v7z" fill="#5A3A22" ${XI2}/><path d="M4 22L20 7l16 15z" fill="#D9B45E" ${XI}/><path d="M9 19l3-3M14 17l3-5M20 15l2-6M26 17l2-4M30 19l2-3" ${XI2} opacity=".7"/></svg>`,
 skull:`<svg viewBox="0 0 40 40"><path d="M4 36q-1-16 8-23q8-6 16 0q9 7 8 23z" fill="#CFC6B0" ${XI}/><path d="M28 14q6 6 7 18" fill="none" stroke="url(#xHatch)" stroke-width="5"/><ellipse cx="15" cy="21" rx="3.6" ry="4.4" fill="${XK}"/><ellipse cx="25" cy="21" rx="3.6" ry="4.4" fill="${XK}"/><path d="M20 25l-2 4h4z" fill="${XK}"/><path d="M13 31h14M16 31v3M20 31v3M24 31v3" ${XI2}/></svg>`,
 cave:`<svg viewBox="0 0 40 40"><path d="M2 37q1-19 12-26q6-4 12 0q12 7 12 26z" fill="#BDB49E" ${XI}/><path d="M26 11q11 7 11 24" fill="none" stroke="url(#xHatch)" stroke-width="6"/><path d="M12 37q0-13 8-13t8 13z" fill="#2A1C12" ${XI}/><path d="M8 20q4-4 8-3M24 15q5 1 8 6" fill="none" ${XI2} opacity=".6"/></svg>`,
 rock:`<svg viewBox="0 0 40 40"><path d="M5 33q-2-9 5-14q5-8 14-6q10 2 11 11q4 6-2 9z" fill="#C9C0AA" ${XI}/><path d="M24 14q9 3 10 12" fill="none" stroke="url(#xHatch)" stroke-width="5"/></svg>`,
 reef:`<svg viewBox="0 0 40 40"><path d="M4 30q4-8 9-6q3-6 8-2q5-4 8 2q5-1 7 6z" fill="#BFB49B" ${XI}/><path d="M2 33q4-3 8 0t8 0 8 0 8 0 4 0" fill="none" stroke="${XS}" stroke-width="1.2" stroke-linecap="round"/><path d="M9 26l2-3M20 22l1-3M28 24l2-2" ${XI2}/></svg>`,
 bottle:`<svg viewBox="0 0 40 40"><g transform="rotate(-28 20 20)"><rect x="17" y="3" width="6" height="5" rx="1" fill="#A0703F" ${XI2}/><path d="M17 8h6v5q5 3 5 9v12q0 3-3 3h-10q-3 0-3-3V22q0-6 5-9z" fill="#A9C7B8" fill-opacity=".75" ${XI}/><path d="M15 21h10v11h-10z" fill="#F1E3BF" ${XI2}/><path d="M17 24h6M17 27h5M17 30h6" stroke="${XK}" stroke-width=".7"/><path d="M14 17q1-3 3-4" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".8"/></g></svg>`,
 bridge:`<svg viewBox="0 0 40 40"><path d="M2 36q2-14 6-18M38 36q-2-14-6-18" fill="none" ${XI}/><path d="M2 36L8 18M38 36l-6-18" stroke="url(#xHatch)" stroke-width="5"/><path d="M8 14v8M32 14v8" stroke="${XK}" stroke-width="2.2" stroke-linecap="round"/><path d="M8 15q12 9 24 0M8 21q12 9 24 0" fill="none" ${XI2}/>${[0,1,2,3,4,5].map(k=>{const x=11+k*3.6,y=22.6+Math.sin((k+.5)/6*Math.PI)*5.6;return`<path d="M${x} ${y-2.2}v4.4" stroke="#8A5A33" stroke-width="2.6"/>`}).join('')}</svg>`,
 camp:`<svg viewBox="0 0 40 40"><path d="M3 34L16 10l13 24z" fill="#E4D2A6" ${XI}/><path d="M16 10v24M16 34l-5-9" ${XI2}/><path d="M16 10l3-5" ${XI2}/><path d="M19 5l5 1.5-5 1.5" fill="${XR}" ${XI2}/><path d="M28 34l8-3M28 31l8 3" stroke="#6E4320" stroke-width="2" stroke-linecap="round"/><path class="xfire" d="M32 31q-4-4 0-10q1 4 3 4q2 3-3 6z" fill="#E08A3A" ${XI2}/></svg>`,
 wreck:`<svg viewBox="0 0 40 40"><g transform="rotate(-14 20 26)"><path d="M3 26h34l-6 9H9z" fill="#A0703F" ${XI}/><path d="M7 30h26" ${XI2} opacity=".6"/><path d="M17 26V6" ${XI}/><path d="M17 8l10 4-3 3 4 4-11 1z" fill="#F1E6CC" ${XI2}/><path d="M28 26l4-7" ${XI}/></g><path d="M2 36q3-2 6 0t6 0 6 0 6 0 6 0 6 0" fill="none" stroke="${XS}" stroke-width="1.1"/></svg>`,
 X:`<svg viewBox="0 0 40 40"><path d="M9 9q11 9 22 23M31 8q-10 11-22 23" fill="none" stroke="${XR}" stroke-width="4.6" stroke-linecap="round"/></svg>`,
 shovel:`<svg viewBox="0 0 40 40"><path d="M28 3L17 24" stroke="#8A5A33" stroke-width="3.6" stroke-linecap="round"/><path d="M24 3h8" stroke="${XK}" stroke-width="3" stroke-linecap="round"/><path d="M14 22l7 3.4-4 10q-3 3-6 0l-1.4-7z" fill="#9C9790" ${XI}/></svg>`,
 key:`<svg viewBox="0 0 60 24"><circle cx="10" cy="12" r="7" fill="url(#xGold)" ${XI}/><circle cx="10" cy="12" r="2.6" fill="#F4E7C8" ${XI2}/><path d="M17 10h36v4H17z" fill="url(#xGold)" ${XI}/><path d="M45 14v6h4v-3h3v3h3v-6" fill="url(#xGold)" ${XI}/><path d="M3 12h-2M10 3V1M10 21v2" ${XI2}/></svg>`,
 coin:`<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="8" fill="url(#xGold)" stroke="#7A5418" stroke-width="1.2"/><circle cx="10" cy="10" r="5.2" fill="none" stroke="#7A5418" stroke-width=".7"/><path d="M8 7q4 0 4 3t-4 3" fill="none" stroke="#7A5418" stroke-width=".9"/></svg>`,
 gem:`<svg viewBox="0 0 20 20"><path d="M4 7l3-4h6l3 4-6 10z" fill="#C23A4A" ${XI2}/><path d="M4 7h12M7 3l3 4 3-4M7 7l3 10 3-10" stroke="${XK}" stroke-width=".6" fill="none"/><path d="M8 4l-2 3" stroke="#fff" stroke-width=".9" opacity=".7"/></svg>`};
/* ---------- the treasures (one per voyage) ---------- */
const XT=[
 {k:'crown',n:'تاج الزمرد',s:`<svg viewBox="0 0 60 60"><path d="M8 44l-3-26 13 11 12-19 12 19 13-11-3 26z" fill="url(#xGold)" ${XI}/><rect x="8" y="44" width="44" height="7" rx="1.5" fill="url(#xGold)" ${XI}/><circle cx="5" cy="17" r="2.4" fill="#F4ECD8" ${XI2}/><circle cx="30" cy="9" r="2.6" fill="#F4ECD8" ${XI2}/><circle cx="55" cy="17" r="2.4" fill="#F4ECD8" ${XI2}/><path d="M26 34l4-5 4 5-4 5z" fill="#2E9A6A" ${XI2}/><circle cx="17" cy="38" r="2.4" fill="#C23A4A" ${XI2}/><circle cx="43" cy="38" r="2.4" fill="#3E6FC2" ${XI2}/><path d="M12 47.5h36" stroke="#7A5418" stroke-width=".8" stroke-dasharray="2 2"/></svg>`},
 {k:'astro',n:'الإسطرلاب الذهبي',s:`<svg viewBox="0 0 60 60"><circle cx="30" cy="9" r="4" fill="none" ${XI}/><circle cx="30" cy="33" r="21" fill="url(#xGold)" ${XI}/><circle cx="30" cy="33" r="16" fill="#E9CE84" ${XI2}/><g stroke="${XK}" stroke-width=".6" fill="none"><circle cx="30" cy="33" r="11"/><path d="M14 33h32M30 17v32"/><ellipse cx="30" cy="36" rx="13" ry="7"/></g>${[...Array(12)].map((_,k)=>`<path transform="rotate(${k*30} 30 33)" d="M30 12.5v3" stroke="${XK}" stroke-width=".9"/>`).join('')}<path d="M18 26l24 14" stroke="${XK}" stroke-width="2.2" stroke-linecap="round"/><circle cx="30" cy="33" r="2" fill="${XR}" ${XI2}/></svg>`},
 {k:'goblet',n:'كأس الياقوت',s:`<svg viewBox="0 0 60 60"><path d="M14 8h32q0 20-16 24Q14 28 14 8z" fill="url(#xGold)" ${XI}/><path d="M27 31h6v12h-6z" fill="url(#xGold)" ${XI}/><path d="M18 52q0-9 12-9t12 9z" fill="url(#xGold)" ${XI}/><path d="M16 14h28" ${XI2}/><circle cx="30" cy="20" r="3.4" fill="#C23A4A" ${XI2}/><circle cx="21" cy="19" r="1.8" fill="#3E6FC2" ${XI2}/><circle cx="39" cy="19" r="1.8" fill="#2E9A6A" ${XI2}/><path d="M18 11q2 9 7 13" fill="none" stroke="#FFF6D6" stroke-width="1.6" stroke-linecap="round" opacity=".8"/></svg>`},
 {k:'lamp',n:'السراج النحاسي',s:`<svg viewBox="0 0 60 60"><path d="M8 36q4-10 20-10h12q8 0 14-6q-2 10-10 14q-2 8-14 8H20q-10 0-12-6z" fill="url(#xGold)" ${XI}/><path d="M22 42l-2 8h20l-2-8" fill="url(#xGold)" ${XI}/><path d="M26 26q4-8 8 0" fill="url(#xGold)" ${XI}/><path d="M8 36q-6-2-4-8" fill="none" ${XI}/><path class="xflame" d="M54 20q-4-6 1-12q0 5 3 6q1 4-4 6z" fill="#F0A13A" ${XI2}/><path d="M18 34h22" stroke="#7A5418" stroke-width=".8" stroke-dasharray="2 2"/></svg>`},
 {k:'dagger',n:'الخنجر المرصّع',s:`<svg viewBox="0 0 60 60"><path d="M30 4l5 26h-10z" fill="#DCD6CC" ${XI}/><path d="M30 6v22" stroke="${XK}" stroke-width=".7"/><path d="M16 30q14 6 28 0v4q-14 6-28 0z" fill="url(#xGold)" ${XI}/><path d="M27 35h6v12q0 4 4 6q-7 3-14 0q4-2 4-6z" fill="#7A3A1E" ${XI}/><circle cx="30" cy="32" r="2.4" fill="#C23A4A" ${XI2}/><circle cx="18" cy="31" r="1.6" fill="#2E9A6A" ${XI2}/><circle cx="42" cy="31" r="1.6" fill="#2E9A6A" ${XI2}/><path d="M27 40h6M27 44h6" stroke="${XG}" stroke-width="1.2"/></svg>`},
 {k:'neck',n:'قلادة اللؤلؤ',s:`<svg viewBox="0 0 60 60"><path d="M10 10q20 34 40 0" fill="none" stroke="${XK}" stroke-width=".8"/>${[...Array(11)].map((_,k)=>{const t=k/10,x=10+40*t,y=10+34*4*t*(1-t)*.5*2*.5;return`<circle cx="${x.toFixed(1)}" cy="${(10+27*Math.sin(Math.PI*t)).toFixed(1)}" r="3" fill="#F6F1E6" ${XI2}/>`}).join('')}<path d="M30 38l7 7-7 10-7-10z" fill="#3E6FC2" ${XI}/><path d="M23 45h14M30 38v17" stroke="${XK}" stroke-width=".6"/></svg>`},
 {k:'watch',n:'ساعة الربّان',s:`<svg viewBox="0 0 60 60"><path d="M30 4v6" ${XI}/><circle cx="30" cy="5" r="3" fill="none" ${XI}/><circle cx="30" cy="33" r="21" fill="url(#xGold)" ${XI}/><circle cx="30" cy="33" r="16.5" fill="#F4ECD8" ${XI2}/>${[...Array(12)].map((_,k)=>`<path transform="rotate(${k*30} 30 33)" d="M30 18.5v${k%3?2:3.6}" stroke="${XK}" stroke-width="${k%3?.8:1.4}"/>`).join('')}<path d="M30 33l-6-8M30 33l9 3" stroke="${XK}" stroke-width="1.6" stroke-linecap="round"/><circle cx="30" cy="33" r="1.4" fill="${XR}"/></svg>`},
 {k:'ring',n:'خاتم الفيروز',s:`<svg viewBox="0 0 60 60"><ellipse cx="30" cy="38" rx="17" ry="15" fill="none" stroke="url(#xGold)" stroke-width="6"/><ellipse cx="30" cy="38" rx="17" ry="15" fill="none" ${XI2}/><ellipse cx="30" cy="38" rx="11" ry="9.5" fill="none" ${XI2}/><path d="M20 22l4-8h12l4 8-10 6z" fill="url(#xGold)" ${XI}/><ellipse cx="30" cy="18" rx="7" ry="5" fill="#3FB8B0" ${XI}/><path d="M27 16q2-2 4-1" stroke="#fff" stroke-width="1" fill="none" opacity=".8"/></svg>`},
 {k:'scroll',n:'مخطوطة الملّاح',s:`<svg viewBox="0 0 60 60"><path d="M12 12h34v36H12z" fill="#F1E3BF" ${XI}/><rect x="8" y="8" width="44" height="7" rx="3.5" fill="#C99A62" ${XI}/><rect x="8" y="45" width="44" height="7" rx="3.5" fill="#C99A62" ${XI}/><path d="M18 22h22M18 27h18M18 32h22M18 37h14" stroke="${XK}" stroke-width=".9"/><circle cx="40" cy="38" r="4.6" fill="${XR}" ${XI2}/><path d="M38 38h4M40 36v4" stroke="#F1E3BF" stroke-width=".9"/></svg>`},
 {k:'scepter',n:'صولجان القمر',s:`<svg viewBox="0 0 60 60"><path d="M28 22h4v34h-4z" fill="url(#xGold)" ${XI}/><path d="M26 30h8M26 42h8" stroke="${XK}" stroke-width="1.6"/><path d="M38 6a14 14 0 1 0 2 22a11 11 0 1 1-2-22z" fill="url(#xGold)" ${XI}/><circle cx="30" cy="20" r="3" fill="#7B57C2" ${XI2}/></svg>`}];
/* ---------- the chest (unique: carved wood, iron bands, skull lock) ---------- */
function xChestSVG(){const rivets=(x,y0,y1)=>{let s='';for(let y=y0;y<=y1;y+=11)s+=`<circle cx="${x}" cy="${y}" r="1.5" fill="#8E8984" stroke="${XK}" stroke-width=".6"/>`;return s};
 return`<svg class="xchest" viewBox="0 0 200 180">
 <ellipse cx="100" cy="166" rx="84" ry="9" fill="${XK}" opacity=".22"/>
 <g class="xc-lidopen"><path d="M30 86L38 22q62-22 124 0l8 64z" fill="#5E3519" ${XI}/><path d="M44 80l6-46q50-16 100 0l6 46z" fill="#7A1E22" ${XI2}/><path d="M50 40q50-14 100 0" fill="none" stroke="#5A1418" stroke-width="1.2"/><path d="M58 30v52M142 30v52" stroke="url(#xIron)" stroke-width="9"/><path d="M58 30v52M142 30v52" fill="none" ${XI2}/></g>
 <g class="xc-glow"><circle cx="100" cy="74" r="86" fill="url(#xGlow)"/><g class="xc-rays">${[...Array(14)].map((_,k)=>`<path transform="rotate(${k*360/14} 100 74)" d="M100 74l-5-70h10z" fill="#F7DF8A" opacity=".5"/>`).join('')}</g></g>
 <g class="xc-in"><path d="M30 86h140v8H30z" fill="#3A2214" ${XI}/><g class="xc-pile">${[[54,84],[66,80],[78,77],[90,75],[102,74],[114,75],[126,78],[138,81],[148,84],[60,86],[84,82],[108,80],[132,83]].map(([x,y],k)=>`<ellipse cx="${x}" cy="${y}" rx="8" ry="4.6" fill="url(#xGold)" stroke="#7A5418" stroke-width=".9"/>`).join('')}<path d="M92 70l5-7h8l5 7-9 10z" fill="#2E9A6A" ${XI2}/><circle cx="72" cy="76" r="3.2" fill="#C23A4A" ${XI2}/><circle cx="130" cy="76" r="3" fill="#3E6FC2" ${XI2}/></g></g>
 <g class="xc-body"><rect x="30" y="88" width="140" height="66" rx="3" fill="url(#xWood)" ${XI}/>
  <path d="M30 105h140M30 122h140M30 139h140" stroke="${XK}" stroke-width="1" opacity=".75"/>
  <path d="M40 96q8-2 14 1M70 113q10-3 18 0M112 97q8 2 14-1M120 130q10 2 16-1M44 146q8-2 14 0M80 132q6 2 12 0" fill="none" stroke="#4A2A12" stroke-width=".8" opacity=".7"/>
  <rect x="53" y="88" width="10" height="66" fill="url(#xIron)" ${XI2}/><rect x="137" y="88" width="10" height="66" fill="url(#xIron)" ${XI2}/>${rivets(58,94,150)}${rivets(142,94,150)}
  <path d="M30 140v14h16M170 140v14h-16" fill="none" stroke="#2E2B29" stroke-width="5" stroke-linejoin="round"/><path d="M30 154h140" stroke="${XK}" stroke-width="1.5"/><rect x="26" y="152" width="148" height="7" rx="2" fill="#4E2E16" ${XI}/>
  <path d="M30 110q-8 0-8 8v6q0 4 4 4h4M170 110q8 0 8 8v6q0 4-4 4h-4" fill="none" stroke="#2E2B29" stroke-width="3"/></g>
 <g class="xc-lid"><path d="M30 90V66q0-36 70-36t70 36v24z" fill="url(#xWood)" ${XI}/><path d="M34 64q0-28 66-28t66 28M32 78h136" fill="none" stroke="${XK}" stroke-width="1" opacity=".7"/>
  <path d="M53 90V42q4-6 10-8v56zM147 90V42q-4-6-10-8v56z" fill="url(#xIron)" ${XI2}/>${rivets(58,48,86)}${rivets(142,48,86)}
  <path d="M30 90h140" stroke="${XK}" stroke-width="2"/><path d="M76 48q24-8 48 0" fill="none" stroke="#4A2A12" stroke-width=".8" opacity=".7"/></g>
 <g class="xc-lock"><path d="M86 80h28v20q0 12-14 18q-14-6-14-18z" fill="url(#xGold)" ${XI}/><circle cx="94" cy="92" r="3.4" fill="${XK}"/><circle cx="106" cy="92" r="3.4" fill="${XK}"/><path d="M100 96l-2 3h4z" fill="${XK}"/><path d="M93 103h14M96 103v3M100 103v3M104 103v3" stroke="${XK}" stroke-width="1"/><path d="M98 108h4v5h-4z" fill="${XK}"/><circle class="xc-kh" cx="100" cy="108" r="2.6" fill="${XK}"/></g>
 <g class="xc-key" transform="translate(150 96)">${XS_.key.replace('<svg ','<svg x="0" y="-8" width="48" height="19" ')}</g>
</svg>`}
/* ---------- parchment edge (torn) ---------- */
function xTorn(seed=3,n=64){const r=seeded(seed),pts=[];const j=()=>(r()*1.6).toFixed(2);
 for(let k=0;k<n;k++){const t=k/n,p=t*4,s=p%1;let x,y;if(p<1){x=s*100;y=+j()}else if(p<2){x=100-+j();y=s*100}else if(p<3){x=100-s*100;y=100-+j()}else{x=+j();y=100-s*100}pts.push(`${(+x).toFixed(2)}% ${(+y).toFixed(2)}%`)}
 return`polygon(${pts.join(',')})`}
/* ---------- puzzle board: parchment chart with straight squares (pure geometry, no filters) ---------- */
function xCoastPath(P,U=10){const n=P.n,L=(r,c)=>r>=0&&c>=0&&r<n&&c<n&&P.isl[r*n+c],E=new Map(),add=(a,b)=>{const k=a.join();(E.get(k)||E.set(k,[]).get(k)).push(b)};
 for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(L(r,c)){if(!L(r-1,c))add([c,r],[c+1,r]);if(!L(r,c+1))add([c+1,r],[c+1,r+1]);if(!L(r+1,c))add([c+1,r+1],[c,r+1]);if(!L(r,c-1))add([c,r+1],[c,r])}
 let d='';for(const[k0,l0]of E){while(l0.length){let pt=k0.split(',').map(Number),nx=l0.pop();const pts=[pt];while(true){pts.push(nx);const l=E.get(nx.join());if(!l||!l.length)break;nx=l.pop()}
   const q=pts.filter((p,i)=>{if(i===0||i===pts.length-1)return true;const a=pts[i-1],b=pts[i+1];return!((a[0]===p[0]&&p[0]===b[0])||(a[1]===p[1]&&p[1]===b[1]))});d+='M'+q.map(p=>`${p[0]*U} ${p[1]*U}`).join('L')+'Z'}}return d}
let XBID=0;
function xBoard(P,o={}){const n=P.n,U=10,W=n*U,id='xbm'+(++XBID),coast=xCoastPath(P,U);let grid='',waves='';const r=seeded(n*97+(P.cells?P.cells.length:0));
 for(let i=0;i<n*n;i++){const x=(i%n)*U,y=((i/n)|0)*U;if(P.isl[i])grid+=`M${x+.5} ${y+.5}h${U-1}v${U-1}h${1-U}z`;else if(r()<.45){const wx=x+2+r()*3,wy=y+4+r()*3;waves+=`M${wx.toFixed(1)} ${wy.toFixed(1)}q1.2-1.4 2.4 0t2.4 0`}}
 const rings=[3.9,2.7,1.5].map(dd=>`<path d="${coast}" stroke="#fff" stroke-width="${2*dd+.4}"/><path d="${coast}" stroke="#000" stroke-width="${2*dd-.4}"/>`).join('');
 const pos=c=>`left:${(c%n)*100/n}%;top:${((c/n)|0)*100/n}%;width:${100/n}%;height:${100/n}%`;let spr='';
 (P.marks||[]).forEach(m=>{spr+=`<div class="xspr" style="${pos(m.cell)}">${XS_[m.k]||''}</div>`});if(P.obst)P.obst.forEach((k,c)=>{spr+=`<div class="xspr" style="${pos(c)}">${XS_[k]||''}</div>`});
 return`<div class="xb ltr" id="xb" style="--n:${n}"><svg class="xbsv" viewBox="-6 -6 ${W+12} ${W+12}" preserveAspectRatio="none"><defs><mask id="${id}" maskUnits="userSpaceOnUse" x="-6" y="-6" width="${W+12}" height="${W+12}"><rect x="-6" y="-6" width="${W+12}" height="${W+12}" fill="#000"/><g fill="none" stroke-linejoin="miter">${rings}</g></mask><clipPath id="${id}c"><path d="${coast}"/></clipPath></defs>
  <path d="${waves}" fill="none" stroke="#7E9C8E" stroke-width=".55" stroke-linecap="round"/><path d="${coast}" fill="none" stroke="#7E9C8E" stroke-width="8.8" stroke-linejoin="miter" opacity=".2"/><rect x="-6" y="-6" width="${W+12}" height="${W+12}" fill="#5F8475" opacity=".8" mask="url(#${id})"/>
  <path d="${coast}" fill="${o.dig?'#EAD49C':'#F1E2B8'}"/><path d="${coast}" fill="none" stroke="#D9BF84" stroke-width="3.2" clip-path="url(#${id}c)"/><path d="${grid}" fill="none" stroke="#3A2616" stroke-width=".22" stroke-dasharray=".8 .7" opacity=".55"/><path d="${coast}" fill="none" stroke="#3A2616" stroke-width=".9" stroke-linejoin="miter"/>
  <rect x="-5.5" y="-5.5" width="${W+11}" height="${W+11}" fill="none" stroke="#3A2616" stroke-width=".5"/><rect x="-4.6" y="-4.6" width="${W+9.2}" height="${W+9.2}" fill="none" stroke="#3A2616" stroke-width=".2"/></svg>
  <div class="xbin"><div class="xsprs">${spr}</div><div class="xbg">${[...Array(n*n).keys()].map(i=>P.isl[i]?`<button class="xc" data-i="${i}" aria-label="مربع"></button>`:'<span class="xc sea"></span>').join('')}</div><div class="xfx" id="xfx"></div></div></div>`}
/* ---------- aged paper: torn, scorched edge, stains, folds ---------- */
XDEFS+=`<filter id="xPaperF" x="-6%" y="-4%" width="112%" height="114%" color-interpolation-filters="sRGB">
  <feTurbulence type="fractalNoise" baseFrequency=".028" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="12" xChannelSelector="R" yChannelSelector="G" result="p"/>
  <feGaussianBlur in="p" stdDeviation="14" result="b1"/><feComposite in="p" in2="b1" operator="out" result="t1"/><feColorMatrix in="t1" values="0 0 0 0 .54  0 0 0 0 .35  0 0 0 0 .14  0 0 0 .9 0" result="toast"/>
  <feGaussianBlur in="p" stdDeviation="3.2" result="b2"/><feComposite in="p" in2="b2" operator="out" result="t2"/><feColorMatrix in="t2" values="0 0 0 0 .3  0 0 0 0 .15  0 0 0 0 .04  0 0 0 2.4 0" result="burn"/>
  <feGaussianBlur in="p" stdDeviation=".8" result="b3"/><feComposite in="p" in2="b3" operator="out" result="t3"/><feColorMatrix in="t3" values="0 0 0 0 .12  0 0 0 0 .05  0 0 0 0 .02  0 0 0 4 0" result="char"/>
  <feTurbulence type="fractalNoise" baseFrequency=".009" numOctaves="2" seed="9" result="st"/><feColorMatrix in="st" values="0 0 0 0 .42  0 0 0 0 .26  0 0 0 0 .09  .95 0 0 0 -.5" result="stc"/><feComposite in="stc" in2="p" operator="in" result="stains"/>
  <feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="1" seed="2" result="g"/><feColorMatrix in="g" values="0 0 0 0 .3  0 0 0 0 .18  0 0 0 0 .06  .42 0 0 0 -.12" result="gc"/><feComposite in="gc" in2="p" operator="in" result="grain"/>
  <feGaussianBlur in="p" stdDeviation="7" result="sb"/><feOffset in="sb" dy="9" result="so"/><feColorMatrix in="so" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .55 0" result="shadow"/>
  <feMerge><feMergeNode in="shadow"/><feMergeNode in="p"/><feMergeNode in="stains"/><feMergeNode in="toast"/><feMergeNode in="grain"/><feMergeNode in="burn"/><feMergeNode in="char"/></feMerge></filter>
 <radialGradient id="xPaperG" cx="50%" cy="46%" r="70%"><stop offset="0" stop-color="#F3E4BB"/><stop offset=".6" stop-color="#EAD5A2"/><stop offset="1" stop-color="#D8B97E"/></radialGradient>`;
(()=>{const d=document.createElement('div');d.innerHTML=`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${XDEFS}</defs></svg>`;document.body.appendChild(d.firstChild)})();
/* static art is drawn once into an image: filters run a single time and never repaint under animations */
const XIMG=new Map();
function xImg(key,W,H,body,par='none'){let u=XIMG.get(key);if(!u){u='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="${par}"><defs>${XDEFS}</defs>${body}</svg>`);XIMG.set(key,u)}return u}
function xPaperSVG(W,H,seed=1,o={}){return`<img class="xpbg" alt="" aria-hidden="true" src="${xImg('p'+[W,H,seed,o.bite,o.hole,o.tearTop].join(),W,H,xPaperBody(W,H,seed,o))}">`}
function xPaperBody(W,H,seed,o){const r=seeded(seed*131+7),m=12,pts=[],id='xpm';
  const edges=[[m,m,W-m,m],[W-m,m,W-m,H-m],[W-m,H-m,m,H-m],[m,H-m,m,m]],tears=[o.tearTop??.32+r()*.3,o.tearRight??(r()<.6?.2+r()*.6:-1),-1,o.tearLeft??(r()<.5?.3+r()*.5:-1)];
  edges.forEach(([x0,y0,x1,y1],e)=>{const len=Math.hypot(x1-x0,y1-y0),n=Math.max(6,Math.round(len/12)),nx=-(y1-y0)/len,ny=(x1-x0)/len;
    for(let k=0;k<n;k++){const t=k/n,j=(r()-.5)*5+(r()<.12?r()*5:0);pts.push([x0+(x1-x0)*t+nx*j,y0+(y1-y0)*t+ny*j]);
      if(tears[e]>0&&Math.abs(t-tears[e])<.5/n){const dd=14+r()*16,a=(r()-.5)*.5;pts.push([x0+(x1-x0)*(t+.35/n)+nx*dd+ny*a*dd,y0+(y1-y0)*(t+.35/n)+ny*dd-nx*a*dd]);pts.push([x0+(x1-x0)*(t+.6/n)+nx*3,y0+(y1-y0)*(t+.6/n)+ny*3])}}});
  const d='M'+pts.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L')+'Z';
  const bite=o.bite===0?'':`<circle cx="${o.bite===2?W-m:m}" cy="${H-m}" r="${22+r()*16}" fill="#000"/>`,hole=o.hole?`<ellipse cx="${(W*(.07+r()*.04)).toFixed(0)}" cy="${(H*(.05+r()*.02)).toFixed(0)}" rx="${5+r()*4}" ry="${4+r()*3}" fill="#000"/>`:'';
  const fold=[[W/3,0,W/3,H],[2*W/3,0,2*W/3,H],[0,H/2,W,H/2]].map(([a,b,c,e2],k)=>`<path d="M${a} ${b}L${c} ${e2}" stroke="rgba(110,70,25,.28)" stroke-width="1.3"/><path d="M${a+(k<2?1.4:0)} ${b+(k<2?0:1.4)}L${c+(k<2?1.4:0)} ${e2+(k<2?0:1.4)}" stroke="rgba(255,248,226,.55)" stroke-width="1.1"/>`).join('');
  const ring=`<circle cx="${(W*(.2+r()*.6)).toFixed(0)}" cy="${(H*(.55+r()*.3)).toFixed(0)}" r="${26+r()*12}" fill="none" stroke="rgba(120,78,28,.14)" stroke-width="3.2" stroke-dasharray="${60+r()*60} 14 30 8"/>`;
  return`<mask id="${id}"><rect width="${W}" height="${H}" fill="#fff"/>${bite}${hole}</mask>
   <clipPath id="${id}c"><path d="${d}"/></clipPath><g filter="url(#xPaperF)"><g mask="url(#${id})"><path d="${d}" fill="url(#xPaperG)"/><g clip-path="url(#${id}c)">${fold}${ring}</g></g></g>`}
/* ---------- engraving helpers ---------- */
function xFrond(sx,sy,cx,cy,ex,ey,w=2.4){let d=`M${sx} ${sy}Q${cx} ${cy} ${ex} ${ey}`,t2='';
  for(let k=1;k<=8;k++){const t=k/9,x=(1-t)*(1-t)*sx+2*(1-t)*t*cx+t*t*ex,y=(1-t)*(1-t)*sy+2*(1-t)*t*cy+t*t*ey,tx=2*(1-t)*(cx-sx)+2*t*(ex-cx),ty=2*(1-t)*(cy-sy)+2*t*(ey-cy),L=Math.hypot(tx,ty),nx=-ty/L,ny=tx/L,s=w*(1-t*.55);
    t2+=`M${x.toFixed(1)} ${y.toFixed(1)}l${(nx*s+tx/L*s*.6).toFixed(1)} ${(ny*s+ty/L*s*.6).toFixed(1)}M${x.toFixed(1)} ${y.toFixed(1)}l${(-nx*s+tx/L*s*.6).toFixed(1)} ${(-ny*s+ty/L*s*.6).toFixed(1)}`}
  return`<path d="${d}" fill="none" stroke="${XK}" stroke-width="1.1" stroke-linecap="round"/><path d="${t2}" fill="none" stroke="#56693A" stroke-width=".9" stroke-linecap="round"/>`}
function xTreeC(cx,cy,R,seed){const r=seeded(seed);let d='';const n=9;for(let k=0;k<=n;k++){const a=-Math.PI*.05+k/n*Math.PI*2,rr=R*(.82+r()*.25),x=cx+Math.cos(a)*rr,y=cy+Math.sin(a)*rr*.9;d+=(k?`A${(R*.34).toFixed(1)} ${(R*.34).toFixed(1)} 0 0 1 `:'M')+`${x.toFixed(1)} ${y.toFixed(1)}`}
  let h='';for(let k=0;k<5;k++){const a=-.6+k*.32,x=cx+Math.cos(a)*R*.55,y=cy+Math.sin(a)*R*.55;h+=`M${x.toFixed(1)} ${y.toFixed(1)}q${(R*.18).toFixed(1)} ${(R*.08).toFixed(1)} ${(R*.3).toFixed(1)} ${(R*.3).toFixed(1)}`}
  return`<path d="M${cx} ${cy+R*.5}v${R*.95}" stroke="${XK}" stroke-width="1.6" stroke-linecap="round"/><path d="${d}Z" fill="#A9B47A" stroke="${XK}" stroke-width="1.1" stroke-linejoin="round"/><path d="${h}" fill="none" stroke="${XK}" stroke-width=".7" stroke-linecap="round" opacity=".75"/>`}
function xMountains(peaks,W,H){let s='';peaks.forEach(([px,py,hw])=>{const bl=px-hw,br=px+hw,by=H-2;
   s+=`<path d="M${bl} ${by}L${px-hw*.25} ${py+(by-py)*.35}L${px} ${py}L${px+hw*.3} ${py+(by-py)*.3}L${br} ${by}Z" fill="#DCC796" stroke="${XK}" stroke-width=".9" stroke-linejoin="round"/>`;
   let h='';for(let k=1;k<=11;k++){const t=k/12,x=px+(br-px)*t,y=py+(by-py)*t;h+=`M${x.toFixed(1)} ${y.toFixed(1)}l${(-hw*.08).toFixed(1)} ${((by-y)*.45).toFixed(1)}`}
   for(let k=1;k<=3;k++){const t=k/4,x=px+(bl-px)*t*.9,y=py+(by-py)*t*.9;h+=`M${x.toFixed(1)} ${y.toFixed(1)}l${(hw*.05).toFixed(1)} ${((by-y)*.25).toFixed(1)}`}
   s+=`<path d="${h}" stroke="${XK}" stroke-width=".45" stroke-linecap="round" opacity=".85"/><path d="M${px} ${py}l${-hw*.12} ${(by-py)*.18}l${hw*.08} -2l${hw*.06} ${(by-py)*.1}" fill="#F6EEDA" stroke="${XK}" stroke-width=".8" stroke-linejoin="round"/>`});
  return`<svg viewBox="0 0 ${W} ${H}">${s}</svg>`}
Object.assign(XS_,{
 palm:`<svg viewBox="0 0 40 40"><ellipse cx="20" cy="37" rx="9" ry="1.6" fill="${XK}" opacity=".18"/><path d="M19 37q-2.6-11 1.5-19q1.4-3 3-5" fill="none" stroke="${XK}" stroke-width="3.6" stroke-linecap="round"/><path d="M19 37q-2.6-11 1.5-19q1.4-3 3-5" fill="none" stroke="#C9A36A" stroke-width="1.8" stroke-linecap="round"/>${[30,26,22,18].map(y=>`<path d="M${18.4+(37-y)*.07} ${y}h2.2" stroke="${XK}" stroke-width=".7"/>`).join('')}
  ${xFrond(23,13,15,7,5,13,2.6)}${xFrond(23,13,31,6,38,12,2.6)}${xFrond(23,13,18,4,12,2,2.2)}${xFrond(23,13,29,3,34,3,2.2)}${xFrond(23,13,21,19,15,24,2.2)}${xFrond(23,13,27,18,32,22,2)}<circle cx="22" cy="14.6" r="1.7" fill="#6E4320" stroke="${XK}" stroke-width=".6"/><circle cx="24.6" cy="15" r="1.7" fill="#6E4320" stroke="${XK}" stroke-width=".6"/></svg>`,
 tree:`<svg viewBox="0 0 40 40">${xTreeC(20,17,11,3)}</svg>`,
 forest:`<svg viewBox="0 0 60 40">${xTreeC(16,20,9,5)}${xTreeC(44,19,9,8)}${xTreeC(30,14,10,11)}${xTreeC(24,25,8,13)}${xTreeC(38,26,8,17)}</svg>`,
 mount:xMountains([[9,17,8],[20,9,10],[32,3,11],[44,10,10],[55,16,8],[27,19,7],[40,20,7]],64,36),
 ship:`<svg viewBox="0 0 90 80"><g class="xship">
  <path d="M10 52L7 38h15l2 13" fill="#8A5A33" ${XI}/><path d="M9 43h13" ${XI2}/><path d="M8 50q2 13 15 16h42q12-4 19-21q-8 3-18 4q-16 2-34 1q-12 0-24-0z" fill="#8A5A33" ${XI}/>
  <path d="M15 59q30 6 62-4q-4 7-12 11H23q-6-2-8-7z" fill="url(#xHatch)"/><path d="M13 55q30 4 66-3" fill="none" ${XI2} opacity=".7"/>${[26,36,46,56,66].map(x=>`<rect x="${x}" y="${53.6-(x-26)*.05}" width="3.6" height="2.6" fill="${XK}"/>`).join('')}
  <path d="M83 45l7-11" ${XI}/><path d="M30 51V10M50 52V3M68 49V15" ${XI}/><rect x="46.5" y="11" width="7" height="3" fill="#8A5A33" ${XI2}/>
  <path d="M50 3L84 45M50 3L10 50M30 10L8 40M68 15L89 35M50 14L30 22" stroke="${XK}" stroke-width=".45" opacity=".75"/>
  <g fill="#F1E6CC" ${XI2}><path d="M42 15q8-2 16 0q3 6 0 12q-8-2-16 0q-3-6 0-12z"/><path d="M40 30q10-2 20 0q3 8 0 15q-10-2-20 0q-3-7 0-15z"/><path d="M62 19q6-2 12 0q2 5 0 10q-6-2-12 0q-2-5 0-10z"/><path d="M61 32q7-2 14 0q2 5 0 10q-7-2-14 0q-2-5 0-10z"/><path d="M24 15q6-2 12 0q2 5 0 10q-6-2-12 0q-2-5 0-10z"/><path d="M69 17L88 36l-17 3z"/><path d="M30 28L17 46q8-3 14-1z"/></g>
  <path d="M44 20q6 2 12 0M43 36q7 2 14 0M43 40q7 2 14 0M64 24q4 1.6 8 0M64 37q5 1.6 10 0M26 20q4 1.6 8 0" fill="none" stroke="${XK}" stroke-width=".55" opacity=".7"/>
  <path d="M50 3l9 2.4-9 2.4z" fill="${XR}" ${XI2}/><path d="M68 15l6 1.6-6 1.6z" fill="${XR}" ${XI2}/></g>
  <path class="xwake" d="M2 70q5-3 10 0t10 0 10 0 10 0 10 0 10 0 10 0 10 0" fill="none" stroke="${XS}" stroke-width="1.3"/></svg>`,
 monster:`<svg viewBox="0 0 120 60"><defs><pattern id="xScl" width="5" height="4" patternUnits="userSpaceOnUse"><path d="M0 1q2.5 3 5 0" fill="none" stroke="${XK}" stroke-width=".5" opacity=".7"/></pattern></defs><g class="xmon">
  ${[['M8 46Q12 22 25 22Q38 22 40 46L33 46Q31 30 25 30Q19 30 16 46Z',[[12,34],[16,27],[22,23],[29,23],[35,28]]],['M48 46Q52 12 67 12Q82 12 84 46L76 46Q74 22 67 22Q59 22 56 46Z',[[51,32],[55,22],[61,15],[68,13],[75,16],[80,25]]]].map(([d,sp])=>`<path d="${d}" fill="#93B19F" ${XI}/><path d="${d}" fill="url(#xScl)"/>${sp.map(([x,y])=>`<path d="M${x} ${y}l-2.6-4.4 4.4 1.6z" fill="#6F8F7E" ${XI2}/>`).join('')}`).join('')}
  <path d="M92 46Q89 22 100 13Q108 6 116 9L118 15Q113 14 109 17L115 21Q108 24 104 22Q99 28 99 46Z" fill="#93B19F" ${XI}/><path d="M92 46Q89 22 100 13Q108 6 116 9L118 15Q113 14 109 17L115 21Q108 24 104 22Q99 28 99 46Z" fill="url(#xScl)"/>
  <path d="M110 17l1 2.6 1.6-2M113 19.6l.6 2" stroke="#F6EEDA" stroke-width="1" fill="none"/><circle cx="108.6" cy="11.4" r="1.6" fill="#F6EEDA" stroke="${XK}" stroke-width=".7"/><circle cx="109" cy="11.4" r=".7" fill="${XK}"/><path d="M102 9l-2-6 4 3M106 7l1-6 2 5" fill="#6F8F7E" ${XI2}/></g>
  <path d="M0 46q4-3 8 0M15 46q5-2 9 0M38 46q5-3 10 0M83 46q5-3 9 0M98 46q6-3 12 0q4-2 8 0" fill="none" stroke="${XS}" stroke-width="1.3" stroke-linecap="round"/><path d="M4 51q8-2 16 0M44 52q10-2 20 0M88 51q8-2 16 0" fill="none" stroke="${XS}" stroke-width=".9" stroke-linecap="round" opacity=".7"/></svg>`,
 rose:`<svg viewBox="-50 -50 100 100"><circle r="45" fill="#EEDDB2" fill-opacity=".55" stroke="${XK}" stroke-width="1.3"/><circle r="40.5" fill="none" stroke="${XK}" stroke-width=".7"/>${[...Array(64)].map((_,k)=>`<path transform="rotate(${k*5.625})" d="M0-45v${k%4?2.2:4.5}" stroke="${XK}" stroke-width="${k%4?.4:.8}"/>`).join('')}
  ${[...Array(16)].map((_,k)=>k%2?`<path transform="rotate(${k*22.5})" d="M0 0L0-30L3-6z" fill="#E6D3A4" stroke="${XK}" stroke-width=".5"/><path transform="rotate(${k*22.5})" d="M0 0L0-30L-3-6z" fill="#B99A63" stroke="${XK}" stroke-width=".5"/>`:'').join('')}
  ${[...Array(8)].map((_,k)=>{const R=k%2?27:39,w=k%2?5:7;return`<g transform="rotate(${k*45})"><path d="M0 0L0-${R}L${w}-${w}z" fill="${k===0?XR:XK}" stroke="${XK}" stroke-width=".6" stroke-linejoin="round"/><path d="M0 0L0-${R}L-${w}-${w}z" fill="${k===0?'#D9826E':'#EFE2BE'}" stroke="${XK}" stroke-width=".6" stroke-linejoin="round"/></g>`}).join('')}
  <circle r="6" fill="#EFE2BE" stroke="${XK}" stroke-width=".8"/><circle r="3.4" fill="${XG}" stroke="${XK}" stroke-width=".6"/><circle r="1.1" fill="${XK}"/>
  <g transform="translate(0 -46)" fill="${XR}" stroke="${XK}" stroke-width=".6" stroke-linejoin="round"><path d="M0-1q-3.4-4.6 0-9.6q3.4 5 0 9.6z"/><path d="M-.6-1.4q-5.6-.4-7-6q3.6.4 5.4 3.6M.6-1.4q5.6-.4 7-6q-3.6.4-5.4 3.6"/><rect x="-3.4" y="-1.8" width="6.8" height="1.8"/></g></svg>`,
 wave:`<svg viewBox="0 0 30 12"><path d="M1 9q4-6 9-3q-2-.3-2.6 1.4M10 9q4-6 9-3q-2-.3-2.6 1.4M19 9q4-6 9-3q-2-.3-2.6 1.4" fill="none" stroke="${XS}" stroke-width="1.1" stroke-linecap="round"/></svg>`});
/* ---------- the voyage: nine stations across the island ---------- */
const XST=[
 {id:'pz_tpath',n:'خريطة القرصان',x:120,y:300},
 {id:'pz_xreef',n:'ممر الشعاب',x:46,y:222},
 {id:'pz_xbridge',n:'جسر الوادي',x:116,y:184},
 {id:'pz_xcave',n:'مشاعل الكهف',x:178,y:122},
 {id:'pz_xloot',n:'قسمة الغنيمة',x:262,y:104},
 {id:'pz_tmap',n:'أين دُفن الكنز؟',x:300,y:190},
 {id:'pz_tdig',n:'احفر بذكاء',x:250,y:262},
 {id:'pz_xlock',n:'قفل الصندوق',x:206,y:318}];
const XAR=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const xNest=(svg,x,y,w,h,cls='')=>svg.replace('<svg ',`<svg x="${x}" y="${y}" width="${w}" height="${h}" ${cls?`class="${cls}" `:''}`);
const XISL='M70 150C58 104 116 66 170 78C214 58 276 70 296 112C332 140 326 202 302 232C322 286 290 342 232 352C192 372 136 362 106 334C68 316 46 270 70 236C44 204 50 172 70 150Z';
function txState(){const t=S.st.tx||(S.st.tx={voy:1,prog:0,found:[]});t.inv=t.inv||[];
  if(!t.bottleRetiredV1){if(t.prog>=15)t.prog--;if(t.prog===14)t.stage=0;t.bottleRetiredV1=1;S.save();}
  return t}
/* the islands take turns: odd voyages on Treasure Island, even ones on Skull Island */
const XISLES=[{n:'جزيرة الكنز',st:XST,key:'map',art:()=>xMapArt(),over:()=>xOverA()}];
const txIsle=t=>XISLES[(t.voy-1)%XISLES.length],txList=t=>txIsle(t).st;
function txStep(id){const t=txState(),L=txList(t),st=L[t.prog];if(!st||st.id!==id)return null;t.stage=(t.stage||0)+1;if(t.stage<3){S.save();return'stage'}t.stage=0;t.prog++;if(st.item)t.inv.push(st.item);
  if(t.prog>=L.length){const tr=XT[(t.voy-1)%XT.length];t.found.push(tr.k);t.voy++;t.prog=0;t.inv=[];S.save();return tr}S.save();return'step'}
function xSeal(st,k){
 const bumps=[...Array(14)].map((_,i)=>{const a=i/14*Math.PI*2,r=i%2?15.5:17.2;return`${(20+Math.cos(a)*r).toFixed(1)},${(20+Math.sin(a)*r).toFixed(1)}`}).join(' ');
 if(st==='lock')return`<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="13" fill="#EBD7A9" stroke="${XK}" stroke-width="1.3" stroke-dasharray="2.4 2"/><text x="20" y="25.5" text-anchor="middle" font-size="15" font-weight="700" fill="${XK}" opacity=".55" font-family="'Aref Ruqaa',Tajawal,serif">${XAR(k)}</text></svg>`;
 const c=st==='done'?'url(#xGold)':XR,ink=st==='done'?'#6E4A12':'#5E1610';
 return`<svg viewBox="0 0 40 40"><polygon points="${bumps}" fill="${c}" stroke="${ink}" stroke-width="1.1" stroke-linejoin="round"/><circle cx="20" cy="20" r="11" fill="none" stroke="${ink}" stroke-width="1" opacity=".7"/>${st==='done'?`<path d="M14 20.5l4 4 8-9" fill="none" stroke="${ink}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`:`<text x="20" y="25.8" text-anchor="middle" font-size="15.5" font-weight="700" fill="#F6E3C6" font-family="'Aref Ruqaa',Tajawal,serif">${XAR(k)}</text>`}<path d="M12 13q3-4 8-4" fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round" opacity=".35"/></svg>`}
function xTrail(L,upto=L.length){const p=L.map(s=>[s.x,s.y]);let d=`M${p[0][0]} ${p[0][1]}`;for(let i=1;i<Math.min(upto,p.length);i++){const[a,b]=p[i-1],[c,e]=p[i],mx=(a+c)/2+(e-b)*.18,my=(b+e)/2-(c-a)*.18;d+=` Q${mx.toFixed(1)} ${my.toFixed(1)} ${c} ${e}`}return d}
let XMAP_ART=null;
function xMapArt(){if(XMAP_ART)return XMAP_ART;
 const rose=[306,62],rh=[...Array(16)].map((_,k)=>{const a=k*Math.PI/8;return`<path d="M${rose[0]} ${rose[1]}l${(Math.cos(a)*520).toFixed(0)} ${(Math.sin(a)*520).toFixed(0)}" stroke="${k%2?XR:XK}" stroke-width=".5" opacity="${k%2?.22:.2}"/>`}).join('');
 const waves=[[18,46],[96,40],[214,30],[20,128],[318,150],[332,250],[20,300],[30,380],[110,404],[200,388],[300,330],[176,420],[250,420],[70,92]].map(([x,y])=>xNest(XS_.wave,x,y,26,10)).join('');
 const decor=[['palm',72,262,30],['palm',226,190,28],['palm',150,232,26],['palm',292,286,28],['palm',132,342,26],['palm',268,214,22],['palm',88,300,22],['hut',214,222,30],['well',96,214,24],['rock',262,330,18],['rock',150,150,16],['skull',318,206,24],['camp',282,92,26],['cave',176,104,26]].map(([k,x,y,s])=>xNest(XS_[k],x-s/2,y-s/2,s,s)).join('');
 const forest=[[232,138,52],[96,150,40],[178,262,40],[250,300,34]].map(([x,y,w])=>xNest(XS_.forest,x-w/2,y-w/3,w,w*2/3)).join('');
 const echo=`<path d="${XISL}" fill="none" stroke="${XS}" stroke-width="44" opacity=".2" stroke-linejoin="round"/>`+[[1.055,.85],[1.11,.6],[1.17,.38]].map(([k,o])=>`<path d="${XISL}" transform="translate(186 214) scale(${k}) translate(-186 -214)" fill="none" stroke="${XS}" stroke-width="1.2" vector-effect="non-scaling-stroke" opacity="${o}"/>`).join('')+`<path d="${XISL}" fill="none" stroke="${XK}" stroke-width="7" stroke-dasharray=".9 2.6" opacity=".7"/>`;
 const river='M188 116q8 22-4 40q-14 18 2 36q12 16-2 34q-10 14-2 30q8 16 0 36';
 const scale=`<g transform="translate(24 404)">${[0,1,2,3].map(k=>`<rect x="${k*16}" y="0" width="16" height="4" fill="${k%2?'#EBD7A9':XK}" stroke="${XK}" stroke-width=".7"/>`).join('')}</g>`;
 XMAP_ART=`<defs><clipPath id="xMapClip"><rect x="10" y="10" width="340" height="420"/></clipPath></defs><g clip-path="url(#xMapClip)">${rh}</g>
  <g filter="url(#xInk)">${echo}<path d="${XISL}" fill="#F0DFB2" ${XI}/><path d="M86 160C80 128 120 100 160 104C200 90 258 100 274 132C298 156 292 200 276 226C290 270 266 316 222 326C190 340 146 334 122 312C94 298 80 266 96 240C78 214 76 182 86 160Z" fill="#E1D09A" opacity=".5"/>
   <path d="${river}" fill="none" stroke="${XS}" stroke-width="3.4" stroke-linecap="round"/><path d="${river}" fill="none" stroke="${XK}" stroke-width=".7" opacity=".7"/>
   <path d="M118 172q-6 10 4 20q8 8-2 18M130 170q-6 10 4 20q8 8-2 18" fill="none" stroke="${XK}" stroke-width="1.3"/><path d="M120 176l9-2M122 184l9-1M126 193l9 0M127 202l8 2" stroke="${XK}" stroke-width=".6" opacity=".6"/></g>
  ${xNest(XS_.mount,104,56,150,84)}${forest}${decor}${xNest(XS_.reef,26,234,32,32)}${xNest(XS_.reef,56,250,24,24)}${xNest(XS_.rock,20,196,18,18)}${waves}
  ${scale}<rect x="5" y="5" width="350" height="430" fill="none" stroke="${XK}" stroke-width="1.3" opacity=".55"/><rect x="9" y="9" width="342" height="422" fill="none" stroke="${XK}" stroke-width=".6" stroke-dasharray="10 6" opacity=".5"/>`;
 return XMAP_ART}
/* the map = one static image + a light overlay (trail, names) + small animated pieces that the GPU moves without repainting */
const xAt=(x,y,w,h)=>`left:${(x/3.6).toFixed(2)}%;top:${(y/4.4).toFixed(2)}%;width:${(w/3.6).toFixed(2)}%;height:${(h/4.4).toFixed(2)}%`;
function xHubMap(prog,I){const L=I.st,done=Math.max(0,Math.min(L.length,prog));
 return`<img class="xmap" alt="" src="${xImg(I.key,360,440,I.art(),'xMidYMid meet')}">
  <svg class="xmapo" viewBox="0 0 360 440" aria-hidden="true"><path d="${xTrail(L)}" fill="none" stroke="${XK}" stroke-width="1.6" stroke-dasharray="5 5" stroke-linecap="round" opacity=".55"/>
  ${done>0?`<path d="${xTrail(L,done+1)}" fill="none" stroke="${XR}" stroke-width="2.4" stroke-dasharray="5 5" stroke-linecap="round"/>`:''}${I.over()}`}
function xOverA(){return`<g font-family="'Aref Ruqaa',Tajawal,serif" fill="${XK}" text-anchor="middle" opacity=".78"><text x="172" y="48" font-size="10.5">جبال الضباب</text><text x="38" y="186" font-size="9" transform="rotate(-14 38 186)">خليج القرش</text><text x="150" y="420" font-size="13" letter-spacing="4">بحر الظلمات</text><text x="232" y="168" font-size="8.5">غابة الصدى</text><text x="206" y="246" font-size="8" transform="rotate(70 206 246)">نهر الذهب</text>
   <g font-size="7" transform="translate(24 404)">${[0,1,2,3,4].map(k=>`<text x="${k*16}" y="12">${XAR(k)}</text>`).join('')}<text x="32" y="-4" font-size="8">مقياس الفراسخ</text></g></g></svg>
  <div class="xa xa-ship" style="${xAt(4,22,78,70)}">${XS_.ship}</div><div class="xa xa-mon" style="${xAt(224,368,120,60)}">${XS_.monster}</div><div class="xa xa-rose" style="${xAt(268,24,76,76)}">${XS_.rose}</div>
  <div class="xa xa-birds" style="${xAt(106,8,44,18)}"><svg viewBox="106 8 44 18" fill="none" stroke="${XK}" stroke-width="1.1" stroke-linecap="round"><path d="M110 22q4-4 8 0q4-4 8 0"/><path d="M130 14q3-3 6 0q3-3 6 0"/></svg></div>`}
const XRIB=`<svg viewBox="0 0 300 64" class="xribbon"><path d="M34 12h232q6 0 6 6v26q0 6-6 6H34q-6 0-6-6V18q0-6 6-6z" fill="#E9D3A0" ${XI}/><path d="M38 17h224v28H38z" fill="none" ${XI2} opacity=".55"/>
 <path d="M28 22q-16 0-20 10q-4 10 8 12q8 0 8-6q0-5-6-5" fill="#D9BE86" ${XI}/><path d="M272 22q16 0 20 10q4 10-8 12q-8 0-8-6q0-5 6-5" fill="#D9BE86" ${XI}/><path d="M50 50q100 10 200 0" fill="none" ${XI2} opacity=".4"/></svg>`;
function xHubHTML(){const t=txState(),prog=t.prog,I=txIsle(t),L=I.st;
 const st=L.map((s,i)=>{const state=i<prog?'done':i===prog?'cur':'lock';
   return`<button class="xst ${state}" ${state==='lock'?`data-xl="${i}"`:`data-g="${s.id}"`} style="left:${s.x/3.6}%;top:${s.y/4.4}%"><i>${xSeal(state,i+1)}</i><span>${s.n}</span></button>`}).join('');
 const next=XT[(t.voy-1)%XT.length];
 return`<section class="xhub"><div class="xpaper">${xPaperSVG(360,560,t.voy,{hole:1})}<div class="xpin">
   <div class="xtitle">${XRIB}<b>${I.n}</b></div>
   <div class="xmapw">${xHubMap(prog,I)}<div class="xstw">${st}</div></div>${I.bag?I.bag(t):''}
   <div class="xfoot"><span id="xfmsg"><span>الرحلة <b>${XAR(t.voy)}</b></span> <span class="xdot">•</span> <span>المحطة <b>${XAR(Math.min(prog+1,L.length))}</b> من ${XAR(L.length)}</span></span><button class="xvault" id="xvault"><i>${next.s}</i>خزانة الكنوز <b>${XAR(t.found.length)}</b></button></div>
  </div></div></section>`}
function xVault(){const t=txState(),cur=XT[(t.voy-1)%XT.length];const m=document.createElement('div');m.className='xvaultm';
 m.innerHTML=`<div class="xpaper xvbox">${xPaperSVG(360,520,t.voy+50,{bite:2})}<div class="xpin"><h3 class="xvh">خزانة الكنوز</h3><p class="xvp">كل رحلة تكملها تفتح صندوقًا فيه قطعة فريدة. الرحلة القادمة تخبّئ: <b>${cur.n}</b></p>
  <div class="xvaultg">${XT.map(x=>{const n=t.found.filter(k=>k===x.k).length;return`<div class="xtr ${n?'':'no'}"><i>${x.s}</i>${n?x.n+(n>1?` ×${XAR(n)}`:''):'؟'}</div>`}).join('')}</div>
  <button class="cta" id="xvc">إغلاق</button></div></div>`;
 document.body.appendChild(m);sfx.flip();const close=()=>{m.classList.add('out');setTimeout(()=>m.remove(),250)};m.onclick=e=>{if(e.target===m)close()};m.querySelector('#xvc').onclick=close}
function txBind(){const v=$('#v-puz');if(!v)return;const vb=v.querySelector('#xvault');if(vb)vb.onclick=xVault;
 v.querySelectorAll('[data-xl]').forEach(b=>b.onclick=()=>{const m=$('#xfmsg'),t=txState(),p=t.prog;if(!m)return;m.classList.add('warn');m.textContent=`حلّ المحطة ${XAR(p+1)} «${txList(t)[p].n}» أولًا.`;b.classList.add('shake');setTimeout(()=>b.classList.remove('shake'),400)})}
/* ================= v30: the nine stations ================= */
const XAL='ابتثجحخدذرزسشصضطظعغفقكلمنهوي';
const TI_LM=[{k:'palm',n:'النخلة'},{k:'well',n:'البئر'},{k:'hut',n:'الكوخ'},{k:'skull',n:'صخرة الجمجمة'},{k:'cave',n:'الكهف'},{k:'wreck',n:'حطام السفينة',beach:1}];
const TI_DIR=['شمال','شرق','جنوب','غرب'],TI_DIRT=['الشمال','الشرق','الجنوب','الغرب'];
const tiMd=(a,b,n)=>Math.abs(((a/n)|0)-((b/n)|0))+Math.abs(a%n-b%n);
const tiCd=(a,b,n)=>Math.max(Math.abs(((a/n)|0)-((b/n)|0)),Math.abs(a%n-b%n));
const tiLi=s=>s.startsWith('ال')?'لل'+s.slice(2):'ل'+s;
const tiSteps=k=>k===1?'خطوة واحدة':k===2?'خطوتين':k+' خطوات';
function tiIsland(n,frac){
  for(let t=0;t<60;t++){const isl=new Uint8Array(n*n),inn=i=>{const r=(i/n)|0,c=i%n;return r>0&&c>0&&r<n-1&&c<n-1};
    const c0=((n/2)|0)*n+((n/2)|0),list=[c0];isl[c0]=1;const target=Math.max(5,Math.round((n-2)*(n-2)*frac));let g=0;
    while(list.length<target&&g++<6000){const c=pick(list),[dx,dy]=pick(D4),x=c%n+dx,y=((c/n)|0)+dy,m=y*n+x;if(!inn(m)||isl[m])continue;isl[m]=1;list.push(m)}
    const sea=new Uint8Array(n*n),q=[];for(let i=0;i<n*n;i++){const r=(i/n)|0,c=i%n;if((r===0||c===0||r===n-1||c===n-1)&&!isl[i]){sea[i]=1;q.push(i)}}
    while(q.length){const c=q.pop();for(const[dx,dy]of D4){const x=c%n+dx,y=((c/n)|0)+dy;if(!inb(x,y,n,n))continue;const m=y*n+x;if(!isl[m]&&!sea[m]){sea[m]=1;q.push(m)}}}
    for(let i=0;i<n*n;i++)if(!sea[i])isl[i]=1;
    const beach=new Uint8Array(n*n);for(let i=0;i<n*n;i++)if(isl[i])for(const[dx,dy]of D4){const x=i%n+dx,y=((i/n)|0)+dy;if(!inb(x,y,n,n)||!isl[y*n+x]){beach[i]=1;break}}
    const cells=[...Array(n*n).keys()].filter(i=>isl[i]);if(cells.length<target)continue;return{n,isl,beach,cells}}
  return null}
function tiPlace(I,k){const kinds=shuffle(TI_LM.slice()).slice(0,k),marks=[];
  for(const L of kinds){const opts=I.cells.filter(c=>(!L.beach||I.beach[c])&&marks.every(m=>tiCd(m.cell,c,I.n)>1));if(!opts.length)return null;marks.push({...L,cell:pick(opts)})}return marks}
/* ---------- shared: paper sheet, station win, board effects ---------- */
let xSheet=(inner,h=520,seed=3,o={})=>`<div class="xpaper xsheet">${xPaperSVG(360,h,seed,{bite:0,...o})}<div class="xpin">${inner}</div></div>`;
const xHead=(ic,t)=>`<h3>${ic}${t}</h3>`;
function xWin(api,id,msg){const t=txState(),st=txList(t)[t.prog],r=txStep(id);api.win(msg+(r==='stage'?` خلصت المرحلة ${XAR(txState().stage)} من ٣ في «${st.n}». العب المرحلة ${XAR(txState().stage+1)}: فيها قاعدة جديدة.`:r==='step'?(st&&st.item?` وحصلت على «${XITEM[st.item].n}» ورونًا جديدًا لباب المعبد، وانفتحت المحطة التالية.`:' وانفتحت المحطة التالية على الخريطة.'):''))}
const xRect=(n,c)=>({l:(c%n)*100/n,t:((c/n)|0)*100/n,s:100/n});
function xDigFx(n,c,cb,shovel=XS_.shovel){const fx=$('#xfx');if(!fx){cb&&cb();return}const r=xRect(n,c),sh=document.createElement('div');sh.className='xshovel';sh.style.cssText=`left:${r.l-r.s*.1}%;top:${r.t-r.s*.75}%;width:${r.s*1.3}%;height:${r.s*1.3}%`;sh.innerHTML=shovel;fx.appendChild(sh);tone(160,.12,'triangle',.06);later(()=>tone(150,.12,'triangle',.06),260);
  later(()=>{for(let k=0;k<9;k++){const p=document.createElement('i');p.className='xsand';p.style.cssText=`left:${r.l+r.s/2}%;top:${r.t+r.s*.6}%`;fx.appendChild(p);const a=Math.random()*Math.PI,v=18+Math.random()*26;p.animate([{transform:'translate(-50%,-50%)',opacity:1},{transform:`translate(${Math.cos(a)*v*(Math.random()<.5?-1:1)}px,${-Math.sin(a)*v-10}px) scale(.6)`,opacity:0}],{duration:520,easing:'cubic-bezier(.2,.7,.4,1)'});setTimeout(()=>p.remove(),540)}},420);
  later(()=>{sh.remove();cb&&cb()},650)}
function xFoundFx(n,c,art=null){const fx=$('#xfx');if(!fx)return;const r=xRect(n,c),w=document.createElement('div');w.className='xfound';w.style.cssText=`left:${r.l+r.s/2}%;top:${r.t+r.s/2}%;width:${Math.min(r.s*2.4,42)}%`;w.innerHTML=art?.chest??xChestSVG();fx.appendChild(w);
  later(()=>{w.classList.add('s3');sfx.lvl();for(let k=0;k<10;k++){const q=document.createElement('i');q.className='xcoin';q.innerHTML=(k%4?art?.coin:art?.gem)??XS_[k%4?'coin':'gem'];w.appendChild(q);const a=-Math.PI*(.12+.76*Math.random()),v=40+Math.random()*50;
    q.animate([{transform:'translate(-50%,-50%) scale(.4)',opacity:1},{transform:`translate(calc(-50% + ${Math.cos(a)*v*.6}px),calc(-50% + ${Math.sin(a)*v}px)) rotate(${200*Math.random()}deg)`,opacity:1,offset:.55},{transform:`translate(calc(-50% + ${Math.cos(a)*v}px),calc(-50% + ${Math.sin(a)*v*.3+40}px))`,opacity:0}],{duration:1100+Math.random()*300,easing:'ease-out',fill:'forwards'})}},300)}
function xShovels(el,total,left,shovel=XS_.shovel){if(!el)return;el.innerHTML=[...Array(total)].map((_,k)=>`<i class="${k<left?'':'used'}">${shovel}</i>`).join('')+`<b>${XAR(left)}</b>`}
XS_.pirate=`<svg viewBox="0 0 40 40"><ellipse cx="20" cy="38" rx="8" ry="1.6" fill="${XK}" opacity=".25"/><g class="xlegs"><path class="xl1" d="M17 29v8" stroke="${XK}" stroke-width="3" stroke-linecap="round"/><path class="xl2" d="M23 29v8" stroke="${XK}" stroke-width="3" stroke-linecap="round"/></g>
 <path d="M12 31V21q8-5 16 0v10z" fill="#F1E6CC" ${XI}/><path d="M12 24h16M12 27.6h16" stroke="${XR}" stroke-width="1.6"/><path d="M28 22l5 5" stroke="${XK}" stroke-width="2.2" stroke-linecap="round"/><circle cx="20" cy="14" r="6.4" fill="#E9C9A0" ${XI}/><path d="M15 17q5 6 10 0q-1 5-5 5t-5-5z" fill="#5A3A22" ${XI2}/><path d="M16 12.6h3.4v2.6H16z" fill="${XK}"/><path d="M14 11.6l11-2" stroke="${XK}" stroke-width=".8"/><circle cx="23" cy="13" r="1" fill="${XK}"/><path d="M10 10q10-11 20 0q-10-3-20 0z" fill="#2B1C12" ${XI2}/><path d="M18.4 6.6l3.2 0M20 5v3.2" stroke="#F1E6CC" stroke-width=".9"/></svg>`;
XS_.foot=`<svg viewBox="0 0 24 24"><ellipse cx="8" cy="15" rx="2.6" ry="4.2" fill="${XK}" opacity=".45"/><ellipse cx="16" cy="9" rx="2.6" ry="4.2" fill="${XK}" opacity=".45"/></svg>`;
XS_.reefc=`<svg viewBox="0 0 40 40"><path d="M5 33q-3-10 5-15q2-9 11-9q9 0 12 8q6 5 3 16z" fill="#C4B99E" ${XI}/><path d="M24 10q9 2 10 10q4 6 1 13" fill="none" stroke="url(#xHatch)" stroke-width="7"/><path d="M12 19q4-4 9-3M18 26q5-2 9 1" fill="none" ${XI2} opacity=".6"/><path d="M2 35q4-3 8 0t8 0 8 0 8 0 6 0" fill="none" stroke="${XS}" stroke-width="1.4" stroke-linecap="round"/></svg>`;
XS_.boat=`<svg viewBox="0 0 40 40"><path d="M6 26h28l-5 7H11z" fill="#8A5A33" ${XI}/><path d="M9 29h22" ${XI2} opacity=".6"/><path d="M20 26V5" ${XI}/><path d="M21 6q9 6 10 18H21z" fill="#F1E6CC" ${XI}/><path d="M19 9q-7 5-8 15h8z" fill="#E6D6B0" ${XI2}/><path d="M20 5l6 1.6-6 1.6" fill="${XR}" ${XI2}/><path d="M24 12q3 4 3 9M15 14q-2 3-2 8" fill="none" stroke="${XK}" stroke-width=".5" opacity=".7"/></svg>`;
XS_.cove=`<svg viewBox="0 0 40 40"><path d="M3 30q2-18 17-20q15 2 17 20q-5-7-17-7T3 30z" fill="#E9D49C" ${XI}/><path d="M6 30q6-5 14-5t14 5" fill="none" stroke="${XS}" stroke-width="1.4"/>${xFrond(25,12,20,7,14,10,1.8)}${xFrond(25,12,30,6,35,10,1.8)}<path d="M25 12q-1 6 0 12" stroke="${XK}" stroke-width="1.6"/><path d="M12 22V10" ${XI2}/><path d="M12 10l6 2-6 2z" fill="${XR}" ${XI2}/></svg>`;
XS_.whirl=`<svg viewBox="0 0 40 40"><path d="M20 20m-2 0a2 2 0 1 1 4 0a5 5 0 1 1-10 0a8 8 0 1 1 16 0a11 11 0 1 1-22 0" fill="none" stroke="${XS}" stroke-width="1.8" stroke-linecap="round"/></svg>`;
/* ---------- shared island board (straight squares on a sea chart) ---------- */
function xIslandPuzzle(api,P,o){api.body.innerHTML=xSheet(o.top+`<div class="xbw">${o.board?o.board(P):xBoard(P,o)}</div>`+(o.tools||''),o.h||640,o.seed||P.n);return i=>$(`#xb .xc[data-i="${i}"]`)}
function xWalk(P,upto,ms,cb,art){const fx=$('#xfx');if(!fx){cb&&cb();return}const n=P.n,pts=P.path.slice(0,upto),pr=document.createElement('div');pr.className='xpirate walk';const put=c=>{const r=xRect(n,c);pr.style.left=r.l+'%';pr.style.top=(r.t-r.s*.25)+'%';pr.style.width=r.s+'%';pr.style.height=r.s+'%'};
  pr.innerHTML=art?.pirate??XS_.pirate;put(pts[0]);fx.appendChild(pr);pr.style.transitionDuration=ms+'ms';
  pts.slice(1).forEach((c,k)=>later(()=>{const prev=pts[k],f=document.createElement('div'),r=xRect(n,prev),dx=(c%n)-(prev%n),dy=((c/n)|0)-((prev/n)|0);f.className='xfoot2';f.style.cssText=`left:${r.l+r.s*.2}%;top:${r.t+r.s*.2}%;width:${r.s*.6}%;height:${r.s*.6}%;transform:rotate(${Math.atan2(dy,dx)*180/Math.PI+90}deg)`;f.innerHTML=art?.foot??XS_.foot;fx.appendChild(f);
    pr.classList.toggle('flip',dx<0);put(c);tone(300+k*15,.03)},ms*(k+1)));later(()=>{pr.classList.remove('walk');cb&&cb()},ms*pts.length+40)}

const paintedProp=(path,cls='')=>`<img class="painted-prop ${cls}" alt="" aria-hidden="true" draggable="false" src="${path}">`;
const pirateProp=(name,cls='')=>paintedProp('motion/pirate-revised/'+name+'.webp',cls);
const paintedSheet=(name,inner)=>`<div class="xsheet painted-adventure painted-${name}"><div class="xpin">${inner}</div></div>`;
const paintedIsland=P=>{
  const n=P.n;
  const landmarks=new Map(P.marks.map(m=>[m.cell,m]));
  const cells=Array.from(P.isl,(land,i)=>{
    const mark=landmarks.get(i);
    const position=`صف ${XAR(Math.floor(i/n)+1)}، عمود ${XAR(i%n+1)}`;
    const tile=land?'<button class="xc" data-i="'+i+'" aria-label="'+(mark?mark.n+'، ':'')+position+'"></button>':'<span class="xc sea"></span>';
    const sprite=mark?`<div class="xspr" data-cell="${i}" style="left:${i%n*100/n}%;top:${Math.floor(i/n)*100/n}%;width:${100/n}%;height:${100/n}%">${pirateProp('map/'+mark.k)}</div>`:'';
    return {tile,sprite};
  });
  return `<div class="xb ltr" id="xb" style="--n:${n}"><div class="xbin"><div class="xbg">${cells.map(x=>x.tile).join('')}</div><div class="xsprs">${cells.map(x=>x.sprite).filter(Boolean).join('')}</div><div class="xfx" id="xfx"></div></div></div>`;
};
/* ---------- 2) خريطة القرصان (improved) ---------- */
const TP_LV=[{n:6,s:2,nl:3},{n:7,s:3,nl:3},{n:7,s:4,nl:4},{n:7,s:3,nl:4,rel:1},{n:8,s:4,nl:4,rel:1,mem:1},{n:8,s:4,nl:5,rot:1},{n:8,s:4,nl:5,rel:1,rot:1,mem:1},{n:9,s:4,nl:5,unk:1}];
function tpWalkFrom(I,start,segs){let p=start;const path=[p];for(const{sd,k}of segs)for(let j=0;j<k;j++){const x=p%I.n+D4[sd][0],y=((p/I.n)|0)+D4[sd][1];if(!inb(x,y,I.n,I.n)||!I.isl[y*I.n+x])return null;p=y*I.n+x;path.push(p)}return path}
function tpMake(lv){const o=TP_LV[lv-1],n=o.n,mx=lv<=3?3:4;
  for(let t=0;t<900;t++){const I=tiIsland(n,.82);if(!I)continue;const marks=tiPlace(I,o.nl);if(!marks)continue;const rot=o.rot?1+rnd(3):0,S=pick(marks);let pos=S.cell,prev=-1,ok=true;const segs=[],path=[pos];
    for(let s=0;s<o.s&&ok;s++){let done=false;for(const sd of shuffle([0,1,2,3])){if(prev>=0&&(sd===prev||sd===(prev+2)%4))continue;
        for(const k of shuffle([...Array(mx).keys()].map(x=>x+1))){let p=pos,good=true;const cs=[];for(let j=0;j<k;j++){const x=p%n+D4[sd][0],y=((p/n)|0)+D4[sd][1];if(!inb(x,y,n,n)||!I.isl[y*n+x]){good=false;break}p=y*n+x;cs.push(p)}
          if(good){segs.push({sd,k});path.push(...cs);pos=p;prev=sd;done=true;break}}if(done)break}if(!done)ok=false}
    if(!ok||pos===S.cell||marks.some(m=>m.cell===pos))continue;
    if(o.unk){const valid=marks.filter(m=>{const w=tpWalkFrom(I,m.cell,segs);return w&&!marks.some(q=>q!==m&&w.slice(1).includes(q.cell))});if(valid.length!==1||valid[0]!==S)continue}
    return{...I,marks,S,segs,E:pos,path,rot,rel:!!o.rel,mem:!!o.mem,unk:!!o.unk}}
  return tpMake(Math.max(1,lv-1))}
function tpLines(P){const cd=sd=>(sd-P.rot+4)%4,L=[],st=P.unk?'من معلم لا نذكره':`من ${P.S.n}`;
  if(P.rel){L.push(`ابدأ ${st} ووجهك نحو ${TI_DIRT[cd(P.segs[0].sd)]}.`);P.segs.forEach((s,i)=>{if(!i)L.push(`امشِ ${tiSteps(s.k)} للأمام.`);else{const tr=(s.sd-P.segs[i-1].sd+4)%4;L.push(`${tr===1?'استدر يمينًا':'استدر يسارًا'} ثم امشِ ${tiSteps(s.k)}.`)}})}
  else{L.push(`ابدأ ${st}.`);P.segs.forEach(s=>L.push(`امشِ ${tiSteps(s.k)} نحو ${TI_DIRT[cd(s.sd)]}.`))}
  if(P.unk)L.push('المسار كله على اليابسة، ولا يمر فوق أي معلم آخر.');return L}


/* ---------- 3) ممر الشعاب: the boat slides until it hits a reef; currents turn it ---------- */
const XR_LV=[[6,7,.12,0,3],[6,8,.13,0,4],[7,8,.12,1,4],[7,9,.12,2,5],[8,9,.12,2,6],[8,10,.12,3,7],[8,10,.11,4,8],[9,10,.11,5,9]];
function xrSlide(P,p,d){const{w,h,rock,cur}=P;let x=p%w,y=(p/w)|0;const seen=new Set(),path=[p];
  while(true){const[dx,dy]=D4[d],nx=x+dx,ny=y+dy;if(!inb(nx,ny,w,h)||rock[ny*w+nx])break;x=nx;y=ny;const c=y*w+x;path.push(c);if(c===P.goal)break;
    if(cur[c]>=0){const st=c*4+cur[c];if(seen.has(st))break;seen.add(st);d=cur[c]}}return path}
function xrSolve(P,from){const par=new Map([[from,null]]),q=[from];while(q.length){const p=q.shift();if(p===P.goal){const o=[];let k=p;while(par.get(k)){o.unshift(par.get(k)[1]);k=par.get(k)[0]}return o}
  for(let d=0;d<4;d++){const pa=xrSlide(P,p,d),m=pa[pa.length-1];if(m!==p&&!par.has(m)){par.set(m,[p,d]);q.push(m)}}}return null}
function xrMake(lv){const[w,h,rp,nc,minM]=XR_LV[lv-1];let best=null;
  for(let t=0;t<500;t++){const rock=new Array(w*h).fill(false),cur=new Array(w*h).fill(-1);for(let i=0;i<w*h;i++)if(Math.random()<rp)rock[i]=true;
    const free=()=>[...Array(w*h).keys()].filter(i=>!rock[i]&&cur[i]<0);for(let k=0;k<nc;k++){const c=pick(free());cur[c]=rnd(4)}
    const start=pick(free().filter(i=>((i/w)|0)>=h-2));if(start==null)continue;const P={w,h,rock,cur,goal:-1,start};
    const dist=new Map([[start,0]]),q=[start];while(q.length){const p=q.shift();for(let d=0;d<4;d++){const pa=xrSlide(P,p,d),m=pa[pa.length-1];if(!dist.has(m)){dist.set(m,dist.get(p)+1);q.push(m)}}}
    let g=start;dist.forEach((v,k)=>{if(cur[k]<0&&v>dist.get(g))g=k});if(g===start||cur[g]>=0)continue;P.goal=g;const s=xrSolve(P,start);if(!s)continue;P.min=s.length;P.sol=s;
    if(nc&&!s.some((d,i)=>{let p=start;for(let j=0;j<i;j++){const pa=xrSlide(P,p,s[j]);p=pa[pa.length-1]}return xrSlide(P,p,d).some(c=>cur[c]>=0)}))continue;
    if(P.min>=minM)return P;if(!best||P.min>best.min)best=P}return best}
const XARW=['M20 30V10M13 17l7-7 7 7','M10 20h20M23 13l7 7-7 7','M20 10v20M13 23l7 7 7-7','M30 20H10M17 13l-7 7 7 7'];


/* ---------- 4) جسر الوادي: lay planks from pillar to pillar ---------- */
const XG_LV=[[8,2,1],[9,3,1],[10,3,2],[11,4,2],[12,4,3],[13,5,3],[14,5,4],[15,6,4]];
function xgSolve(P,pos,used,lim=50){let cnt=0;const rec=(p,u)=>{if(cnt>=lim)return;if(p===P.W){cnt++;return}for(let i=0;i<P.planks.length;i++){if(u&(1<<i))continue;const q=p+P.planks[i];if(q<=P.W&&P.pil.has(q))rec(q,u|(1<<i))}};rec(pos,used);return cnt}
function xgMake(lv){const[W,ex,dec]=XG_LV[lv-1];
  for(let t=0;t<800;t++){const sol=[];let s=0;while(s<W){const l=Math.min(W-s,1+rnd(4));sol.push(l);s+=l}if(sol.length<3)continue;const pil=new Set([0,W]);let a=0;sol.forEach(l=>{a+=l;pil.add(a)});
    const free=[...Array(W-1).keys()].map(x=>x+1).filter(x=>!pil.has(x));if(free.length<ex)continue;shuffle(free).slice(0,ex).forEach(x=>pil.add(x));
    const planks=sol.slice();for(let k=0;k<dec;k++)planks.push(1+rnd(4));shuffle(planks);const P={W,pil,planks,sol};
    if(xgSolve(P,0,0,1)<1)continue;let dead=0;planks.forEach((l,i)=>{if(pil.has(l)&&!xgSolve(P,l,1<<i,1))dead++});if(lv>=2&&dead<1)continue;if(xgSolve(P,0,0,9)>Math.max(2,6-lv))continue;return P}
  return xgMake(Math.max(1,lv-1))}


/* ---------- 5) مشاعل الكهف: light the torches in the order the carvings say ---------- */
const XC_SYM=[{k:'sun',n:'الشمس',c:'#E8A33A',d:'<circle cx="12" cy="12" r="4.4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M5 19l2-2"/>'},{k:'moon',n:'القمر',c:'#8FA6C9',d:'<path d="M15 3a9 9 0 1 0 6 13a7 7 0 1 1-6-13z"/>'},{k:'star',n:'النجمة',c:'#D9C24A',d:'<path d="M12 2l2.8 6.4 6.9.6-5.2 4.6 1.6 6.8L12 16.8 5.9 20.4l1.6-6.8L2.3 9l6.9-.6z"/>'},{k:'anchor',n:'المرساة',c:'#5E8FA0',d:'<circle cx="12" cy="5" r="2.4"/><path d="M12 7.4V21M7 11h10M4 15q1 6 8 6q7 0 8-6"/>'},{k:'skull',n:'الجمجمة',c:'#B9B2A0',d:'<path d="M5 13q-1-9 7-9t7 9v3h-3v3H8v-3H5z"/><circle cx="9.4" cy="11" r="1.6"/><circle cx="14.6" cy="11" r="1.6"/>'},{k:'sword',n:'السيف',c:'#C25A4A',d:'<path d="M12 2v14M8 16h8M12 16v5M10 21h4"/>'}];
const XC_LV=[[3,3],[4,3],[4,3],[5,3],[5,2],[6,3],[6,2],[6,2]];
const xcPerms=n=>{const out=[],a=[...Array(n).keys()],rec=k=>{if(k===n){out.push(a.slice());return}for(let i=k;i<n;i++){[a[k],a[i]]=[a[i],a[k]];rec(k+1);[a[k],a[i]]=[a[i],a[k]]}};rec(0);return out};
function xcSat(c,pos){switch(c.t){case'bef':return pos[c.a]<pos[c.b];case'adj':return Math.abs(pos[c.a]-pos[c.b])===1;case'nadj':return Math.abs(pos[c.a]-pos[c.b])>1;case'at':return pos[c.a]===c.k;case'nat':return pos[c.a]!==c.k;
  case'btw':return(pos[c.a]<pos[c.b]&&pos[c.b]<pos[c.c])||(pos[c.c]<pos[c.b]&&pos[c.b]<pos[c.a]);case'gap':return Math.abs(pos[c.a]-pos[c.b])===c.k+1}return false}
function xcMake(lv){const[n,tries]=XC_LV[lv-1],syms=shuffle(XC_SYM.slice()).slice(0,n),perms=xcPerms(n);
  for(let t=0;t<200;t++){const ord=shuffle([...Array(n).keys()]),pos=[];ord.forEach((s,i)=>pos[s]=i);const pool=[];
    for(let a=0;a<n;a++)for(let b=0;b<n;b++)if(a!==b){if(pos[a]<pos[b])pool.push({t:'bef',a,b});if(a<b){pool.push(Math.abs(pos[a]-pos[b])===1?{t:'adj',a,b}:{t:'nadj',a,b});if(Math.abs(pos[a]-pos[b])===2&&lv>=4)pool.push({t:'gap',a,b,k:1})}
      for(let c=0;c<n;c++)if(c!==a&&c!==b&&a<c&&lv>=3&&xcSat({t:'btw',a,b,c},pos))pool.push({t:'btw',a,b,c})}
    for(let a=0;a<n;a++){if(lv<=4||Math.random()<.3)pool.push({t:'at',a,k:pos[a]});pool.push({t:'nat',a,k:pick([0,n-1,rnd(n)].filter(k=>k!==pos[a]))})}
    let cand=perms.map(p=>{const q=[];p.forEach((s,i)=>q[s]=i);return q}),cl=[];
    for(const c of shuffle(pool)){if(c.t==='at'&&lv>=5&&cl.some(x=>x.t==='at'))continue;const nc=cand.filter(q=>xcSat(c,q));if(nc.length<cand.length){cl.push(c);cand=nc;if(cand.length===1)break}}
    if(cand.length!==1)continue;for(const c of shuffle(cl.slice())){const rest=cl.filter(x=>x!==c);if(perms.filter(p=>{const q=[];p.forEach((s,i)=>q[s]=i);return rest.every(x=>xcSat(x,q))}).length===1)cl=rest}
    if(cl.length<n-1)continue;return{n,syms,ord,pos,clues:shuffle(cl),tries}}
  return xcMake(Math.max(1,lv-1))}
const XORD=['الأول','الثاني','الثالث','الرابع','الخامس','السادس'];
function xcText(c,S,n){const N=i=>`«${S[i].n}»`;switch(c.t){case'bef':return`مشعل ${N(c.a)} يُشعل قبل ${N(c.b)}.`;case'adj':return`${N(c.a)} و${N(c.b)} يُشعلان واحدًا بعد الآخر مباشرة.`;case'nadj':return`${N(c.a)} و${N(c.b)} ليسا متتاليين.`;
  case'at':return`${N(c.a)} هو ${c.k===n-1?'الأخير':XORD[c.k]}.`;case'nat':return`${N(c.a)} ليس ${c.k===n-1?'الأخير':XORD[c.k]}.`;case'btw':return`${N(c.b)} يُشعل في وقت ما بين ${N(c.a)} و${N(c.c)}.`;case'gap':return`بين ${N(c.a)} و${N(c.b)} مشعل واحد بالضبط.`}return''}
const xcIcon=(s,cls='')=>`<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="${XK}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${s.d}</svg>`;


/* ---------- 6) قسمة الغنيمة: split the sacks so every share is fair ---------- */
const XL_CREW=[{n:'القبطان',h:'cap'},{n:'البحّار',h:'band'},{n:'الطبّاخ',h:'cook'},{n:'المدفعي',h:'gun'}];
const XL_LV=[{k:2,per:2},{k:2,per:3},{k:3,per:2},{k:3,per:2,same:1},{k:3,per:3,gem:1},{k:3,per:2,ratio:1},{k:4,per:2,same:1,gem:1},{k:4,per:3,ratio:1,gem:1}];
function xlFair(P,asg){const sums=P.crew.map(()=>0),cnt=P.crew.map(()=>0);asg.forEach((p,i)=>{if(p>=0){sums[p]+=P.bags[i];cnt[p]++}});const unit=P.total/P.wsum;
  const bad=P.crew.map((c,p)=>sums[p]!==unit*P.w[p]||(P.same&&cnt[p]!==P.per)).map((b,p)=>b?p:-1).filter(p=>p>=0);const gemOk=!P.gem||asg[P.gemBag]===0;return{sums,cnt,bad,gemOk,unit}}
function xlCount(P,lim=2){let c=0;const asg=P.bags.map(()=>-1),unit=P.total/P.wsum,sums=P.crew.map(()=>0),cnt=P.crew.map(()=>0);const ord=P.bags.map((_,i)=>i).sort((a,b)=>P.bags[b]-P.bags[a]);
  const rec=k=>{if(c>=lim)return;if(k===ord.length){if(sums.every((s,p)=>s===unit*P.w[p])&&(!P.same||cnt.every(x=>x===P.per)))c++;return}const i=ord[k];
    for(let p=0;p<P.crew.length;p++){if(P.gem&&i===P.gemBag&&p!==0)continue;if(sums[p]+P.bags[i]>unit*P.w[p])continue;if(P.same&&cnt[p]>=P.per)continue;sums[p]+=P.bags[i];cnt[p]++;rec(k+1);sums[p]-=P.bags[i];cnt[p]--}};rec(0);return c}
function xlMake(lv){const o=XL_LV[lv-1],crew=XL_CREW.slice(0,o.k),w=crew.map((_,p)=>o.ratio&&p===0?2:1),wsum=w.reduce((a,b)=>a+b,0);
  for(let t=0;t<400;t++){const unit=6+rnd(10+lv*3),bags=[],owner=[];
    crew.forEach((c,p)=>{const tot=unit*w[p],m=o.same?o.per:Math.max(1,o.per-1+rnd(2))+(w[p]>1&&!o.same?1:0);let left=tot;for(let j=0;j<m;j++){const v=j===m-1?left:Math.max(1,Math.min(left-(m-j-1),1+rnd(Math.max(1,Math.floor(left*.7)))));bags.push(v);owner.push(p);left-=v}});
    if(bags.some(v=>v<1))continue;if(new Set(bags).size<bags.length*.6)continue;const idx=shuffle(bags.map((_,i)=>i));const P={...o,crew,w,wsum,bags:idx.map(i=>bags[i]),own:idx.map(i=>owner[i]),total:unit*wsum};
    if(o.gem){P.gemBag=P.own.indexOf(0)}const n=xlCount(P,3);if(n<1)continue;if(lv>=3&&n>2)continue;
    const greedy=(()=>{const s=crew.map(()=>0);[...P.bags.keys()].sort((a,b)=>P.bags[b]-P.bags[a]).forEach(i=>{let best=0;for(let p=1;p<crew.length;p++)if(s[p]/w[p]<s[best]/w[best])best=p;s[best]+=P.bags[i]});return s.every((x,p)=>x===unit*w[p])})();if(lv>=2&&greedy)continue;return P}
  return xlMake(Math.max(1,lv-1))}
const XL_HAT={cap:`<path d="M6 16q14-14 28 0q-14-4-28 0z" fill="#2B1C12" ${XI2}/><path d="M17 9.6h6M20 8v3.4" stroke="#F1E6CC" stroke-width=".9"/>`,band:`<path d="M9 15q11-8 22 0v3H9z" fill="${XR}" ${XI2}/><path d="M31 16l4 3-3 1" fill="${XR}" ${XI2}/>`,cook:`<path d="M12 16q-4-8 3-9q2-4 5-2q3-3 6 0q6 1 3 9z" fill="#F6F1E6" ${XI2}/>`,gun:`<path d="M9 16q11-9 22 0" fill="#3E6F62" ${XI2}/><path d="M9 16h22" ${XI2}/>`};
const xlFace=h=>`<svg viewBox="0 0 40 40"><path d="M10 40q0-12 10-12t10 12z" fill="#F1E6CC" ${XI2}/><circle cx="20" cy="21" r="8" fill="#E9C9A0" ${XI}/><path d="M14 24q6 7 12 0q-1 6-6 6t-6-6z" fill="#5A3A22" ${XI2}/><circle cx="17" cy="20" r="1" fill="${XK}"/><circle cx="23" cy="20" r="1" fill="${XK}"/>${XL_HAT[h]}</svg>`;
const XSACK=`<svg viewBox="0 0 40 40"><path d="M14 10q6 3 12 0l-2 5q10 6 9 15q-1 8-13 8T7 30q-1-9 9-15z" fill="#C9A36A" ${XI}/><path d="M15 15h10" ${XI2}/><path d="M12 30q8 3 16 0" fill="none" stroke="${XK}" stroke-width=".6" opacity=".6"/></svg>`;


/* ---------- 7) أين دُفن الكنز؟ (clues, and at the top levels one of them is a lie) ---------- */
const TM_LV=[[6,.8,3,2,3,3,['beach','dir','touch']],[7,.75,3,2,3,3,['beach','dir','touch','row','col']],[7,.75,4,3,4,2,['beach','dir','touch','row','col','dist']],[8,.7,4,3,4,2,['beach','dir','touch','row','col','dist','far']],
 [8,.7,5,3,5,2,['beach','dir','row','col','dist','far','closer']],[8,.72,5,3,4,2,['dir','row','col','dist','far','closer','le'],1],[9,.7,6,3,5,2,['beach','dir','row','col','dist','far','closer','le','touch'],1],[9,.72,6,4,5,1,['dir','dist','far','closer','le','row','col'],1]];
function tmSat(c,cell,P){const n=P.n,r=(cell/n)|0,cc=cell%n,L=c.L!=null?P.marks[c.L].cell:0,lr=(L/n)|0,lc=L%n;switch(c.t){
  case'beach':return!!P.beach[cell]===c.v;case'dir':return[r<lr,cc>lc,r>lr,cc<lc][c.d];case'row':return r===lr;case'col':return cc===lc;
  case'touch':return tiCd(cell,L,n)===1;case'far':return tiCd(cell,L,n)>1;case'dist':return tiMd(cell,L,n)===c.k;case'le':return tiMd(cell,L,n)<=c.k;
  case'closer':return tiMd(cell,P.marks[c.A].cell,n)<tiMd(cell,P.marks[c.B].cell,n)}return false}
function tmPool(P,T,types,want=true){const out=[],n=P.n,has=t=>types.includes(t),add=c=>{if(tmSat(c,T,P)===want)out.push(c)};if(has('beach'))out.push({t:'beach',v:want?!!P.beach[T]:!P.beach[T]});
  P.marks.forEach((m,L)=>{if(has('dir'))for(let d=0;d<4;d++)add({t:'dir',L,d});['row','col','touch','far'].forEach(t=>{if(has(t))add({t,L})});const k=tiMd(T,m.cell,n);
    if(has('dist'))for(let j=2;j<=6;j++)add({t:'dist',L,k:j});if(has('le'))for(let j=2;j<=5;j++)add({t:'le',L,k:j});
    if(has('closer'))P.marks.forEach((m2,B)=>{if(B!==L)add({t:'closer',A:L,B})})});return out}
const tmFails=(cl,x,P)=>cl.reduce((a,c)=>a+(tmSat(c,x,P)?0:1),0);
function tmMake(lv){const[n,frac,nl,kmin,kmax,sh,types,liar]=TM_LV[lv-1];
  for(let t=0;t<700;t++){const I=tiIsland(n,frac);if(!I)continue;const marks=tiPlace(I,nl);if(!marks)continue;const P={...I,marks};
    const cand0=I.cells.filter(c=>!marks.some(m=>m.cell===c));if(cand0.length<6)continue;const T=pick(cand0);let cand=cand0.slice(),cl=[];
    for(const c of shuffle(tmPool(P,T,types))){if(c.t==='dist'&&c.k!==tiMd(T,marks[c.L].cell,n))continue;const nc=cand.filter(x=>tmSat(c,x,P));if(nc.length<cand.length&&nc.length>=1){cl.push(c);cand=nc;if(cand.length===1)break}}
    if(cand.length!==1)continue;for(const c of shuffle(cl.slice())){const rest=cl.filter(x=>x!==c);if(cand0.filter(x=>rest.every(q=>tmSat(q,x,P))).length===1)cl=rest}
    if(cl.length<kmin||cl.length>kmax)continue;const cnt={};cl.forEach(c=>cnt[c.t]=(cnt[c.t]||0)+1);if(Object.values(cnt).some(v=>v>2))continue;
    let lie=null;if(liar){for(const F of shuffle(tmPool(P,T,types.filter(x=>x!=='beach'),false))){const all=[...cl,F];if(cand0.filter(x=>tmFails(all,x,P)===1).length===1&&!cand0.some(x=>tmFails(all,x,P)===0)){lie=F;break}}if(!lie)continue}
    const clues=lie?shuffle([...cl,lie]):cl.sort((a,b)=>(b.t==='beach')-(a.t==='beach'));return{...P,T,clues,lie,cand0,shovels:sh}}
  return tmMake(Math.max(1,lv-1))}
function tmText(c,P){const nm=i=>P.marks[i].n;switch(c.t){
  case'beach':return c.v?'الكنز على الشاطئ: مربع يلمس البحر.':'الكنز ليس على الشاطئ.';case'dir':return`الكنز ${TI_DIR[c.d]} ${nm(c.L)}.`;
  case'row':return`الكنز في نفس الصف مع ${nm(c.L)}.`;case'col':return`الكنز في نفس العمود مع ${nm(c.L)}.`;case'touch':return`الكنز ملاصق ${tiLi(nm(c.L))} (ولو قطريًا).`;
  case'far':return`الكنز لا يلمس ${nm(c.L)}، ولا حتى قطريًا.`;case'dist':return`بين الكنز و${nm(c.L)} ${c.k===2?'خطوتان':c.k+' خطوات'} بالضبط.`;
  case'le':return`الكنز على بعد ${c.k===2?'خطوتين':c.k+' خطوات'} أو أقل من ${nm(c.L)}.`;case'closer':return`الكنز أقرب إلى ${nm(c.A)} منه إلى ${nm(c.B)}.`}return''}


/* ---------- 8) احفر بذكاء ---------- */
const TD_LV=[[5,0,2],[6,1,1],[6,2,1],[7,3,1],[7,3,0],[8,4,0],[8,5,0],[9,6,0]];
function tdCan(S,rem,dig,n,memo){if(S.length<=1)return rem>=S.length;if(rem<=1)return false;const key=rem+'|'+S.join(',');if(memo.has(key))return memo.get(key);let res=false;
  for(const c of dig){const parts=new Map();let bad=false;for(const t of S){if(t===c)continue;const d=tiMd(c,t,n);let a=parts.get(d);if(!a){a=[];parts.set(d,a)}a.push(t);if(rem===2&&a.length>1){bad=true;break}}
    if(bad)continue;let ok=true;if(rem>2)for(const a of parts.values()){if(!tdCan(a,rem-1,dig,n,memo)){ok=false;break}}if(ok){res=true;break}}
  memo.set(key,res);return res}
function tdMake(lv){const[m,ob,slack]=TD_LV[lv-1],n=m+2;
  for(let t=0;t<80;t++){const I=tiIsland(n,.9);if(!I)continue;const obst=new Map();for(const c of shuffle(I.cells.slice())){if(obst.size>=ob)break;if([...obst.keys()].some(o=>tiCd(o,c,n)<=1))continue;obst.set(c,pick(['palm','rock','tree']))}
    const dig=I.cells.filter(c=>!obst.has(c));if(dig.length<8)continue;let K=0;const memo=new Map();for(let k=2;k<=4;k++){if(tdCan(dig,k,dig,n,memo)){K=k;break}}if(!K)continue;
    return{...I,obst,dig,T:pick(dig),K,digs:K+slack}}
  return tdMake(Math.max(1,lv-1))}
function tdBest(P,cand,left,dug){const memo=new Map(),opts=P.dig.filter(c=>!dug.has(c));let best=null,bp=-1;
  for(const c of opts){const parts=new Map();for(const t of cand){if(t===c)continue;const d=tiMd(c,t,P.n);(parts.get(d)||parts.set(d,[]).get(d)).push(t)}
    const ok=[...parts.values()].every(a=>tdCan(a,left-1,P.dig,P.n,memo));if(ok)return c;if(parts.size>bp){bp=parts.size;best=c}}return best}
const TDF=['حفرة واحدة','حفرتان','حفرات','حفرة'];


/* ---------- 9) قفل الصندوق: crack the symbol lock, open the chest ---------- */
const XK_SYM=[{k:'skull',n:'جمجمة'},{k:'anchor',n:'مرساة'},{k:'sun',n:'شمس'},{k:'moon',n:'قمر'},{k:'star',n:'نجمة'},{k:'sword',n:'سيف'},{k:'coin',n:'عملة'}];
const XK_LV=[[3,4,8,0],[3,5,8,0],[3,6,8,0],[4,5,9,0],[4,6,9,0],[4,6,8,1],[4,6,7,1],[4,7,8,1]];
const xkIcon=k=>k==='coin'?XS_.coin.replace('viewBox="0 0 20 20"','viewBox="-2 -2 24 24"'):xcIcon(XC_SYM.find(s=>s.k===k));
function xkScore(code,g){let gold=0,silver=0;const a=[],b=[];code.forEach((c,i)=>{if(g[i]===c)gold++;else{a.push(c);b.push(g[i])}});b.forEach(x=>{const j=a.indexOf(x);if(j>=0){silver++;a.splice(j,1)}});return[gold,silver]}
function xkAll(L,S,rep){const out=[];const rec=a=>{if(a.length===L){out.push(a.slice());return}for(let s=0;s<S;s++){if(!rep&&a.includes(s))continue;a.push(s);rec(a);a.pop()}};rec([]);return out}
function xkMake(lv){const[L,S,T,rep]=XK_LV[lv-1];const syms=shuffle(XK_SYM.slice()).slice(0,S);let code;do{code=[...Array(L)].map(()=>rnd(S))}while(!rep&&new Set(code).size<L||rep&&new Set(code).size===L&&Math.random()<.5);return{L,S,T,rep:!!rep,syms,code}}

/* ---------- registry ---------- */
const TX_IDS=XST.map(s=>s.id);

Object.assign(I,{
 });
pzDailyType=function(){const r=seeded(+dayKey().replace(/-/g,'')+7);const all=['pz_rid',...PZ_TYPES,...TX_IDS];return all[Math.floor(r()*all.length)]};
Object.assign(ART_FN,{
 });
{const _rp=renderPuz;renderPuz=function(){_rp();txBind()}}
/* ================= v31: جزيرة الجمجمة — the second voyage; every station hands you what opens the next ================= */
const XITEM={bell:{n:'جرس السفينة'},mapp:{n:'الخريطة الكاملة'},oldkey:{n:'المفتاح العتيق'},lantern:{n:'فانوس المدّ'}};
const XSTB=[
 {id:'pz_yhold',n:'السفينة الغارقة',x:58,y:196,item:'oldkey'},
 {id:'pz_ytide',n:'صخور المدّ',x:276,y:150,item:'lantern'},
 {id:'pz_ydoor',n:'باب المعبد',x:226,y:306}];
const XRUNES=['M12 3v18M12 9l6-5M12 9L6 4','M7 3v18M7 5l9 6-9 6','M6 3v18M18 3v18M6 8l12 8','M12 3l7 9-7 9-7-9z','M6 21L12 3l6 18M8.4 14h7.2','M5 6h14M12 6v15M8 21h8'];
const xRune=(k,col=XK)=>`<svg viewBox="0 0 24 24"><path d="${XRUNES[k]}" fill="none" stroke="${col}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const txRunes=voy=>{const r=seeded(voy*7919+3),a=[0,1,2,3,4,5];for(let i=5;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a.slice(0,4)};
Object.assign(XS_,{
 bell:`<svg viewBox="0 0 40 40"><path d="M20 3v5" ${XI}/><circle cx="20" cy="4" r="2" fill="none" ${XI2}/><path d="M9 29q0-17 11-20q11 3 11 20l3 3H6z" fill="url(#xGold)" ${XI}/><path d="M12 25q8 2.4 16 0M14 16q2-4 5-5" fill="none" stroke="${XK}" stroke-width=".8" opacity=".7"/><circle cx="20" cy="34.6" r="2.6" fill="#8A5A12" ${XI2}/></svg>`,
 mapp:`<svg viewBox="0 0 40 40"><path d="M6 8l9 2 2-3 17 1-1 9 2 4-2 12-11-1-3 2-12-1 1-10-3-4z" fill="#F1E3BF" ${XI}/><path d="M11 28q6-4 9-12t12-6" fill="none" stroke="${XK}" stroke-width="1" stroke-dasharray="2 2"/><path d="M28 9l5 5M33 9l-5 5" stroke="${XR}" stroke-width="2.2" stroke-linecap="round"/></svg>`,
 oldkey:`<svg viewBox="0 0 40 40"><g transform="rotate(-35 20 20)"><circle cx="11" cy="20" r="6" fill="url(#xGold)" ${XI}/><circle cx="11" cy="20" r="2.2" fill="#F1E3BF" ${XI2}/><path d="M17 18.6h19v2.8H17z" fill="url(#xGold)" ${XI}/><path d="M30 21v5h3v-3h2v4h2v-6" fill="url(#xGold)" ${XI2}/></g></svg>`,
 lantern:`<svg viewBox="0 0 40 40"><path d="M15 6q5-4 10 0" fill="none" ${XI}/><path d="M13 9h14l-2 3H15z" fill="#5E3519" ${XI2}/><path d="M14 12h12l1 16H13z" fill="#F2C553" fill-opacity=".55" ${XI}/><path d="M17 12v16M23 12v16" stroke="${XK}" stroke-width=".8"/><path class="xflame" d="M20 26q-4-3-1-8q1 3 2 3q2 3-1 5z" fill="#F08A2A" ${XI2}/><path d="M12 28h16v3H12z" fill="#5E3519" ${XI2}/></svg>`,
 barrel:`<svg viewBox="0 0 40 40"><path d="M11 5h18q5 15 0 30H11q-5-15 0-30z" fill="#A0703F" ${XI}/><path d="M9 12h22M8.4 28h23.2" stroke="#3B3836" stroke-width="2.4"/><path d="M16 5q-2 15 0 30M24 5q2 15 0 30" fill="none" stroke="${XK}" stroke-width=".7" opacity=".7"/></svg>`,
 crate:`<svg viewBox="0 0 40 40"><rect x="5" y="5" width="30" height="30" fill="#B8874E" ${XI}/><path d="M5 5l30 30M35 5L5 35" stroke="#7A4A22" stroke-width="2.4"/><rect x="5" y="5" width="30" height="30" fill="none" stroke="#6E4320" stroke-width="3"/></svg>`,
 hatch:`<svg viewBox="0 0 40 40"><rect x="4" y="4" width="32" height="32" rx="2" fill="#6E4320" ${XI}/><path d="M4 13h32M4 22h32M4 31h32" stroke="${XK}" stroke-width=".9"/><path d="M12 8v28M28 8v28" stroke="#F1E3BF" stroke-width="2"/><path d="M12 12h16M12 20h16M12 28h16" stroke="#F1E3BF" stroke-width="1.6"/></svg>`,
 volcano:`<svg viewBox="0 0 80 56"><path d="M2 54L28 14q12-5 24 0l26 40z" fill="#C9B48E" ${XI}/><ellipse cx="40" cy="15" rx="12" ry="3.4" fill="#3A1E12" ${XI}/><path d="M36 16q-4 12-10 20q-4 6-9 10M44 16q2 10 8 16q4 6 3 14" fill="none" stroke="#C2452A" stroke-width="2.6" stroke-linecap="round"/><path d="M36 16q-4 12-10 20M44 16q2 10 8 16" fill="none" stroke="#F2A23A" stroke-width="1" stroke-linecap="round"/>
  ${[...Array(12)].map((_,k)=>`<path d="M${52+k*2} ${18+k*3}l${-3-k*.2} ${10+k*.6}" stroke="${XK}" stroke-width=".5" opacity=".7"/>`).join('')}<path d="M2 54h76" ${XI2}/></svg>`,
 temple:`<svg viewBox="0 0 60 50"><path d="M4 48h52v-8H4zM9 40h42v-8H9zM14 32h32v-8H14zM19 24h22v-8H19z" fill="#C9BFA6" ${XI}/><path d="M24 16h12l-2-6h-8z" fill="#B3A88E" ${XI}/><path d="M26 48V36q4-5 8 0v12z" fill="#2A1C12" ${XI2}/>${[44,36,28,20].map((y,k)=>`<path d="M${46-k*5} ${y}l${-2} ${-8}" stroke="url(#xHatch)" stroke-width="6"/>`).join('')}<circle cx="30" cy="20" r="2" fill="${XR}"/></svg>`});
/* ---------- the map of Skull Island ---------- */
const XISLB='M60 182C42 126 100 76 160 86C204 62 266 66 292 104C334 124 338 184 314 216C334 262 302 324 252 338C214 362 168 354 138 332C94 346 50 318 58 272C34 242 40 208 60 182Z';
function xMapArtB(){const rose=[54,62],rh=[...Array(16)].map((_,k)=>{const a=k*Math.PI/8;return`<path d="M${rose[0]} ${rose[1]}l${(Math.cos(a)*520).toFixed(0)} ${(Math.sin(a)*520).toFixed(0)}" stroke="${k%2?XR:XK}" stroke-width=".5" opacity="${k%2?.22:.2}"/>`}).join('');
 const waves=[[150,30],[240,36],[20,130],[320,250],[16,300],[40,388],[120,404],[214,392],[300,350],[180,420],[264,416],[330,96]].map(([x,y])=>xNest(XS_.wave,x,y,26,10)).join('');
 const decor=[['palm',86,300,28],['palm',112,322,24],['palm',300,262,26],['palm',186,330,24],['palm',74,236,22],['palm',300,120,24],['skull',290,192,32],['rock',150,300,16],['rock',260,236,18],['well',196,250,22]].map(([k,x,y,s])=>xNest(XS_[k],x-s/2,y-s/2,s,s)).join('');
 const forest=[[120,170,48],[236,120,44],[170,224,44],[256,216,40],[96,250,34]].map(([x,y,w])=>xNest(XS_.forest,x-w/2,y-w/3,w,w*2/3)).join('');
 const echo=`<path d="${XISLB}" fill="none" stroke="${XS}" stroke-width="44" opacity=".2" stroke-linejoin="round"/>`+[[1.055,.85],[1.11,.6],[1.17,.38]].map(([k,o])=>`<path d="${XISLB}" transform="translate(186 214) scale(${k}) translate(-186 -214)" fill="none" stroke="${XS}" stroke-width="1.2" vector-effect="non-scaling-stroke" opacity="${o}"/>`).join('')+`<path d="${XISLB}" fill="none" stroke="${XK}" stroke-width="7" stroke-dasharray=".9 2.6" opacity=".7"/>`;
 const lagoon='M150 270q10-14 30-10q18 6 12 20q-8 12-26 10q-20-4-16-20z',lava='M178 128q-6 18 4 30q10 14-2 30';
 const scale=`<g transform="translate(270 404)">${[0,1,2,3].map(k=>`<rect x="${k*16}" y="0" width="16" height="4" fill="${k%2?'#EBD7A9':XK}" stroke="${XK}" stroke-width=".7"/>`).join('')}</g>`;
 return`<defs><clipPath id="xMapClipB"><rect x="10" y="10" width="340" height="420"/></clipPath></defs><g clip-path="url(#xMapClipB)">${rh}</g>
  <g filter="url(#xInk)">${echo}<path d="${XISLB}" fill="#EBD7A6" ${XI}/><path d="M80 186C68 142 112 104 162 110C200 92 252 96 272 126C304 144 306 186 290 210C304 250 282 304 244 314C212 332 172 328 146 310C110 320 76 300 80 266C64 242 66 212 80 186Z" fill="#DCC48E" opacity=".45"/>
   <path d="${lagoon}" fill="#B7CBBE" ${XI}/><path d="M160 276q6-3 12 0M168 284q6-3 12 0" fill="none" stroke="${XS}" stroke-width="1"/><path d="${lava}" fill="none" stroke="#C2452A" stroke-width="2.2" stroke-linecap="round" opacity=".8"/></g>
  ${xNest(XS_.volcano,130,74,100,70)}${forest}${decor}${xNest(XS_.temple,224,262,52,44)}${xNest(XS_.wreck,14,214,40,40)}${xNest(XS_.reefc,320,140,28,28)}${xNest(XS_.reefc,316,176,22,22)}${xNest(XS_.reefc,330,204,18,18)}${waves}
  ${scale}<rect x="5" y="5" width="350" height="430" fill="none" stroke="${XK}" stroke-width="1.3" opacity=".55"/><rect x="9" y="9" width="342" height="422" fill="none" stroke="${XK}" stroke-width=".6" stroke-dasharray="10 6" opacity=".5"/>`}
function xOverB(){return`<g font-family="'Aref Ruqaa',Tajawal,serif" fill="${XK}" text-anchor="middle" opacity=".78"><text x="180" y="66" font-size="10.5">بركان الرماد</text><text x="34" y="268" font-size="9" transform="rotate(-10 34 268)">خليج الحطام</text><text x="318" y="236" font-size="9" transform="rotate(80 318 236)">صخور المدّ</text><text x="252" y="354" font-size="9">معبد الأرواح</text><text x="150" y="420" font-size="13" letter-spacing="4">بحر العواصف</text>
   <g font-size="7" transform="translate(270 404)">${[0,1,2,3,4].map(k=>`<text x="${k*16}" y="12">${XAR(k)}</text>`).join('')}<text x="32" y="-4" font-size="8">مقياس الفراسخ</text></g></g></svg>
  <div class="xa xa-ship" style="${xAt(276,22,78,70)}">${XS_.ship.replace('<svg ','<svg style="transform:scaleX(-1)" ')}</div><div class="xa xa-rose" style="${xAt(16,24,76,76)}">${XS_.rose}</div>
  <div class="xa xa-smoke" style="${xAt(166,34,30,40)}"><svg viewBox="0 0 30 40"><circle cx="15" cy="30" r="6" fill="#8E8576" opacity=".55"/><circle cx="11" cy="20" r="7" fill="#9C9384" opacity=".45"/><circle cx="17" cy="9" r="8" fill="#ABA394" opacity=".35"/></svg></div>
  <div class="xa xa-mon" style="${xAt(20,372,110,55)}">${XS_.monster.replace('<svg ','<svg style="transform:scaleX(-1)" ')}</div>`}
function xBagB(t){const runes=txRunes(t.voy),n=t.prog;
 return`<div class="xbag">${XSTB.slice(0,4).map((s,i)=>`<span class="xbi2 ${i<n?'on':''}"><i>${XS_[s.item]}</i><b>${i<n?XITEM[s.item].n:'؟'}</b><em>${i<n?xRune(runes[i]):''}</em></span>`).join('')}</div>`}
XISLES.push({n:'جزيرة الجمجمة',st:XSTB,key:'mapB',art:xMapArtB,over:xOverB,bag:xBagB});
const txRunesNow=()=>{const t=txState();return txIsle(t).st===XSTB?txRunes(t.voy):null};

/* ---------- 1) أجراس الحطام: listen, then ring the bells back (forwards, then backwards) ---------- */
const YB_LV=[[3,4,0],[4,5,0],[4,6,0],[4,6,1],[5,6,1],[5,7,1],[6,7,1],[6,8,1]],YB_F=[523,587,659,784,880,1047],YB_C=['#E2B04B','#C98A4A','#B9B2A0','#D27A4E','#9FB38A','#C9962E'];


/* ---------- 2) الخريطة الممزقة: put the pieces back so every road, river and cliff joins ---------- */
const YM_LV=[[3,0,3],[3,0,4],[3,1,3],[3,1,4],[4,0,4],[4,1,4],[4,1,5],[4,1,5]];
const ymEdges=(T,r)=>[0,1,2,3].map(i=>T[(i-r+4)%4]);
function ymMake(lv){const[n,rot,K]=YM_LV[lv-1];
  for(let t=0;t<100;t++){const h=[...Array(n)].map(()=>[...Array(n-1)].map(()=>1+rnd(K))),v=[...Array(n-1)].map(()=>[...Array(n)].map(()=>1+rnd(K)));
    const tiles=[];for(let r=0;r<n;r++)for(let c=0;c<n;c++)tiles.push([r?v[r-1][c]:0,c<n-1?h[r][c]:0,r<n-1?v[r][c]:0,c?h[r][c-1]:0]);
    if(new Set(tiles.map(x=>x.join())).size<tiles.length)continue;const order=shuffle(tiles.map((_,i)=>i));if(order.every((x,i)=>x===i))continue;
    return{n,rot:!!rot,K,tiles,cur:order.map(i=>({t:i,r:rot?rnd(4):0}))}}return ymMake(Math.max(1,lv-1))}
function ymOk(P,cur){const n=P.n,E=i=>ymEdges(P.tiles[cur[i].t],cur[i].r);let bad=0;
  for(let r=0;r<n;r++)for(let c=0;c<n;c++){const e=E(r*n+c);if(r===0&&e[0])bad++;if(c===n-1&&e[1])bad++;if(r===n-1&&e[2])bad++;if(c===0&&e[3])bad++;if(c<n-1&&e[1]!==E(r*n+c+1)[3])bad++;if(r<n-1&&e[2]!==E((r+1)*n+c)[0])bad++}return bad}
const YM_STY=[null,['#7A4A22',3,'4 3'],['#4F8FA8',4.4,''],['#3A2616',3.4,'1 2.2'],['#5E8A3E',3,'.5 3.4'],['#9B2B1F',2.6,'7 3']];
function ymTile(canvas,T){
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  ctx.setTransform(3,0,0,3,0,0);
  ctx.clearRect(0,0,40,40);
  const wash=ctx.createLinearGradient(0,0,40,40);
  wash.addColorStop(0,'#fff0c7');wash.addColorStop(1,'#d9aa6e');
  ctx.fillStyle=wash;ctx.fillRect(0,0,40,40);
  ctx.strokeStyle='#7f5732';ctx.lineWidth=.5;ctx.strokeRect(0,0,40,40);
  const edges=[[20,0],[40,20],[20,40],[0,20]];
  const rim=[[1.5,1.5,38.5,1.5],[38.5,1.5,38.5,38.5],[1.5,38.5,38.5,38.5],[1.5,1.5,1.5,38.5]];
  T.forEach((kind,i)=>{
    const [x,y]=edges[i];
    const [color,line,dash]=YM_STY[kind]||['#302218',2.5,''];
    ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=line;
    ctx.setLineDash(dash?dash.split(' ').map(Number):[]);
    ctx.lineCap=kind===2||kind===4?'round':'butt';
    if(!kind){const [ax,ay,bx,by]=rim[i];ctx.moveTo(ax,ay);ctx.lineTo(bx,by);}
    else{
      ctx.moveTo(x,y);
      if(kind===2)ctx.quadraticCurveTo((x+20)/2+(i%2?0:4),(y+20)/2+(i%2?4:0),20,20);
      else ctx.lineTo(20,20);
    }
    ctx.stroke();
  });
  ctx.setLineDash([]);ctx.beginPath();ctx.arc(20,20,3.4,0,Math.PI*2);ctx.fillStyle='#eed8a4';ctx.fill();
  ctx.lineWidth=.7;ctx.strokeStyle='#604528';ctx.stroke();
}


/* ---------- 3) السفينة الغارقة: get the key and climb out before the water reaches you ---------- */
const YH_LV=[[5,7,5,1,8],[6,7,5,1,9],[6,8,4,1,10],[6,8,4,2,11],[7,8,4,2,12],[7,9,4,2,13],[7,9,3,3,14],[8,9,3,3,15]];
function yhSolve(P,from={pos:P.start,key:0,mask:0},t0=0){const{w,h,k}=P,key=s=>s.pos+'|'+s.key+'|'+s.mask,seen=new Map([[key(from),null]]);let q=[{...from,t:t0}];
  while(q.length){const nq=[];for(const s of q){if(s.pos===P.hatch&&s.key){const o=[];let kk=key(s);while(seen.get(kk)){o.unshift(seen.get(kk)[1]);kk=seen.get(kk)[0]}return o}
      for(let d=0;d<4;d++){const r=yhMove(P,s,d);if(!r)continue;const lvl=Math.floor((s.t+1)/k);if(((r.pos/w)|0)>=h-lvl)continue;const kk=key(r);if(seen.has(kk))continue;seen.set(kk,[key(s),d]);nq.push({...r,t:s.t+1})}}q=nq}return null}
function yhMove(P,s,d){const{w,h,cell}=P,x=s.pos%w+D4[d][0],y=((s.pos/w)|0)+D4[d][1];if(!inb(x,y,w,h))return null;const i=y*w+x,c=cell[i];if(c.t==='wall')return null;if(c.t==='door'&&!((s.mask>>c.c)&1))return null;
  let mask=s.mask;if(c.t==='lever')mask^=1<<c.c;return{pos:i,key:s.key||(i===P.keyAt?1:0),mask}}
function yhMake(lv){const[w,h,k,nc,minM]=YH_LV[lv-1];let best=null;
  for(let t=0;t<400;t++){const cell=[...Array(w*h)].map(()=>({t:Math.random()<.24?'wall':'floor'})),free=()=>[...Array(w*h).keys()].filter(i=>cell[i].t==='floor');
    const start=pick(free().filter(i=>((i/w)|0)===h-1)),hatch=pick(free().filter(i=>((i/w)|0)===0));if(start==null||hatch==null)continue;
    const used=new Set([start,hatch]),take=f=>{const c=pick(free().filter(i=>!used.has(i)&&f(i)));if(c!=null)used.add(c);return c};
    const keyAt=take(i=>{const y=(i/w)|0;return y>0&&y<h-2});if(keyAt==null)continue;let ok=true;
    for(let c=0;c<nc;c++){for(let j=0;j<1+rnd(2);j++){const d=take(i=>((i/w)|0)<h-1);if(d==null){ok=false;break}cell[d]={t:'door',c}}const l=take(()=>true);if(l==null){ok=false;break}cell[l]={t:'lever',c}}if(!ok)continue;
    const P={w,h,k,nc,cell,start,hatch,keyAt};const s=yhSolve(P);if(!s)continue;if(nc&&yhSolve({...P,cell:cell.map(c=>c.t==='lever'?{t:'floor'}:c)}))continue;P.min=s.length;P.sol=s;
    if(P.min>=minM)return P;if(!best||P.min>best.min)best=P}return best||yhMake(Math.max(1,lv-1))}
const YH_COL=['#C2452A','#3E6FC2','#2E9A6A'];


/* ---------- 4) صخور المدّ: rocks rise and sink in rhythm; cross without getting wet ---------- */
const YT_LV=[[5,3,5],[5,4,6],[6,4,7],[6,5,8],[6,5,9],[7,5,10],[7,6,11],[7,6,12]];
const YT_TY=[{p:1,up:1},{p:2,up:1},{p:3,up:2},{p:4,up:2},{p:4,up:3},{p:3,up:1}];
const ytUp=(r,t)=>((t+r.ph)%r.p)<r.up;
function ytSafe(P,pos,t){if(pos<0)return true;const y=(pos/P.w)|0;if(y===0||y===P.h+1)return true;const r=P.rock[pos];return!!r&&ytUp(r,t)}
function ytSolve(P,pos,t){const L=12,key=(p,tt)=>p*L+tt%L,seen=new Map([[key(pos,t),null]]);let q=[[pos,t]];
  while(q.length){const nq=[];for(const[p,tt]of q){if(((p/P.w)|0)===0){const o=[];let k=key(p,tt);while(seen.get(k)){o.unshift(seen.get(k)[1]);k=seen.get(k)[0]}return o}
      for(let a=0;a<5;a++){let np=p;if(a<4){const x=p%P.w+D4[a][0],y=((p/P.w)|0)+D4[a][1];if(!inb(x,y,P.w,P.h+2))continue;np=y*P.w+x}if(!ytSafe(P,np,tt+1))continue;const k=key(np,tt+1);if(seen.has(k))continue;seen.set(k,[key(p,tt),a]);nq.push([np,tt+1])}}q=nq}return null}
function ytMake(lv){const[w,h,minM]=YT_LV[lv-1];let best=null;
  for(let t=0;t<500;t++){const rock=[];for(let y=1;y<=h;y++)for(let x=0;x<w;x++)if(Math.random()<.5){const ty=lv<=2?pick(YT_TY.slice(0,4)):pick(YT_TY.slice(lv>=6?1:0));rock[y*w+x]={...ty,ph:rnd(ty.p)}}
    const start=(h+1)*w+rnd(w),P={w,h,rock,start};const s=ytSolve(P,start,0);if(!s)continue;P.min=s.length;P.sol=s;if(P.min>=minM)return P;if(!best||P.min>best.min)best=P}return best}


/* ---------- 5) باب المعبد: geared rune rings; line up the runes you earned ---------- */
const YD_LV=[[3,'a',3],[3,'b',4],[4,'a',4],[4,'b',5],[4,'b',6],[4,'c',6],[4,'c',7],[4,'d',8]];
function ydLevers(R,kind){return[...Array(R)].map((_,i)=>{const v=Array(R).fill(0);v[i]=1;if(i+1<R)v[i+1]=1;else if(kind!=='a')v[0]=kind==='d'?2:1;if((kind==='c'||kind==='d')&&i>0)v[i-1]=5;return v})}
function ydBFS(P,from){const R=P.R,enc=a=>a.reduce((s,x)=>s*6+x,0),seen=new Map([[enc(from),null]]);let q=[from];
  while(q.length){const nq=[];for(const a of q){if(a.every((x,i)=>x===P.goal[i])){const o=[];let k=enc(a);while(seen.get(k)){o.unshift(seen.get(k)[1]);k=seen.get(k)[0]}return o}
      P.lev.forEach((v,j)=>{const b=a.map((x,i)=>(x+v[i])%6),k=enc(b);if(!seen.has(k)){seen.set(k,[enc(a),j]);nq.push(b)}})}q=nq}return null}
function ydMake(lv,want){const[R,kind,minM]=YD_LV[lv-1],lev=ydLevers(R,kind);let best=null;
  for(let t=0;t<200;t++){const rings=[...Array(R)].map(()=>shuffle([0,1,2,3,4,5])),runes=want&&want.length>=R?want.slice(0,R):shuffle([0,1,2,3,4,5]).slice(0,R);
    const goal=runes.map((r,i)=>(6-rings[i].indexOf(r))%6),start=goal.map(()=>rnd(6)),P={R,lev,rings,runes,goal,start};const s=ydBFS(P,start);if(!s)continue;P.min=s.length;P.sol=s;
    if(P.min>=minM)return P;if(!best||P.min>best.min)best=P}return best}


/* ---------- registry ---------- */

Object.assign(I,{
 });
pzDailyType=function(){const r=seeded(+dayKey().replace(/-/g,'')+7);const all=['pz_rid',...PZ_TYPES,...TX_IDS,...XSTB.map(s=>s.id)];return all[Math.floor(r()*all.length)]};
Object.assign(ART_FN,{
 });
/* ================= v32: القوس الثالث — مملكة البحار السبعة المنسية ================= */
/* ---------- creatures, tools and the nine regions ---------- */
Object.assign(XS_,{
 whale:`<svg viewBox="0 0 120 60"><path d="M6 34q8-22 44-24q38-2 56 14l10-8q2 10-6 14q8 4 6 14l-10-8q-20 14-58 12Q10 52 6 34z" fill="#6F9AA8" ${XI}/><path d="M10 40q30 10 70 6q16-2 26-10" fill="none" stroke="#DCEFF0" stroke-width="5" opacity=".7"/><path d="M12 40q30 10 70 6" fill="none" ${XI2}/>
  <g fill="none" stroke="#F7E7A8" stroke-width="1.3" opacity=".95"><circle cx="46" cy="24" r="5"/><path d="M58 20l6 8 6-8M78 22h10M83 17v10M34 22l-4 6h8z"/></g><circle cx="22" cy="31" r="2.2" fill="${XK}"/><path d="M18 36q4 2 9 0" fill="none" ${XI2}/><path d="M40 10q-2-8 4-8M44 10q2-8 8-6" fill="none" stroke="#9FD3DE" stroke-width="2" stroke-linecap="round"/></svg>`,
 seasnake:`<svg viewBox="0 0 120 60"><defs><pattern id="xSc2" width="6" height="5" patternUnits="userSpaceOnUse"><path d="M0 1q3 4 6 0" fill="none" stroke="${XK}" stroke-width=".55" opacity=".75"/></pattern></defs>
  <path d="M6 44q14-34 30-6q12 22 26-2q14-26 28 0q8 14 16 2q4-10 10-12l2 6q-6 2-8 10q-10 18-24 0q-12-22-22 0q-16 30-34 4q-10-16-18 0z" fill="#7FA86E" ${XI}/><path d="M6 44q14-34 30-6q12 22 26-2q14-26 28 0q8 14 16 2q4-10 10-12l2 6q-6 2-8 10q-10 18-24 0q-12-22-22 0q-16 30-34 4q-10-16-18 0z" fill="url(#xSc2)"/>
  <path d="M112 30q6-6 6 0q-2 4-6 2z" fill="#7FA86E" ${XI2}/><circle cx="113" cy="29" r="1" fill="${XK}"/><path d="M118 31l2 1.6-2 .8" fill="none" stroke="${XR}" stroke-width=".9"/></svg>`,
 jelly:`<svg viewBox="0 0 60 80"><defs><radialGradient id="xJg" cx="50%" cy="35%" r="60%"><stop offset="0" stop-color="#F3FBFF" stop-opacity=".95"/><stop offset=".6" stop-color="#A6D8E8" stop-opacity=".55"/><stop offset="1" stop-color="#6FB3C8" stop-opacity=".25"/></radialGradient></defs>
  <path d="M6 32q0-26 24-26t24 26q-6 4-12 0q-6 4-12 0q-6 4-12 0q-6 4-12 0z" fill="url(#xJg)" ${XI}/><path d="M14 24q16-12 32 0" fill="none" stroke="#fff" stroke-width="1.4" opacity=".8"/>${[12,22,32,42,50].map((x,k)=>`<path d="M${x} 34q${k%2?4:-4} 10 0 20t${k%2?-4:4} 18" fill="none" stroke="#7FB8C9" stroke-width="1.4" stroke-linecap="round"/>`).join('')}<circle cx="30" cy="20" r="3" fill="#F7E7A8"/></svg>`,
 kraken:`<svg viewBox="0 0 120 70"><g fill="#9C5A6A" ${XI}>${[[10,62,4,22,18,40],[34,64,30,18,46,30],[70,64,78,14,92,28],[100,62,112,30,118,46]].map(([a,b,c,d,e,f])=>`<path d="M${a} ${b}Q${c} ${d} ${e} ${f}q4 2 2 6Q${c+4} ${d+10} ${a+8} ${b}z"/>`).join('')}</g>
  <g fill="#F1D8C8">${[[16,44],[40,40],[80,38],[108,48],[22,32],[86,26]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.6"/>`).join('')}</g><path d="M2 64q8-4 16 0t16 0 16 0 16 0 16 0 16 0 16 0 8 0" fill="none" stroke="${XS}" stroke-width="1.4"/></svg>`,
 dragon:`<svg viewBox="0 0 120 70"><path d="M40 40q-26-30-36-20q16 0 22 20q-14-6-20 2q14 0 24 8z" fill="#A9563E" ${XI}/><path d="M64 38q30-34 52-26q-20 2-28 20q16-8 26 0q-16 0-26 10z" fill="#A9563E" ${XI}/><path d="M20 46q20-10 44-8q22 2 30 10q-10 6-28 4q-26-2-46-6z" fill="#C2703E" ${XI}/><path d="M92 46q8-6 16-4l4 4-6 2q-6 0-14-2z" fill="#C2703E" ${XI2}/><circle cx="106" cy="44" r="1.2" fill="${XK}"/><path d="M20 46q-10 4-18 14q8-2 12-8" fill="none" ${XI}/><path d="M40 44l3-5 3 5 3-5 3 5 3-5 3 5" fill="none" stroke="${XK}" stroke-width=".8"/></svg>`,
 coral:`<svg viewBox="0 0 40 40"><path d="M20 38V24M20 26q-8-4-8-14M20 24q6-6 8-16M12 16q-6-2-6-8M28 12q6 0 8-6M20 30q-10 0-14-6" fill="none" stroke="#D9826E" stroke-width="3.2" stroke-linecap="round"/><path d="M20 38V24M20 26q-8-4-8-14M20 24q6-6 8-16" fill="none" stroke="${XK}" stroke-width=".7" opacity=".6"/></svg>`,
 port:`<svg viewBox="0 0 60 40"><path d="M2 30h56" ${XI}/>${[8,18,28,38,48].map(x=>`<path d="M${x} 30v8" stroke="${XK}" stroke-width="2"/>`).join('')}<path d="M4 26h52v4H4z" fill="#8A5A33" ${XI2}/><path d="M10 26V10l8-6 8 6v16z" fill="#C9BFA6" ${XI2}/><path d="M16 26v-8h4v8z" fill="${XK}"/><path d="M36 26V14h14v12z" fill="#B3A88E" ${XI2}/><path d="M34 14l9-6 9 6z" fill="#8A5A33" ${XI2}/><path d="M18 4v-3" ${XI2}/><path d="M18 1l5 1.4-5 1.4" fill="${XR}"/></svg>`,
 compass:`<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" fill="url(#xGold)" ${XI}/><circle cx="20" cy="20" r="13" fill="#F4ECD8" ${XI2}/><path d="M20 8l3 12-3 12-3-12z" fill="${XR}" ${XI2}/><path d="M20 20l3 0-3 12-3-12z" fill="#3A2616"/><circle cx="20" cy="20" r="2" fill="${XG}" ${XI2}/></svg>`,
 spyglass:`<svg viewBox="0 0 40 40"><g transform="rotate(-30 20 20)"><rect x="3" y="16" width="12" height="8" rx="1" fill="#8A5A33" ${XI2}/><rect x="14" y="15" width="12" height="10" rx="1" fill="url(#xGold)" ${XI2}/><rect x="25" y="14" width="12" height="12" rx="1.4" fill="#5E3519" ${XI2}/><ellipse cx="37" cy="20" rx="1.6" ry="6" fill="#A6D8E8" ${XI2}/></g></svg>`,
 shell:`<svg viewBox="0 0 40 40"><path d="M20 36L5 16q2-12 15-12t15 12z" fill="#F3D6C4" ${XI}/>${[-12,-6,0,6,12].map(a=>`<path d="M20 36L${20+a*1.2} 6" stroke="${XK}" stroke-width=".8"/>`).join('')}<path d="M14 36h12l-2 3h-8z" fill="#E8B8A0" ${XI2}/></svg>`});
const XCR=[
 {k:'whale',n:'الحوت المضيء',home:'ميناء القراصنة المفقود',beh:'يطفو ليلًا وتلمع على ظهره نقوش قديمة.',role:'صديق: النقوش على ظهره هي أول خريطة نجوم في الرحلة.',st:0},
 {k:'seasnake',n:'أفاعي الشعاب',home:'جزيرة الأفاعي البحرية',beh:'تدور في مسارات ثابتة لا تتغير، ذهابًا وإيابًا.',role:'اختبار: من يحفظ إيقاعها يعبر بسلام.',st:1},
 {k:'jelly',n:'قناديل المرجان الشفافة',home:'غابة المرجان المسحورة',beh:'تسبح مع التيار وتضيء حين يكون الطريق صحيحًا.',role:'مرشدة: تتبع التيار الذي تصنعه أنت.',st:2},
 {k:'kraken',n:'الكراكن العجوز',home:'مقبرة السفن الغارقة',st:3},{k:'mermaid',n:'الحورية الصامتة',home:'مملكة حوريات البحر',st:4},{k:'abyss',n:'ساكن الخندق',home:'خندق الظلام الأبدي',st:5},
 {k:'dragon',n:'تنين البركان',home:'جزيرة التنانين القديمة',st:6},{k:'giant',n:'العملاق الحجري',home:'معبد الملوك السبعة',st:7},{k:'guard',n:'حارس العرش',home:'عرش المحيط',st:8},
 {k:'seadragon',n:'تنين البحر',home:'البحار السبعة',st:8},{k:'cave',n:'وحش الكهوف',home:'جزيرة التنانين القديمة',st:6},{k:'walker',n:'التنين الماشي',home:'معبد الملوك السبعة',st:7}];
const XTOOL={compass:{n:'البوصلة الأسطورية',d:'تضعها على أي معلم فترسم خط الاتجاه على الخريطة.'},spyglass:{n:'منظار القراصنة',d:'يكشف أين ستكون المخلوقات بعد كل خطوة.'},shell:{n:'الصدفة الحافظة',d:'تحفظ الأصوات: ستعيد لك ألحان الأعماق لاحقًا.'}};
const Z3=[
 {id:'pz_zcomp',n:'ميناء القراصنة المفقود',x:70,y:410,tool:'compass',story:'سفينة بلا طاقم رست في الميناء، وعلى سطحها خريطة نجوم مرسومة على ظهر حوت. «من يقرأ النجوم يعرف أين دُفن السر».',log:'وجدنا أول نقش: سبعة تيجان حول بحر واحد. يبدو أن الممالك السبع كانت مملكة واحدة.'},
 {id:'pz_zroute',n:'جزيرة الأفاعي البحرية',x:252,y:400,tool:'spyglass',story:'الأفاعي تحرس الممر بإيقاع لا يتغير. ارسم طريقك كله قبل أن تبحر، فالبحر لا يسامح.',log:'على صخرة الأفاعي: «الملوك السبعة اختلفوا على تاج واحد، فغرق البحر بينهم».'},
 {id:'pz_zcur',n:'غابة المرجان المسحورة',x:96,y:298,tool:'shell',story:'القناديل الشفافة تسبح مع التيار. دوّر بوابات المرجان حتى يحملها التيار إلى قلب الغابة.',log:'في قلب المرجان صدفة تهمس: «التاج لم يضِع… قُسِّم إلى سبع قطع».'},
 {n:'مقبرة السفن الغارقة',x:246,y:298},{n:'مملكة حوريات البحر',x:302,y:212},{n:'خندق الظلام الأبدي',x:160,y:214},{n:'جزيرة التنانين القديمة',x:76,y:132},{n:'معبد الملوك السبعة',x:250,y:124},{n:'عرش المحيط',x:182,y:46}];
function zState(){const t=txState();t.a3=t.a3||{prog:0,done:{},tools:[],seen:[]};return t.a3}
const zOpen=()=>txState().found.length>=2;
function zStep(id,perfect){const a=zState(),i=Z3.findIndex(z=>z.id===id);if(i<0)return null;const first=!a.done[id];a.done[id]={p:(a.done[id]&&a.done[id].p)||!!perfect};
  if(i===a.prog){a.prog++;const z=Z3[i];if(z.tool&&!a.tools.includes(z.tool))a.tools.push(z.tool);XCR.filter(c=>c.st===i).forEach(c=>{if(!a.seen.includes(c.k))a.seen.push(c.k)});S.save();return z}S.save();return first?'again':null}
function zWin(api,id,msg,perfect){const z=zStep(id,perfect);api.win(msg+(z&&z.tool?` حصلت على «${XTOOL[z.tool].n}»، وانكشف سطر جديد في سجل القبطان.`:'')+(perfect?' حلّ مثالي!':''))}
/* ---------- the sea chart ---------- */
function zBlob(cx,cy,r,seed,n=11){const R=seeded(seed),pts=[...Array(n)].map((_,k)=>{const a=k/n*Math.PI*2,rr=r*(.72+R()*.5);return[cx+Math.cos(a)*rr,cy+Math.sin(a)*rr*.8]});
  let d=`M${((pts[0][0]+pts[1][0])/2).toFixed(1)} ${((pts[0][1]+pts[1][1])/2).toFixed(1)}`;for(let k=1;k<=n;k++){const p=pts[k%n],q=pts[(k+1)%n];d+=`Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${((p[0]+q[0])/2).toFixed(1)} ${((p[1]+q[1])/2).toFixed(1)}`}return d+'Z'}
const ZISL=[[66,404,42,3],[250,396,38,5],[92,296,34,7],[76,130,48,11],[250,122,40,13],[182,48,24,17],[330,300,16,19],[20,220,14,23]].map(([x,y,r,s])=>({x,y,d:zBlob(x,y,r,s)}));
function zMapArt(){const isl=ZISL.map(I=>`<path d="${I.d}" fill="none" stroke="${XS}" stroke-width="26" opacity=".2"/>${[1.1,1.2].map((k,j)=>`<path d="${I.d}" transform="translate(${I.x} ${I.y}) scale(${k}) translate(${-I.x} ${-I.y})" fill="none" stroke="${XS}" stroke-width="1.1" vector-effect="non-scaling-stroke" opacity="${.8-j*.3}"/>`).join('')}<path d="${I.d}" fill="none" stroke="${XK}" stroke-width="6" stroke-dasharray=".9 2.6" opacity=".7"/><path d="${I.d}" fill="#EEDCAA" ${XI}/>`).join('');
 const waves=[[150,20],[300,90],[20,60],[330,170],[130,250],[200,350],[320,440],[140,460],[10,330],[290,250],[200,150],[100,200]].map(([x,y])=>xNest(XS_.wave,x,y,26,10)).join('');
 const deco=[['port',40,392,56,38],['palm',86,412,22,22],['palm',262,384,22,22],['palm',236,404,20,20],['coral',80,286,22,22],['coral',102,300,20,20],['coral',112,282,16,16],['volcano',46,96,64,46],['forest',84,134,34,22],['temple',232,104,40,34],['palm',270,132,20,20],['wreck',222,286,30,30],['wreck',258,306,28,28],['wreck',236,318,22,22],['whirl',214,382,24,24],['whirl',282,412,22,22],['whirl',300,250,20,20],['rock',326,296,14,14],['rock',16,216,12,12]].map(([k,x,y,w,h])=>xNest(XS_[k],x-w/2,y-h/2,w,h)).join('');
 const city=`<g opacity=".5" fill="none" stroke="#4F6F6A" stroke-width="1.1">${[0,1,2,3].map(k=>`<path d="M${284+k*9} 228v-12q4-6 8 0v12"/>`).join('')}<path d="M280 228h40M290 206l10-8 10 8"/></g>`;
 const trench=`<path d="M132 206q14-10 26 2q14 10 30-2q-12 18-30 12q-14-6-26-12z" fill="#2E3B40" opacity=".55"/><path d="M134 206q12 6 24 8q14 2 28-6" fill="none" stroke="url(#xHatch)" stroke-width="8"/>`;
 const crown=`<path d="M172 46l2-8 4 5 4-7 4 7 4-5 2 8z" fill="url(#xGold)" ${XI2}/>`;
 const routes=`<path d="M70 410Q160 440 252 400M252 400Q170 350 96 298M96 298Q170 320 246 298M246 298Q290 260 302 212M302 212Q230 190 160 214M160 214Q100 190 76 132M76 132Q160 150 250 124M250 124Q220 70 182 46M96 298Q60 220 76 132" fill="none" stroke="${XK}" stroke-width="1.2" stroke-dasharray="4 4" opacity=".45"/>`;
 return`<g filter="url(#xInk)">${isl}${trench}</g>${city}${deco}${crown}${routes}${waves}
  <rect x="5" y="5" width="350" height="470" fill="none" stroke="${XK}" stroke-width="1.3" opacity=".55"/><rect x="9" y="9" width="342" height="462" fill="none" stroke="${XK}" stroke-width=".6" stroke-dasharray="10 6" opacity=".5"/>`}
const zAt=(x,y,w,h)=>`left:${(x/3.6).toFixed(2)}%;top:${(y/4.8).toFixed(2)}%;width:${(w/3.6).toFixed(2)}%;height:${(h/4.8).toFixed(2)}%`;
function zHubHTML(){const a=zState(),open=zOpen();
 const regs=Z3.map((z,i)=>{const st=!open||i>a.prog?'lock':a.done[z.id]?'done':'cur';return`<button class="zreg ${st}" data-z="${i}" style="left:${z.x/3.6}%;top:${z.y/4.8}%"><i>${xSeal(st==='done'?'done':st==='cur'?'cur':'lock',i+1)}</i><span>${z.n}</span></button>`}).join('');
 const fog=Z3.map((z,i)=>i>a.prog||!open?`<i class="zfog" style="left:${z.x/3.6}%;top:${z.y/4.8}%"></i>`:'').join('');
 return`<section class="xhub zhub"><div class="xpaper">${xPaperSVG(360,640,77,{hole:1})}<div class="xpin">
  <div class="xtitle">${XRIB}<b class="zt">مملكة البحار السبعة</b></div>
  <div class="xmapw zmapw"><img class="xmap zmap" alt="" src="${xImg('zmap',360,480,zMapArt(),'xMidYMid meet')}">
   <svg class="xmapo" viewBox="0 0 360 480" aria-hidden="true"><g font-family="'Aref Ruqaa',Tajawal,serif" fill="${XK}" text-anchor="middle" opacity=".75"><text x="180" y="270" font-size="12" letter-spacing="3">بحر الممالك</text><text x="300" y="470" font-size="9">المياه المجهولة</text><text x="32" y="250" font-size="8" transform="rotate(-80 32 250)">ممر الضباب</text></g></svg>
   <div class="xa za-whale" style="${zAt(150,436,70,35)}">${XS_.whale}</div><div class="xa za-kraken" style="${zAt(176,262,70,40)}">${XS_.kraken}</div><div class="xa za-dragon" style="${zAt(40,40,70,40)}">${XS_.dragon}</div>
   <div class="xa za-ship" style="${zAt(110,330,48,42)}">${XS_.ship}</div><div class="xa za-snake" style="${zAt(270,350,70,35)}">${XS_.seasnake}</div>${fog}<div class="xstw">${regs}</div></div>
  <div class="ztools">${Object.keys(XTOOL).map(k=>`<span class="${a.tools.includes(k)?'on':''}"><i>${XS_[k]}</i><b>${a.tools.includes(k)?XTOOL[k].n:'؟'}</b></span>`).join('')}</div>
  <div class="xfoot"><span id="zfmsg">${open?`المحطة <b>${XAR(Math.min(a.prog+1,9))}</b> من ${XAR(9)}`:'تنفتح بعد ما تخلّص رحلتي الجزيرتين'}</span><span class="zbtns"><button class="xvault" id="zlog">سجل القبطان</button><button class="xvault" id="zenc">الموسوعة <b>${XAR(a.seen.length)}</b></button></span></div>
 </div></div></section>`}
function zModal(inner,seed=90){const m=document.createElement('div');m.className='xvaultm';m.innerHTML=`<div class="xpaper xvbox">${xPaperSVG(360,560,seed,{bite:2})}<div class="xpin">${inner}<button class="cta" data-close>إغلاق</button></div></div>`;
 document.body.appendChild(m);sfx.flip();const close=()=>{m.classList.add('out');setTimeout(()=>m.remove(),250)};m.onclick=e=>{if(e.target===m||e.target.closest('[data-close]'))close()};return m}
function zRegion(i){const z=Z3[i],a=zState(),open=zOpen(),st=!open?'locked':i>a.prog?'later':!z.id?'soon':a.done[z.id]?'done':'cur',crs=XCR.filter(c=>c.st===i);
 const why={locked:'تنفتح المملكة بعد ما تخلّص رحلة جزيرة الكنز ورحلة جزيرة الجمجمة.',later:`تحتاج تحل «${Z3[a.prog]?Z3[a.prog].n:''}» أولًا.`,soon:'تنكشف في الدفعة القادمة من المغامرة.',done:'حللتها، وتقدر تعيدها متى ما تبي.',cur:'جاهزة: هذي محطتك الحالية.'}[st];
 const m=zModal(`<h3 class="xvh">${z.n}</h3>${crs.length&&a.seen.includes(crs[0].k)?`<div class="zcard-art">${XS_[crs[0].k]}</div>`:''}<p class="zstory">${z.story&&(st==='cur'||st==='done')?z.story:'منطقة يغطيها الضباب…'}</p>
  <p class="zwhy"><b>الحالة:</b> ${why}</p>${z.tool?`<p class="zwhy"><b>الأداة:</b> ${XTOOL[z.tool].n} ${a.tools.includes(z.tool)?'(معك)':''}</p>`:''}${(st==='cur'||st==='done')&&z.id?`<button class="go-btn" data-play="${z.id}" style="--c:#C9962E;--c2:#9B2B1F">ابدأ</button>`:''}`,91+i);
 const p=m.querySelector('[data-play]');if(p)p.onclick=()=>{m.remove();startRun([p.dataset.play])}}
function zEnc(){const a=zState();zModal(`<h3 class="xvh">موسوعة المخلوقات</h3><p class="xvp">كل مخلوق تقابله في الرحلة ينضاف هنا.</p><div class="zenc">${XCR.map(c=>{const s=a.seen.includes(c.k)&&XS_[c.k];return`<div class="zcr ${s?'':'no'}"><i>${s?XS_[c.k]:'<svg viewBox="0 0 60 40"><path d="M6 30q10-20 26-20t22 14q-4 10-24 10T6 30z" fill="#3A2616" opacity=".18"/></svg>'}</i><b>${s?c.n:'؟'}</b>${s?`<small><em>الموطن:</em> ${c.home}<br><em>السلوك:</em> ${c.beh}<br>${c.role}</small>`:`<small>${c.home}</small>`}</div>`}).join('')}</div>`,95)}
function zLog(){const a=zState();zModal(`<h3 class="xvh">سجل القبطان</h3><ol class="xnote zlog">${Z3.map((z,i)=>z.log&&a.done[z.id]?`<li><b>${z.n}:</b> ${z.log}</li>`:i<a.prog+1?'':'').join('')||'<li>السجل فارغ… ابدأ الرحلة.</li>'}</ol>`,96)}
{const _tb=txBind;txBind=function(){_tb();const v=$('#v-puz');if(!v)return;v.querySelectorAll('[data-z]').forEach(b=>b.onclick=()=>zRegion(+b.dataset.z));const e=v.querySelector('#zenc');if(e)e.onclick=zEnc;const l=v.querySelector('#zlog');if(l)l.onclick=zLog}}

/* ---------- station 1: البوصلة والنجوم — triangulate the treasure from star bearings ---------- */
const D8=[[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1]],D8N=['الشمال','الشمال الشرقي','الشرق','الجنوب الشرقي','الجنوب','الجنوب الغربي','الغرب','الشمال الغربي'];
const seaArt=(file, label='')=>`<img class="sea-sprite" src="motion/pirate-revised/${file}.webp" alt="${label}" draggable="false">`;
const seaArrow=(direction)=>['↑','→','↓','←'][direction];
function seaPath(id,w,h){
  return `<canvas class="sea-path" id="${id}" width="${w*48}" height="${h*48}" aria-hidden="true"></canvas>`;
}
function seaTrace(canvas,points,{dots=[],color='#aa341e'}={}){
  const ctx=canvas.getContext('2d'),cell=48;
  ctx.clearRect(0,0,canvas.width,canvas.height);
  if(!points.length)return;
  ctx.save();
  ctx.scale(cell,cell);
  ctx.strokeStyle=color;
  ctx.lineWidth=.085;
  ctx.lineCap='round';
  ctx.setLineDash([.24,.14]);
  ctx.beginPath();
  points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle='#e8b34d';
  for(const [x,y] of dots){
    ctx.beginPath();ctx.arc(x,y,.16,0,Math.PI*2);ctx.fill();
  }
  ctx.restore();
}
const zStar=k=>seaArt('compass/star-'+k,k===0?'النجم القطبي':'نجم '+XAR(k+1));
const ZC_LV=[[6,2,0,2],[7,2,0,2],[7,3,0,2],[7,2,1,2],[8,3,1,2],[8,3,1,1],[9,3,1,1],[9,4,1,1]];
function zcRay(P,L,d){const n=P.n,o=[];let x=L%n,y=(L/n)|0;while(true){x+=D8[d][0];y+=D8[d][1];if(!inb(x,y,n,n))break;o.push(y*n+x)}return o}
function zcMake(lv){const[n,k,rot,digs]=ZC_LV[lv-1];
  for(let t=0;t<600;t++){const I=tiIsland(n,.85);if(!I)continue;const T=pick(I.cells),dirs=shuffle([0,1,2,3,4,5,6,7]),marks=[],clues=[];const names=shuffle(TI_LM.filter(l=>!l.beach));
    for(const d of dirs){if(marks.length>=k)break;const back=(d+4)%8;const ray=zcRay({n},T,back).filter(c=>I.isl[c]);const opts=ray.filter((c,j)=>j>=1&&marks.every(m=>tiCd(m.cell,c,n)>1)&&tiCd(c,T,n)>1);if(!opts.length)continue;
      if(clues.some(c=>c.d===d||c.d===back))continue;const c=pick(opts);marks.push({...names[marks.length],cell:c});clues.push({L:marks.length-1,d})}
    if(marks.length<k)continue;const cand=I.cells.filter(c=>!marks.some(m=>m.cell===c)&&clues.every(q=>zcRay({n},marks[q.L].cell,q.d).includes(c)));if(cand.length!==1||cand[0]!==T)continue;
    const decoy=lv>=6?shuffle(TI_LM.filter(l=>!marks.some(m=>m.k===l.k))).slice(0,1).map(l=>({...l,cell:pick(I.cells.filter(c=>c!==T&&marks.every(m=>tiCd(m.cell,c,n)>1)))})).filter(m=>m.cell!=null):[];
    const R=rot?1+rnd(7):0,sym=shuffle([1,2,3,4,5,6,7]);const starAt=[0,...sym];/* star index for each true direction (0 = polar star at north) */
    return{...I,marks:[...marks,...decoy],clues,T,R,starAt,digs}}
  return zcMake(Math.max(1,lv-1))}


/* ---------- station 2: الطريق الآمن — plan the whole voyage, then sail past patrolling serpents ---------- */
const ZR_LV=[[6,8,1,1,6],[7,8,2,1,7],[7,9,2,2,8],[7,9,3,2,9],[8,9,3,2,10],[8,10,4,3,11],[8,10,4,3,12],[9,10,5,3,13]];
const zrAt=(s,t)=>{const m=s.c.length,p=2*(m-1),i=t%p;return s.c[i<m?i:p-i]};
function zrSafe(P,a,b,t){if(P.rock[b]||P.whirl[b])return false;return P.snakes.every(s=>{const q=zrAt(s,t+1),q0=zrAt(s,t);return q!==b&&!(q===a&&q0===b)})}
function zrSolve(P,from=P.start,t0=0){const L=P.L,key=(p,t)=>p*L+t%L,seen=new Map([[key(from,t0),null]]);let q=[[from,t0]];
  while(q.length&&q[0][1]<t0+80){const nq=[];for(const[p,t]of q){if(p===P.goal){const o=[];let k=key(p,t);while(seen.get(k)){o.unshift(seen.get(k)[1]);k=seen.get(k)[0]}return o}
      for(let a=0;a<5;a++){let np=p;if(a<4){const x=p%P.w+D4[a][0],y=((p/P.w)|0)+D4[a][1];if(!inb(x,y,P.w,P.h))continue;np=y*P.w+x}if(!zrSafe(P,p,np,t))continue;const k=key(np,t+1);if(seen.has(k))continue;seen.set(k,[key(p,t),a]);nq.push([np,t+1])}}q=nq}return null}
function zrMake(lv){const[w,h,ns,nw,minM]=ZR_LV[lv-1];let best=null;
  for(let t=0;t<400;t++){const rock=Array(w*h).fill(false),whirl=Array(w*h).fill(false);for(let i=w;i<w*(h-1);i++)if(Math.random()<.1)rock[i]=true;
    const start=(h-1)*w+rnd(w),goal=rnd(w);rock[start]=rock[goal]=false;const free=()=>[...Array(w*h).keys()].filter(i=>!rock[i]&&!whirl[i]&&i!==start&&i!==goal&&((i/w)|0)>0&&((i/w)|0)<h-1);
    for(let k=0;k<nw;k++){const c=pick(free());if(c!=null)whirl[c]=true}const snakes=[];
    for(let k=0;k<ns;k++){const c0=pick(free());if(c0==null)break;const d=pick([1,2]),len=3+rnd(3),c=[c0];for(let j=1;j<len;j++){const x=c[j-1]%w+D4[d][0],y=((c[j-1]/w)|0)+D4[d][1];if(!inb(x,y,w,h-1)||y<1)break;const ni=y*w+x;if(rock[ni]||whirl[ni])break;c.push(ni)}if(c.length<2)continue;snakes.push({c,ph:0})}
    const gcd=(a,b)=>b?gcd(b,a%b):a;let L=1;snakes.forEach(s=>{const p=2*(s.c.length-1);L=L*p/gcd(L,p)});if(L>60)continue;const P={w,h,rock,whirl,snakes,start,goal,L};
    const s=zrSolve(P);if(!s)continue;P.min=s.length;P.sol=s;if(P.min>=minM)return P;if(!best||P.min>best.min)best=P}return best}


/* ---------- station 3: بوابات المرجان — turn the current gates so the glowing jellies reach the heart ---------- */
const ZG_LV=[[5,6,6,2,0],[5,6,7,3,0],[6,7,8,3,0],[6,7,9,4,0],[6,8,10,4,1],[7,8,11,5,1],[7,8,12,5,1],[7,9,13,6,1]];
function zgFlow(P,rot){const{w,h}=P;let p=P.start,d=0;const path=[p],seen=new Set();for(let k=0;k<w*h*4;k++){const c=P.cell[p];if(c.t==='gate')d=(c.d+rot[c.g])%4;else if(c.t==='arrow')d=c.d;
    const st=p*4+d;if(seen.has(st))return{ok:false,path,why:'loop'};seen.add(st);const x=p%w+D4[d][0],y=((p/w)|0)+D4[d][1];if(!inb(x,y,w,h))return{ok:false,path,why:'out'};p=y*w+x;path.push(p);
    if(p===P.goal)return{ok:true,path};const t=P.cell[p].t;if(t==='rock'||t==='trap')return{ok:false,path,why:t}}return{ok:false,path,why:'loop'}}
function zgMake(lv){const[w,h,len,ng,link]=ZG_LV[lv-1];
  for(let t=0;t<500;t++){const start=(h-1)*w+rnd(w);let p=start;const path=[p],used=new Set([p]);let ok=true;
    while(((p/w)|0)>0||path.length<len){const opts=shuffle([0,1,2,3]).filter(d=>{const x=p%w+D4[d][0],y=((p/w)|0)+D4[d][1];return inb(x,y,w,h)&&!used.has(y*w+x)&&!(d===2&&path.length<len)});
      if(!opts.length){ok=false;break}const d=opts.find(d=>d===0&&path.length>=len)??opts[0];p=(((p/w)|0)+D4[d][1])*w+p%w+D4[d][0];path.push(p);used.add(p);if(path.length>w*h*.7){ok=false;break}if(((p/w)|0)===0&&path.length>=len)break}
    if(!ok||((p/w)|0)!==0)continue;const goal=p,cell=[...Array(w*h)].map(()=>({t:'water'}));
    for(let i=0;i<path.length-1;i++){const a=path[i],b=path[i+1],d=D4.findIndex(([x,y])=>x===(b%w)-(a%w)&&y===((b/w)|0)-((a/w)|0));cell[a]={t:'arrow',d}}
    const turns=path.slice(0,-1).filter((c,i)=>i===0||cell[c].d!==cell[path[i-1]].d);if(turns.length<ng)continue;const gates=shuffle(turns).slice(0,ng);
    let g=0;const groups=[];gates.forEach((c,i)=>{const gi=link&&i%2===1?groups.length-1:groups.length;if(gi===groups.length)groups.push([]);groups[gi].push(c);cell[c]={t:'gate',d:cell[c].d,g:gi}});
    path.slice(1,-1).forEach((c,i)=>{if(cell[c].t==='arrow'&&cell[c].d===cell[path[i]].d&&Math.random()<.45)cell[c]={t:'water',keep:cell[path[i]].d}});
    for(let i=0;i<w*h;i++)if(!used.has(i)){const r=Math.random();cell[i]=r<.18?{t:'rock'}:r<.28?{t:'trap'}:r<.55?{t:'arrow',d:rnd(4)}:{t:'water'}}
    cell[goal]={t:'goal'};const P={w,h,cell,start,goal,groups};const zero=groups.map(()=>0);if(!zgFlow(P,zero).ok)continue;
    let rot;for(let k=0;k<20;k++){rot=groups.map(()=>rnd(4));if(!zgFlow(P,rot).ok)break}if(zgFlow(P,rot).ok)continue;P.rot0=rot;return P}
  return zgMake(Math.max(1,lv-1))}
const ZGL=['أ','ب','ج'];


/* ---------- registry ---------- */

Object.assign(I,{
 });
pzDailyType=function(){const r=seeded(+dayKey().replace(/-/g,'')+7);const all=['pz_rid',...PZ_TYPES,...TX_IDS,...XSTB.map(s=>s.id)];return all[Math.floor(r()*all.length)]};
Object.assign(ART_FN,{
 });
/* ================= v33: البحار السبعة — المحطات ٤ إلى ٦ ================= */
Object.assign(XTOOL,{lens:{n:'عدسة الرموز',d:'تكشف رمزًا مخفيًا في الشيفرات القديمة.'},deepkey:{n:'مفتاح الأعماق',d:'يفتح بوابات المدن الغارقة.'},glowstone:{n:'الحجر المضيء',d:'ينير الخنادق المظلمة ويصنع الظلال.'}});
Object.assign(Z3[3],{id:'pz_zcode',tool:'lens',story:'في مقبرة السفن، سجلات قبطان مكتوبة برموز غريبة. الكراكن العجوز يحرسها، لكنه يترك لك بعض الحروف في كل سجل.',log:'سجل القبطان السابع: «القطع السبع للتاج خُبّئت في سبع ممالك، وآخرها في قاع الخندق».'});
Object.assign(Z3[4],{id:'pz_zharp',tool:'deepkey',story:'الحورية الصامتة لا تتكلم، لكن صدفتها تعيد الألحان أعلى أو أخفض. اعزف اللحن الأصلي على القيثارة لتنفتح بوابة المدينة.',log:'نقش في المدينة الغارقة: «القبطان الأول لم يمت… صار جزءًا من القصر».'});
Object.assign(Z3[5],{id:'pz_zshadow',tool:'glowstone',story:'في خندق الظلام لا يرى أحد شيئًا. حرّك المصابيح حول التماثيل حتى ترسم ظلالها الرمز المنقوش على الجدار.',log:'على جدار الخندق، ظل يرسم قصرًا بسبعة أبراج فوق البحر…'});
Object.assign(XCR[3],{beh:'يلف أذرعه حول السفن الغارقة ويحرس سجلاتها، لكنه يحب الألغاز.',role:'اختبار: يكشف لك حروفًا إذا أثبت ذكاءك.'});
Object.assign(XCR[4],{beh:'لا تتكلم أبدًا؛ صدفتها تعيد الألحان بنغمة مختلفة.',role:'مرشدة: من يفهم لحنها يدخل المدينة.'});
Object.assign(XCR[5],{beh:'كائن من الظل يتحرك حيث لا يصل الضوء.',role:'لغز بحد ذاته: يظهر شكله الحقيقي فقط في الظل الصحيح.'});
Object.assign(XS_,{
 mermaid:`<svg viewBox="0 0 80 70"><path d="M40 34q-6 14 4 24q8 8 22 4q-8 6-6 8q-14 2-22-8q-10-12-6-28z" fill="#5FA89A" ${XI}/><path d="M60 62q8-6 16-2q-6 2-6 8q-4-6-10-6z" fill="#5FA89A" ${XI2}/><path d="M42 44q6 4 12 2M44 52q6 3 12 1" fill="none" stroke="${XK}" stroke-width=".6" opacity=".7"/>
  <path d="M32 34q0-10 8-12q8 2 8 12q-8 4-16 0z" fill="#E9C9A0" ${XI2}/><circle cx="40" cy="16" r="7" fill="#E9C9A0" ${XI}/><path d="M33 14q-4 14-8 22q6-2 8-8M47 14q4 14 8 22q-6-2-8-8M33 12q7-8 14 0" fill="#7B4A8C" ${XI2}/><circle cx="38" cy="16" r=".9" fill="${XK}"/><circle cx="42" cy="16" r=".9" fill="${XK}"/><path d="M30 30l-8-6" stroke="#E9C9A0" stroke-width="3" stroke-linecap="round"/>${XS_.shell.replace('<svg viewBox="0 0 40 40">','<g transform="translate(12 16) scale(.3)">').replace('</svg>','</g>')}</svg>`,
 abyss:`<svg viewBox="0 0 80 60"><path d="M10 50q4-34 30-36q26 2 30 36q-6-8-10 0q-4-8-10 0q-4-8-10 0q-4-8-10 0q-4-8-10 0z" fill="#2E3B40" ${XI}/><circle cx="32" cy="30" r="4" fill="#CFF4FF"/><circle cx="48" cy="30" r="4" fill="#CFF4FF"/><circle cx="32" cy="30" r="1.6" fill="${XK}"/><circle cx="48" cy="30" r="1.6" fill="${XK}"/><path d="M34 40q6 4 12 0" fill="none" stroke="#CFF4FF" stroke-width="1.2"/></svg>`,
 lens:`<svg viewBox="0 0 40 40"><circle cx="17" cy="17" r="11" fill="#CFE8EE" fill-opacity=".6" ${XI}/><circle cx="17" cy="17" r="11" fill="none" stroke="url(#xGold)" stroke-width="3"/><path d="M25 25l10 10" stroke="#5E3519" stroke-width="5" stroke-linecap="round"/><path d="M12 12q3-3 7-3" fill="none" stroke="#fff" stroke-width="1.6"/></svg>`,
 deepkey:`<svg viewBox="0 0 40 40"><g transform="rotate(-35 20 20)"><circle cx="11" cy="20" r="6.5" fill="#5FA89A" ${XI}/><path d="M7 20q4-6 8 0q-4 6-8 0z" fill="#F4ECD8" ${XI2}/><path d="M17 18.6h19v2.8H17z" fill="#5FA89A" ${XI}/><path d="M30 21v6h3v-4h2v5h2v-7" fill="#5FA89A" ${XI2}/></g></svg>`,
 glowstone:`<svg viewBox="0 0 40 40"><circle cx="20" cy="22" r="16" fill="#CFF4FF" opacity=".35"/><path d="M20 6l9 8-3 16-6 4-6-4-3-16z" fill="#8FD6E6" ${XI}/><path d="M20 6v28M11 14l9 6 9-6" fill="none" stroke="${XK}" stroke-width=".7" opacity=".7"/></svg>`});
XCR[4].k='mermaid';

/* ---------- station 4: سجلات القبطان — a symbol cryptogram solved by deduction ---------- */
/* Captain ledger uses its own living word bank; the retired bottle game's data is not restored. */
const ZK_PL=['الكهف','المعبد','البرج','الساحل','المخزن','الحجر','الصندوق','الممر','السفح'];
const ZK_T=['الكنز تحت {P}','احفر عند {P}','سر القبطان في {P}','المفتاح قرب {P}','النقش خلف {P}','ابحث عن {P}'];
const ZK_LV=[[4,0],[3,0],[3,1],[2,1],[2,1],[1,1],[1,2],[0,2]];
const zkSym=k=>seaArt('captain/glyph-'+k);
function zkMake(lv){const[give,extra]=ZK_LV[lv-1];
  for(let t=0;t<200;t++){const place=pick(ZK_PL);let words=pick(ZK_T).replace('{P}',place).split(' ');if(extra)words=pick(['يا رفاقي','اسمعوا جيدا','سر القبطان']).split(' ').concat(words);
    const letters=[...new Set(words.join(''))];if(letters.some(c=>!XAL.includes(c))||letters.length>16)continue;const perm=shuffle([...Array(28).keys()]),key={};letters.forEach((c,i)=>key[c]=perm[i]);
    const freq={};words.join('').split('').forEach(c=>freq[c]=(freq[c]||0)+1);const known=shuffle(letters.filter(c=>c!=='ا'&&c!=='ل')).slice(0,give+Math.floor(letters.length/4));
    return{words,place,letters,key,known,opts:shuffle([place,...shuffle(ZK_PL.filter(p=>p!==place)).slice(0,3)])}}return zkMake(1)}


/* ---------- station 5: قيثارة الحورية — the shell repeats the melody shifted; play the original ---------- */
const ZH_LV=[[5,4,1,0],[5,5,1,0],[6,5,2,0],[6,6,-1,0],[7,6,2,1],[7,7,-2,1],[7,7,3,1],[7,8,-3,1]],ZH_F=[392,440,494,523,587,659,698,784,880,988];


/* ---------- station 6: ظلال الخندق — move the lamps so the statues' shadows draw the carved sign ---------- */
const ZS_LV=[[5,2,3],[5,2,4],[6,3,3],[6,3,4],[6,3,5],[7,4,4],[7,4,5],[7,4,5]];
const ZS_SH=[[[0,0],[1,0],[0,1]],[[0,0],[0,1],[0,2]],[[0,0],[1,0],[1,1]],[[0,0],[1,0]],[[0,0],[1,1],[0,1],[1,0]],[[1,0],[0,1],[1,1],[2,1]],[[0,0],[2,0],[1,1]]];
function zsShadow(P,pos){const s=new Set();P.st.forEach((st,i)=>{const[dx,dy]=P.offs[pos[i]];st.cells.forEach(([x,y])=>{const X=st.x+x+dx,Y=st.y+y+dy;if(inb(X,Y,P.n,P.n))s.add(Y*P.n+X)})});return s}
function zsMake(lv){const[n,k,np]=ZS_LV[lv-1],offs=[[0,0],[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1]].slice(0,np);
  for(let t=0;t<300;t++){const st=[...Array(k)].map(()=>({cells:pick(ZS_SH),x:1+rnd(n-3),y:1+rnd(n-3)}));const sol=st.map(()=>rnd(np)),P={n,st,offs};const T=zsShadow(P,sol);
    const all=[];const rec=(i,a)=>{if(all.length>5)return;if(i===k){const s=zsShadow(P,a);if(s.size===T.size&&[...s].every(c=>T.has(c)))all.push(a.slice());return}for(let p=0;p<np;p++){a.push(p);rec(i+1,a);a.pop()}};rec(0,[]);
    const start=st.map(()=>rnd(np));const S0=zsShadow(P,start);if(all.length!==1||(S0.size===T.size&&[...S0].every(c=>T.has(c))))continue;return{...P,T,sol,start}}return zsMake(Math.max(1,lv-1))}


Object.assign(I,{});
Object.assign(ART_FN,{});
/* ================= v34: البحار السبعة — المحطات ٧ إلى ٩ والنهاية ================= */
Object.assign(XTOOL,{dragonkey:{n:'مفتاح التنين',d:'حراشف تنين البركان: تفتح أقفال العروش.'},astroclock:{n:'الساعة الفلكية',d:'تقرأ الكوكبات وتحسب مواقع النجوم.'},palacemap:{n:'خريطة القصر',d:'آخر سر في البحار السبعة: الطريق إلى قصر الملوك.'}});
Object.assign(Z3[6],{id:'pz_znim',tool:'dragonkey',story:'تنين البركان العجوز لا يقاتل أحدًا. يتحداك في لعبة الحراشف: من يأخذ الحرشفة الأخيرة يفوز. والتنين لا يخطئ أبدًا.',log:'التنين قال: «القبطان الأول هزمني مرة واحدة… ثم بنى قصرًا من حراشفي».'});
Object.assign(Z3[7],{id:'pz_zstars',tool:'astroclock',story:'في معبد الملوك السبعة، لوح حجري عليه كوكبة. ارسم الكوكبة نفسها بين نجوم السقف، ولو كانت مقلوبة أو مدوّرة.',log:'سقف المعبد يرسم سبعة أبراج… نفس أبراج قصر رأيناه في ظل الخندق.'});
Object.assign(Z3[8],{id:'pz_zthrone',tool:'palacemap',story:'عرش المحيط له ست فتحات حوله، لكل أداة جمعتها فتحة. ضعها حسب نقوش العرش، وينكشف آخر سر.',log:'العرش انفتح عن خريطة… ليست لكنز، بل لقصر الملوك السبعة. القبطان الأول ينتظر هناك.'});
Object.assign(XCR[6],{beh:'عجوز حكيم يتحدى الزوار في ألعاب العقل، ولا يخطئ.',role:'اختبار: لا يُهزم إلا بالتفكير.'});
Object.assign(XCR[7],{beh:'تماثيل حية تحرس المعبد وتتحرك مع النجوم.',role:'مرشد: يدلك على الكوكبات.'});Object.assign(XCR[8],{beh:'حارس العرش لا يرى إلا الأدوات الصادقة.',role:'البوابة الأخيرة: يطلب كل ما جمعته.'});
XCR[7].k='giant';XCR[8].k='guard';
Object.assign(XS_,{
 giant:`<svg viewBox="0 0 60 70"><path d="M18 68V40l-8 6V30q6-10 20-10t20 10v16l-8-6v28z" fill="#B3A88E" ${XI}/><rect x="20" y="4" width="20" height="18" rx="3" fill="#C9BFA6" ${XI}/><path d="M24 12h4M32 12h4" stroke="#8FD6E6" stroke-width="2.4"/><path d="M26 18h8" ${XI2}/><path d="M22 34h16M22 44h16M22 54h16" stroke="${XK}" stroke-width=".7" opacity=".6"/></svg>`,
 guard:`<svg viewBox="0 0 60 70"><path d="M14 68V36q0-14 16-14t16 14v32z" fill="#3E6F62" ${XI}/><circle cx="30" cy="16" r="9" fill="#9FB3A8" ${XI}/><path d="M20 10l10-8 10 8" fill="url(#xGold)" ${XI2}/><circle cx="27" cy="16" r="1.4" fill="#F2C553"/><circle cx="33" cy="16" r="1.4" fill="#F2C553"/><path d="M46 30v38" stroke="url(#xGold)" stroke-width="3"/><path d="M42 26l4-8 4 8z" fill="url(#xGold)" ${XI2}/></svg>`,
 dragonkey:`<svg viewBox="0 0 40 40"><path d="M8 20q10-14 24-6q-6 4-6 6t6 6q-14 8-24-6z" fill="#C2703E" ${XI}/><path d="M14 20h18M26 20v6M30 20v4" stroke="${XK}" stroke-width="1.6"/></svg>`,
 astroclock:`<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="16" fill="url(#xGold)" ${XI}/><circle cx="20" cy="20" r="11" fill="#1E2A44" ${XI2}/><path d="M20 20l6-5M20 20v-8" stroke="#F2C553" stroke-width="1.6" stroke-linecap="round"/>${[[14,14],[26,24],[15,26]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1" fill="#F2E3B6"/>`).join('')}</svg>`,
 palacemap:`<svg viewBox="0 0 40 40"><path d="M5 8h30v26H5z" fill="#E9DDBE" ${XI}/><path d="M10 30V18l3-3 3 3v12M18 30V14l3-4 3 4v16M26 30V18l3-3 3 3v12M8 30h26" fill="none" stroke="#3E5A8C" stroke-width="1.3"/><path d="M8 33q6-2 12 0t12 0" fill="none" stroke="${XS}"/></svg>`,
 scale1:`<svg viewBox="0 0 30 30"><path d="M15 3q11 4 11 14q0 8-11 10Q4 25 4 17Q4 7 15 3z" fill="#C2703E" ${XI}/><path d="M15 6v18M9 12q6 4 12 0" fill="none" stroke="#F2A23A" stroke-width="1"/></svg>`});
/* ---------- 7) لعبة التنين: a take-away game against a perfect opponent ---------- */
const ZN_LV=[[2,[3,5],2],[2,[4,7],2],[3,[3,6],2],[3,[4,7],3],[3,[5,8],3],[4,[3,7],3],[4,[4,9],3],[4,[5,10],4]];
const znG=(h,m)=>h.reduce((x,v)=>x^(v%(m+1)),0);
function znMake(lv){const[k,[a,b],m]=ZN_LV[lv-1];for(let t=0;t<200;t++){const h=[...Array(k)].map(()=>a+rnd(b-a+1));if(znG(h,m)!==0)return{h,m}}return{h:[2,3],m:2}}
function znBest(h,m){for(let i=0;i<h.length;i++)for(let c=1;c<=Math.min(m,h[i]);c++){const n=h.slice();n[i]-=c;if(znG(n,m)===0)return[i,c]}const i=h.findIndex(v=>v>0);return i<0?null:[i,1]}


/* ---------- 8) كوكبة المعبد: draw the carved constellation among the ceiling stars ---------- */
const ZT_LV=[[7,4,0,0],[8,5,0,0],[8,5,1,0],[9,6,1,0],[10,6,1,1],[10,7,1,1],[11,7,1,1],[12,8,1,1]];
function ztMake(lv){const[ns,k,rot,mir]=ZT_LV[lv-1];
  for(let t=0;t<200;t++){const pts=[];while(pts.length<ns){const p=[10+rnd(9)*10,10+rnd(9)*10];if(pts.every(q=>Math.hypot(q[0]-p[0],q[1]-p[1])>14))pts.push(p)}
    const sub=shuffle([...Array(ns).keys()]).slice(0,k),edges=[];for(let i=1;i<k;i++)edges.push([sub[rnd(i)],sub[i]]);if(k>4)edges.push([sub[k-1],sub[rnd(k-2)]]);
    const key=e=>e[0]<e[1]?e[0]+'-'+e[1]:e[1]+'-'+e[0];if(new Set(edges.map(key)).size<edges.length)continue;
    const R=rot?pick([1,2,3]):0,M=mir&&Math.random()<.6;const tr=([x,y])=>{let a=[x-55,y-55];if(M)a=[-a[0],a[1]];for(let r=0;r<R;r++)a=[-a[1],a[0]];return[a[0]+55,a[1]+55]};
    return{pts,sub,edges:edges.map(key),tab:pts.map(tr),R,M,eKey:key}}return ztMake(Math.max(1,lv-1))}


/* ---------- 9) عرش المحيط: seat the six tools around the throne by its carvings ---------- */
const ZO_T=['compass','spyglass','shell','lens','deepkey','glowstone'];
function zoSat(c,pos,n){const d=(a,b)=>{const x=Math.abs(pos[a]-pos[b])%n;return Math.min(x,n-x)};switch(c.t){case'opp':return d(c.a,c.b)===n/2;case'adj':return d(c.a,c.b)===1;case'nadj':return d(c.a,c.b)>1;case'cw':return(pos[c.a]+1)%n===pos[c.b];case'at':return pos[c.a]===c.k}return false}
const ZO_CLUE_COUNTS=[9,8,7,6,6,5,5,5];
function zoMake(lv){const n=6,target=ZO_CLUE_COUNTS[lv-1],perms=xcPerms(n).map(p=>{const q=[];p.forEach((s,i)=>q[s]=i);return q});
  for(let t=0;t<900;t++){const ord=shuffle([...Array(n).keys()]),pos=[];ord.forEach((s,i)=>pos[s]=i);const pool=[{t:'at',a:ord[0],k:0}],seen=new Set(['at:'+ord[0]+':0']);
    for(let a=0;a<n;a++)for(let b=0;b<n;b++)if(a!==b){for(const tt of ['opp','adj','cw','nadj']){const key=tt+':'+a+':'+b;if(!seen.has(key)&&zoSat({t:tt,a,b},pos,n)){seen.add(key);pool.push({t:tt,a,b})}}}
    let cand=perms.filter(q=>zoSat(pool[0],q,n)),cl=[pool[0]];for(const c of shuffle(pool.slice(1))){const nc=cand.filter(q=>zoSat(c,q,n));if(nc.length<cand.length){cl.push(c);cand=nc;if(cand.length===1)break}}
    if(cand.length!==1)continue;
    for(const c of shuffle(cl.slice())){const r=cl.filter(x=>x!==c);if(perms.filter(x=>r.every(q=>zoSat(q,x,n))).length===1)cl=r}
    if(cl.length>target)continue;
    const used=new Set(cl.map(c=>c.t+':'+c.a+':'+(c.b??c.k)));
    for(const c of shuffle(pool.slice(1))){const key=c.t+':'+c.a+':'+(c.b??c.k);if(used.has(key))continue;cl.push(c);used.add(key);if(cl.length===target)break}
    if(cl.length!==target)continue;
    if(perms.filter(x=>cl.every(q=>zoSat(q,x,n))).length!==1)continue;
    return{n,ord,pos,clues:cl,level:lv};
  }
  return null;
}
function zoText(c){const N=i=>`«${XTOOL[ZO_T[i]].n}»`;switch(c.t){case'at':return`${N(c.a)} في الفتحة العليا فوق العرش.`;case'opp':return`${N(c.a)} يقابل ${N(c.b)} عبر العرش.`;case'adj':return`${N(c.a)} و${N(c.b)} متجاوران.`;case'nadj':return`${N(c.a)} لا يجاور ${N(c.b)}.`;case'cw':return`${N(c.b)} يلي ${N(c.a)} مباشرة باتجاه عقارب الساعة.`}}


Object.assign(I,{});
Object.assign(ART_FN,{});
/* ================= v35: القوس الرابع — قصر الملوك السبعة (الدفعة الأولى) ================= */
const PBL='#2D4A7A',PG2='#B8902E';
Object.assign(XS_,{
 keeper:`<svg viewBox="0 0 70 90"><path d="M14 88V52q0-16 21-16t21 16v36z" fill="#4A3A6A" ${XI}/><path d="M24 40l11 48 11-48" fill="#B8902E" opacity=".55"/><circle cx="35" cy="26" r="12" fill="#C9A984" ${XI}/><path d="M23 26q0 18 12 22q12-4 12-22q-4 8-12 8t-12-8z" fill="#E9E1CF" ${XI2}/><path d="M22 18q13-16 26 0l-2-8-6 4-5-8-5 8-6-4z" fill="url(#xGold)" ${XI2}/><circle cx="31" cy="24" r="1.4" fill="${XK}"/><circle cx="39" cy="24" r="1.4" fill="${XK}"/><path d="M58 30v58" stroke="#5E3519" stroke-width="3"/><path d="M52 26l6-10 6 10-6 6z" fill="#8FD6E6" ${XI2}/></svg>`,
 ring:`<svg viewBox="0 0 40 40"><ellipse cx="20" cy="24" rx="12" ry="11" fill="none" stroke="url(#xGold)" stroke-width="4.4"/><ellipse cx="20" cy="24" rx="12" ry="11" fill="none" ${XI2}/><path d="M14 12l3-6h6l3 6-6 4z" fill="#C23A4A" ${XI2}/></svg>`,
 seal:`<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="16" fill="#9B2B1F" ${XI}/><circle cx="20" cy="20" r="11" fill="none" stroke="#F6E3C6" stroke-width="1"/><path d="M14 22l3-8 3 5 3-5 3 8z" fill="#F6E3C6"/></svg>`,
 cog:`<svg viewBox="0 0 40 40"><path d="${[...Array(12)].map((_,k)=>{const a=k*Math.PI/6,b=a+Math.PI/12,c=a+Math.PI/6;return`${k?'L':'M'}${(20+16*Math.cos(a)).toFixed(1)} ${(20+16*Math.sin(a)).toFixed(1)}L${(20+16*Math.cos(b)).toFixed(1)} ${(20+16*Math.sin(b)).toFixed(1)}L${(20+12*Math.cos(b+.1)).toFixed(1)} ${(20+12*Math.sin(b+.1)).toFixed(1)}L${(20+12*Math.cos(c)).toFixed(1)} ${(20+12*Math.sin(c)).toFixed(1)}`}).join('')}Z" fill="url(#xGold)" ${XI2}/><circle cx="20" cy="20" r="4" fill="#5E3519" ${XI2}/></svg>`});
const PART={ring1:{n:'خاتم الملك الأول',d:'حجر أحمر من بوابة الملوك. يقال إن من يلبسه يفهم لغة النقوش.',s:'ring'},seal1:{n:'الختم الملكي',d:'ختم الحضارة الأولى، وجدته عند التماثيل الحارسة.',s:'seal'},cog1:{n:'ترس المهندس',d:'ترس ذهبي من برج الساعات، ناقص من آلية كبيرة في مكان ما.',s:'cog'},key1:{n:'مفتاح الحارس',d:'أعطاك إياه حارس البوابة بعد اختباره: يفتح الأجنحة الداخلية.',s:'oldkey'}};
const PW=[
 {id:'pz_plock',n:'بوابة الملوك السبعة',x:180,y:420,art:'ring1',story:'بوابة حجرية عملاقة عليها سبعة وجوه ملكية وأقفال بأقراص. النقوش تربط الأرقام ببعضها.'},
 {id:'pz_pliar',n:'ساحة التماثيل الحارسة',x:96,y:356,art:'seal1',story:'تماثيل تتكلم! بعضها يقول الصدق وبعضها يكذب. واحد فقط من الأبواب يقود للداخل.'},
 {id:'pz_pclock',n:'برج الساعات السبعة',x:264,y:356,art:'cog1',story:'ساعات تدور بسرعات مختلفة. الجرس يرن فقط حين تشير كلها إلى الثانية عشرة معًا.'},
 {id:'pz_pboss1',n:'اختبار حارس البوابة',x:180,y:300,art:'key1',boss:1,story:'الحارس العجوز يقف أمام الباب الداخلي: «ثلاثة اختبارات، يا من عبرت البحار السبعة».'},
 {n:'المكتبة المنسية',x:70,y:250},{n:'قاعة المرايا',x:180,y:236},{n:'الحديقة المسحورة',x:290,y:250},{n:'مخزن أسلحة الملوك',x:60,y:170},{n:'سجن القباطنة',x:130,y:150},
 {n:'المرصد الفلكي',x:230,y:150},{n:'متاهة الملوك',x:300,y:170},{n:'سراديب العرش',x:100,y:96},{n:'الأساسات الغارقة',x:260,y:96},{n:'جناح التنانين',x:180,y:78},{n:'قاعة الملوك السبعة',x:180,y:30}];
function pState(){const t=txState();t.a4=t.a4||{prog:0,done:{},arts:[]};return t.a4}
const pOpen=()=>{const a=txState().a3;return!!a&&a.prog>=9};
function pWin(api,id,msg){const a=pState(),i=PW.findIndex(w=>w.id===id);let got=null;if(i>=0){if(!a.done[id])a.done[id]=1;if(i===a.prog){a.prog++;const w=PW[i];if(w.art&&!a.arts.includes(w.art)){a.arts.push(w.art);got=PART[w.art]}}S.save()}
  if(got)pArtFx(got);api.win(msg+(got?` وجدت «${got.n}».`:''))}
function pArtFx(A){const d=document.createElement('div');d.className='partfx';d.innerHTML=`<div><i>${XS_[A.s]}</i><b>${A.n}</b><small>${A.d}</small></div>`;document.body.appendChild(d);sfx.lvl();setTimeout(()=>{d.classList.add('out');setTimeout(()=>d.remove(),400)},2600)}
/* blueprint map of the palace */
function pMapArt(){const g=PBL,line=`stroke="${g}" fill="none"`;let s=`<rect width="360" height="480" fill="#E6E9EE" opacity=".35"/>`;
 for(let x=20;x<360;x+=20)s+=`<path d="M${x} 10v460" stroke="${g}" stroke-width=".25" opacity=".35"/>`;for(let y=20;y<480;y+=20)s+=`<path d="M10 ${y}h340" stroke="${g}" stroke-width=".25" opacity=".35"/>`;
 s+=`<path d="M40 470V60l40-30h200l40 30v410z" ${line} stroke-width="2"/><path d="M50 460V66l34-26h192l34 26v394z" ${line} stroke-width="1" stroke-dasharray="4 3"/>`;
 [[60,60],[300,60],[60,300],[300,300],[180,140],[110,200],[250,200]].forEach(([x,y])=>{s+=`<circle cx="${x}" cy="${y}" r="16" ${line} stroke-width="1.2"/><circle cx="${x}" cy="${y}" r="11" ${line} stroke-width=".8" stroke-dasharray="2 2"/>`});
 s+=`<path d="M150 470v-40h60v40M160 430v-20h40v20" ${line} stroke-width="1.6"/><path d="M100 330h160v60H100z M120 330v60M240 330v60" ${line} stroke-width="1.2"/><path d="M60 230h80v60H60zM220 230h80v60h-80zM140 200h80v70h-80z" ${line} stroke-width="1.2"/><path d="M150 50q30-34 60 0" ${line} stroke-width="1.2"/><path d="M120 120h120v40H120z" ${line} stroke-width="1.2"/>`;
 s+=`<path d="M180 470V60" stroke="${g}" stroke-width=".6" stroke-dasharray="8 4 2 4" opacity=".6"/><g stroke="${PG2}" stroke-width="1.3" fill="none">${[[180,300,46]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" stroke-dasharray="3 3"/>`).join('')}</g>`;
 s+=`<path d="M20 476h320" stroke="${g}" stroke-width="2"/><rect x="5" y="5" width="350" height="470" fill="none" stroke="${g}" stroke-width="1.3"/>`;return s}
function pHubHTML(){const a=pState(),open=pOpen();
 const regs=PW.map((w,i)=>{const st=!open||i>a.prog?'lock':a.done[w.id]?'done':'cur';return`<button class="zreg preg ${st}${w.boss?' boss':''}" data-pw="${i}" style="left:${w.x/3.6}%;top:${w.y/4.8}%"><i>${xSeal(st,i+1)}</i><span>${w.n}</span></button>`}).join('');
 return`<section class="xhub phub"><div class="xpaper">${xPaperSVG(360,640,141,{hole:1})}<div class="xpin"><div class="xtitle">${XRIB}<b class="zt">قصر الملوك السبعة</b></div>
  <div class="xmapw zmapw"><img class="xmap zmap" alt="" src="${xImg('pmap',360,480,pMapArt(),'xMidYMid meet')}"><svg class="xmapo" viewBox="0 0 360 480"><g font-family="'Aref Ruqaa',Tajawal,serif" fill="${PBL}" text-anchor="middle" opacity=".8"><text x="180" y="462" font-size="10">المدخل الملكي</text><text x="330" y="440" font-size="8" transform="rotate(-90 330 440)">مخطط المهندس الملكي</text></g></svg>${regs}${open?'':'<div class="pveil">يُكشف المخطط بعد عرش المحيط</div>'}</div>
  <div class="ztools">${Object.keys(PART).map(k=>`<span class="${a.arts.includes(k)?'on':''}"><i>${XS_[PART[k].s]}</i><b>${a.arts.includes(k)?PART[k].n:'؟'}</b></span>`).join('')}</div>
  <div class="xfoot"><span>الجناح <b>${XAR(Math.min(a.prog+1,PW.length))}</b> من ${XAR(PW.length)}</span><span class="zbtns"><button class="xvault" id="parts">القطع الأثرية <b>${XAR(a.arts.length)}</b></button></span></div></div></div></section>`}
function pRegion(i){const w=PW[i],a=pState(),open=pOpen(),st=!open?'locked':i>a.prog?'later':!w.id?'soon':a.done[w.id]?'done':'cur';
 const why={locked:'يُكشف القصر بعد ما تفتح عرش المحيط في البحار السبعة.',later:`افتح «${PW[a.prog]?PW[a.prog].n:''}» أولًا.`,soon:'هذا الجناح يُبنى في الدفعات القادمة من القصر.',done:'أنجزته، وتقدر تعيده.',cur:'جاهز: هذا جناحك الحالي.'}[st];
 const m=zModal(`<h3 class="xvh">${w.n}</h3>${w.boss?`<div class="zcard-art" style="width:34%">${XS_.keeper}</div>`:''}<p class="zstory">${w.story&&(st==='cur'||st==='done')?w.story:'جناح مغلق في مخطط المهندس…'}</p><p class="zwhy"><b>الحالة:</b> ${why}</p>${w.art?`<p class="zwhy"><b>القطعة:</b> ${pState().arts.includes(w.art)?PART[w.art].n:'مخفية'}</p>`:''}${(st==='cur'||st==='done')&&w.id?`<button class="go-btn" data-play="${w.id}" style="--c:#2D4A7A;--c2:#B8902E">ادخل</button>`:''}`,150+i);
 const p=m.querySelector('[data-play]');if(p)p.onclick=()=>{m.remove();startRun([p.dataset.play])}}
function pArts(){const a=pState();zModal(`<h3 class="xvh">القطع الأثرية</h3><div class="zenc">${Object.entries(PART).map(([k,A])=>{const s=a.arts.includes(k);return`<div class="zcr ${s?'':'no'}"><i>${s?XS_[A.s]:''}</i><b>${s?A.n:'؟'}</b><small>${s?A.d:''}</small></div>`}).join('')}</div>`,160)}
{const _tb=txBind;txBind=function(){_tb();const v=$('#v-puz');if(!v)return;v.querySelectorAll('[data-pw]').forEach(b=>b.onclick=()=>pRegion(+b.dataset.pw));const e=v.querySelector('#parts');if(e)e.onclick=pArts}}

/* ---------- wing 1: الأقفال الملكية — dials bound by carved equations ---------- */
const PL_LV=[[3,6],[3,9],[3,9],[4,9],[4,9],[4,9],[5,9],[5,9]];
function plSat(c,v){switch(c.t){case'sum':return v[c.a]+v[c.b]===v[c.c];case'gt':return v[c.a]-v[c.b]===c.k;case'eq':return v[c.a]===c.k;case'odd':return v[c.a]%2===1;case'even':return v[c.a]%2===0;case'tot':return v.reduce((s,x)=>s+x,0)===c.k;case'dbl':return v[c.a]===2*v[c.b];case'lt':return v[c.a]<v[c.b]}return false}
function plMake(lv){const[n,mx]=PL_LV[lv-1],all=[];const rec=a=>{if(a.length===n){all.push(a.slice());return}for(let d=0;d<=mx;d++){a.push(d);rec(a);a.pop()}};rec([]);
  for(let t=0;t<200;t++){const v=[...Array(n)].map(()=>rnd(mx+1)),pool=[];for(let a=0;a<n;a++){pool.push(v[a]%2?{t:'odd',a}:{t:'even',a});if(lv<=2)pool.push({t:'eq',a,k:v[a]});for(let b=0;b<n;b++)if(a!==b){if(v[a]>v[b])pool.push({t:'gt',a,b,k:v[a]-v[b]});if(v[a]===2*v[b]&&v[b])pool.push({t:'dbl',a,b});if(v[a]<v[b])pool.push({t:'lt',a,b});for(let c=0;c<n;c++)if(c!==a&&c!==b&&a<b&&v[a]+v[b]===v[c])pool.push({t:'sum',a,b,c})}}pool.push({t:'tot',k:v.reduce((s,x)=>s+x,0)});
    let cand=all,cl=[];for(const c of shuffle(pool)){const nc=cand.filter(x=>plSat(c,x));if(nc.length<cand.length){cl.push(c);cand=nc;if(cand.length===1)break}}if(cand.length!==1)continue;
    for(const c of shuffle(cl.slice())){const r=cl.filter(x=>x!==c);if(all.filter(x=>r.every(q=>plSat(q,x))).length===1)cl=r}return{n,mx,v,clues:cl}}return lv>1?plMake(lv-1):null}
const PLN=['الأول','الثاني','الثالث','الرابع','الخامس'];
function plText(c){const N=i=>`القرص ${PLN[i]}`;switch(c.t){case'sum':return`${N(c.a)} + ${N(c.b)} = ${N(c.c)}.`;case'gt':return`${N(c.a)} أكبر من ${N(c.b)} بـ${XAR(c.k)}.`;case'eq':return`${N(c.a)} = ${XAR(c.k)}.`;case'odd':return`${N(c.a)} فردي.`;case'even':return`${N(c.a)} زوجي.`;case'tot':return`مجموع الأقراص كلها ${XAR(c.k)}.`;case'dbl':return`${N(c.a)} ضعف ${N(c.b)}.`;case'lt':return`${N(c.a)} أصغر من ${N(c.b)}.`}}
const board70Image=(key,name,alt='',cls='board70-icon')=>`<img class="${cls}" src="motion/revised/boards-70/${key}/${name}.webp" alt="${alt}" draggable="false">`;
function board70Sheet(key,content){
  return `<section class="xsheet adventure-board board70" data-board70="${key}" style="--board-scene:url('motion/revised/boards-70/${key}/scene.webp')">${content}</section>`;
}
function board70Staff(samples,{width=100,height=54,lines,notes,separators=[],kind=''}){
  const dots=notes.map(([x,y,v])=>`<i class="${v<0?'unknown':'note'}" style="left:${x/width*100}%;top:${y/height*100}%">${v<0?'؟':''}</i>`).join('');
  const rulings=lines.map(y=>`<b style="top:${y/height*100}%"></b>`).join('');
  const bars=separators.map(x=>`<u style="left:${x/width*100}%"></u>`).join('');
  return `<span class="board70-staff ${kind}" style="aspect-ratio:${width}/${height}" role="img" aria-label="النغمات ${samples.map(v=>v<0?'مفقودة':XAR(v+1)).join('، ')}">${rulings}${bars}${dots}</span>`;
}
function board70Canvas(canvas,w,h){
  canvas.width=w*2;canvas.height=h*2;
  const ctx=canvas.getContext('2d');
  ctx.scale(2,2);
  return ctx;
}

function board70Layers(P,canvas,W,Hh,H){
  const lay=P.ev.filter(e=>e.t==='L'),fs=P.ev.filter(e=>e.t==='F');
  const off=(li,x)=>fs.reduce((sum,f)=>sum+(li<=f.top&&x>f.x*W?10:0),0);
  const ctx=board70Canvas(canvas,W,H+8);
  ctx.strokeStyle='#3a2616';
  ctx.lineJoin='round';
  lay.forEach(e=>{
    const y=H-(e.i+1)*Hh, xs=[0,W*.25,W*.5,W*.75,W];
    const point=(x,base)=>[x,base-off(e.i,x)];
    const contour=[...xs.map(x=>point(x,y)),...xs.slice().reverse().map(x=>point(x,y+Hh))];
    ctx.beginPath();contour.forEach(([x,p],i)=>i?ctx.lineTo(x,p):ctx.moveTo(x,p));ctx.closePath();
    ctx.fillStyle=ALY_C[e.i];ctx.fill();ctx.stroke();
    ctx.save();ctx.clip();ctx.globalAlpha=.32;ctx.lineWidth=.7;
    for(let j=0;j<10;j++){
      const x=8+j*30,z=y+9+(j%3)*9;
      ctx.beginPath();ctx.moveTo(x,z);ctx.lineTo(x+17,z);ctx.stroke();
    }
    ctx.restore();ctx.fillStyle='#2d2018';ctx.font='bold 14px serif';ctx.fillText('أبجدهوز'[e.i],10,y+Hh/2+5);
  });
  function label(text,x,y){
    ctx.fillStyle='#f4e9cc';ctx.fillRect(x-12,y-10,24,15);ctx.strokeRect(x-12,y-10,24,15);
    ctx.fillStyle='#3a2616';ctx.font='bold 10px sans-serif';ctx.textAlign='center';ctx.fillText(text,x,y);
  }
  P.ev.filter(e=>e.t==='V').forEach(v=>{
    const x=v.x*W, top=H-(v.top+1)*Hh, d=H-top;
    const vein=new Path2D(`M${x-6} ${H}q8 -${d/3} -2 -${d*.6}t6 -${d*.4}h8q-8 ${d*.4} 2 ${d*.6}t-2 ${d*.4}z`);
    ctx.fillStyle=ALY_V[v.i];ctx.fill(vein);ctx.stroke(vein);label(XAR(v.i+1),x+4,top+14);
  });
  fs.forEach(f=>{
    const x=f.x*W,top=H-(f.top+1)*Hh;
    ctx.save();ctx.setLineDash([6,3]);ctx.lineWidth=2.4;ctx.beginPath();ctx.moveTo(x,H);ctx.lineTo(x-6,top);ctx.stroke();ctx.restore();
    label(`شق ${XAR(f.i+1)}`,x-7,top+7);
  });
}



/* ---------- wing 2: التماثيل المتكلمة — truth-tellers and liars ---------- */
const PQ_LV=[[3,3],[3,3],[4,3],[4,4],[4,4],[5,4],[5,4],[5,5]];
function pqEval(s,w){switch(s.t){case'door':return w.door===s.k;case'ndoor':return w.door!==s.k;case'truth':return w.tr[s.a];case'liar':return!w.tr[s.a];case'cnt':return w.tr.filter(x=>!x).length===s.k;case'same':return w.tr[s.a]===w.tr[s.b]}}
function pqMake(lv){const[k,D]=PQ_LV[lv-1],worlds=[];for(let d=0;d<D;d++)for(let m=0;m<1<<k;m++)worlds.push({door:d,tr:[...Array(k)].map((_,i)=>!!(m>>i&1))});
  for(let t=0;t<600;t++){const sts=[...Array(k)].map((_,i)=>{const r=rnd(10),o=rnd(k-1),b=(i+1+o)%k;return r<3?{t:'door',k:rnd(D)}:r<5?{t:'ndoor',k:rnd(D)}:r<7?{t:'liar',a:b}:r<8?{t:'truth',a:b}:r<9?{t:'cnt',k:1+rnd(k-1)}:{t:'same',a:b,b:(b+1)%k===i?(b+2)%k:(b+1)%k}});
    const ok=worlds.filter(w=>sts.every((s,i)=>pqEval(s,w)===w.tr[i]));if(ok.length!==1||ok[0].tr.every(x=>x)||ok[0].tr.every(x=>!x))continue;return{k,D,sts,sol:ok[0]}}return pqMake(Math.max(1,lv-1))}
const PQN=['الأسد','النسر','الحوت','التنين','الحصان'],PQD=['الباب الأيمن','الباب الأوسط','الباب الأيسر','الباب البعيد'];
function pqText(s){switch(s.t){case'door':return`الطريق من ${PQD[s.k]}.`;case'ndoor':return`لا تدخل ${PQD[s.k]}.`;case'liar':return`تمثال ${PQN[s.a]} كاذب.`;case'truth':return`تمثال ${PQN[s.a]} صادق.`;case'cnt':return`بيننا ${s.k===1?'كاذب واحد':XAR(s.k)+' كذابين'} بالضبط.`;case'same':return`${PQN[s.a]} و${PQN[s.b]} من نفس النوع: كلاهما صادق أو كلاهما كاذب.`}}


/* ---------- wing 3: الساعات السبع — when will every clock strike twelve? ---------- */
const PC_LV=[[2,[1,2]],[2,[1,3]],[3,[1,2,3]],[3,[1,2,5]],[3,[2,3,5]],[4,[1,2,3,5]],[4,[1,3,5,7]],[4,[2,3,5,7]]];
function pcMake(lv){const[k,sp]=PC_LV[lv-1];for(let t=0;t<300;t++){const s=shuffle(sp.slice()).slice(0,k),h=s.map(()=>rnd(12));if(h.every(x=>x===0))continue;let T=-1;for(let x=1;x<=200;x++)if(s.every((v,i)=>(h[i]+v*x)%12===0)){T=x;break}if(T>=2+lv)return{k,s,h,T}}return lv>1?pcMake(lv-1):{k:2,s:[1,2],h:[3,6],T:9}}


/* ---------- the gatekeeper's test: three trials in a row ---------- */


Object.assign(I,{});
/* ================= v37: القصر — الدفعة الثانية: المكتبة، المرايا، الحديقة، ملكة المرايا ================= */
{const at=PW.findIndex(w=>w.n==='الحديقة المسحورة');PW.splice(at+1,0,{id:'pz_pqueen',n:'تحدي ملكة المرايا',x:180,y:206,boss:1,art:'mirrorq'})}
Object.assign(PW.find(w=>w.n==='المكتبة المنسية'),{id:'pz_plib',art:'page1',story:'أمينة المكتبة تبكي على يوميات القبطان: مزّقها أحدهم صفحات. رتّبها بحيث تكمل كل صفحة جملة التي قبلها.'});
Object.assign(PW.find(w=>w.n==='قاعة المرايا'),{id:'pz_pmirror',art:'astone',story:'شعاع واحد من النافذة الملونة، وبلّورات تنتظر لونها. دوّر المرايا ومرّر الشعاع على الزجاج الملون.'});
Object.assign(PW.find(w=>w.n==='الحديقة المسحورة'),{id:'pz_pgarden',art:'flower',story:'نافورة الحديقة توزّع الماء بالتساوي على القنوات المفتوحة. كل زهرة تحتاج كمية محددة… والزهرة البيضاء تذبل إذا وصلها الماء.'});
Object.assign(XS_,{
 librarian:`<svg viewBox="0 0 70 90"><path d="M14 88V54q0-16 21-16t21 16v34z" fill="#2E6A5A" ${XI}/><circle cx="35" cy="26" r="12" fill="#D9B08C" ${XI}/><path d="M22 24q2-16 13-16t13 16q-4-8-13-8t-13 8z" fill="#5A3A22" ${XI2}/><circle cx="30" cy="27" r="3.4" fill="none" ${XI2}/><circle cx="40" cy="27" r="3.4" fill="none" ${XI2}/><path d="M33.4 27h3.2" ${XI2}/><path d="M22 60h26v18H22z" fill="#9B2B1F" ${XI2}/><path d="M35 60v18" ${XI2}/></svg>`,
 queen:`<svg viewBox="0 0 70 90"><path d="M12 88q4-34 23-40q19 6 23 40z" fill="#7B57C2" ${XI}/><path d="M24 50l11 38 11-38" fill="#CFE8EE" opacity=".5"/><circle cx="35" cy="28" r="11" fill="#E6D3C4" ${XI}/><path d="M24 18l4-10 7 6 7-6 4 10z" fill="#CFE8EE" ${XI2}/><circle cx="31" cy="28" r="1.3" fill="${XK}"/><circle cx="39" cy="28" r="1.3" fill="${XK}"/><path d="M58 40v40" stroke="#CFE8EE" stroke-width="2"/><ellipse cx="58" cy="34" rx="7" ry="9" fill="#CFE8EE" fill-opacity=".7" ${XI2}/></svg>`,
 page1:`<svg viewBox="0 0 40 40"><path d="M8 4h20l6 6v26H8z" fill="#F1E3BF" ${XI}/><path d="M28 4v6h6" fill="none" ${XI2}/><path d="M12 16h18M12 21h16M12 26h18M12 31h10" stroke="${XK}" stroke-width=".8"/></svg>`,
 astone:`<svg viewBox="0 0 40 40"><path d="M20 3l14 12-5 20H11L6 15z" fill="#3E5A8C" ${XI}/><path d="M20 8l2 6 6 1-5 4 2 6-5-3-5 3 2-6-5-4 6-1z" fill="#F2C553"/></svg>`,
 flower:`<svg viewBox="0 0 40 40"><path d="M20 22v16" stroke="#4F7A3A" stroke-width="2.4"/><path d="M20 30q-8-2-10-8q7 0 10 8z" fill="#7FA86E" ${XI2}/>${[0,72,144,216,288].map(a=>`<ellipse transform="rotate(${a} 20 16)" cx="20" cy="9" rx="4.4" ry="7" fill="#D9826E" ${XI2}/>`).join('')}<circle cx="20" cy="16" r="3.6" fill="#F2C553" ${XI2}/></svg>`,
 mirrorq:`<svg viewBox="0 0 40 40"><ellipse cx="20" cy="18" rx="12" ry="15" fill="#CFE8EE" ${XI}/><ellipse cx="20" cy="18" rx="12" ry="15" fill="none" stroke="url(#xGold)" stroke-width="3"/><path d="M20 33v5M14 38h12" ${XI}/><path d="M14 10q3-3 6-3" fill="none" stroke="#fff" stroke-width="1.6"/></svg>`});
Object.assign(PART,{page1:{n:'صفحة من يوميات القبطان',d:'«بنيت القصر لأحرس شيئًا أثمن من الذهب…»',s:'page1'},astone:{n:'الحجر الفلكي',d:'حجر أزرق فيه نجمة، يلمع حين تقترب من المرصد.',s:'astone'},flower:{n:'زهرة الحديقة الخالدة',d:'لا تذبل أبدًا. قيل إن القبطان زرعها بيده.',s:'flower'},mirrorq:{n:'مرآة الملكة',d:'مرآة لا تعكس الكذب.',s:'mirrorq'}});
/* ---------- wing 5: صفحات اليوميات — reorder torn pages by their overlapping words ---------- */
const PLB_S=['بنيت هذا القصر لأحرس سرًا أثمن من كل ذهب البحار السبعة','الملوك السبعة تقاتلوا على تاج واحد فقسمته سبع قطع ونثرتها في الجزر','من يقرأ هذه اليوميات سيعرف أن البحر يحتاج حارسًا لا ملكًا','الجسر والكهف والمرصد كلها أجزاء من ميزان واحد يحفظ توازن الممالك','لا تثق بالتماثيل التي تتكلم كثيرًا فالصادق منها قليل الكلام','وضعت القلب الأخير خلف العروش لأن من يصل إليه يكون قد فهم كل شيء'];
const PLB_LV=[[4,1],[5,1],[5,1],[6,1],[6,2],[7,1],[7,2],[8,2]];
function plbMake(lv){const[k,ov]=PLB_LV[lv-1];for(let t=0;t<100;t++){const w=pick(PLB_S).split(' ');const step=Math.max(2,Math.floor((w.length-ov)/k));if(step*k+ov>w.length+step)continue;const pages=[];
  for(let i=0;i<k;i++){const a=i*step,b=Math.min(w.length,a+step+ov);if(a>=w.length)break;pages.push(w.slice(a,b).join(' '))}if(pages.length<3)continue;const order=shuffle(pages.map((_,i)=>i));if(order.every((p,i)=>p===i))continue;return{pages,order,ov,full:w.join(' ')}}return plbMake(1)}


/* ---------- wing 6: مرايا الألوان — mirrors and stained glass colour the beam ---------- */
const PM_LV=[[5,2,1],[5,3,1],[6,3,2],[6,4,2],[7,4,2],[7,5,3],[8,5,3],[8,6,3]],PM_COL=['#F2C553','#C23A4A','#3E6FC2','#2E9A6A'],PM_CN=['ذهبي','أحمر','أزرق','أخضر'];
function pmTrace(P,st){const{n}=P;let x=-1,y=P.sy,d=1,col=0;const lit=new Set(),path=[];for(let k=0;k<n*n*4;k++){x+=D4[d][0];y+=D4[d][1];if(!inb(x,y,n,n))break;const i=y*n+x,c=P.cell[i];path.push(i);
    if(c.t==='m'){const s=st[c.m];d=s?[3,2,1,0][d]:[1,0,3,2][d]}else if(c.t==='f')col=c.c;else if(c.t==='x'&&c.c===col)lit.add(i);else if(c.t==='wall')break}return{lit,path,col}}
function pmCountSolutions(P,cap=2){let count=0,answer=null;const n=P.sol.length;for(let mask=0;mask<(1<<n);mask++){const state=Array.from({length:n},(_,i)=>(mask>>i)&1);if(pmTrace(P,state).lit.size===P.crys.length){count++;answer=state;if(count>=cap)break}}return{count,answer}}
function pmMake(lv){const[n,nm,nx]=PM_LV[lv-1];
  for(let t=0;t<500;t++){const cell=[...Array(n*n)].map(()=>({t:'.'})),sy=rnd(n);let x=-1,y=sy,d=1,m=0;const used=new Set(),st=[];let steps=0,turns=0;const crys=[];let col=0;
    while(steps<n*n){const nx_=x+D4[d][0],ny=y+D4[d][1];if(!inb(nx_,ny,n,n)||used.has(ny*n+nx_))break;x=nx_;y=ny;const i=y*n+x;used.add(i);steps++;
      if(turns<nm&&steps>1&&Math.random()<.35){const nd=Math.random()<.5?(d+1)%4:(d+3)%4,s=([3,2,1,0][d]===nd)?1:0;if([1,0,3,2][d]!==nd&&[3,2,1,0][d]!==nd)continue;cell[i]={t:'m',m:m++};st.push(s);d=nd;turns++;continue}
      if(crys.length<nx&&steps>2&&Math.random()<.3){if(Math.random()<.6){const c=1+rnd(3);if(cell[i].t==='.'){cell[i]={t:'f',c};col=c;continue}}cell[i]={t:'x',c:col};crys.push(i)}}
    if(turns<Math.min(nm,2)||crys.length<nx)continue;for(let i=0;i<n*n;i++)if(cell[i].t==='.'&&!used.has(i)&&Math.random()<.12)cell[i]={t:'wall'};
    const P={n,sy,cell,sol:st,crys};if(pmTrace(P,st).lit.size!==crys.length)continue;if(pmCountSolutions(P).count!==1)continue;const s0=st.map(s=>Math.random()<.5?1-s:s);if(s0.every((s,i)=>s===st[i]))s0[0]=1-s0[0];if(pmTrace(P,s0).lit.size===crys.length)continue;P.s0=s0;return P}return pmMake(Math.max(1,lv-1))}


/* ---------- wing 7: قنوات الحديقة — the fountain splits water evenly among open channels ---------- */
const PGD_LV=[[2,2],[2,3],[3,2],[3,2],[3,3],[3,3],[4,2],[4,3]];
function pgFlow(T,open,w){const out={};const rec=(node,q)=>{if(!node.ch){out[node.id]=q;return}const op=node.ch.filter(c=>open[c.g]);if(!op.length)return;const s=q/op.length;op.forEach(c=>rec(c,s));node.ch.filter(c=>!open[c.g]).forEach(c=>zero(c))};const zero=n=>{if(!n.ch)out[n.id]=0;else n.ch.forEach(zero)};rec(T,w);return out}
function pgMake(lv){const[dep,br]=PGD_LV[lv-1];for(let t=0;t<300;t++){let g=0,f=0;const mk=dd=>{if(dd===0)return{id:f++};const k=2+rnd(br-1);return{ch:[...Array(k)].map(()=>{const c=mk(dd-1-(Math.random()<.3&&dd>1?1:0));c.g=g++;return c})}};const T=mk(dep);
  if(g>11)continue;const W=pick([12,24,36,48,60]),open=[...Array(g)].map(()=>Math.random()<.65),need=pgFlow(T,open,W);if(Object.keys(need).length!==f||Object.values(need).some(v=>v%1))continue;const dry=Object.values(need).filter(v=>v===0).length;if(dry<1||dry===f)continue;
  let cnt=0;for(let m=0;m<1<<g&&cnt<3;m++){const o=[...Array(g)].map((_,i)=>!!(m>>i&1)),q=pgFlow(T,o,W);if(Object.keys(need).every(k=>q[k]===need[k]))cnt++}if(cnt!==1)continue;const s0=open.map(()=>Math.random()<.5);if(s0.every((v,i)=>v===open[i]))s0[0]=!s0[0];return{T,g,f,W,need,sol:open,s0}}return pgMake(Math.max(1,lv-1))}


/* ---------- the Queen of Mirrors: three stages ---------- */


Object.assign(I,{});
/* ================= v38: القصر — الدفعة الثالثة: المخزن، السجن، المرصد، مهندس الساعات ================= */
{const at=PW.findIndex(w=>w.n==='المرصد الفلكي');PW.splice(at+1,0,{id:'pz_peng',n:'اختبار مهندس الساعات',x:180,y:128,boss:1,art:'gear2'})}
Object.assign(PW.find(w=>w.n==='مخزن أسلحة الملوك'),{id:'pz_parm',art:'shield',story:'أدوات الملوك محطمة قطعًا. ركّب القطع داخل ظل الأداة المرسوم على الجدار، بلا فراغ ولا تداخل.'});
Object.assign(PW.find(w=>w.n==='سجن القباطنة'),{id:'pz_pjail',art:'chain',story:'سجناء من عصور مختلفة يحكون ما حدث ليلة اختفاء القبطان الأول. واحد منهم فقط يكذب.'});
Object.assign(PW.find(w=>w.n==='المرصد الفلكي'),{id:'pz_pobs',art:'lensx',story:'خريطتا نجوم شفافتان. دوّر العليا وحرّكها حتى تنطبق كل نجومها على نجوم السفلى، فيظهر الرمز المخفي.'});
Object.assign(XS_,{
 engineer:`<svg viewBox="0 0 70 90"><path d="M14 88V54q0-16 21-16t21 16v34z" fill="#6E4320" ${XI}/><path d="M26 54h18v14H26z" fill="#B8902E" ${XI2}/><circle cx="35" cy="26" r="12" fill="#D9B08C" ${XI}/><rect x="24" y="20" width="22" height="6" rx="3" fill="#3A2616"/><circle cx="29" cy="23" r="3" fill="#8FD6E6" ${XI2}/><circle cx="41" cy="23" r="3" fill="#8FD6E6" ${XI2}/><path d="M28 34q7 4 14 0" fill="none" ${XI2}/>${XS_.cog.replace('<svg viewBox="0 0 40 40">','<g transform="translate(46 56) scale(.5)">').replace('</svg>','</g>')}</svg>`,
 prisoner:`<svg viewBox="0 0 60 70"><path d="M12 68V44q0-12 18-12t18 12v24z" fill="#8E8576" ${XI}/><path d="M12 50h36M12 58h36" stroke="#3A2616" stroke-width="2"/><circle cx="30" cy="22" r="10" fill="#D9B08C" ${XI}/><path d="M20 26q10 12 20 0q-2 8-10 8t-10-8z" fill="#8E8576" ${XI2}/><circle cx="26" cy="20" r="1.2" fill="${XK}"/><circle cx="34" cy="20" r="1.2" fill="${XK}"/></svg>`,
 shield:`<svg viewBox="0 0 40 40"><path d="M20 4l14 5v10q0 12-14 17Q6 31 6 19V9z" fill="#3E5A8C" ${XI}/><path d="M20 9v22M11 16h18" stroke="url(#xGold)" stroke-width="2.4"/></svg>`,
 chain:`<svg viewBox="0 0 40 40">${[0,1,2,3].map(k=>`<rect x="${4+k*8}" y="${14+(k%2)*2}" width="12" height="8" rx="4" fill="none" stroke="#5E5754" stroke-width="2.6"/>`).join('')}</svg>`,
 lensx:`<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="15" fill="#1E2A44" ${XI}/>${[[14,14],[26,16],[20,26],[13,25],[27,25]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.6" fill="#F2C553"/>`).join('')}<circle cx="20" cy="20" r="15" fill="none" stroke="url(#xGold)" stroke-width="2.4"/></svg>`,
 gear2:`<svg viewBox="0 0 40 40">${XS_.cog.replace('<svg viewBox="0 0 40 40">','<g transform="translate(-4 0) scale(.8)">').replace('</svg>','</g>')}${XS_.cog.replace('<svg viewBox="0 0 40 40">','<g transform="translate(16 12) scale(.6)">').replace('</svg>','</g>')}</svg>`});
Object.assign(PART,{shield:{n:'درع ملك البحار',d:'درع أزرق ركّبته من سبع قطع محطمة.',s:'shield'},chain:{n:'سلسلة السجين الصادق',d:'تركها السجين الذي قال الحقيقة… ولم يصدقه أحد.',s:'chain'},lensx:{n:'عدسة المرصد',d:'تُظهر النجوم المخفية في وضح النهار.',s:'lensx'},gear2:{n:'ترس المهندس المزدوج',d:'أعطاك إياه المهندس: «القلب الأخير يحتاجه».',s:'gear2'}});
/* ---------- wing 8: تركيب الأدوات — fit the broken pieces into the tool's shadow ---------- */
const PA_SH=[[[0,0],[1,0],[0,1]],[[0,0],[1,0],[2,0]],[[0,0],[1,0],[1,1],[2,1]],[[0,0],[1,0],[2,0],[1,1]],[[0,0],[0,1],[0,2],[1,2]],[[0,0],[1,0],[0,1],[1,1]],[[0,0],[1,0]],[[0,0],[1,0],[2,0],[3,0]]];
const PA_LV=[[4,2],[4,3],[5,3],[5,4],[6,4],[6,5],[7,5],[7,6]],PA_C=['#C9962E','#9B2B1F','#3E6FC2','#2E9A6A','#7B57C2','#C2703E'];
const paRot=(s,r)=>{let p=s.map(a=>a.slice());for(let k=0;k<r;k++)p=p.map(([x,y])=>[-y,x]);const mx=Math.min(...p.map(a=>a[0])),my=Math.min(...p.map(a=>a[1]));return p.map(([x,y])=>[x-mx,y-my])};
function poCountSolutions(P,cap=2){const dots=new Set(P.bot);let count=0;for(let r=0;r<4;r++){const shape=paRot(P.top,r),mx=Math.max(...shape.map(p=>p[0])),my=Math.max(...shape.map(p=>p[1]));for(let y=-my;y<P.n;y++)for(let x=-mx;x<P.n;x++){if(shape.every(([a,b])=>inb(a+x,b+y,P.n,P.n)&&dots.has((b+y)*P.n+a+x))){count++;if(count>=cap)return count}}}return count}
function paMake(lv){const[n,k]=PA_LV[lv-1];for(let t=0;t<400;t++){const occ=new Array(n*n).fill(-1),pcs=[];for(let j=0;j<k;j++){let ok=false;for(let g=0;g<60&&!ok;g++){const s=paRot(pick(PA_SH),rnd(4)),x=rnd(n),y=rnd(n),cells=s.map(([a,b])=>[a+x,b+y]);
      if(cells.some(([a,b])=>!inb(a,b,n,n)||occ[b*n+a]>=0))continue;if(j&&!cells.some(([a,b])=>D4.some(([dx,dy])=>inb(a+dx,b+dy,n,n)&&occ[(b+dy)*n+a+dx]>=0)))continue;cells.forEach(([a,b])=>occ[b*n+a]=j);pcs.push({s,at:[x,y],r0:rnd(4)});ok=true}if(!ok)break}
    if(pcs.length<k)continue;return{n,occ,pcs:pcs.map(p=>({base:p.s,r:p.r0,sol:p.at}))}}return paMake(Math.max(1,lv-1))}


/* ---------- wing 9: شهادات السجناء — one prisoner lies about the order of events ---------- */
const PJ_EV=['انطفأت المنارة','غرقت السفينة السوداء','دقّ جرس القصر','اختفى القبطان','انكسر التاج','هبّت العاصفة'],PJ_N=['السجين العجوز','البحّار الأعور','الطباخ','حارس المنارة','الكاتب','القرصان الصغير'];
const PJ_LV=[[3,3],[4,4],[4,4],[4,5],[5,5],[5,5],[5,6],[6,6]];
function pjSat(s,pos){switch(s.t){case'bef':return pos[s.a]<pos[s.b];case'first':return pos[s.a]===0;case'last':return pos[s.a]===s.n-1;case'adj':return Math.abs(pos[s.a]-pos[s.b])===1;case'nadj':return Math.abs(pos[s.a]-pos[s.b])>1}}
function pjMake(lv){const[ne,np]=PJ_LV[lv-1],perms=xcPerms(ne).map(p=>{const q=[];p.forEach((s,i)=>q[s]=i);return q});
  for(let t=0;t<600;t++){const ord=shuffle([...Array(ne).keys()]),pos=[];ord.forEach((e,i)=>pos[e]=i);const pool=[];for(let a=0;a<ne;a++){pool.push({t:'first',a,n:ne},{t:'last',a,n:ne});for(let b=0;b<ne;b++)if(a!==b)pool.push({t:'bef',a,b},{t:'adj',a,b},{t:'nadj',a,b})}
    const tr=shuffle(pool.filter(s=>pjSat(s,pos))),fl=shuffle(pool.filter(s=>!pjSat(s,pos)));const liar=rnd(np),sts=[...Array(np)].map((_,i)=>i===liar?fl[0]:tr[i]);
    let cnt=0,sol=null;for(let L=0;L<np&&cnt<2;L++)for(const q of perms){if(sts.every((s,i)=>i===L?!pjSat(s,q):pjSat(s,q))){cnt++;sol={L,q};if(cnt>1)break}}if(cnt===1&&sol.L===liar)return{ne,np,sts,liar,pos,ord}}return pjMake(Math.max(1,lv-1))}
function pjText(s){const E=i=>`«${PJ_EV[i]}»`;switch(s.t){case'bef':return`${E(s.a)} حدث قبل ${E(s.b)}.`;case'first':return`أول ما حدث: ${E(s.a)}.`;case'last':return`آخر ما حدث: ${E(s.a)}.`;case'adj':return`${E(s.a)} و${E(s.b)} حدثا واحدًا بعد الآخر مباشرة.`;case'nadj':return`بين ${E(s.a)} و${E(s.b)} حدث آخر على الأقل.`}}


/* ---------- wing 10: الخريطتان الشفافتان — rotate and slide the top chart onto the bottom one ---------- */
const PO_LV=[[6,4,0],[6,5,0],[7,5,1],[7,6,1],[8,6,1],[8,7,1],[9,7,1],[9,8,1]];
function poMake(lv){const[n,k,rot]=PO_LV[lv-1];for(let t=0;t<200;t++){const bot=new Set();while(bot.size<k+4)bot.add(rnd(n*n));const sub=shuffle([...bot]).slice(0,k).map(i=>[i%n,(i/n)|0]);
  const mx=Math.min(...sub.map(a=>a[0])),my=Math.min(...sub.map(a=>a[1])),shape=sub.map(([x,y])=>[x-mx,y-my]);const R=rot?rnd(4):0;const top=paRot(shape,(4-R)%4);
  const w=Math.max(...top.map(a=>a[0]))+1,h=Math.max(...top.map(a=>a[1]))+1;if(w>n||h>n)continue;const P={n,bot:[...bot],top,R,ans:[mx,my],shape};if(poCountSolutions(P)!==1)continue;if(top.every(([x,y])=>bot.has(y*n+x)))continue;return P}return poMake(Math.max(1,lv-1))}


/* ---------- the clock engineer's test ---------- */


Object.assign(I,{});
/* ================= v39: القصر — الدفعة الرابعة: المتاهة، السراديب، الأساسات، السجين الأخير ================= */
{const at=PW.findIndex(w=>w.n==='الأساسات الغارقة');PW.splice(at+1,0,{id:'pz_plast',n:'تحدي السجين الأخير',x:180,y:112,boss:1,art:'skullk'})}
Object.assign(PW.find(w=>w.n==='متاهة الملوك'),{id:'pz_pmaze',art:'mkey',story:'غرف المتاهة تدور كلما خطوت خطوة. الغرف ذات النقش الذهبي تدور ربع دورة مع كل خطوة… خطط قبل أن تتحرك.'});
Object.assign(PW.find(w=>w.n==='سراديب العرش'),{id:'pz_pcrypt',art:'tablet',story:'جدار السرداب مغطى بالغبار. الأرقام على الأطراف تقول كم مربعًا منقوشًا متتاليًا في كل صف وعمود. اكشف النقش.'});
Object.assign(PW.find(w=>w.n==='الأساسات الغارقة'),{id:'pz_pvalve',art:'valve',story:'أسفل القصر غرف ماء متصلة بصمامات. فتح الصمام بين غرفتين يساوي الماء بينهما. افتح باب الأعماق بالمستويات الصحيحة.'});
Object.assign(XS_,{
 mkey:`<svg viewBox="0 0 40 40"><rect x="6" y="6" width="28" height="28" fill="none" stroke="url(#xGold)" stroke-width="3"/><path d="M6 20h10v-8h8v16h10" fill="none" stroke="${XK}" stroke-width="2"/></svg>`,
 tablet:`<svg viewBox="0 0 40 40"><path d="M8 36V12q0-8 12-8t12 8v24z" fill="#B3A88E" ${XI}/><path d="M14 16h12M14 22h12M14 28h8" stroke="${XK}" stroke-width="1.4"/></svg>`,
 valve:`<svg viewBox="0 0 40 40"><path d="M4 22h32" stroke="#5E5754" stroke-width="8"/><circle cx="20" cy="22" r="7" fill="#5F8E86" ${XI}/><path d="M20 8v7M13 8h14" stroke="#9B2B1F" stroke-width="3" stroke-linecap="round"/></svg>`,
 skullk:`<svg viewBox="0 0 40 40">${XS_.skull.replace('<svg viewBox="0 0 40 40">','<g transform="translate(2 0) scale(.9)">').replace('</svg>','</g>')}<path d="M26 30l10 6" stroke="url(#xGold)" stroke-width="3"/></svg>`});
Object.assign(PART,{mkey:{n:'مفتاح المتاهة',d:'يدور في يدك كما تدور الغرف.',s:'mkey'},tablet:{n:'لوح السرداب',d:'نقش قديم: «الملك السابع لم يكن ملكًا… كان قبطانًا».',s:'tablet'},valve:{n:'صمام الأعماق',d:'من الأساسات الغارقة: يربط القصر بالبحار السبعة.',s:'valve'},skullk:{n:'مفتاح السجين الأخير',d:'السجين كان يعرف الحقيقة طوال الوقت.',s:'skullk'}});
/* ---------- wing 11: المتاهة الدوّارة ---------- */
const PZM_LV=[[4,3,5],[4,4,6],[5,4,7],[5,5,8],[5,6,9],[6,6,10],[6,7,11],[6,8,12]];
const pzmRot=(m,k)=>{let r=m;for(let i=0;i<k;i++)r=((r<<1)|(r>>3))&15;return r};/* bits: 1=N 2=E 4=S 8=W */
function pzmOpen(P,i,t){return P.rot[i]?pzmRot(P.mask[i],t%4):P.mask[i]}
function pzmSolve(P,from=P.start,t0=0){const key=(p,t)=>p*4+t%4,seen=new Map([[key(from,t0),null]]);let q=[[from,t0]];
  while(q.length){const nq=[];for(const[p,t]of q){if(p===P.goal){const o=[];let k=key(p,t);while(seen.get(k)){o.unshift(seen.get(k)[1]);k=seen.get(k)[0]}return o}
      for(let d=0;d<4;d++){const x=p%P.n+D4[d][0],y=((p/P.n)|0)+D4[d][1];if(!inb(x,y,P.n,P.n))continue;const np=y*P.n+x;if(!(pzmOpen(P,p,t)&(1<<d))||!(pzmOpen(P,np,t)&(1<<((d+2)%4))))continue;const k=key(np,t+1);if(seen.has(k))continue;seen.set(k,[key(p,t),d]);nq.push([np,t+1])}}q=nq}return null}
function pzmMake(lv){const[n,nr,minM]=PZM_LV[lv-1];let best=null;for(let t=0;t<400;t++){const mask=[...Array(n*n)].map(()=>pick([3,5,6,9,10,12,7,11,13,14])),rot=Array(n*n).fill(0);shuffle([...Array(n*n).keys()]).slice(0,nr).forEach(i=>rot[i]=1);
  const P={n,mask,rot,start:(n-1)*n,goal:n-1};const s=pzmSolve(P);if(!s)continue;P.min=s.length;P.sol=s;if(P.min>=minM)return P;if(!best||P.min>best.min)best=P}return best||pzmMake(Math.max(1,lv-1))}


/* ---------- wing 12: النقش المخفي — a logic picture (row and column runs) ---------- */
const PCR_LV=[[5,.55],[5,.6],[6,.55],[6,.6],[7,.55],[7,.6],[8,.55],[8,.6]];
const pcrRuns=a=>{const r=[];let c=0;a.forEach(v=>{if(v)c++;else if(c){r.push(c);c=0}});if(c)r.push(c);return r.length?r:[0]};
function pcrLine(cl,line){const n=line.length,opts=[];const rec=(i,k,a)=>{if(k===cl.length){if(a.length<=n){const b=a.concat(Array(n-a.length).fill(0));if(b.every((v,j)=>line[j]<0||line[j]===v))opts.push(b)}return}const L=cl[k];for(let s=i;s+L<=n;s++){const b=a.concat(Array(s-a.length).fill(0),Array(L).fill(1));if(k<cl.length-1)b.push(0);if(b.slice(0,Math.min(b.length,n)).every((v,j)=>line[j]<0||line[j]===v))rec(b.length,k+1,b)}};
  if(cl[0]===0){const z=Array(n).fill(0);return z.every((v,j)=>line[j]<0||line[j]===v)?[z]:[]}rec(0,0,[]);return opts}
function pcrSolve(R,C,n){const g=Array(n*n).fill(-1);let ch=true;while(ch){ch=false;for(let r=0;r<n;r++){const line=g.slice(r*n,r*n+n),o=pcrLine(R[r],line);if(!o.length)return null;for(let j=0;j<n;j++)if(line[j]<0&&o.every(x=>x[j]===o[0][j])){g[r*n+j]=o[0][j];ch=true}}
    for(let c=0;c<n;c++){const line=[...Array(n)].map((_,i)=>g[i*n+c]),o=pcrLine(C[c],line);if(!o.length)return null;for(let i=0;i<n;i++)if(line[i]<0&&o.every(x=>x[i]===o[0][i])){g[i*n+c]=o[0][i];ch=true}}}return g.includes(-1)?null:g}
function pcrCountSolutions(R,C,n,cap=2){const bits=a=>a.reduce((v,x,i)=>v|(x<<i),0),rows=R.map(cl=>pcrLine(cl,Array(n).fill(-1)).map(bits)),cols=C.map(cl=>{const masks=pcrLine(cl,Array(n).fill(-1)).map(bits),can=Array.from({length:n+1},()=>[]);for(let d=0;d<=n;d++){const mask=(1<<d)-1;can[d]=Array.from({length:1<<d},(_,p)=>masks.some(m=>(m&mask)===p))}return can}),pref=Array(n).fill(0);let found=0;function visit(r){if(found>=cap)return;if(r===n){found++;return}for(const row of rows[r]){let valid=true;for(let c=0;c<n;c++){const part=pref[c]|(((row>>c)&1)<<r);if(!cols[c][r+1][part]){valid=false;break}}if(!valid)continue;for(let c=0;c<n;c++)pref[c]|=((row>>c)&1)<<r;visit(r+1);for(let c=0;c<n;c++)pref[c]&=((1<<r)-1);if(found>=cap)return}}visit(0);return found}
function pcrMake(lv){const[n,d]=PCR_LV[lv-1];for(let t=0;t<300;t++){const a=[...Array(n*n)].map(()=>Math.random()<d?1:0),R=[...Array(n)].map((_,r)=>pcrRuns(a.slice(r*n,r*n+n))),C=[...Array(n)].map((_,c)=>pcrRuns([...Array(n)].map((_,i)=>a[i*n+c])));
  const s=pcrSolve(R,C,n);if(s&&s.every((v,i)=>v===a[i])&&pcrCountSolutions(R,C,n)===1)return{n,a,R,C}}return pcrMake(Math.max(1,lv-1))}


/* ---------- wing 13: صمامات الأعماق — equalise water between linked chambers ---------- */
const PV_LV=[[3,6,3],[3,8,4],[4,8,4],[4,8,5],[4,10,6],[5,10,6],[5,12,7],[5,12,8]];
const pvOp=(s,i)=>{const a=s.slice(),t=a[i]+a[i+1];a[i]=Math.floor(t/2);a[i+1]=t-a[i];return a};
function pvRoute(start,goal){const target=goal.join(','),seen=new Set([start.join(',')]),q=[[start.slice(),[]]];for(let h=0;h<q.length;h++){const [state,path]=q[h],key=state.join(',');if(key===target)return path;for(let i=0;i<state.length-1;i++){const next=pvOp(state,i),nk=next.join(',');if(!seen.has(nk)){seen.add(nk);q.push([next,path.concat(i)])}}}return null}
function pvMake(lv){const[k,mx,minM]=PV_LV[lv-1];let best=null;for(let t=0;t<300;t++){const s=[...Array(k)].map(()=>rnd(mx+1)),seen=new Map([[s.join(),0]]);let q=[s],d=0;const far=[];
  while(q.length&&d<12){const nq=[];for(const a of q)for(let i=0;i<k-1;i++){const b=pvOp(a,i),key=b.join();if(!seen.has(key)){seen.set(key,d+1);nq.push(b);far.push([b,d+1])}}q=nq;d++}
  const pool=far.filter(([b,dd])=>dd>=minM);const c=(pool.length?pick(pool):far.sort((x,y)=>y[1]-x[1])[0]);if(!c)continue;const P={k,mx,start:s,goal:c[0],min:c[1]};if(P.min>=minM)return P;if(!best||P.min>best.min)best=P}return best}


/* ---------- the last prisoner ---------- */


Object.assign(I,{});
/* ================= v36: القصر — الدفعة الخامسة: التنانين، قاعة الملوك، القلب الأخير ================= */
Object.assign(XS_,{
 ghost:`<svg viewBox="0 0 70 90"><defs><radialGradient id="xGh" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#E8F6FF" stop-opacity=".95"/><stop offset="1" stop-color="#8FB8D6" stop-opacity=".35"/></radialGradient></defs><path d="M12 88q0-40 6-56q6-18 17-18t17 18q6 16 6 56q-6-6-11 0q-5-6-12 0q-7-6-12 0q-5-6-11 0z" fill="url(#xGh)" ${XI2}/><path d="M18 22q17-20 34 0q-17-6-34 0z" fill="#2B1C12" opacity=".8"/><circle cx="29" cy="34" r="2" fill="#2D4A7A"/><circle cx="41" cy="34" r="2" fill="#2D4A7A"/><path d="M29 46q6 4 12 0" fill="none" stroke="#2D4A7A" stroke-width="1.2"/><path d="M14 56q-8 6-6 14M56 56q8 6 6 14" fill="none" stroke="#8FB8D6" stroke-width="2"/></svg>`,
 amulet:`<svg viewBox="0 0 40 40"><path d="M20 4v6" ${XI}/><path d="M20 10l12 10-12 16-12-16z" fill="#C2452A" ${XI}/><path d="M20 14l7 6-7 10-7-10z" fill="#F2A23A" ${XI2}/></svg>`,
 crown7:`<svg viewBox="0 0 40 40"><path d="M5 30l-2-18 7 6 4-10 6 9 6-9 4 10 7-6-2 18z" fill="url(#xGold)" ${XI}/>${[8,14,20,26,32,11,29].map((x,k)=>`<circle cx="${x}" cy="${k<5?26:22}" r="1.6" fill="${['#C23A4A','#3E6FC2','#2E9A6A','#7B57C2','#F2A23A','#3FB8B0','#fff'][k]}"/>`).join('')}<rect x="5" y="30" width="30" height="5" fill="url(#xGold)" ${XI2}/></svg>`,
 balance:`<svg viewBox="0 0 40 40"><path d="M20 6v28M8 34h24M6 14h28" ${XI}/><path d="M6 14l-4 10h8zM34 14l-4 10h8z" fill="url(#xGold)" ${XI2}/><circle cx="20" cy="6" r="2.4" fill="url(#xGold)" ${XI2}/></svg>`});
Object.assign(PART,{amulet:{n:'تميمة التنين',d:'أعطتك إياها التنانين الستة بعد ما فهمت لغتها.',s:'amulet'},crown7:{n:'تاج الملوك السبعة',d:'التاج المقسوم سبع قطع… اكتمل أخيرًا.',s:'crown7'},balance:{n:'ميزان البحار',d:'الآلية التي بناها القبطان الأول لتحفظ توازن البحار والممالك.',s:'balance'}});
Object.assign(PW.find(w=>w.n==='جناح التنانين'),{id:'pz_pdragon',art:'amulet',story:'ستة تنانين قديمة: ذهبي وبحري وحجري وبلوري وناري وأعمى. كل تنين يتكلم بنمط من الرموز، ومن يفهم النمط يعبر.'});
Object.assign(PW.find(w=>w.n==='قاعة الملوك السبعة'),{id:'pz_phall',art:'crown7',boss:1,story:'سبعة عروش، لكل عرش ملك من حضارة مختلفة، ولكل ملك اختبار من رحلتك كلها: الجزر والبحار والقصر.'});
PW.push({id:'pz_pheart',n:'القلب الأخير',x:180,y:6,art:'balance',boss:1,story:'خلف العروش قاعة سرية فيها أعظم آلية في العالم: ميزان بسبع كفّات ينتظر القطع التي جمعتها.'});
/* ---------- wing 14: لغة التنانين — patterns with hidden exceptions ---------- */
const PD_N=['الذهبي','البحري','الحجري','البلوري','الناري','الأعمى'],PD_C=['#C9962E','#3E6FC2','#8E8576','#8FD6E6','#C2452A','#5E5754'];
const PD_LV=[[2,0],[3,0],[3,0],[4,1],[4,1],[5,1],[5,2],[6,2]],PD_RULE_NAME={cycle:'دورة متكررة',step:'قفزة ثابتة',alt:'تناوب منتظم',grow:'زيادة متدرجة'};
function pdSeq(){const R=rnd(4),a=rnd(6),b=1+rnd(5),p=2+rnd(2),cyc=shuffle([0,1,2,3,4,5]).slice(0,p);
  switch(R){case 0:return{r:'cycle',f:i=>cyc[i%p]};case 1:return{r:'step',f:i=>(a+b*i)%6};case 2:return{r:'alt',f:i=>i%2?(a+3)%6:(a+Math.floor(i/2)*b)%6};default:return{r:'grow',f:i=>(a+i*(i+1)/2)%6}}}
function pdRuleSolutions(seq,rule){const out=new Set(),accept=f=>{if(seq.every((v,i)=>v===f(i)))out.add(f(6))};
  if(rule==='cycle'){for(let a=0;a<6;a++)for(let b=0;b<6;b++)if(a!==b){accept(i=>i%2?b:a);for(let c=0;c<6;c++)if(c!==a&&c!==b)accept(i=>[a,b,c][i%3])}}
  else if(rule==='step'){for(let a=0;a<6;a++)for(let b=1;b<6;b++)accept(i=>(a+b*i)%6)}
  else if(rule==='alt'){for(let a=0;a<6;a++)for(let b=1;b<6;b++)accept(i=>i%2?(a+3)%6:(a+Math.floor(i/2)*b)%6)}
  else if(rule==='grow'){for(let a=0;a<6;a++)accept(i=>(a+i*(i+1)/2)%6)}
  return[...out];
}
function pdRepairOptions(seq,rule){const out=[];for(let i=1;i<seq.length;i++)for(let v=0;v<6;v++){if(v===seq[i])continue;const q=seq.slice();q[i]=v;const next=pdRuleSolutions(q,rule);if(next.length===1)out.push({index:i,value:v,next:next[0]})}return out}
function pdMake(lv){const[k,ex]=PD_LV[lv-1];for(let attempt=0;attempt<700;attempt++){const dr=[];for(const d of shuffle([0,1,2,3,4,5]).slice(0,k)){let row=null;for(let t=0;t<1800;t++){const S=pdSeq(),seq=[...Array(6)].map((_,i)=>S.f(i)),next=pdRuleSolutions(seq,S.r);if(next.length===1&&next[0]===S.f(6)){row={d,seq,next:S.f(6),bad:-1,rule:S.r};break}}if(!row)break;dr.push(row)}if(dr.length!==k)continue;
    const candidates=dr.map(x=>{const all=[];for(let i=1;i<x.seq.length;i++)for(let v=0;v<6;v++){if(v===x.seq[i])continue;const seq=x.seq.slice();seq[i]=v;if(pdRuleSolutions(seq,x.rule).length!==0)continue;const fixes=pdRepairOptions(seq,x.rule);if(fixes.length===1&&fixes[0].index===i&&fixes[0].value===x.seq[i]&&fixes[0].next===x.next)all.push({index:i,value:v})}return all});
    const eligible=candidates.map((a,i)=>a.length?i:-1).filter(i=>i>=0);if(eligible.length<ex)continue;for(const j of shuffle(eligible).slice(0,ex)){const fix=pick(candidates[j]);dr[j].bad=fix.index;dr[j].seq[fix.index]=fix.value}
    return{k,ex,dr,level:lv};}
  return null;
}


/* ---------- wing 15: قاعة الملوك السبعة — seven thrones, one trial from every arc ---------- */


/* ---------- the last heart: balance the sea scale with the pieces you gathered ---------- */
const PH_LV=[[4,3],[4,3],[5,3],[5,4],[6,3],[6,4],[6,4],[6,4]];
function phMake(lv){const[k,D]=PH_LV[lv-1],pos=[];for(let d=1;d<=D;d++){pos.push(-d,d)}const slots=pos.slice().sort((a,b)=>a-b);
  for(let t=0;t<400;t++){const w=[...Array(k)].map(()=>1+rnd(6)),pick6=shuffle(slots.slice()).slice(0,k),tq=w.reduce((s,x,i)=>s+x*pick6[i],0);if(tq!==0)continue;
    let cnt=0;const used=new Set(),rec=(i,s)=>{if(cnt>3)return;if(i===k){if(s===0)cnt++;return}for(const p of slots){if(used.has(p))continue;used.add(p);rec(i+1,s+w[i]*p);used.delete(p)}};rec(0,0);if(cnt<1||cnt>(lv<4?3:1)*2)continue;return{k,w,slots,sol:pick6}}return phMake(Math.max(1,lv-1))}
const PH_ART=['ring1','seal1','cog1','key1','amulet','crown7'];

Object.assign(I,{});
/* ================= v40: إضافات القصر — صوت الأجنحة، الأسرار، النجوم ================= */
[[180,450],[70,404],[290,404],[180,358],[60,312],[180,312],[300,312],[180,266],[60,220],[180,220],[300,220],[180,174],[60,128],[180,128],[300,128],[180,82],[60,82],[300,82],[180,36]].forEach(([x,y],i)=>{if(PW[i])Object.assign(PW[i],{x,y})});
const pIdx=id=>PW.findIndex(w=>w.id===id);
function pSt2(){const a=pState();a.stars=a.stars||{};a.sec=a.sec||{};if(a.amb==null)a.amb=1;return a}
const pStarSVG=(n,m=3)=>`<svg class="pstar" viewBox="0 0 ${m*14} 14">${[...Array(m)].map((_,k)=>`<path transform="translate(${k*14} 0)" d="M7 1l1.8 3.9 4.2.5-3.1 2.9.8 4.2L7 10.4 3.3 12.5l.8-4.2L1 5.4l4.2-.5z" fill="${k<n?'#C8A24A':'none'}" stroke="#3A2616" stroke-width=".9" stroke-linejoin="round"/>`).join('')}</svg>`;

/* ---------- stars: one for the win, one with no hints, one with no mistakes ---------- */
{const _w=pWin;pWin=function(api,id,msg){const n=1+(api.hints===0?1:0)+(api.wrongs===0?1:0),a=pSt2(),old=a.stars[id]||0;if(pIdx(id)>=0&&n>old){a.stars[id]=n;S.save()}
  return _w(api,id,msg+` نجومك: ${XAR(n)} من ${XAR(3)}${n>old&&old?' (رقم جديد)':''}.`)}}

/* ---------- ambient sound per wing: a slow drone and a sparse melody in the wing's own mode ---------- */
const PMODE=[[0,2,3,5,7,8,10],[0,1,4,5,7,8,10],[0,2,4,5,7,9,11],[0,2,3,5,7,9,10],[0,1,3,5,7,8,10],[0,2,4,7,9],[0,3,5,7,10]];
const PAMB=PW.map((w,i)=>({root:w.boss?98:[110,123.47,130.81,146.83,116.54,103.83][i%6],mode:PMODE[w.boss?1:i%PMODE.length],gap:w.boss?900:[620,700,560,760,660][i%5],type:i%3===2?'triangle':'sine'}));
let pAmbT=null;
function pAmbStop(){if(pAmbT){clearInterval(pAmbT);pAmbT=null}}
function pAmbStart(id){pAmbStop();const i=pIdx(id);if(i<0||!pSt2().amb||S.st.mute)return;const A=PAMB[i]||PAMB[0];let k=0,last=0;
  const f=st=>A.root*2**(st/12);
  pAmbT=setInterval(()=>{if(!$('#pzb')||document.hidden){return}if(k%8===0)tone(f(0),2.6,'sine',.018);if(k%8===4)tone(f(A.mode[4%A.mode.length]),2.2,'sine',.012);
    if(Math.random()<.55){last=clamp(last+pick([-2,-1,1,1,2]),0,A.mode.length*2-1);const st=A.mode[last%A.mode.length]+12*(1+Math.floor(last/A.mode.length));tone(f(st),.9,A.type,.014)}k++},A.gap);
  cleanup.push(pAmbStop)}

/* ---------- secret mark in every wing: a sequence of royal seals to remember ---------- */
const PSEC_LORE=[
 'خريطة على ظهر البوابة ترسم ساحلًا لا يوجد في أي خريطة أخرى.',
 'أحد التماثيل كان يشير طوال الوقت إلى الغرب… إلى ما وراء الأفق.',
 'ساعة ثامنة مخفية في البرج: لا تقيس الوقت، بل تقيس المد في بحر لا نعرفه.',
 'الحارس كتب في دفتره: «عادوا بعد سبع سنوات، وقالوا إنها كانت سبعة أيام».',
 'صفحة ممزقة: «القارة لا تظهر بالشكل نفسه مرتين».',
 'في المرآة الأخيرة انعكس جبل ليس خلفك.',
 'نبتة في الحديقة تدير أوراقها نحو شمس لم تشرق بعد.',
 'الملكة تركت سؤالًا: «لماذا بنى الملوك قصرًا للخرائط وهم لا يحبون الإبحار؟»',
 'بين الأدوات بوصلة لا تشير إلى الشمال أبدًا.',
 'على جدار الزنزانة نقش لسفينة رست في وسط المحيط… على أرض.',
 'نجمة في خريطة المرصد لا تظهر في سمائنا.',
 'المهندس صنع ترسًا يدور بعكس الزمن، وكتب تحته: «للعودة».',
 'المتاهة نسخة مصغرة من وادٍ لم يره أحد من أهل هذا العالم.',
 'في السرداب اسم ثامن محفور ثم ممسوح.',
 'الماء في الأساسات مالح بطعم بحر غير بحارنا.',
 'السجين الأخير همس: «الملوك السبعة لم يحكموا… كانوا يحرسون بابًا».',
 'حراشف تنين عليها خريطة ساحل طويل جدًا.',
 'العرش الثامن الفارغ مكتوب عليه: «لمن يعود من أَثْرَان».',
 'تحت القلب الأخير خريطة نصفها مرسوم ونصفها فارغ، وكُتب على الفارغ: «من هنا يبدأ العالم».'];
const PSGP=['M10 4v12M4 10h12','M5 5l10 10M15 5L5 15','M10 3l7 13H3z','M4 4h12v12H4z','M10 3a7 7 0 1 0 .1 0','M3 10q3.5-7 7 0t7 0','M10 3l2 5h5l-4 3 2 5-5-3-5 3 2-5-4-3h5z','M4 16V4l6 6 6-6v12','M3 6h14M3 10h14M3 14h14'];
const PSG=k=>`<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="9.2" fill="#E9D9AE" stroke="#9B6A2A" stroke-width=".8"/><path d="${PSGP[k]}" fill="none" stroke="#3A2616" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" transform="translate(2 2) scale(.8)"/></svg>`;
function pSecPlay(id){const i=pIdx(id),a=pSt2(),len=Math.min(8,3+Math.floor(i/3)),G9=[...Array(9).keys()];let seq=[],at=0,busy=true,tries=0;
  const m=zModal(`<h3 class="xvh">العلامة السرية</h3><p class="zwhy">راقب ترتيب إضاءة الأختام، ثم اضغطها بالترتيب نفسه (${arN(len,AN.mv)}).</p><div class="psecg ltr">${G9.map(k=>`<button data-k="${k}"><i>${PSG(k)}</i></button>`).join('')}</div><p class="zwhy" id="psm"></p>`,190+i);
  const bs=[...m.querySelectorAll('[data-k]')],say=t=>{const e=m.querySelector('#psm');if(e)e.textContent=t};
  const flash=(k,on)=>bs[k].classList.toggle('lit',on);
  function show(){busy=true;at=0;seq=[...Array(len)].map(()=>rnd(9));for(let r=1;r<len;r++)while(seq[r]===seq[r-1])seq[r]=rnd(9);say('راقب…');
    seq.forEach((k,j)=>{setTimeout(()=>{if(!m.isConnected)return;flash(k,1);tone(392+k*44,.18)},500+j*650);setTimeout(()=>m.isConnected&&flash(k,0),500+j*650+420)});
    setTimeout(()=>{busy=false;say('دورك.')},500+len*650)}
  bs.forEach(b=>b.onclick=()=>{if(busy)return;const k=+b.dataset.k;flash(k,1);setTimeout(()=>flash(k,0),200);
    if(k!==seq[at]){tries++;sfx.bad();say(tries>=3?'الأختام تبدلت… حاول مرة ثانية لاحقًا.':'خطأ. شاهد من جديد.');if(tries<3)setTimeout(show,900);else busy=true;return}
    tone(392+k*44,.12);at++;if(at===seq.length){busy=true;a.sec[id]=1;S.save();sfx.lvl();
      m.querySelector('.psecg').outerHTML=`<div class="psecl"><b>نقش سري</b><p>${PSEC_LORE[i]||''}</p></div>`;say(`الأسرار المكتشفة: ${XAR(Object.keys(a.sec).length)} من ${XAR(PW.filter(w=>w.id).length)}.`);
      const mk=document.querySelector('.psec');if(mk)mk.classList.add('found')}});
  if(window.__test)window.__test.sec={seq:()=>seq,bs,busy:()=>busy,m};show()}
function pSecMark(id,api){const i=pIdx(id);if(i<0)return;const sh=api.body.querySelector('.xsheet');if(!sh)return;
  const r=seeded(7919*(i+3)),x=r()<.5?2+r()*4:91+r()*4,y=22+r()*62,a=pSt2(),b=document.createElement('button');
  b.className='psec'+(a.sec[id]?' found':'');b.style.cssText=`left:${x}%;top:${y}%`;b.setAttribute('aria-label','علامة سرية');
  b.innerHTML=sh.matches('.adventure-board')?'<span aria-hidden="true">✧</span>':`<svg viewBox="0 0 20 20"><path d="M10 2l2 6h6l-5 4 2 6-5-4-5 4 2-6-5-4h6z" fill="none" stroke="#3A2616" stroke-width="1.1"/><circle cx="10" cy="10" r="1.6" fill="#3A2616"/></svg>`;
  b.onclick=e=>{e.stopPropagation();pSecPlay(id)};sh.style.position=sh.style.position||'relative';sh.appendChild(b)}
/* ---------- hook every palace wing: ambient + secret mark ---------- */
{const _pp=pzPlay;pzPlay=function(id,build){if(pIdx(id)<0)return _pp(id,build);return _pp(id,api=>{const r=build(api);pAmbStart(id);pSecMark(id,api);return r})}}

/* ---------- hub: stars per wing, totals, ambient toggle ---------- */
{const _h=pHubHTML;pHubHTML=function(){const a=pSt2();let h=_h();
  h=h.replace(/(data-pw="(\d+)"[^>]*>)<i>([\s\S]*?)<\/i><span>([^<]*)<\/span>/g,(s,pre,i,seal,n)=>{const w=PW[+i],st=w&&w.id?a.stars[w.id]||0:0;return`${pre}<i>${seal}</i><span>${n}</span>${st?`<em class="pst">${pStarSVG(st)}</em>`:''}${w&&a.sec[w.id]?'<em class="psecd"></em>':''}`});
  const tot=Object.values(a.stars).reduce((s,v)=>s+v,0),sec=Object.keys(a.sec).length,ids=PW.filter(w=>w.id).length;
  return h.replace('<span class="zbtns">',`<span class="pstat">${pStarSVG(1,1)} <b>${XAR(tot)}</b>/${XAR(ids*3)} · الأسرار <b>${XAR(sec)}</b>/${XAR(ids)}</span><span class="zbtns"><button class="xvault pamb ${a.amb?'on':''}" id="pamb">${a.amb?'صوت الأجنحة: يعمل':'صوت الأجنحة: متوقف'}</button>`)}}
{const _tb=txBind;txBind=function(){_tb();const e=document.querySelector('#pamb');if(e)e.onclick=()=>{const a=pSt2();a.amb=a.amb?0:1;S.save();if(!a.amb)pAmbStop();e.classList.toggle('on',!!a.amb);e.textContent=a.amb?'صوت الأجنحة: يعمل':'صوت الأجنحة: متوقف';tone(a.amb?660:330,.1)}}}
/* ================= v41: قارة أَثْرَان — الدفعة الأولى: الطريق إلى القارة + أطلس المجهول + سجل البعثات ================= */
function aState(){const t=txState();t.a5=t.a5||{prog:0,done:{},atlas:{},logs:[],seen:{},stars:{}};const a=t.a5;a.done=a.done||{};a.atlas=a.atlas||{};a.logs=a.logs||[];a.seen=a.seen||{};a.stars=a.stars||{};a.perfect=a.perfect||{};a.perfect3=a.perfect3||{};if(!a.starJourneyV2){Object.keys(a.stars).forEach(k=>{a.stars[k]=Math.max(0,Math.min(2,Number(a.stars[k])||0))});a.starJourneyV2=1}if(!a.campaignIntegrityV3){a.perfect3={};a.campaignIntegrityV3=1}if(!a.campaignPathV4){if(typeof ASTN!=='undefined'){let p=0;while(p<ASTN.length&&a.done[ASTN[p].id])p++;a.prog=p}if(typeof ATR!=='undefined'&&Array.isArray(a.tr))a.tr=[...new Set(a.tr.filter(k=>Number.isInteger(k)&&k>=0&&k<ATR.length))];a.campaignPathV4=1}return a}
const aOpen=()=>{const p=txState().a4;return!!p&&p.prog>=PW.length};
/* ---------- the companions ---------- */
Object.assign(XS_,{
 mapgirl:`<svg viewBox="0 0 60 80"><path d="M10 78V50q0-14 20-14t20 14v28z" fill="#5E7F8E" ${XI}/><path d="M16 36q14-30 28 0q-2-10-14-12t-14 12z" fill="#7A4A2A" ${XI}/><circle cx="30" cy="27" r="10" fill="#D9B08C" ${XI}/><path d="M19 26q1-14 11-14t11 14q-4-6-11-6t-11 6z" fill="#7A4A2A" ${XI}/><circle cx="26.5" cy="27" r="1.2" fill="${XK}"/><circle cx="33.5" cy="27" r="1.2" fill="${XK}"/><path d="M27 32q3 2 6 0" fill="none" ${XI}/><rect x="36" y="48" width="20" height="9" rx="4.5" fill="#EBD7A9" ${XI} transform="rotate(-24 46 52)"/></svg>`,
 shipwright:`<svg viewBox="0 0 60 80"><path d="M8 78V50q0-14 22-14t22 14v28z" fill="#8A5A30" ${XI}/><path d="M18 50h24v10H18z" fill="#5E3B22" ${XI}/><circle cx="30" cy="26" r="11" fill="#C99A72" ${XI}/><path d="M19 30q11 14 22 0q0 10-11 10t-11-10z" fill="#3A2616"/><circle cx="26" cy="24" r="1.3" fill="${XK}"/><circle cx="34" cy="24" r="1.3" fill="${XK}"/><path d="M18 20q12-10 24 0" fill="#9B2B1F" ${XI}/><path d="M48 40l8 22" stroke="#5E5754" stroke-width="3"/><rect x="43" y="34" width="12" height="7" rx="1.5" fill="#5E5754" ${XI} transform="rotate(-20 49 37)"/></svg>`,
 navigator:`<svg viewBox="0 0 60 80"><path d="M10 78V52q0-14 20-14t20 14v26z" fill="#2D4A7A" ${XI}/><circle cx="30" cy="26" r="10" fill="#D9B08C" ${XI}/><path d="M20 28q10 22 20 0q-2 12-10 12t-10-12z" fill="#EDE6D6" ${XI}/><path d="M19 22q11-14 22 0" fill="#3A2616" ${XI}/><path d="M24 24h4M32 24h4" stroke="${XK}" stroke-width="1.4"/><rect x="40" y="44" width="18" height="5" rx="2" fill="url(#xGold)" ${XI} transform="rotate(-30 49 46)"/></svg>`});
const ACH={mapgirl:'ليان، رسامة الخرائط',shipwright:'بدر، صانع السفن',navigator:'العم نوّار، الملاح العجوز'};
/* ---------- the seven forgotten expeditions ---------- */
const AEXP=[
 {n:'بعثة النورس الأبيض',y:312,l:'الربّان سهيل بن مرجان',g:'رسم الساحل الغربي للأرض التي وراء الأفق.',f:'وجدوا أصدافًا تحفظ الأصوات؛ إذا وضعتها على أذنك سمعت كلام بحارة ماتوا قبل قرن.',d:'عادت بنصف طاقمها. أقسم البحارة أن الرحلة دامت سبعة أيام، وكانت سجلات الميناء تقول سبع سنين.',m:'M10 40q14-20 30-8t30-4'},
 {n:'بعثة المرساة الحمراء',y:340,l:'الربّانة حياة الصفّار',g:'جلب الزجاج الأسود وبيعه في ممالك البحار.',f:'الصحراء الزجاجية تكشف ظلالًا لا تظهر إلا في ساعة واحدة من النهار.',d:'انسحبت بعد أن تشققت ألواح سفنها من الحر، ولم تحمل قطعة زجاج واحدة.',m:'M10 30h20l10 16h30'},
 {n:'بعثة الجذر',y:388,l:'العالِم يعقوب الطحّان',g:'إحصاء أشجار الغابة العملاقة وقياس أطوالها.',f:'الأشجار لا تنمو عشوائيًا؛ تتجه نحو الضوء في مواعيد ثابتة كأنها ساعة.',d:'قرر البقاء. آخر رسالة وصلت منه: «لن أعود؛ لم أنتهِ من العدّ».',m:'M14 48q10-30 26-30t26 30'},
 {n:'بعثة البوصلة الصامتة',y:421,l:'الربّان عُمير الأعسر',g:'الوصول إلى قلب القارة بأقصر طريق.',f:'البوصلة تتوقف عن الدوران عند حافة منخفض من الضباب يشبه بحرًا معلقًا.',d:'اختفت. وُجد قاربها الصغير فارغًا على الساحل بعد أربعين سنة، وأشرعته جديدة.',m:'M10 50l20-30 20 20 20-26'},
 {n:'بعثة الفنار',y:457,l:'المهندسة نجلاء الريّس',g:'بناء منارة يراها البحارة من الطرف الآخر للمحيط.',f:'ومضات المنارة الأخيرة تُرى من ساحل القارة في الليالي الصافية.',d:'عادت سالمة، لكن الخليج الذي رست فيه لم تجده البعثة التي بعدها. كأن الساحل تحرك.',m:'M40 14v40M30 54h20M20 24l20-10 20 10'},
 {n:'بعثة السفينة الرمادية',y:490,l:'القبطان الأول',g:'لم يكتب هدفه في السجل.',f:'خريطة لم تكتمل أبدًا: كلما رسم جزءًا تغيّر الجزء الذي قبله.',d:'عاد صبي السفينة وحده، وقال إن القبطان وصل إلى مكان ورفض أن يكمل رسمه.',m:'M10 40q30-30 60 0'},
 {n:'بعثة الملح',y:502,l:'التاجر ريّان العطّار',g:'فتح طريق تجارة مع أهل القارة.',f:'لم يجد أحدًا يتاجر معه، ووصف ساحلًا يناقض كل البعثات الأخرى.',d:'عادت وأنكرت وجود القارة كلها، لكن في مخازنه وُجدت أصداف تحفظ الأصوات.',m:'M10 30q20 10 30 0t30 0'}];
/* ---------- the continent: nine regions, each with a rumor that may be wrong and the truth found on the spot ---------- */
const AREG=[
 {n:'ساحل الأشياء التي عادت',x:62,y:222,rx:30,ry:74,c:'#D9C08A',r:'شاطئ صغير تجرفه الأمواج بحطام السفن.',t:'ساحل طويل تعود إليه أشياء ضاعت قبل مئات السنين.'},
 {n:'غابة الجذور السماوية',x:134,y:128,rx:48,ry:40,c:'#5E8A4E',r:'غابة كثيفة من الأشجار العالية.',t:'أشجار جذورها فوق الأرض أعلى من الصواري، ويسكن بينها كائنات.'},
 {n:'صحراء الزجاج الأسود',x:134,y:318,rx:50,ry:42,c:'#2B2B33',r:'بحيرة سوداء ساكنة لا موج فيها.',t:'ليست بحيرة: صحراء من زجاج أسود تعكس الشمس فتبدو ماءً من بعيد.'},
 {n:'وادي الأصداء السابقة',x:214,y:66,rx:52,ry:30,c:'#8E7BA8',r:'وادٍ تسكنه أرواح تردد كلام المارّين.',t:'لا أرواح: تجاويف صخرية تؤخر الصوت ثم تعيده.'},
 {n:'مراعي العمالقة النائمة',x:206,y:208,rx:44,ry:46,c:'#9CBF63',r:'تلال خضراء تتحرك من مكانها.',t:'ليست تلالًا: عمالقة بطيئة تحمل على ظهورها مراعي كاملة.'},
 {n:'بحر السماء الداخلي',x:300,y:112,rx:40,ry:46,c:'#9CC8DC',r:'بحر فوق الغيوم.',t:'منخفض هائل من الضباب والماء المتكثف يبدو كبحر معلق.'},
 {n:'الغابة المتحجرة',x:292,y:300,rx:42,ry:44,c:'#8A6F5A',r:'غابة ميتة لا حياة فيها.',t:'جذوع متحجرة، لكن في تجاويفها حياة صغيرة كثيرة.'},
 {n:'بحر المخلوقات المهاجرة',x:210,y:376,rx:58,ry:30,c:'#2F6E8A',r:'بحر بلا شاطئ آخر.',t:'محيط داخلي تعبره مخلوقات عملاقة على مسارات موسمية.'},
 {n:'قلب أَثْرَان',x:282,y:206,rx:28,ry:30,c:'#C8A24A',r:'',t:'المكان الذي لا يُرسم بالطريقة المعتادة.'}];
const ASTN=[
 {id:'pz_aarch',n:'أرشيف الرحلات السبع',ch:'navigator',story:'في أعماق القصر غرفة لم يذكرها المخطط: أرشيف الرحلات. البطاقات اختلطت، وملاحظات أمين الأرشيف هي الطريق الوحيد لإعادة ترتيبها.',
  fx:{atlas:{0:1,1:1,2:1,3:1,5:1,7:1},logs:[0,1,2]},
  sc:[['navigator','«بعثة الجذر… سمعت هذا الاسم وأنا صبي. يا ليت ذاكرتي ترجع كلها مرة واحدة».'],['mapgirl','«ست مناطق ولا رسمة وحدة صحيحة. كلها روايات. سأرسمها بخط متقطع حتى نراها بأعيننا».']]},
 {id:'pz_aport',n:'ميناء ما وراء المد',ch:'shipwright',story:'ميناء قديم تحت القصر، مدخله لا يُعبر إلا حين يرتفع المد في كل الممرات الضحلة بالترتيب.',
  fx:{atlas:{4:1,6:1},logs:[3,6]},
  sc:[['shipwright','«السفينة جاهزة، لكن الخشب اللي في القاع… ما أعرف من أي شجرة. أخف من أي خشب لمسته».'],['navigator','«التاجر ريّان يقول ما فيه قارة؟ ومن وين جاب الأصداف إذن؟» وضحك.']]},
 {id:'pz_alight',n:'المنارة الأخيرة',ch:'mapgirl',story:'منارة نجلاء الريّس: قرص عدساتها يحتاج ترتيبًا دقيقًا للفتحات حتى يطابق الوميض الموصوف في سجلها، فيرد عليه أحد من الطرف الآخر.',
  fx:{atlas:{0:2,1:2},logs:[4]},
  sc:[['mapgirl','«شوفوا! هناك، خلف الأفق… ساحل. والغابة فوقه أعلى من أي جبل رأيته».'],['shipwright','«إذن نبحر عند الفجر».'],['navigator','«ليس قبل أن نتعلم كيف نسمع البحر هناك. أَثْرَان لا تعرف أننا موجودون، يا أولاد».']]}];
/* ---------- progress, stars and the story scenes ---------- */
function aWin(api,id,msg){const a=aState(),i=ASTN.findIndex(s=>s.id===id);let first=false;if(i>=0){if(!a.done[id]){a.done[id]=1;first=true}if(i===a.prog)a.prog++;const F=ASTN[i].fx;
   Object.entries(F.atlas||{}).forEach(([r,v])=>{a.atlas[r]=Math.max(a.atlas[r]||0,v)});(F.logs||[]).forEach(l=>{if(!a.logs.includes(l))a.logs.push(l)})}
  const n=1+(api.hints===0?1:0)+(api.wrongs===0?1:0),old=a.stars[id]||0;if(n>old)a.stars[id]=n;S.save();
  api.win(msg+` نجومك: ${XAR(n)} من ${XAR(3)}.`+(first&&i>=0?` أُضيف إلى الأطلس وسجل البعثات ما وجدته.`:''))}
function aScene(i){const s=ASTN[i];zModal(`<h3 class="xvh">${s.n}</h3><div class="asc">${s.sc.map(([c,t])=>`<div class="ascl"><i>${XS_[c]}</i><div><b>${ACH[c]}</b><p>${t}</p></div></div>`).join('')}</div>`,230+i);aState().seen[s.id]=1;S.save()}
/* ---------- the atlas ---------- */
function aBlob(cx,cy,rx,ry,seed,n=14){const r=seeded(seed),p=[...Array(n)].map((_,k)=>{const t=k/n*Math.PI*2,j=.82+r()*.3;return[cx+Math.cos(t)*rx*j,cy+Math.sin(t)*ry*j]});
  const m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];let d=`M${m(p[n-1],p[0]).map(v=>v.toFixed(1)).join(' ')}`;p.forEach((q,k)=>{const e=m(q,p[(k+1)%n]);d+=`Q${q[0].toFixed(1)} ${q[1].toFixed(1)} ${e[0].toFixed(1)} ${e[1].toFixed(1)}`});return d+'Z'}
function aMapArt(){let s=`<rect width="360" height="430" fill="#EFE2C2" opacity=".35"/>`;for(let y=24;y<430;y+=26)s+=`<path d="M0 ${y}q90 -4 180 0t180 0" stroke="#7E9C8E" stroke-width=".4" fill="none" opacity=".5"/>`;
  s+=`<path d="${aBlob(190,220,168,200,4242,22)}" fill="#F4E9CC" stroke="${XK}" stroke-width="1.6" stroke-dasharray="7 4 1 4" opacity=".9"/>`;
  s+=`<g fill="none" stroke="${XK}" stroke-width=".7" opacity=".45">${[...Array(9)].map((_,k)=>`<path d="M${20+k*3} ${90+k*30}q-8 6 0 12"/>`).join('')}</g><g font-family="'Aref Ruqaa',serif" fill="${XK}" opacity=".5" text-anchor="middle"><text x="22" y="40" font-size="9">العالم المعروف</text><text x="22" y="52" font-size="12">←</text></g>`;
  s+=`<g transform="translate(330 400)" stroke="${XK}" fill="none" stroke-width=".8"><circle r="16"/><path d="M0-20V20M-20 0H20M0-16l3 13-3 3-3-3z" /></g>`;return s}
const ASTAT=['مجهول','رواية','رُئي من بعيد','مكتشف'];
function aAtlasOverlay(a){return AREG.map((g,i)=>{const v=a.atlas[i]||0;if(!v)return'';const d=aBlob(g.x,g.y,g.rx,g.ry,900+i*31);
  if(v===1)return`<path d="${d}" fill="none" stroke="#9B2B1F" stroke-width="1.2" stroke-dasharray="3 4"/><text x="${g.x}" y="${g.y}" font-size="11" text-anchor="middle" fill="#9B2B1F" font-style="italic">؟ ${g.n.split(' ').slice(0,2).join(' ')}</text>`;
  if(v===2)return`<path d="${d}" fill="${g.c}" opacity=".28" stroke="${XK}" stroke-width=".9" stroke-dasharray="1 3"/><text x="${g.x}" y="${g.y}" font-size="12" text-anchor="middle" fill="${XK}" opacity=".8">${g.n.split(' ').slice(0,2).join(' ')}</text>`;
  return`<path d="${d}" fill="${g.c}" opacity=".72" stroke="${XK}" stroke-width="1.5"/><text x="${g.x}" y="${g.y}" font-size="12.5" text-anchor="middle" fill="${i===2||i===7?'#F4E9CC':XK}" font-weight="700">${g.n.split(' ').slice(0,2).join(' ')}</text>`}).join('')}
function aHubHTML(){const a=aState(),open=aOpen();
 const road=ASTN.map((s,i)=>{const st=!open||i>a.prog?'lock':a.done[s.id]?'done':'cur';return`<button class="zreg areg ${st}" data-as="${i}"><i>${xSeal(st,i+1)}</i><span>${s.n}</span>${a.stars[s.id]?`<em class="pst">${pStarSVG(a.stars[s.id])}</em>`:''}</button>`}).join('<b class="aroad"></b>');
 return`<section class="xhub ahub"><div class="xpaper">${xPaperSVG(360,700,171,{hole:1})}<div class="xpin"><div class="xtitle">${XRIB}<b class="zt">أطلس المجهول</b></div>
  <p class="asub">قارة أَثْرَان، كما نعرفها حتى الآن</p><div class="aroadw">${road}</div>
  <div class="xmapw amapw"><img class="xmap" alt="" src="${xImg('amap',360,430,aMapArt(),'xMidYMid meet')}"><svg class="xmapo" viewBox="0 0 360 430" font-family="'Aref Ruqaa',Tajawal,serif">${open?aAtlasOverlay(a):''}</svg>${AREG.map((g,i)=>`<button class="amreg" data-ar="${i}" style="left:${g.x/3.6}%;top:${g.y/4.3}%;width:${g.rx*2/3.6}%;height:${g.ry*2/4.3}%" aria-label="${(a.atlas[i]||0)?g.n:'منطقة مجهولة'}"></button>`).join('')}${open?'':'<div class="pveil">يُفتح الأطلس بعد القلب الأخير في القصر</div>'}</div>
  <div class="alegend">${['','rum','seen','disc'].map((c,k)=>`<span><i class="${c}"></i>${ASTAT[k]}</span>`).join('')}</div>
  <div class="xfoot"><span>المحطة <b>${XAR(Math.min(a.prog+1,ASTN.length))}</b> من ${XAR(ASTN.length)}</span><span class="zbtns"><button class="xvault" id="alogs">سجل البعثات <b>${XAR(a.logs.length)}</b>/${XAR(AEXP.length)}</button></span></div></div></div></section>`}
function aStation(i){const s=ASTN[i],a=aState(),open=aOpen(),st=!open?'locked':i>a.prog?'later':a.done[s.id]?'done':'cur';
 const why={locked:'تنفتح الرحلة بعد ما تنهي القلب الأخير في قصر الملوك السبعة.',later:`أنهِ «${ASTN[a.prog]?ASTN[a.prog].n:''}» أولًا.`,done:'أنجزتها، وتقدر تعيدها.',cur:'جاهزة.'}[st];
 const m=zModal(`<h3 class="xvh">${s.n}</h3><div class="ascl"><i>${XS_[s.ch]}</i><div><b>${ACH[s.ch]}</b><p class="zstory">${st==='locked'?'…':s.story}</p></div></div><p class="zwhy"><b>الحالة:</b> ${why}</p>${st==='cur'||st==='done'?`<button class="go-btn" data-play="${s.id}" style="--c:#5E7F8E;--c2:#C8A24A">ابدأ</button>`:''}${a.seen[s.id]?`<button class="xvault" data-sc="1" style="margin-top:8px">أعد المشهد</button>`:''}`,220+i);
 const p=m.querySelector('[data-play]');if(p)p.onclick=()=>{m.remove();startRun([p.dataset.play])};const q=m.querySelector('[data-sc]');if(q)q.onclick=()=>{m.remove();aScene(i)}}
function aRegionInfo(i){const g=AREG[i],v=aState().atlas[i]||0;zModal(`<h3 class="xvh">${v?g.n:'منطقة لم يعرف أحد بوجودها'}</h3><p class="zwhy"><b>الحالة:</b> ${ASTAT[v]}</p>${v===1?`<p class="zstory"><b>الرواية:</b> «${g.r}»</p><p class="zwhy">رواية لم تتأكد بعد، وقد تكون خاطئة.</p>`:v===2?`<p class="zstory"><b>الرواية:</b> «${g.r}»</p><p class="zstory"><b>ما رأيناه من بعيد:</b> ${g.t.split(':')[0]}</p>`:v===3?`<p class="zstory"><s>${g.r}</s></p><p class="zstory"><b>الحقيقة:</b> ${g.t}</p>`:'<p class="zstory">لا رواية ولا رسمة. فقط ورق فارغ.</p>'}`,250+i)}
function aLogs(){const a=aState();zModal(`<h3 class="xvh">سجل البعثات السبع</h3><div class="alogl">${AEXP.map((e,i)=>a.logs.includes(i)?`<details class="alog"><summary><svg viewBox="0 0 80 60"><rect x="2" y="2" width="76" height="56" fill="#EBD7A9" stroke="${XK}"/><path d="${e.m}" fill="none" stroke="#9B2B1F" stroke-width="1.6" stroke-dasharray="3 2"/></svg><span><b>${e.n}</b><small>سنة ${XAR(e.y)} من تقويم الملوك · ${e.l}</small></span></summary><p><b>الهدف:</b> ${e.g}</p><p><b>الاكتشاف:</b> ${e.f}</p><p><b>المصير:</b> ${e.d}</p></details>`:`<div class="alog no"><span><b>سجل مفقود</b><small>لم يُعثر عليه بعد</small></span></div>`).join('')}</div>`,260)}
{const _ph=pHubHTML;pHubHTML=function(){return _ph()+'\n  '+aHubHTML()}}
{const _tb=txBind;txBind=function(){_tb();const v=$('#v-puz');if(!v)return;v.querySelectorAll('[data-as]').forEach(b=>b.onclick=()=>aStation(+b.dataset.as));v.querySelectorAll('[data-ar]').forEach(b=>b.onclick=()=>aRegionInfo(+b.dataset.ar));const e=v.querySelector('#alogs');if(e)e.onclick=aLogs;
  const a=aState(),i=ASTN.findIndex(s=>a.done[s.id]&&!a.seen[s.id]);if(i>=0&&$('#play').hidden&&!document.querySelector('.xvaultm'))setTimeout(()=>{if($('#play').hidden&&!aState().seen[ASTN[i].id]&&!document.querySelector('.xvaultm'))aScene(i)},400)}}
Object.assign(AN,{clue:['ملاحظة واحدة','ملاحظتين','ملاحظات','ملاحظة'],hr:['ساعة واحدة','ساعتين','ساعات','ساعة']});

/* ================= station 1: أرشيف الرحلات — restore the archive index from the clerk's notes ================= */
const AAR_SHIP=['الغيمة','الجوزاء','الصقر','اللؤلؤة','الريح الشمالية','العنبر'],AAR_CAP=['سهيل','حياة','يعقوب','عُمير','نجلاء','ريّان'],AAR_F=['عادت','اختفت','انسحبت','بقيت هناك','أنكرت ما رأت'];
const AAR_LV=[[3,1],[3,0],[4,1],[4,0],[4,0],[5,0],[5,0],[5,0]];
const aPerms=n=>{const o=[];const r=(a,u)=>{if(a.length===n){o.push(a.slice());return}for(let i=0;i<n;i++)if(!u[i]){u[i]=1;a.push(i);r(a,u);a.pop();u[i]=0}};r([],[]);return o};
function aarSat(c,cap,fat){const rowOf=x=>cap.indexOf(x),rowF=x=>fat.indexOf(x);switch(c.t){
  case'eq':return cap[c.r]===c.c;case'cn':return cap[c.r]!==c.c;case'cy':return rowOf(c.a)<rowOf(c.b);case'fc':return fat[rowOf(c.c)]===c.f;case'fn':return fat[rowOf(c.c)]!==c.f;
  case'fr':return fat[c.r]===c.f;case'fy':return rowF(c.f)>c.r;case'adj':return rowOf(c.c)===rowF(c.f)+1}return false}
function aarClueStatus(c,cap,fat){const rowOf=x=>cap.indexOf(x),rowF=x=>fat.indexOf(x);switch(c.t){
  case'eq':case'cn':if(cap[c.r]<0)return null;return c.t==='eq'?cap[c.r]===c.c:cap[c.r]!==c.c;
  case'cy':{const a=rowOf(c.a),b=rowOf(c.b);return a<0||b<0?null:a<b}
  case'fc':case'fn':{const r=rowOf(c.c);if(r<0||fat[r]<0)return null;return c.t==='fc'?fat[r]===c.f:fat[r]!==c.f}
  case'fr':return fat[c.r]<0?null:fat[c.r]===c.f;
  case'fy':{const r=rowF(c.f);return r<0?null:r>c.r}
  case'adj':{const a=rowOf(c.c),b=rowF(c.f);return a<0||b<0?null:a===b+1}
  }return null}
function aarAudit(P,cap,fat){const dup=a=>{const v=a.filter(x=>x>=0);return v.length-new Set(v).size};const states=P.clues.map(c=>aarClueStatus(c,cap,fat)),known=states.filter(v=>v!==null);return{captains:cap.filter(v=>v>=0).length,fates:fat.filter(v=>v>=0).length,dupCap:dup(cap),dupFat:dup(fat),checked:known.length,bad:known.filter(v=>!v).length,total:P.clues.length}}
function aarText(c,P){const S_=r=>`«${P.ships[r]}» (سنة ${XAR(P.years[r])})`,C=x=>P.caps[x],F=x=>`«${P.fates[x]}»`;switch(c.t){
  case'eq':return`قاد ${C(c.c)} السفينة ${S_(c.r)}.`;case'cn':return`${C(c.c)} لم يقد ${S_(c.r)}.`;case'cy':return`أبحر ${C(c.a)} قبل ${C(c.b)}.`;
  case'fc':return`بعثة ${C(c.c)} ${F(c.f)}.`;case'fn':return`بعثة ${C(c.c)} لم تكن التي ${F(c.f)}.`;case'fr':return`السفينة ${S_(c.r)} ${F(c.f)}.`;
  case'fy':return`البعثة التي ${F(c.f)} أبحرت بعد ${S_(c.r)}.`;case'adj':return`أبحر ${C(c.c)} مباشرة بعد البعثة التي ${F(c.f)}.`}}
function aarMake(lv){const[n,easy]=AAR_LV[lv-1],PM=aPerms(n);for(let t=0;t<60;t++){const ships=shuffle(AAR_SHIP.slice()).slice(0,n),caps=shuffle(AAR_CAP.slice()).slice(0,n),fates=shuffle(AAR_F.slice()).slice(0,n);
  let y=300+rnd(20);const years=ships.map(()=>y+=5+rnd(30)),cap=shuffle([...Array(n).keys()]),fat=shuffle([...Array(n).keys()]);const pool=[];
  for(let r=0;r<n;r++){if(easy)pool.push({t:'eq',r,c:cap[r]});pool.push({t:'fr',r,f:fat[r]});for(let x=0;x<n;x++)if(x!==cap[r])pool.push({t:'cn',r,c:x})}
  for(let a=0;a<n;a++)for(let b=0;b<n;b++)if(a!==b&&cap.indexOf(a)<cap.indexOf(b))pool.push({t:'cy',a,b});
  for(let x=0;x<n;x++){pool.push({t:'fc',c:x,f:fat[cap.indexOf(x)]});for(let f=0;f<n;f++)if(f!==fat[cap.indexOf(x)])pool.push({t:'fn',c:x,f});const r=cap.indexOf(x);if(r>0)pool.push({t:'adj',c:x,f:fat[r-1]})}
  for(let r=0;r<n;r++)for(let f=0;f<n;f++)if(fat.indexOf(f)>r)pool.push({t:'fy',r,f});
  const weigh=c=>({fr:lv>4?.3:1,eq:1,fc:lv>4?.5:1}[c.t]||1);let cand=[];for(const c of PM)for(const f of PM)cand.push([c,f]);const cl=[];
  for(const c of shuffle(pool)){if(Math.random()>weigh(c))continue;const nc=cand.filter(([cp,fp])=>aarSat(c,cp,fp));if(nc.length<cand.length){cl.push(c);cand=nc}if(cand.length===1)break}
  if(cand.length!==1)continue;for(let k=cl.length-1;k>=0;k--){const rest=cl.filter((_,j)=>j!==k);let cnt=0;for(const cp of PM){for(const fp of PM)if(rest.every(c=>aarSat(c,cp,fp))&&++cnt>1)break;if(cnt>1)break}if(cnt===1)cl.splice(k,1)}
  return{n,ships,caps,fates,years,cap,fat,clues:shuffle(cl)}}return aarMake(Math.max(1,lv-1))}


/* ================= station 2: ميناء ما وراء المد — pick the hour when every shallow is deep enough in turn ================= */
const APT_LV=[[3,12,0,0],[3,12,0,0],[3,12,0,1],[4,12,0,1],[4,12,1,1],[4,8,1,1],[5,8,1,1],[5,6,1,1]];
function aptMake(lv){
  const[K,Pd,two,hide]=APT_LV[lv-1],M=5;
  const makeTide=(ph,ph2,A,B)=>[...Array(24+K)].map((_,x)=>{const q=x%Pd;return Math.max(0,Math.round(M+A*Math.sin(2*Math.PI*(q+ph)/Pd)+B*Math.sin(4*Math.PI*(q+ph2)/Pd)))});
  const valid=(h,w0,need)=>[...Array(Pd).keys()].map(k=>w0+k).filter(start=>need.every((v,i)=>h[start+i]>=v));
  for(let t=0;t<1500;t++){
    const ph=rnd(Pd),ph2=rnd(Pd),A=2+rnd(2),B=two?1+rnd(2):0,h=makeTide(ph,ph2,A,B);
    const w0=1+rnd(24-Pd-K),t0=w0+rnd(Pd),need=[...Array(K)].map((_,i)=>Math.max(1,h[t0+i]-(lv>4?rnd(2):0))),val=valid(h,w0,need);
    if(val.length===1&&val[0]===t0&&need.some(v=>v>=M))return{K,Pd,h:h.slice(0,24),t0,w0,need,hide:hide?Pd:24,_requested:lv,_fallback:false};
  }
  // Deterministic same-level witness: search the requested periodic waveform space;
  // never recurse to an easier level when random generation is unlucky.
  for(let ph=0;ph<Pd;ph++)for(let ph2=0;ph2<(two?Pd:1);ph2++)for(let A=2;A<=3;A++)for(const B of(two?[1,2]:[0])){
    const h=makeTide(ph,ph2,A,B);
    for(let w0=1;w0<=24-Pd-K;w0++)for(let t0=w0;t0<w0+Pd;t0++){
      const need=[...Array(K)].map((_,i)=>Math.max(1,h[t0+i])),val=valid(h,w0,need);
      if(val.length===1&&val[0]===t0&&need.some(v=>v>=M))return{K,Pd,h:h.slice(0,24),t0,w0,need,hide:hide?Pd:24,_requested:lv,_fallback:true,_layout:'same-level-periodic-witness'};
    }
  }
  throw new Error(`Unable to construct a unique tide passage puzzle for level ${lv}`);
}
/* Convert a selected departure into a per-passage forecast. Torn chart values are recovered only through the stated repeating tide cycle. */
function aptForecast(P,start){if(!Number.isInteger(start)||start<P.w0||start>=P.w0+P.Pd)return[];return P.need.map((need,i)=>{const hour=start+i,sourceHour=P.hide<24&&hour>=P.hide?hour%P.Pd:hour,tide=P.h[sourceHour];return{i,hour,sourceHour,tide,need,ok:tide>=need,repeated:sourceHour!==hour}})}


/* ================= station 3: المنارة الأخيرة — set the lens slots so the flashes match the keeper's log ================= */
const ALT_LV=[[8,0],[8,0],[10,0],[10,2],[12,2],[12,3],[14,3],[16,4]];
const altRuns=p=>{const n=p.length;let s=p.findIndex((v,i)=>v===0&&p[(i+n-1)%n]===1);if(s<0)return null;const r=[];let c=1;for(let k=1;k<=n;k++){const a=p[(s+k-1)%n],b=p[(s+k)%n];if(k<n&&a===b)c++;else{r.push([a,c]);c=1}}return r};
const altRot=(p,r)=>p.map((_,i)=>p[(i+r)%p.length]);const altEq=(a,b)=>a.some((_,r)=>altRot(a,r).every((v,i)=>v===b[i]));
function altMake(lv){const[S_,st]=ALT_LV[lv-1];for(let t=0;t<1600;t++){const p=[...Array(S_)].map(()=>Math.random()<.45?1:0);const runs=altRuns(p);if(!runs||runs.length<4)continue;
  if([...Array(S_-1)].some((_,r)=>r>0&&altRot(p,r).every((v,i)=>v===p[i])))continue;const disk=altRot(p,rnd(S_)),safe=shuffle([...Array(S_).keys()].filter(i=>disk[i]===p[i]));if(safe.length<st)continue;const stuck=safe.slice(0,st);
  return{S:S_,target:p,runs,disk,stuck,_requested:lv,_fallback:false}}
  /* Same-level deterministic witness: no stuck aperture can contradict the target. */
  const p=Array.from({length:S_},(_,i)=>i===0||i===2?1:0);
  const disk=p.slice(),stuck=shuffle([...Array(S_).keys()]).slice(0,st);
  return{S:S_,target:p,runs:altRuns(p),disk,stuck,_requested:lv,_fallback:true}}
const altDesc=runs=>runs.map(([v,c])=>`${v?'ضوء':'ظلام'} ${XAR(c)}`).join('، ثم ');


Object.assign(I,{});
/* ================= v42: أثران — الدفعة الثانية: الساحل، غابة الجذور، صحراء الزجاج ================= */
/* ---------- the previous expedition (بعثة الجذر): four people we never meet, known only by what they left ---------- */
const ATRM=[
 {n:'يعقوب الطحّان',r:'قائد البعثة، عالِم',dr:'أن يعدّ كل شجرة في الغابة.',fe:'أن ينسى ما عدّه.'},
 {n:'سلمى الورّاق',r:'رسامة البعثة',dr:'أن ترسم «الطوّاف» من قريب.',fe:'الماء العميق.'},
 {n:'حمدان',r:'الطبّاخ',dr:'مطعم صغير في الميناء يطبخ فيه بملح أَثْرَان.',fe:'الظلام.'},
 {n:'عيسى',r:'أصغرهم، صبي سفينة',dr:'أن يرجع إلى أمه.',fe:'أن يبقى هنا للأبد.'}];
const ATR=[
 {m:2,t:'قدر نحاسي مثقوب على الرمل، وتحته ورقة بخط حمدان: «الملح هنا أحلى من ملحنا. سأحمل منه جرّة للميناء… إن رجعنا».'},
 {m:1,t:'صدفة إذا قرّبتها من أذنك سمعت فتاة تغني لحنًا قصيرًا، ثم تضحك وتقول: «يعقوب، لا تعدّ النغمات!»'},
 {m:3,t:'مخيم بين الجذور: أربعة أماكن نوم. ثلاثة متقاربة حول موقد، والرابع وحده عند فتحة تطل على البحر.'},
 {m:0,t:'على شجرة الأسماء أربعة أسماء محفورة بسنوات مختلفة. اسم عيسى محفور وحده، ووجهه إلى البحر.'},
 {m:1,t:'خريطة سلمى المصححة: شطبت «بحيرة سوداء» وكتبت فوقها «زجاج». وفي الزاوية رسمة صغيرة لطائر نحاسي.'},
 {m:3,t:'رسالة لم تُرسَل، بخط عيسى: «أنت تعدّ الأشجار يا يعقوب، وأنا أعدّ الأيام».'}];
/* ---------- the living encyclopedia of Atheran ---------- */
const ASK=(d,c='#3A2616')=>`<svg viewBox="0 0 80 60">${d.replace(/#K/g,c)}</svg>`;
const AENC=[
 {k:'twaf',n:'الطوّاف',ty:'مخلوق عابر',s:ASK('<path d="M8 50l6-22M20 50l2-24M56 50l-2-24M70 50l-6-22" stroke="#K" stroke-width="2"/><path d="M10 30q10-22 30-22t30 22q-30 6-60 0z" fill="#8E8576" stroke="#K" stroke-width="1.5"/><path d="M20 18l4-6M34 10v-6M48 12l4-6" stroke="#5E8A4E" stroke-width="2"/>'),d:'بحجم تل صغير، يمشي على أطراف طويلة كالأعمدة. على ظهره نباتات وطيور. لا يأكل شيئًا رأيناه؛ يفتح فمه للضباب المالح عند الفجر. يظهر حين يتبدل الفصل، ولا يلتفت إلينا أبدًا.'},
 {k:'shellc',n:'حامل الأصداء',ty:'مخلوق صغير',s:ASK('<ellipse cx="40" cy="38" rx="18" ry="10" fill="#D98C6A" stroke="#K" stroke-width="1.5"/><path d="M26 32q-10-14 4-20M54 32q10-14-4-20" stroke="#K" stroke-width="1.6" fill="none"/><path d="M30 26q10-16 20 0z" fill="#EBD7A9" stroke="#K" stroke-width="1.2"/><path d="M24 44l-8 8M56 44l8 8M32 47l-4 8M48 47l4 8" stroke="#K" stroke-width="1.4"/>'),d:'سلطعون بحجم الكف يجمع الأصداف التي تحفظ الأصوات ويرتبها في أكوام. يتواصل بالنقر على الأصداف، ويهرب من الأصوات العالية. يأكل الطحالب.'},
 {k:'lant',n:'فوانيس الجذور',ty:'مخلوقات متعايشة',s:ASK('<path d="M10 54q20-30 60 0" stroke="#6E4320" stroke-width="5" fill="none"/>'+[[24,30],[40,22],[56,32]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="6" fill="#F2C553" stroke="#K" stroke-width="1.2"/><circle cx="${x}" cy="${y}" r="11" fill="#F2C553" opacity=".25"/>`).join('')),d:'كائنات مضيئة صغيرة تسكن بين الجذور وتشرب نسغ الأشجار. تتكلم بنبضات ضوء، وتطفئ نفسها كلها معًا إذا اقترب خطر. تخاف الظلام التام.'},
 {k:'herd',n:'راعي الجذور',ty:'ظاهرة / مخلوق',s:ASK('<path d="M0 30h80" stroke="#6E4320" stroke-width="3"/><path d="M6 40q34 24 68 0" fill="#3A2616" opacity=".75"/><circle cx="56" cy="44" r="3" fill="#F2C553"/>'+[10,26,42,58].map(x=>`<path d="M${x} 30q4 8 0 14" stroke="#6E4320" stroke-width="2" fill="none"/>`).join('')),d:'شيء هائل يتحرك تحت الغابة ولم يره أحد كاملًا. كلما مر، انزاحت الجذور فوقه بانتظام: كل صف بعدد ثابت. قانونه ثابت، ومن يفهمه يعبر.'},
 {k:'swarm',n:'سرب البياض',ty:'ظاهرة',s:ASK([...Array(40)].map((_,i)=>`<circle cx="${(8+((i*37)%64)).toFixed(0)}" cy="${(10+((i*23)%40)).toFixed(0)}" r="${1+(i%3)*.6}" fill="#F4F1E8" stroke="#K" stroke-width=".4"/>`).join('')),d:'كائنات دقيقة بيضاء تطير مع الريح وتمتص الأصباغ والحبر من كل سطح تمر عليه. تمحو الخرائط والعلامات، لكنها تكشف ما تحتها من نقوش أقدم.'},
 {k:'gbeet',n:'خنافس الزجاج',ty:'مخلوق صغير',s:ASK('<ellipse cx="40" cy="32" rx="16" ry="12" fill="#2B2B33" stroke="#K" stroke-width="1.5"/><path d="M40 20v24M30 26q10 6 20 0" stroke="#9CC8DC" stroke-width="1.4"/><path d="M26 30l-10-6M26 36l-10 4M54 30l10-6M54 36l10 4" stroke="#K" stroke-width="1.4"/>'),d:'تصقل الزجاج الأسود بأقدامها بحثًا عن الندى، فتترك خطوطًا لامعة. القدماء استخدموا خطوطها لمعرفة اتجاه الشمس.'},
 {k:'saltb',n:'طيور الملح',ty:'مخلوقات طائرة',s:ASK('<path d="M10 30q10-10 20 0q10-10 20 0M40 20q8-8 16 0q8-8 16 0" stroke="#K" stroke-width="1.6" fill="none"/>'),d:'تطير في أسراب فوق الساحل وتبني أعشاشها من الملح المتبلور. تنذر بالمد: تسكت كلها قبل ارتفاعه بقليل.'}];
/* ---------- the stations of delivery 2: two per region ---------- */
const ASC_TW=`<svg viewBox="0 0 360 160"><rect width="360" height="160" fill="#E9D3A3"/><rect y="96" width="360" height="64" fill="#9CC8DC" opacity=".55"/><path d="M0 96h360" stroke="${XK}" stroke-width="1"/><path d="M0 130q60-8 120 0t120 0t120 0" stroke="#3D6E80" stroke-width=".8" fill="none" opacity=".6"/><circle cx="300" cy="44" r="18" fill="#F2C553" opacity=".8"/><path d="M0 150h360v10H0z" fill="#D9C08A"/></svg>`;
const ASC_TREE=`<svg viewBox="0 0 360 200"><rect width="360" height="200" fill="#DCE5C8"/><path d="M150 200q10-80-30-150q40 30 50-40q10 70 50 40q-40 70-30 150z" fill="#6E4320" stroke="${XK}" stroke-width="1.5"/><path d="M60 40q120-60 240 0q-40 30-120 20t-120-20z" fill="#5E8A4E" opacity=".8"/>${['يعقوب','سلمى','حمدان'].map((n,i)=>`<text x="${176+(i-1)*6}" y="${120+i*16}" font-size="9" text-anchor="middle" fill="#F4E9CC" font-family="'Aref Ruqaa',serif">${n}</text>`).join('')}<text x="198" y="96" font-size="9" fill="#F4E9CC" font-family="'Aref Ruqaa',serif" transform="rotate(-20 198 96)">عيسى</text><path d="M0 190q90-10 180 0t180 0" stroke="#4D7A3A" stroke-width="6" fill="none"/></svg>`;
ASTN.push(
 {id:'pz_acur',n:'حيث تعود الأشياء',ch:'shipwright',reg:0,x:52,y:186,story:'على الساحل أشياء جرفتها التيارات من سفن غرقت قبل قرون. التيارات لها اتجاهات ثابتة، فيمكن تتبع كل شيء إلى سفينته.',
  fx:{atlas:{0:3},tr:[0],enc:['twaf','saltb'],mot:'bird',logs:[5]},pic:ASC_TW,mov:'twaf',
  sc:[['mapgirl','«هناك… الجبل في الأفق يتحرك؟»'],['navigator','«ليس جبلًا. لا تشيري إليه، ولا ترفعي صوتك».'],['shipwright','«أنا ما قلت شي!»… ثم بصوت أخفض: «وش هذا؟»'],['navigator','وجد بين الحطام طائرًا نحاسيًا صغيرًا، جناحه مكسور. قلّبه طويلًا ولم يقل شيئًا.']]},
 {id:'pz_ashell',n:'أغنية الأصداف',ch:'navigator',reg:0,x:76,y:262,story:'أصداف تحفظ مقاطع من أغنية قديمة. كل صدفة تحمل ثلاث نغمات، وكل مقطع يبدأ بالنغمة التي انتهى بها الذي قبله.',
  fx:{tr:[1],enc:['shellc']},
  sc:[['navigator','«هذا اللحن… كانت أمي تغنيه على سفينة القبطان. كيف وصل إلى هنا؟»'],['mapgirl','«وفي آخر الصدفة فتاة تضحك. اسمعوا».'],['shipwright','سكت الثلاثة حتى انتهى الصوت.']]},
 {id:'pz_aroot',n:'ممرات راعي الجذور',ch:'shipwright',reg:1,x:104,y:108,story:'الجذور فوق الأرض تنزاح كل لحظة، وتنزاح كل الصفوف بعدد ثابت من الخانات. شيء ضخم يتحرك تحتها. اعبر من الضفة إلى الضفة.',
  fx:{atlas:{1:3},tr:[2],enc:['herd','lant']},
  sc:[['shipwright','«الأرض تتحرك تحتنا!»'],['navigator','«لا تخف. هو ما يدري إننا هنا… وهذا أخطر وأحسن في نفس الوقت».'],['mapgirl','«وجدت مخيمًا. أربعة أماكن نوم… وواحد بعيد عن البقية».']]},
 {id:'pz_aring',n:'شجرة الأسماء',ch:'mapgirl',reg:1,x:166,y:146,story:'شجرة عملاقة حلقاتها سجلّ لكل سنة مرت على الغابة: سنة ممطرة حلقتها عريضة، وسنة جافة حلقتها رفيعة. أخشاب المخيم قُطعت من أشجار حولها؛ اعرف متى بُني كل كوخ.',
  fx:{tr:[3]},pic:ASC_TREE,
  sc:[['mapgirl','«أربعة أسماء… ومكان فارغ تحتها، كأنه ينتظر اسمًا خامسًا».'],['shipwright','«احفري اسمك. أنتِ الرسامة».'],['mapgirl','«لا. الشجرة تحفظ ما يكفي». وأغلقت دفترها.']]},
 {id:'pz_ashade',n:'ساعة الظل',ch:'mapgirl',reg:2,x:108,y:304,story:'أعمدة الزجاج الأسود تلقي ظلالًا تتحرك مع الشمس. مدخل النفق المدفون لا يكشفه إلا ظلٌّ في ساعات محددة.',
  fx:{atlas:{2:3},tr:[4],enc:['gbeet']},
  sc:[['mapgirl','«ليست بحيرة! زجاج… كل الخرائط القديمة غلط».'],['navigator','«ليست غلطًا. هي صحيحة في الساعة التي رسموها فيها».'],['mapgirl','«هذا أسوأ!»… وضحك الملاح لأول مرة منذ أيام.']]},
 {id:'pz_aswarm',n:'سرب البياض',ch:'navigator',reg:2,x:168,y:340,story:'سرب أبيض يمحو كل ما يمر عليه طبقة بعد طبقة. تحت علامات البعثة نقوش أقدم. وجّه السرب ليكشف النقوش القديمة دون أن يمحو آثار البعثة.',
  fx:{tr:[5],enc:['swarm']},
  sc:[['shipwright','«قطعة زجاج واحدة تكفي لعدسة السفينة كلها…»'],['navigator','«الاحترام قبل الاستخراج. هكذا كتب الملوك».'],['shipwright','«الملوك ما كان عندهم سفينة تحتاج عدسة!» لكنه أعاد القطعة إلى مكانها.']]});
/* ---------- extended progress: atlas, traces, encyclopedia, motifs ---------- */
{const _aw=aWin;aWin=function(api,id,msg){const a=aState(),s=ASTN.find(x=>x.id===id);a.tr=a.tr||[];a.enc=a.enc||[];a.mot=a.mot||[];if(s&&!a.done[id]){const F=s.fx;(F.tr||[]).forEach(k=>{if(!a.tr.includes(k))a.tr.push(k)});(F.enc||[]).forEach(k=>{if(!a.enc.includes(k))a.enc.push(k)});if(F.mot&&!a.mot.includes(F.mot))a.mot.push(F.mot)}return _aw(api,id,msg)}}
function aTraces(){const a=aState(),tr=a.tr||[];zModal(`<h3 class="xvh">آثار بعثة الجذر</h3><p class="zwhy">أربعة أشخاص وصلوا قبلنا. لم نقابلهم، لكنهم تركوا أشياء.</p><div class="atrm">${ATRM.map((m,i)=>{const any=ATR.some((t,k)=>t.m===i&&tr.includes(k));return`<div class="atrp ${any?'':'no'}"><b>${any?m.n:'؟'}</b><small>${any?m.r:''}</small>${any?`<p><i>الحلم:</i> ${m.dr}</p><p><i>الخوف:</i> ${m.fe}</p>`:''}</div>`}).join('')}</div><ol class="atrl">${ATR.map((t,k)=>tr.includes(k)?`<li>${t.t}</li>`:'').join('')}</ol>`,270)}
function aEnc(){const a=aState(),en=a.enc||[];zModal(`<h3 class="xvh">موسوعة أَثْرَان</h3><div class="zenc">${AENC.map(e=>{const s=en.includes(e.k);return`<div class="zcr ${s?'':'no'}"><i>${s?e.s:''}</i><b>${s?e.n:'؟'}</b><small>${s?`<em>${e.ty}</em> — ${e.d}`:'لم يُرصد بعد'}</small></div>`}).join('')}</div>`,280)}
/* cinematic panel on top of a scene: static art as an image, the moving creature as a separate layer */
{const _sc=aScene;aScene=function(i){const s=ASTN[i];if(!s.pic)return _sc(i);_sc(i);const m=document.querySelector('.xvaultm:last-child .xpin');if(!m)return;const d=document.createElement('div');d.className='apic';d.innerHTML=`<img alt="" src="${xImg('apic'+i,360,s.pic.includes('200')?200:160,s.pic.replace(/^<svg[^>]*>|<\/svg>$/g,''),'xMidYMid slice')}">${s.mov?`<div class="apicm">${AENC.find(e=>e.k===s.mov).s}</div>`:''}`;m.insertBefore(d,m.children[1]||null)}}
/* hub: road row for the palace stations, seals on the map for region stations, more buttons */
aHubHTML=function(){const a=aState(),open=aOpen();
 const seal=(s,i)=>{const st=!open||i>a.prog?'lock':a.done[s.id]?'done':'cur';return[st,`<i>${xSeal(st,i+1)}</i><span>${s.n}</span>${a.stars[s.id]?`<em class="pst">${pStarSVG(a.stars[s.id])}</em>`:''}`]};
 const road=ASTN.map((s,i)=>s.reg!=null?'':(([st,h])=>`<button class="zreg areg ${st}" data-as="${i}">${h}</button>`)(seal(s,i))).filter(Boolean).join('<b class="aroad"></b>');
 const pins=ASTN.map((s,i)=>s.reg==null?'':(([st,h])=>`<button class="zreg amst ${st}" data-as="${i}" style="left:${s.x/3.6}%;top:${s.y/4.3}%">${h}</button>`)(seal(s,i))).join('');
 return`<section class="xhub ahub"><div class="xpaper">${xPaperSVG(360,720,171,{hole:1})}<div class="xpin"><div class="xtitle">${XRIB}<b class="zt">أطلس المجهول</b></div>
  <p class="asub">قارة أَثْرَان، كما نعرفها حتى الآن</p><div class="aroadw">${road}</div>
  <div class="xmapw amapw"><img class="xmap" alt="" src="${xImg('amap',360,430,aMapArt(),'xMidYMid meet')}"><svg class="xmapo" viewBox="0 0 360 430" font-family="'Aref Ruqaa',Tajawal,serif">${open?aAtlasOverlay(a):''}</svg>${AREG.map((g,i)=>`<button class="amreg" data-ar="${i}" style="left:${g.x/3.6}%;top:${g.y/4.3}%;width:${g.rx*2/3.6}%;height:${g.ry*2/4.3}%" aria-label="${(a.atlas[i]||0)?g.n:'منطقة مجهولة'}"></button>`).join('')}${open?pins:''}${open?'':'<div class="pveil">يُفتح الأطلس بعد القلب الأخير في القصر</div>'}</div>
  <div class="alegend">${['','rum','seen','disc'].map((c,k)=>`<span><i class="${c}"></i>${ASTAT[k]}</span>`).join('')}</div>
  <div class="abtns"><button class="xvault" id="alogs">سجل البعثات <b>${XAR(a.logs.length)}</b>/${XAR(AEXP.length)}</button><button class="xvault" id="atr">آثار بعثة الجذر <b>${XAR((a.tr||[]).length)}</b></button><button class="xvault" id="aenc">الموسوعة <b>${XAR((a.enc||[]).length)}</b>/${XAR(AENC.length)}</button></div>
  <div class="xfoot"><span>المحطة <b>${XAR(Math.min(a.prog+1,ASTN.length))}</b> من ${XAR(ASTN.length)}</span><span>${(a.mot||[]).includes('bird')?'<svg class="amot" viewBox="0 0 30 20"><path d="M4 12q6-8 14-4l8-4-4 7q-2 7-12 5z" fill="url(#xGold)" stroke="#3A2616" stroke-width="1"/><circle cx="20" cy="9" r="1" fill="#3A2616"/></svg> الطائر النحاسي':''}</span></div></div></div></section>`};
{const _tb=txBind;txBind=function(){_tb();const v=$('#v-puz');if(!v)return;const a=v.querySelector('#atr');if(a)a.onclick=aTraces;const e=v.querySelector('#aenc');if(e)e.onclick=aEnc}}

/* ================= coast 1: حيث تعود الأشياء — trace drift currents back to the wreck (and spot the one that never came back) ================= */
const ACU_LV=[[5,5,2,0],[5,5,3,0],[6,5,3,0],[6,6,3,1],[7,6,4,1],[7,6,4,1],[8,7,4,1],[8,7,5,1]];
const ACU_OBJ=[['جرة','M8 4h8l-1 3q5 3 5 9t-8 6t-8-6t5-9z'],['صندوق','M3 8h18v12H3zM3 8l3-4h12l3 4M12 8v12'],['مرساة','M12 3v18M7 7h10M4 14q2 7 8 7t8-7'],['جرس','M12 3q7 0 7 10v4H5v-4q0-10 7-10zM10 20h4'],['قارورة','M10 2h4v5q4 2 4 7v8H6v-8q0-5 4-7z']];
function acuMake(lv){const[W,H,ns,lost]=ACU_LV[lv-1];for(let t=0;t<500;t++){const g=[...Array(H)].map((_,y)=>[...Array(W)].map((_,x)=>{const r=Math.random();return r<.55?0:r<.78?1:2}));
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(y===0&&g[y][x]===1)g[y][x]=0;if(y===H-1&&g[y][x]===2)g[y][x]=0;if(g[y][x]===1&&y>0&&g[y-1][x]===2)g[y][x]=0}
  const rows=shuffle([...Array(H).keys()]).slice(0,ns).sort((a,b)=>a-b),paths=[];let bad=false;
  for(const r of rows){let x=W-1,y=r;const p=[];const seen=new Set();while(x>=0){const k=y*W+x;if(seen.has(k)){bad=true;break}seen.add(k);p.push(k);const d=g[y][x];if(d===0)x--;else if(d===1)y--;else y++}if(bad)break;paths.push({p,land:y})}
  if(bad)continue;let wh=-1,li=-1;if(lost){li=rnd(ns);const other=new Set(paths.filter((_,i)=>i!==li).flatMap(q=>q.p));const cand=paths[li].p.filter((k,j)=>j>=2&&!other.has(k));if(!cand.length)continue;wh=pick(cand);const j=paths[li].p.indexOf(wh);paths[li].p=paths[li].p.slice(0,j+1);paths[li].land=-1}
  const lands=paths.filter(q=>q.land>=0).map(q=>q.land);if(new Set(lands).size!==lands.length)continue;if(paths.every(q=>q.p.length<=W))continue;
  const objs=shuffle([...Array(ACU_OBJ.length).keys()]).slice(0,lands.length);const ships=shuffle(AAR_SHIP.slice()).slice(0,ns);
  const ans=paths.map((q,i)=>q.land<0?-2:lands.indexOf(q.land));return{W,H,g,rows,paths,wh,lost:!!lost,ships,objs,lands,ans}}
  // Keep the requested board size, fleet size and lost-ship rule if random routing fails.
  // The safe layout is deterministic and never silently substitutes a lower level.
  const g=Array.from({length:H},()=>Array(W).fill(0)),rows=[...Array(H).keys()].slice(0,ns),paths=[];
  let wh=-1,li=-1;
  for(let i=0;i<rows.length;i++){const r=rows[i],p=Array.from({length:W},(_,x)=>r*W+(W-1-x));
    if(lost&&i===rows.length-1){li=i;const j=Math.max(2,Math.floor(W/2));wh=p[j];paths.push({p:p.slice(0,j+1),land:-1});}
    else paths.push({p,land:r});
  }
  const lands=paths.filter(q=>q.land>=0).map(q=>q.land),objs=shuffle([...Array(ACU_OBJ.length).keys()]).slice(0,lands.length),ships=shuffle(AAR_SHIP.slice()).slice(0,ns),ans=paths.map(q=>q.land<0?-2:lands.indexOf(q.land));
  return{W,H,g,rows,paths,wh,lost:!!lost,ships,objs,lands,ans,_fallback:true,_requested:lv,_layout:'straight-currents'};
}

Object.assign(AN,{ship:['سفينة واحدة','سفينتان','سفن','سفينة']});

/* ================= coast 2: أغنية الأصداف — assemble overlapping fragments of a song that reads the same both ways ================= */
const ASH_LV=[[7,0],[7,0],[9,0],[9,1],[11,1],[11,1],[13,1],[13,1]];
const ASH_ST=[0,2,3,5,7,8,10],ashF=n=>262*2**(ASH_ST[n]/12);
function ashMake(lv){const[L,miss]=ASH_LV[lv-1],F=(L-1)/2;for(let t=0;t<600;t++){const half=[rnd(7)];while(half.length<(L+1)/2){let v;do v=rnd(7);while(v===half[half.length-1]);half.push(v)}
  const mel=half.concat(half.slice(0,-1).reverse());const fr=[...Array(F)].map((_,j)=>mel.slice(2*j,2*j+3));let mi=-1;
  if(miss){const ok=[...Array(F).keys()].filter(j=>j>0&&j<F-1&&2*j+1!==(L-1)/2);if(!ok.length)continue;mi=pick(ok)}
  const pres=[...Array(F).keys()].filter(j=>j!==mi),slots=[...Array(F).keys()].filter(j=>j!==mi);const mels=new Set();
  for(const pm of aPerms(pres.length)){const arr=Array(F).fill(null);slots.forEach((s,k)=>arr[s]=fr[pres[pm[k]]]);let good=true;
    for(let j=0;j<F-1&&good;j++)if(arr[j]&&arr[j+1]&&arr[j][2]!==arr[j+1][0])good=false;if(!good)continue;
    const m=Array(L).fill(-1);arr.forEach((f,j)=>{if(f)f.forEach((v,q)=>m[2*j+q]=v)});if(mi>=0){m[2*mi]=arr[mi-1][2];m[2*mi+2]=arr[mi+1][0]}
    for(let q=0;q<L&&good;q++)if(m[q]>=0&&m[L-1-q]>=0&&m[q]!==m[L-1-q])good=false;if(good)mels.add(m.join())}
  if(mels.size!==1)continue;return{L,F,mel,fr,mi,order:shuffle(pres.slice())}}
  // Deterministic witness songs keep the selected song length and missing-shell rule.
  const witness= L===7?[0,3,4,6]:L===9?(miss?[4,1,4,1,6]:[3,2,3,2,3]):L===11?[5,1,5,0,1,4]:[3,5,4,5,2,1,5];
  const mel=witness.concat(witness.slice(0,-1).reverse()),fr=[...Array(F)].map((_,j)=>mel.slice(2*j,2*j+3)),mi=miss?1:-1,pres=[...Array(F).keys()].filter(j=>j!==mi);
  return{L,F,mel,fr,mi,order:shuffle(pres.slice()),_fallback:true,_requested:lv,_layout:'unique-palindrome-witness'};
}


/* ================= forest 1: ممرات راعي الجذور — cross rows of roots that shift by fixed amounts ================= */
const ARO_LV=[[6,3,[1,-1]],[6,4,[1,-1]],[7,4,[1,-1,0]],[7,5,[1,-1,0,2]],[8,5,[1,-1,2,-2]],[8,6,[1,-1,2,-2,0]],[8,6,[1,-1,2,-2]],[9,7,[1,-1,2,-2,0]]];
function artPass(P,r,c,t){if(r>=P.H||r<0)return true;const W=P.W;return P.pat[r][(((c-P.sp[r]*t)%W)+W)%W]===1}
function artSolve(P,r0=P.H,c0=P.c0,t0=0){const W=P.W,key=(r,c,t)=>(r*W+c)*W+t%W,seen=new Map([[key(r0,c0,t0),null]]);let q=[[r0,c0,t0]];
  while(q.length){const nq=[];for(const[r,c,t]of q){for(const[a,dr,dc]of[['u',-1,0],['l',0,-1],['r',0,1],['w',0,0]]){let nr=r+dr,nc=c+dc;if(nc<0||nc>=W)continue;
    if(nr<0){const o=[a];let k=key(r,c,t);while(seen.get(k)){o.unshift(seen.get(k)[1]);k=seen.get(k)[0]}return o}
    if(!artPass(P,nr,nc,t))continue;if(nr<P.H)nc+=P.sp[nr];if(nc<0||nc>=W)continue;const k=key(nr,nc,t+1);if(seen.has(k))continue;seen.set(k,[key(r,c,t),a]);nq.push([nr,nc,t+1])}}q=nq;if(q.length&&q[0][2]>60)break}return null}
function artPreview(P,r,c,t,a){const d={u:[-1,0],l:[0,-1],r:[0,1],w:[0,0]}[a];if(!d)return{valid:false,reason:'unknown'};const nr=r+d[0],nc0=c+d[1];if(nc0<0||nc0>=P.W)return{valid:false,reason:'edge',from:[r,c],action:a};if(nr<0)return{valid:true,complete:true,from:[r,c],to:[nr,nc0],turns:t+1,carried:0};if(!artPass(P,nr,nc0,t))return{valid:false,reason:'no-root',from:[r,c],to:[nr,nc0],turns:t};const carried=nr<P.H?P.sp[nr]:0,nc=nc0+carried;if(nc<0||nc>=P.W)return{valid:true,complete:false,safe:false,reason:'carried-off',from:[r,c],before:[nr,nc0],to:[nr,nc],carried,turns:t+1};return{valid:true,complete:false,safe:true,reason:'safe',from:[r,c],before:[nr,nc0],to:[nr,nc],carried,turns:t+1}}
function artMake(lv){const[W,H,sps]=ARO_LV[lv-1];let best=null;for(let t=0;t<400;t++){const pat=[...Array(H)].map(()=>{let p;do p=[...Array(W)].map(()=>Math.random()<.45?1:0);while(p.reduce((s,v)=>s+v,0)<2||p.every(v=>v));return p});
  const sp=[...Array(H)].map(()=>pick(sps));const P={W,H,pat,sp,c0:Math.floor(W/2)};const s=artSolve(P);if(!s)continue;P.sol=s;P.min=s.length;const need=H+1+(lv>=3?1:0)+(lv>=6?1:0);if(P.min>=need)return P;if(!best||P.min>best.min)best=P}return best||artMake(Math.max(1,lv-1))}


/* ================= forest 2: شجرة الأسماء — cross-date camp beams against the great tree's rings ================= */
const ARG_LV=[[24,2,7,0],[24,2,6,0],[30,3,6,0],[30,3,6,0],[36,3,6,1],[36,4,5,1],[40,4,5,1],[40,4,5,1]];
function argMake(lv){const[N,K,Ls,dmg]=ARG_LV[lv-1],y0=400-N;for(let t=0;t<400;t++){const m=[];let v=2;for(let i=0;i<N;i++){v=clamp(v+pick([-1,0,1,1,-1,2,-2]),1,4);m.push(v)}
  const ends=[],S=[];let fail=false;for(let k=0;k<K;k++){let e,tries=0;do{e=Math.max(Ls-1,N-12)+rnd(Math.min(12,N-Ls+1));tries++}while(ends.some(x=>Math.abs(x-e)<2)&&tries<50);ends.push(e);const seg=m.slice(e-Ls+1,e+1);const dm=dmg?rnd(Ls):-1;
    const s=seg.map((x,i)=>i===dm?0:x);const hits=[...Array(N-Ls+1).keys()].filter(o=>s.every((x,i)=>!x||x===m[o+i]));if(hits.length!==1){fail=true;break}S.push({s,end:e})}
  if(fail)continue;return{N,K,Ls,y0,m,S}}return argMake(Math.max(1,lv-1))}
function argScore(P,k,end){const s=P.S[k].s,start=end-P.Ls+1;if(start<0||end>=P.N)return{matched:0,total:s.filter(v=>v!==0).length,valid:false};let matched=0,total=0;for(let i=0;i<s.length;i++){if(!s[i])continue;total++;if(s[i]===P.m[start+i])matched++}return{matched,total,valid:matched===total}}
function argCandidates(P,k){const out=[];for(let end=P.Ls-1;end<P.N;end++)if(argScore(P,k,end).valid)out.push(end);return out}

Object.assign(AN,{beam:['خشبة واحدة','خشبتان','أخشاب','خشبة']});

/* ================= desert 1: ساعة الظل — find the one cell the shadows agree on ================= */
const ASD_H=[{h:8,d:[-1,0],k:2},{h:10,d:[-1,0],k:1},{h:12,d:[0,-1],k:.5},{h:14,d:[1,0],k:1},{h:16,d:[1,0],k:2}];
const ASD_LV=[[5,2,2,1],[5,2,2,1],[6,3,2,1],[6,3,2,1],[7,3,3,1],[7,4,3,0],[8,4,3,0],[8,4,3,0]];
function asdShade(P,hi){const H_=ASD_H[hi],s=new Set();P.pil.forEach(([x,y,h])=>{const L=Math.max(1,Math.round(h*H_.k));for(let i=1;i<=L;i++){const a=x+H_.d[0]*i,b=y+H_.d[1]*i;if(a<0||b<0||a>=P.n||b>=P.n)break;s.add(b*P.n+a)}});return s}
function asdMake(lv){const[n,np,nh,prev]=ASD_LV[lv-1];for(let t=0;t<600;t++){const pil=[];while(pil.length<np){const x=rnd(n),y=rnd(n);if(!pil.some(p=>Math.abs(p[0]-x)+Math.abs(p[1]-y)<2))pil.push([x,y,1+rnd(3)])}const P={n,pil,prev};
  const hs=shuffle([0,1,2,3,4]).slice(0,nh).sort((a,b)=>a-b),want=hs.map((_,i)=>nh===3&&i===1?0:1);const sh=hs.map(h=>asdShade(P,h));const isP=k=>pil.some(p=>p[1]*n+p[0]===k);
  const cells=[...Array(n*n).keys()].filter(k=>!isP(k)&&hs.every((_,i)=>sh[i].has(k)===!!want[i]));if(cells.length!==1)continue;Object.assign(P,{hs,want,ans:cells[0]});return P}return asdMake(Math.max(1,lv-1))}
function asdCandidateCells(P,hours){if(!hours.length)return[];const shadows=hours.map(h=>asdShade(P,h));return[...Array(P.n*P.n).keys()].filter(k=>!P.pil.some(([x,y])=>y*P.n+x===k)&&hours.every(h=>{const i=P.hs.indexOf(h);if(i<0)return true;return shadows[hours.indexOf(h)].has(k)===!!P.want[i]}))}

const ASW_LV=[[4,4,1],[4,4,1],[4,5,2],[5,5,2],[5,5,2],[5,6,2],[6,6,2],[6,6,3]];
function aswMake(lv){const[R,C,mp]=ASW_LV[lv-1];for(let t=0;t<400;t++){const rp=[...Array(R)].map(()=>rnd(mp+1)),cp=[...Array(C)].map(()=>rnd(mp+1)),v=[],ty=[];
  for(let i=0;i<R;i++)for(let j=0;j<C;j++){const s=rp[i]+cp[j],r=Math.random();if(s>=1&&r<.3){ty.push(1);v.push(Math.max(1,s-(Math.random()<.4?1:0)))}else if(r<.52){ty.push(2);v.push(s+1+(Math.random()<.3?1:0))}else{ty.push(0);v.push(rnd(2*mp+2))}}
  if(ty.filter(x=>x===1).length<2||ty.filter(x=>x===2).length<2)continue;const ok=(a,b)=>v.every((x,k)=>{const s=x-a[(k/C)|0]-b[k%C];return ty[k]===1?s<=0:ty[k]===2?s>=1:true});
  if(ok(rp.map(()=>mp),cp.map(()=>mp))||ok(rp.map(()=>0),cp.map(()=>0)))continue;return{R,C,mp,v,ty,rp,cp}}return aswMake(Math.max(1,lv-1))}
function aswAudit(P,rp,cp){let revealed=0,gold=0,broken=0,mission=0;for(let k=0;k<P.v.length;k++){const row=(k/P.C)|0,col=k%P.C,left=Math.max(0,P.v[k]-rp[row]-cp[col]);if(P.ty[k]===1){gold++;if(left===0)revealed++}else if(P.ty[k]===2){mission++;if(left<1)broken++}}const rowOver=rp.filter(v=>v>P.mp).length,colOver=cp.filter(v=>v>P.mp).length;return{revealed,gold,broken,mission,rowOver,colOver,ok:revealed===gold&&broken===0&&rowOver===0&&colOver===0}}

Object.assign(AN,{pass:['مرورًا واحدًا','مرورين','مرات','مرة']});

Object.assign(I,{});
const XMAPS={"drag":{"top":"legacy/art/embedded-drag-top.webp","mid":"legacy/art/embedded-drag-mid.webp","bot":"legacy/art/embedded-drag-bot.webp","dims":[720,244,587,391]},"skull":{"top":"legacy/art/embedded-skull-top.webp","mid":"legacy/art/embedded-skull-mid.webp","bot":"legacy/art/embedded-skull-bot.webp","dims":[720,253,833,402]},"sheet":{"top":"legacy/art/embedded-sheet-top.webp","mid":"legacy/art/embedded-sheet-mid.webp","bot":"legacy/art/embedded-sheet-bot.webp","dims":[640,111,1003,124]}};
/* ================= v43: الورقة الجديدة — خريطة مرسومة خلفية + لفافة أو ورقة عريضة فوقها ================= */
const xm3Bg=k=>{const m=XMAPS[k];return`<img class="t" alt="" src="${m.top}"><img class="m" alt="" src="${m.mid}"><img class="b" alt="" src="${m.bot}">`};
const xm3Ov=()=>{const w=XMAPS.sheet;return`<div class="xm3w"><img class="t" alt="" src="${w.top}"><img class="bd" alt="" src="${w.mid}"><img class="b" alt="" src="${w.bot}"></div>`};
xSheet=(inner,h=520,seed=3,o={})=>`<div class="xpaper xsheet xm3 wide"><div class="xm3bg">${xm3Bg('drag')}</div>${xm3Ov()}<div class="xpin">${inner}</div></div>`;
/* keep the map undistorted: crop the middle band when the sheet is short, stretch it a little when it is long */
function xm3Fit(sh){const bg=sh.querySelector('.xm3bg');if(!bg)return;const m=XMAPS[bg.dataset.k||'drag'],R=sh.getBoundingClientRect();if(!R.width)return;const nat=R.width*m.dims[2]/m.dims[0],need=R.height-R.width*(m.dims[1]+m.dims[3])/m.dims[0];bg.querySelector('.m').style.objectFit=need<nat?'cover':'fill'}
/* choose the scroll when the puzzle still fits comfortably inside it, otherwise the wide sheet */
function xm3Choose(sh){sh.classList.remove('scr');sh.classList.add('wide');xm3Fit(sh)}
const XM3RO=window.ResizeObserver?new ResizeObserver(es=>es.forEach(e=>xm3Fit(e.target))):null;
function xm3Mount(root,id){root.querySelectorAll('.xsheet.xm3').forEach(sh=>{if(id&&/^pz_y/.test(id)){const bg=sh.querySelector('.xm3bg');bg.dataset.k='skull';bg.innerHTML=xm3Bg('skull')}xm3Choose(sh);if(XM3RO)XM3RO.observe(sh)})}
{const _pp=pzPlay;pzPlay=function(id,build){return _pp(id,api=>{const r=build(api);try{xm3Mount(api.body,id)}catch(e){}return r})}}
/* restart redraws the body: re-mount after any later re-render too */
{const MO=window.MutationObserver?new MutationObserver(ms=>{for(const m of ms)m.addedNodes.forEach(n=>{if(n.nodeType===1&&n.classList&&n.classList.contains('xm3')&&!n.dataset.m3){n.dataset.m3=1;let id='';try{id=RUN&&RUN.queue?RUN.queue[RUN.pos]:''}catch(e){}xm3Mount(n.parentElement||n,id)}})}):null;if(MO){const st=document.getElementById('stage');if(st)MO.observe(st,{childList:true,subtree:true})}}
/* ================= v44: خريطتا القصر والأطلس — رسومات وحركة ================= */
/* ---------- palace: a small room drawing under each wing, candles, a patrolling guard, the team marker ---------- */
const PROOM=(()=>{const c=PBL,L=`fill="none" stroke="${c}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"`;return[
 `<path d="M6 34V16q14-14 28 0v18M12 34V20q8-8 16 0v14M4 34h32" ${L}/>`,
 `<path d="M10 34V22h6v12M24 34V22h6v12M13 22v-6a3 3 0 1 1 0-1M27 22v-6a3 3 0 1 1 0-1" ${L}/><circle cx="13" cy="12" r="3" ${L}/><circle cx="27" cy="12" r="3" ${L}/>`,
 `<path d="M12 36V10l8-6 8 6v26z" ${L}/><circle cx="20" cy="18" r="5" ${L}/><path d="M20 18v-3M20 18h2" ${L}/>`,
 `<path d="M10 22q0-14 10-14t10 14v8H10zM14 22h12M20 8v-4" ${L}/>`,
 `<path d="M4 34h32M6 34V8h28v26M6 16h28M6 25h28" ${L}/>${[9,13,17,22,27].map(x=>`<path d="M${x} 15V10M${x+1} 24v-6" ${L}/>`).join('')}`,
 `<path d="M8 34V10q6-6 12 0v24M22 34V12q5-5 10 0v22" ${L}/><path d="M11 14l6 8M25 16l4 6" ${L}/>`,
 `<path d="M20 36V20M20 22q-10-2-10-10q8 0 10 8q2-10 10-10q0 10-10 12" ${L}/><path d="M6 36q4-6 8 0M26 36q4-6 8 0" ${L}/>`,
 `<path d="M8 28l4-14 8 8 8-8 4 14z" ${L}/><path d="M8 32h24" ${L}/>`,
 `<path d="M20 6l12 4v10q0 10-12 14Q8 30 8 20V10z" ${L}/><path d="M12 30l16-20M28 30L12 10" ${L}/>`,
 `<path d="M6 8h28v26H6z" ${L}/>${[11,16,21,26,31].map(x=>`<path d="M${x} 8v26" ${L}/>`).join('')}`,
 `<path d="M8 30l18-14 4 6-18 12zM14 26l-4 10M18 24l6 12M26 16l6-6" ${L}/><circle cx="30" cy="8" r="2" ${L}/>`,
 `<circle cx="20" cy="20" r="8" ${L}/><circle cx="20" cy="20" r="3" ${L}/>${[0,1,2,3,4,5,6,7].map(k=>{const a=k*Math.PI/4;return`<path d="M${(20+8*Math.cos(a)).toFixed(1)} ${(20+8*Math.sin(a)).toFixed(1)}L${(20+12*Math.cos(a)).toFixed(1)} ${(20+12*Math.sin(a)).toFixed(1)}" ${L}/>`}).join('')}`,
 `<path d="M6 6h28v28H6zM6 16h18v8M16 6v10M34 24H24v10M16 34v-6" ${L}/>`,
 `<path d="M8 34V16q12-10 24 0v18zM14 20h12M14 26h12" ${L}/>`,
 `<path d="M4 16q4-4 8 0t8 0 8 0 8 0M4 24q4-4 8 0t8 0 8 0 8 0M8 34h24M12 34v-6M28 34v-6" ${L}/>`,
 `<path d="M10 34V20q0-10 10-10t10 10v14M14 20h12M8 34h24" ${L}/>${[0,1,2].map(k=>`<ellipse cx="${13+k*7}" cy="30" rx="3" ry="2" ${L}/>`).join('')}`,
 `<path d="M6 26q4-14 16-14q8 0 12 6l-6 2 4 6q-8 2-12-2q-4 6-14 2z" ${L}/><circle cx="26" cy="16" r="1" fill="${c}"/>`,
 `<path d="M12 34V14l8-8 8 8v20M8 34h24M16 14h8M14 22h12" ${L}/>`,
 `<path d="M20 34L8 18l6-8h12l6 8z" ${L}/><path d="M8 18h24M14 10l6 24 6-24" ${L}/>`]})();
{const _h=pHubHTML;pHubHTML=function(){let h=_h();const a=pState(),open=pOpen();if(!open)return h;
  const rooms=PW.map((w,i)=>`<g transform="translate(${w.x-28} ${w.y-34}) scale(1.4)" opacity="${i<=a.prog?.85:.3}">${PROOM[i]||''}</g>`).join('');
  const cur=PW[Math.min(a.prog,PW.length-1)];
  const fx=`<div class="pfx"><i class="pcand" style="left:13%;top:68%"></i><i class="pcand" style="left:85%;top:68%"></i><i class="pcand" style="left:13%;top:44%"></i><i class="pcand" style="left:85%;top:44%"></i><i class="pcand" style="left:30%;top:16%"></i><i class="pcand" style="left:70%;top:16%"></i>
   <div class="pguard"><svg viewBox="0 0 20 30"><circle cx="10" cy="6" r="4" fill="#2D4A7A"/><path d="M4 28V14q0-4 6-4t6 4v14z" fill="#2D4A7A"/><path d="M17 4v24" stroke="#B8902E" stroke-width="1.6"/></svg></div>
   ${a.prog<PW.length?`<div class="pteam" style="left:${cur.x/3.6}%;top:${cur.y/4.8}%"><svg viewBox="0 0 24 30"><path d="M12 29q-10-12-10-18a10 10 0 0 1 20 0q0 6-10 18z" fill="#9B2B1F" stroke="#3A2616" stroke-width="1.2"/><circle cx="12" cy="11" r="4" fill="#F4E9CC"/></svg></div>`:''}</div>`;
  return h.replace('<svg class="xmapo" viewBox="0 0 360 480">',`<svg class="xmapo" viewBox="0 0 360 480"><g class="prooms">${rooms}</g>`).replace(/(<div class="xmapw zmapw">)/,'$1'+fx)}}

/* ---------- atlas: terrain drawn as regions are discovered, routes between solved stations, fog, the wanderer, the ship, Layan's notes ---------- */
const ATER=[
 (g,s)=>`${[0,1,2].map(k=>`<path d="M${g.x-12+k*10} ${g.y+18+k*8}q4-6 8 0" fill="none" stroke="#3A2616" stroke-width="1"/>`).join('')}<path d="M${g.x-6} ${g.y-30}l10 6-2 8h-10z" fill="#6E4320" opacity=".8"/>`,
 (g)=>[[-30,-6],[-16,-18],[0,-10],[16,-20],[30,-4],[-22,10],[8,8],[24,14]].map(([dx,dy])=>`<path d="M${g.x+dx} ${g.y+dy+10}v-6" stroke="#3A2616" stroke-width="1.2"/><circle cx="${g.x+dx}" cy="${g.y+dy}" r="7" fill="#4D7A3A" stroke="#2E4D22" stroke-width=".8"/>`).join(''),
 (g)=>[[-32,4],[-10,-12],[14,6],[30,-8]].map(([dx,dy])=>`<path d="M${g.x+dx-14} ${g.y+dy+8}l10-14 6 6 4-4 8 12z" fill="#2B2B33" stroke="#9CC8DC" stroke-width=".7"/>`).join(''),
 (g)=>[[-34,6],[-14,-4],[6,4],[26,-6]].map(([dx,dy])=>`<path d="M${g.x+dx-12} ${g.y+dy+10}l12-20 12 20z" fill="#B3A3C9" stroke="#3A2616" stroke-width=".9"/><path d="M${g.x+dx-4} ${g.y+dy-4}l4-6 4 6" fill="#F4E9CC"/>`).join(''),
 (g)=>`${[[-22,8],[16,-10]].map(([dx,dy])=>`<path d="M${g.x+dx-18} ${g.y+dy+6}q18-26 36 0z" fill="#7FA34F" stroke="#3A2616" stroke-width="1"/><path d="M${g.x+dx-6} ${g.y+dy-6}l-2-6M${g.x+dx+4} ${g.y+dy-8}l2-6" stroke="#4D7A3A" stroke-width="1.4"/>`).join('')}`,
 (g)=>[[-18,-10],[10,4],[-6,16]].map(([dx,dy])=>`<path d="M${g.x+dx-14} ${g.y+dy}q4-10 12-6q6-8 14 0q8 0 6 6z" fill="#F4F6F6" stroke="#5E7F8E" stroke-width=".9"/>`).join(''),
 (g)=>[[-20,0],[0,-12],[18,6],[-4,16]].map(([dx,dy])=>`<path d="M${g.x+dx-3} ${g.y+dy+10}v-16h6v16z" fill="#8A6F5A" stroke="#3A2616" stroke-width=".8"/><circle cx="${g.x+dx}" cy="${g.y+dy-8}" r="1.6" fill="#F2C553"/>`).join(''),
 (g)=>`${[0,1,2].map(k=>`<path d="M${g.x-40+k*10} ${g.y-6+k*8}q10-6 20 0t20 0" fill="none" stroke="#F4E9CC" stroke-width="1.2"/>`).join('')}<path d="M${g.x+8} ${g.y+4}q12-10 24 0q-12 6-24 0z" fill="#9CC8DC" stroke="#F4E9CC" stroke-width=".8"/>`,
 (g)=>`<circle cx="${g.x}" cy="${g.y}" r="10" fill="#F2C553" stroke="#3A2616" stroke-width="1"/>`];
const ANOTE=['«الساحل أطول مما رسمه أي أحد. وكل مد يغيّر مكانه قليلًا».','«الأشجار هنا أعلى من الصواري. رسمتها أقصر حتى تدخل الصفحة… وهذا كذب صغير».','«ليست بحيرة. كتبت الكلمة الصحيحة، وتركت الخطأ القديم مشطوبًا حتى نتذكر».','«الصوت هنا يرجع بعد وقت. ما أعرف كيف أرسم الوقت».','«التلال تتنفس».','«بحر فوق الأرض. سأرسمه بالرصاص فقط».','«الأشجار ميتة، والضوء في داخلها حي».','«لا شاطئ آخر في الأفق. تركت الطرف مفتوحًا».','«هذا المكان لا أريد أن أرسمه».'];
{const _ov=aAtlasOverlay;aAtlasOverlay=function(a){const base=_ov(a);let t='';AREG.forEach((g,i)=>{const v=a.atlas[i]||0;if(v>=2&&ATER[i])t+=`<g opacity="${v===3?.9:.35}">${ATER[i](g)}</g>`});
  const pts=[[24,226]].concat(ASTN.filter(s=>s.reg!=null&&a.done[s.id]).map(s=>[s.x,s.y]));let route='';if(pts.length>1)route=`<path d="M${pts.map(p=>p.join(' ')).join('L')}" fill="none" stroke="#9B2B1F" stroke-width="1.4" stroke-dasharray="1 5" stroke-linecap="round"/>`;
  const rivers=(a.atlas[1]===3?`<path d="M150 160q-10 30 6 60t-10 70" fill="none" stroke="#5F8E86" stroke-width="2" opacity=".7"/>`:'')+(a.atlas[0]===3?`<path d="M96 200q-14 10-30 6" fill="none" stroke="#5F8E86" stroke-width="1.6" opacity=".7"/>`:'');
  return rivers+t+route+base}}
{const _ah=aHubHTML;aHubHTML=function(){let h=_ah();const a=aState(),open=aOpen();if(!open)return h;
  const fog=AREG.map((g,i)=>(a.atlas[i]||0)?'':`<i class="afog" style="left:${(g.x-g.rx)/3.6}%;top:${(g.y-g.ry)/4.3}%;width:${g.rx*2/3.6}%;height:${g.ry*2/4.3}%;animation-delay:-${i*1.7}s"></i>`).join('');
  const notes=AREG.map((g,i)=>(a.atlas[i]||0)===3?`<button class="anote" data-an="${i}" style="left:${(g.x+g.rx*.6)/3.6}%;top:${(g.y-g.ry*.7)/4.3}%" aria-label="ملاحظة ليان"><svg viewBox="0 0 16 20"><path d="M2 2h12v16l-6-4-6 4z" fill="#F4E9CC" stroke="#3A2616" stroke-width="1.2"/><path d="M5 7h6M5 10h4" stroke="#9B2B1F" stroke-width="1"/></svg></button>`:'').join('');
  const ship=`<div class="aship"><svg viewBox="0 0 30 24"><path d="M3 16h24l-4 6H7z" fill="#6E4320" stroke="#3A2616"/><path d="M15 2v14M15 3l9 9h-9M15 5l-7 7h7" fill="#F4E9CC" stroke="#3A2616" stroke-width=".8"/></svg></div>`;
  const tw=(a.enc||[]).includes('twaf')?`<div class="atwaf">${AENC.find(e=>e.k==='twaf').s}</div>`:'';
  return h.replace('<div class="xmapw amapw">',`<div class="xmapw amapw"><div class="afx">${fog}${ship}${tw}</div>${notes}`)}}
{const _tb=txBind;txBind=function(){_tb();const v=$('#v-puz');if(!v)return;v.querySelectorAll('[data-an]').forEach(b=>b.onclick=e=>{e.stopPropagation();const i=+b.dataset.an;zModal(`<h3 class="xvh">ملاحظة ليان</h3><div class="ascl"><i>${XS_.mapgirl}</i><div><b>${AREG[i].n}</b><p>${ANOTE[i]}</p></div></div>`,300+i)})}}
/* ================= v45: أثران — الدفعة الثالثة: وادي الأصداء، مراعي العمالقة، بحر السماء ================= */
ATR.push(
 {m:2,t:'على صخرة في الوادي، بخط حمدان: «ضحكت هنا مرة، فرجعت ضحكتي بعد عشر خطوات. صرت أضحك لأسمع نفسي وأنا سعيد».'},
 {m:1,t:'رسمة بالفحم لعملاق نائم، من قريب جدًا. تحتها بخط سلمى: «رسمته! كان يتنفس، وكانت الطيور تنام على ظهره».'},
 {m:1,t:'رسالة مطوية تحت حجر عند ماء صافٍ، من سلمى إلى أختها: «إذا وصلتك هذه، فاعلمي أني عبرت الماء العميق ولم أخف. لا تنتظريني عند الميناء؛ انتظري الربيع».'});
AENC.push(
 {k:'echob',n:'طائر الصدى',ty:'مخلوق طائر',s:ASK('<path d="M10 34q16-20 34-10q10-10 26 4q-14 0-20 8q-12 8-40-2z" fill="#8E7BA8" stroke="#K" stroke-width="1.3"/><circle cx="54" cy="24" r="1.4" fill="#K"/><path d="M62 26l8-2-6 6" fill="#E8B04A" stroke="#K" stroke-width=".8"/>'),d:'يعيد كل صوت يسمعه بعد مدة ثابتة، ويحفظ الأغاني القديمة جيلًا بعد جيل. ما يقلّد ليخدع؛ يقلّد ليتذكر.'},
 {k:'firstecho',n:'الصدى الأول',ty:'ظاهرة',s:ASK('<path d="M10 50l14-30 10 16 10-24 12 20 14-14 0 32z" fill="#B3A3C9" stroke="#K" stroke-width="1.2"/>'+[14,20,26].map(r=>`<path d="M40 30m-${r} 0a${r} ${r} 0 0 1 ${2*r} 0" fill="none" stroke="#K" stroke-width=".7" opacity=".5"/>`).join('')),d:'في تجاويف الوادي يبقى الصوت يتردد سنين. من يصبر يسمع أصواتًا قديمة جدًا، بعضها ليس بشريًا.'},
 {k:'giant',n:'العملاق النائم',ty:'مخلوق ضخم',s:ASK('<path d="M4 46q10-34 36-36q30 0 36 36z" fill="#7FA34F" stroke="#K" stroke-width="1.4"/><path d="M14 46l2 8M30 46v8M50 46v8M66 46l-2 8" stroke="#K" stroke-width="2"/><path d="M60 26q8 2 10 10" fill="none" stroke="#K" stroke-width="1"/><circle cx="64" cy="30" r="1.2" fill="#K"/><path d="M24 14l2-6M36 10v-6M48 12l3-6" stroke="#4D7A3A" stroke-width="2"/>'),d:'كائنات بحجم التلال تحمل على ظهورها مراعي وطيورًا. لكل عملاق عادة ثابتة: بعضها يمشي في خط ويرجع، وبعضها يدور حول صخرته، وبعضها يتجه إلى أقرب ماء وينام عنده.'},
 {k:'backbird',n:'رعاة الظهور',ty:'مخلوقات متعايشة',s:ASK('<path d="M10 40q30-16 60 0" fill="#7FA34F" stroke="#K" stroke-width="1.2"/>'+[22,40,56].map(x=>`<path d="M${x-5} 30q5-6 10 0" fill="none" stroke="#K" stroke-width="1.3"/>`).join('')),d:'طيور صغيرة تعيش على ظهور العمالقة، تنظف أعشابها وتنذرها بالخطر. حين تطير كلها معًا، يستيقظ العملاق.'},
 {k:'fogwhale',n:'حيتان الضباب',ty:'كائنات شفافة',s:ASK('<path d="M6 32q14-18 40-14q16 2 26 10l6-6v14l-6-4q-20 12-46 6q-16-2-20-6z" fill="#DCE8EC" opacity=".8" stroke="#5E7F8E" stroke-width="1.2"/><circle cx="20" cy="28" r="1.2" fill="#K"/>'),d:'تسبح في الضباب المعلق كما تسبح الحيتان في البحر. شفافة، ولا تُرى إلا حين يمر الضوء خلفها.'},
 {k:'condmoth',n:'فراشات التكثف',ty:'مخلوقات صغيرة',s:ASK([[20,24],[40,18],[58,30]].map(([x,y])=>`<path d="M${x} ${y}q-8-8-10 2q6 6 10-2q8-8 10 2q-6 6-10-2z" fill="#F4F6F6" stroke="#5E7F8E" stroke-width=".8"/>`).join('')),d:'تجمع قطرات الماء من الضباب على أجنحتها، ثم تتركها تسقط فوق النباتات المعلقة. هي سبب الشلالات الصغيرة التي لا مصدر لها.'},
 {k:'returnrain',n:'مطر الرجوع',ty:'ظاهرة',s:ASK([...Array(9)].map((_,i)=>`<path d="M${12+i*7} ${44-(i%3)*4}l-3-10" stroke="#5F8E86" stroke-width="1.4"/>`).join('')+'<path d="M6 50h68" stroke="#K" stroke-width="1"/>'),d:'مطر يسقط ثم يرتفع من جديد إلى الضباب، فيعيد توزيع الماء في اتجاهات غير مألوفة. لهذا لا تصلح الخرائط القديمة لبحر السماء في موسمه.'});
const ASC_GIANT=`<svg viewBox="0 0 360 160"><rect width="360" height="160" fill="#DDE7C6"/><path d="M0 120q90-20 180-6t180-4v50H0z" fill="#9CBF63"/><path d="M40 120q50-70 130-70q70 0 110 70z" fill="#7FA34F" stroke="${XK}" stroke-width="1.4"/><path d="M90 70l4-12M130 56v-10M170 54l4-10M210 62l6-10" stroke="#4D7A3A" stroke-width="3"/><circle cx="300" cy="40" r="16" fill="#F2C553" opacity=".7"/></svg>`;
const ASC_SKY=`<svg viewBox="0 0 360 160"><rect width="360" height="160" fill="#E8EEF0"/><path d="M0 70q60-14 120 0t120 0 120 0v30H0z" fill="#F4F6F6"/><path d="M0 100h360v60H0z" fill="#9CC8DC" opacity=".55"/><path d="M60 100V40M300 100V30" stroke="#8E8576" stroke-width="10"/><path d="M60 50q120 30 240-14" fill="none" stroke="#6E4320" stroke-width="3"/><path d="M180 30q-2 30 0 70" stroke="#9CC8DC" stroke-width="3" opacity=".7"/></svg>`;
ASTN.push(
 {id:'pz_aecho',n:'مصدر الصوت',ch:'navigator',reg:3,x:186,y:56,story:'في وادي الأصداء يصل كل صوت إلى المستمعين بعد مسافة الطريق حول الصخور، لا بخط مستقيم. من زمن الصدى عند كل مستمع، اعرف من أين جاء.',
  fx:{atlas:{3:3},tr:[6],enc:['firstecho']},sc:[['navigator','«سمعت صوتي وأنا صغير يرجع من هنا…». سكت لحظة. «لا، هذا مستحيل. كنت في السفينة الرمادية، وما نزلنا هنا أبدًا… أو نزلنا؟»'],['mapgirl','«عمي نوّار؟»'],['navigator','«لا شيء. امشوا».']]},
 {id:'pz_avsong',n:'الوادي يغني',ch:'mapgirl',reg:3,x:246,y:76,story:'طائر الصدى يعيد الأغاني بعد أن يغيّرها بقاعدة ثابتة. سمعته يعيد أغنية سلمى، ثم أعاد أغنية أخرى. اعرف القاعدة، وغنِّ الأغنية الأصلية.',
  fx:{enc:['echob']},sc:[['mapgirl','«غنّى أغنية سلمى مقلوبة! كأنه يحفظها من سنين».'],['shipwright','«طيب، أنا أغني له أغنية الميناء».'],['navigator','غنّى بدر، ورجع الصدى نشازًا. ضحك الثلاثة حتى ارتد ضحكهم من كل الجبال.']]},
 {id:'pz_agiant',n:'عادات العمالقة',ch:'shipwright',reg:4,x:184,y:194,story:'العمالقة لا يهاجمون أحدًا، لكنهم لا يرونك أيضًا. لكل عملاق عادة ثابتة في المشي. راقب خطواته السابقة، وتوقع أين سيكون.',
  fx:{atlas:{4:3},tr:[7],enc:['giant','backbird']},pic:ASC_GIANT,mov:'backbird',
  sc:[['shipwright','«التل اللي جلسنا عليه للغداء… تحرك!»'],['mapgirl','قام التل كله ببطء، وانزلقت الأعشاب عن ظهره، ومشى نحو الماء دون أن يلتفت.'],['navigator','«كل الجبال اللي رسمناها هنا… لازم نعيد رسمها»، قالها وهو يضحك.']]},
 {id:'pz_aherd',n:'عبور القطيع',ch:'navigator',reg:4,x:230,y:228,story:'نحتاج أن نعبر المرعى بين العمالقة. نعرف عادة كل واحد منهم؛ خطط طريقًا لا يقف فيه أحد في طريقهم.',
  fx:{},sc:[['navigator','«التعاون قبل السيطرة. ما نوقفهم، نمشي معهم».'],['shipwright','«أنا ماشي ورا الصغير. شكله لطيف».'],['mapgirl','«الصغير بحجم سفينتك يا بدر».']]},
 {id:'pz_abridge',n:'جسور الضباب',ch:'mapgirl',reg:5,x:290,y:90,story:'من فوق تبدو الجسور الحجرية متصلة كلها. لكن الضباب يخفي الارتفاعات؛ الرسم الجانبي يكشف أي الأعمدة على مستوى واحد.',
  fx:{atlas:{5:3},enc:['fogwhale','returnrain']},sc:[['mapgirl','«من فوق كانت الخريطة صحيحة… ومن الجنب كانت كلها غلط».'],['navigator','«كل خريطة صحيحة من مكان ما».']]},
 {id:'pz_asilent',n:'الماء الصافي',ch:'mapgirl',reg:5,x:314,y:142,story:'مكان هادئ تمامًا. لا شيء يطلب منك شيئًا. اجلس، وراقب.',
  fx:{tr:[8],enc:['condmoth']},pic:ASC_SKY,mov:'fogwhale',
  sc:[['mapgirl','لم يقل أحد شيئًا لوقت طويل.'],['shipwright','وجد بدر رسالة مطوية تحت حجر، وقرأها بصوت منخفض، ثم أعادها مكانها.'],['navigator','«نتركها هنا. صاحبتها أرادت أن تبقى هنا»']]});

/* ================= valley 1: مصدر الصوت — locate a sound from walking distances around rocks ================= */
const AEC_LV=[[5,2,2],[5,2,3],[6,3,4],[6,2,6],[7,3,7],[7,2,9],[8,3,10],[8,3,12]];
function aecDist(n,rock,s){const d=Array(n*n).fill(-1);d[s]=0;const q=[s];while(q.length){const k=q.shift();for(const[dx,dy]of D4){const x=k%n+dx,y=((k/n)|0)+dy;if(!inb(x,y,n,n))continue;const m=y*n+x;if(rock.has(m)||d[m]>=0)continue;d[m]=d[k]+1;q.push(m)}}return d}
function aecMake(lv){const[n,np,nr]=AEC_LV[lv-1];for(let t=0;t<400;t++){const rock=new Set();while(rock.size<nr)rock.add(rnd(n*n));const edge=[...Array(n*n).keys()].filter(k=>!rock.has(k)&&(k%n===0||k%n===n-1||k<n||k>=n*n-n));if(edge.length<np)continue;
  const posts=shuffle(edge).slice(0,np),ds=posts.map(p=>aecDist(n,rock,p));if(ds.some(d=>d.filter(v=>v<0).length>rock.size))continue;const cells=[...Array(n*n).keys()].filter(k=>!rock.has(k)&&!posts.includes(k));const src=pick(cells),del=ds.map(d=>d[src]);
  const hit=cells.filter(k=>ds.every((d,i)=>d[k]===del[i]));if(hit.length===1&&del.every(v=>v>=2))return{n,rock,posts,del,src,ds}}return aecMake(Math.max(1,lv-1))}
function aecCandidateCells(P,posts){const cells=[...Array(P.n*P.n).keys()].filter(k=>!P.rock.has(k)&&!P.posts.includes(k));return cells.filter(k=>posts.every(i=>P.ds[i][k]===P.del[i]))}


/* ================= valley 2: الوادي يغني — infer the echo's rule from Salma's song, then undo it ================= */
const AMOTIF=[2,4,5,4,2,1,2];
const AVS_LV=[[['r'],7],[['t'],7],[['r','t'],7],[['i'],7],[['i','r'],8],[['i','r','t'],8],[['r','t','o'],9],[['i','r','t','o'],10]];
const avsF=v=>220*2**([0,2,3,5,7,8,10,12,14,15][v]/12);
function avsApply(m,R){let a=m.map(v=>R.i?9-v:v).map(v=>v+R.t);if(R.r)a=a.slice().reverse();if(R.o)a=a.map((_,j)=>a[(j+R.o)%a.length]);return a}
function avsRules(ops,L){const out=[];for(const r of ops.includes('r')?[0,1]:[0])for(const i of ops.includes('i')?[0,1]:[0])for(let t=ops.includes('t')?-3:0;t<=(ops.includes('t')?3:0);t++)for(let o=0;o<(ops.includes('o')?L:1);o++)out.push({r,i,t,o});return out}
const avsOk=a=>a.every(v=>v>=0&&v<=9);
function avsRuleProbe(P,R){const proposal=avsApply(P.ex,R),valid=avsOk(proposal),matched=valid?proposal.reduce((n,v,i)=>n+(v===P.exE[i]?1:0),0):0;return{proposal,valid,matched,total:P.L,exact:valid&&matched===P.L}}
function avsMake(lv){const[ops,L]=AVS_LV[lv-1];const ex=AMOTIF.concat(AMOTIF.length<L?[1,2,4].slice(0,L-AMOTIF.length):[]).slice(0,L);for(let t=0;t<400;t++){const rules=avsRules(ops,L);const R=pick(rules.filter(x=>(x.r||x.i||x.t||x.o)&&avsOk(avsApply(ex,x))&&ops.every(op=>op==='r'?x.r:op==='i'?x.i:op==='t'?x.t:op==='o'?x.o:1)));if(!R)continue;const exE=avsApply(ex,R);
  const m=[rnd(10)];while(m.length<L){let v;do v=rnd(10);while(v===m[m.length-1]);m.push(v)}const e=avsApply(m,R);if(!avsOk(e))continue;
  const cons=rules.filter(x=>{const y=avsApply(ex,x);return avsOk(y)&&y.every((v,j)=>v===exE[j])});
  /* every consistent rule must invert the challenge to the same melody */
  const inv=new Set(cons.map(x=>avsInv(e,x)).filter(Boolean).map(a=>a.join()));if(inv.size!==1||[...inv][0]!==m.join())continue;return{L,R,ex,exE,m,e,ops}}return avsMake(Math.max(1,lv-1))}
function avsInv(e,R){let a=e.slice();if(R.o)a=a.map((_,j)=>a[(j-R.o+a.length*2)%a.length]);if(R.r)a=a.reverse();a=a.map(v=>v-R.t).map(v=>R.i?9-v:v);return avsOk(a)?a:null}


/* ================= meadows 1: عادات العمالقة — learn a giant's habit from three steps, predict where it will be ================= */
const AGI_LV=[[6,2,1],[6,2,1],[7,3,1],[7,3,2],[7,4,2],[8,4,2],[8,4,3],[8,5,3]];
const AGI_R8=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];
function agiStep(P,g){const n=P.n;if(g.t==='line'){let x=g.x+g.dx,y=g.y+g.dy,dx=g.dx,dy=g.dy;if(x<0||x>=n){dx=-dx;x=g.x+dx}if(y<0||y>=n){dy=-dy;y=g.y+dy}return{...g,x,y,dx,dy}}
  if(g.t==='orbit'){const k=(g.k+g.dir+8)%8;return{...g,k,x:g.cx+AGI_R8[k][0],y:g.cy+AGI_R8[k][1]}}
  const pond=P.ponds.slice().sort((a,b)=>(Math.abs(a[0]-g.x)+Math.abs(a[1]-g.y))-(Math.abs(b[0]-g.x)+Math.abs(b[1]-g.y)))[0];if(!pond||(pond[0]===g.x&&pond[1]===g.y))return g;
  return g.x!==pond[0]?{...g,x:g.x+Math.sign(pond[0]-g.x)}:{...g,y:g.y+Math.sign(pond[1]-g.y)}}
function agiHabitAudit(P,index,type){const H=P.hist[index],n=P.n,fits=[];const same=(a,b)=>a.x===b.x&&a.y===b.y;const predict=g=>{let q={...g};for(let k=0;k<P.ahead;k++)q=agiStep(P,q);return q.y*n+q.x};if(type==='line'){for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){if(!dx&&!dy)continue;let g={t:'line',x:H[0].x,y:H[0].y,dx,dy},q1=agiStep(P,g),q2=agiStep(P,q1);if(same(q1,H[1])&&same(q2,H[2]))fits.push(predict(q2))}}else if(type==='pond'){let g={t:'pond',x:H[0].x,y:H[0].y},q1=agiStep(P,g),q2=agiStep(P,q1);if(same(q1,H[1])&&same(q2,H[2]))fits.push(predict(q2))}else if(type==='orbit'){for(let cx=1;cx<n-1;cx++)for(let cy=1;cy<n-1;cy++){const k=AGI_R8.findIndex(([dx,dy])=>H[0].x===cx+dx&&H[0].y===cy+dy);if(k<0)continue;for(const dir of[-1,1]){const g={t:'orbit',cx,cy,k,dir,x:H[0].x,y:H[0].y},q1=agiStep(P,g),q2=agiStep(P,q1);if(same(q1,H[1])&&same(q2,H[2]))fits.push(predict(q2))}}}return{fits:fits.length>0,count:fits.length,predictions:[...new Set(fits)]}}
function agiMakeG(P,t){const n=P.n;if(t==='line'){const dx=pick([-1,0,1]),dy=dx?pick([-1,0,1]):pick([-1,1]);return{t,x:rnd(n),y:rnd(n),dx,dy}}if(t==='orbit'){const cx=1+rnd(n-2),cy=1+rnd(n-2),k=rnd(8);return{t,cx,cy,k,dir:pick([1,-1]),x:cx+AGI_R8[k][0],y:cy+AGI_R8[k][1]}}return{t,x:rnd(n),y:rnd(n)}}
function agiMake(lv){const[n,ahead,ng]=AGI_LV[lv-1];for(let t=0;t<500;t++){const P={n,ponds:[]};const np=1+rnd(2);while(P.ponds.length<np)P.ponds.push([rnd(n),rnd(n)]);
  const types=shuffle(['line','orbit','pond']).slice(0,Math.min(3,ng));while(types.length<ng)types.push(pick(['line','orbit','pond']));const gs=types.map(ty=>agiMakeG(P,ty));
  const hist=gs.map(g=>{const h=[g];for(let s=0;s<2;s++)h.push(agiStep(P,h[h.length-1]));return h});if(hist.some(h=>new Set(h.map(q=>q.x+','+q.y)).size<3))continue;
  const tgt=0,cur=hist[tgt][2];let f=cur;for(let s=0;s<ahead;s++)f=agiStep(P,f);
  /* alternative habits that also explain the three steps must not disagree */
  const H=hist[tgt],alts=[];const dx=H[2].x-H[1].x,dy=H[2].y-H[1].y;alts.push({t:'line',x:H[2].x,y:H[2].y,dx,dy});alts.push({t:'pond',x:H[2].x,y:H[2].y});for(let cx=0;cx<n;cx++)for(let cy=0;cy<n;cy++)for(const dir of[1,-1]){const k=AGI_R8.findIndex(([a,b])=>H[2].x===cx+a&&H[2].y===cy+b);if(k>=0)alts.push({t:'orbit',cx,cy,k,dir,x:H[2].x,y:H[2].y})}
  const fits=a=>{let back=a;return true};const preds=new Set();for(const a of alts){/* check it reproduces steps 0→1→2 */let ok=true;const s0={...a};
    if(a.t==='line'){const s1={t:'line',x:H[0].x,y:H[0].y,dx:H[1].x-H[0].x,dy:H[1].y-H[0].y};const s2=agiStep(P,s1),s3=agiStep(P,s2);ok=s2.x===H[1].x&&s2.y===H[1].y&&s3.x===H[2].x&&s3.y===H[2].y&&Math.abs(s1.dx)<=1&&Math.abs(s1.dy)<=1}
    else if(a.t==='pond'){const s1=agiStep(P,{t:'pond',x:H[0].x,y:H[0].y}),s2=agiStep(P,s1);ok=s1.x===H[1].x&&s1.y===H[1].y&&s2.x===H[2].x&&s2.y===H[2].y}
    else{const k0=AGI_R8.findIndex(([p,q])=>H[0].x===a.cx+p&&H[0].y===a.cy+q);if(k0<0)ok=false;else{const s1=agiStep(P,{...a,k:k0,x:H[0].x,y:H[0].y}),s2=agiStep(P,s1);ok=s1.x===H[1].x&&s1.y===H[1].y&&s2.x===H[2].x&&s2.y===H[2].y}}
    if(!ok)continue;let g=a.t==='line'?{t:'line',x:H[2].x,y:H[2].y,dx:H[2].x-H[1].x,dy:H[2].y-H[1].y}:a.t==='pond'?{t:'pond',x:H[2].x,y:H[2].y}:a;for(let s=0;s<ahead;s++)g=agiStep(P,g);preds.add(g.x+','+g.y)}
  if(preds.size!==1||[...preds][0]!==f.x+','+f.y)continue;if(f.x===cur.x&&f.y===cur.y&&lv>2)continue;
  return{...P,gs,hist,ahead,ans:f.y*n+f.x}}return agiMake(Math.max(1,lv-1))}

Object.assign(AN,{stp:['خطوة واحدة','خطوتين','خطوات','خطوة']});

/* ================= meadows 2: عبور القطيع — cross while giants keep their habits ================= */
const AHE_LV=[[6,2],[6,3],[7,3],[7,4],[7,5],[8,5],[8,6],[8,7]];
function aheSim(P,t){if(!P.cache)P.cache=[P.gs];while(P.cache.length<=t)P.cache.push(P.cache[P.cache.length-1].map(g=>agiStep(P,g)));return P.cache[t]}
const aheOcc=(P,t)=>new Set(aheSim(P,t).map(g=>g.y*P.n+g.x));
function ahePreview(P,pos,t,a){const d={u:[0,-1],d:[0,1],l:[-1,0],r:[1,0],w:[0,0]}[a];if(!d)return{valid:false,reason:'unknown'};const x=pos%P.n+d[0],y=((pos/P.n)|0)+d[1];if(!inb(x,y,P.n,P.n))return{valid:false,reason:'edge',x,y};const to=y*P.n+x,now=aheSim(P,t),next=aheSim(P,t+1),landing=next.map((g,i)=>g.y*P.n+g.x===to?i:-1).filter(i=>i>=0),crossing=now.map((g,i)=>g.y*P.n+g.x===to&&next[i].y*P.n+next[i].x===pos?i:-1).filter(i=>i>=0);return{valid:true,from:pos,to,tNext:t+1,giants:next,landing,crossing,collision:landing.length>0||crossing.length>0}}

function aheSolve(P,s0=P.start,t0=0){const n=P.n,seen=new Set([s0+','+t0]);let q=[[s0,t0,[]]];while(q.length){const nq=[];for(const[s,t,path]of q){if(t>60)return null;for(const[a,dx,dy]of[['u',0,-1],['d',0,1],['l',-1,0],['r',1,0],['w',0,0]]){const x=s%n+dx,y=((s/n)|0)+dy;if(!inb(x,y,n,n))continue;const ns=y*n+x;
  const o0=aheOcc(P,t),o1=aheOcc(P,t+1);if(o1.has(ns))continue;if(aheSim(P,t).some((g,i)=>g.y*n+g.x===ns&&aheSim(P,t+1)[i].y*n+aheSim(P,t+1)[i].x===s))continue;if(ns===P.goal)return path.concat(a);const k=ns+','+(t+1);if(seen.has(k))continue;seen.add(k);nq.push([ns,t+1,path.concat(a)])}}q=nq}return null}
function aheMake(lv){const[n,ng]=AHE_LV[lv-1];for(let t=0;t<300;t++){const P={n,ponds:[]};P.gs=[...Array(ng)].map(()=>agiMakeG(P,pick(['line','orbit','line'])));P.start=(n-1)*n;P.goal=n-1;
  if(aheOcc(P,0).has(P.start)||aheOcc(P,0).has(P.goal))continue;const s=aheSolve(P);if(!s)continue;P.sol=s;P.min=s.length;if(P.min>=2*(n-1)+(lv>=3?1:0))return P}return aheMake(Math.max(1,lv-1))}


/* ================= sky sea 1: جسور الضباب — the top view lies about heights; the side view tells them ================= */
const ABR_LV=[[5,7,0],[5,8,0],[5,9,0],[6,10,0],[6,11,1],[6,12,1],[7,13,1],[7,14,1]];
const ABR_L='أبجدهوزحطيكلمنسعفصقرشت';
function abrMake(lv){const[g,np,stairs]=ABR_LV[lv-1];for(let t=0;t<600;t++){const cells=shuffle([...Array(g*g).keys()]).slice(0,np);const pos=cells.map(c=>[c%g,(c/g)|0]);const h=pos.map(()=>1+rnd(4));
  const E=[];for(let i=0;i<np;i++)for(let j=i+1;j<np;j++){const[a,b]=[pos[i],pos[j]];if((a[0]===b[0]&&Math.abs(a[1]-b[1])<=2&&!pos.some((p,k)=>k!==i&&k!==j&&p[0]===a[0]&&p[1]>Math.min(a[1],b[1])&&p[1]<Math.max(a[1],b[1])))||(a[1]===b[1]&&Math.abs(a[0]-b[0])<=2&&!pos.some((p,k)=>k!==i&&k!==j&&p[1]===a[1]&&p[0]>Math.min(a[0],b[0])&&p[0]<Math.max(a[0],b[0]))))if(Math.random()<.85)E.push([i,j])}
  const usable=([i,j])=>stairs?Math.abs(h[i]-h[j])<=1:h[i]===h[j];const bfs=(ok,s)=>{const d=Array(np).fill(-1);d[s]=0;const q=[s];while(q.length){const k=q.shift();for(const e of E){if(!ok(e))continue;const o=e[0]===k?e[1]:e[1]===k?e[0]:-1;if(o<0||d[o]>=0)continue;d[o]=d[k]+1;q.push(o)}}return d};
  const s=0;const dAll=bfs(()=>true,s),dOk=bfs(usable,s);const cand=[...Array(np).keys()].filter(k=>dOk[k]>=2&&dAll[k]<dOk[k]);if(!cand.length)continue;const goal=pick(cand);
  return{g,np,pos,h,E,stairs,s,goal,min:dOk[goal],usable}}
  // Fixed witness graph: the valid route grows from three to six bridges by level;
  // a shorter two-bridge shortcut remains visible but is invalid by height.
  const min=3+Math.floor((lv-1)/2),routeCells=[[0,0],[0,2],[2,2],[2,0],[4,0],[4,2],[6,2]],pos=routeCells.slice(0,min+1),shortcut=pos.length;
  pos.push([1,0]);const h=Array(pos.length).fill(1);h[shortcut]=3;
  const reserved=new Set(pos.map(([x,y])=>`${x},${y}`)),free=[];for(let y=0;y<g;y++)for(let x=0;x<g;x++)if(!reserved.has(`${x},${y}`))free.push([x,y]);
  const extras=shuffle(free).slice(0,Math.max(0,np-pos.length));pos.push(...extras);while(h.length<np)h.push(1+rnd(3));
  const E=[];for(let i=0;i<min;i++)E.push([i,i+1]);E.push([0,shortcut],[shortcut,min]);
  for(let i=shortcut+1;i<np;i++)for(let j=i+1;j<np;j++){const[a,b]=[pos[i],pos[j]];const aligned=(a[0]===b[0]&&Math.abs(a[1]-b[1])<=2&&!pos.some((q,k)=>k>shortcut&&k!==i&&k!==j&&q[0]===a[0]&&q[1]>Math.min(a[1],b[1])&&q[1]<Math.max(a[1],b[1])))||(a[1]===b[1]&&Math.abs(a[0]-b[0])<=2&&!pos.some((q,k)=>k>shortcut&&k!==i&&k!==j&&q[1]===a[1]&&q[0]>Math.min(a[0],b[0])&&q[0]<Math.max(a[0],b[0])));if(aligned&&Math.random()<.55)E.push([i,j]);}
  const usable=([i,j])=>stairs?Math.abs(h[i]-h[j])<=1:h[i]===h[j];
  return{g,np,pos,h,E,stairs,s:0,goal:min,min,usable,_fallback:true,_requested:lv,_layout:'scaled-route-witness'};
}

Object.assign(AN,{br:['جسر واحد','جسران','جسور','جسرًا']});

/* ================= sky sea 2: الماء الصافي — the silent chapter: watch, then remember ================= */
const ASI_LV=[[4,1,1500],[5,1,1400],[5,2,1300],[6,2,1200],[7,2,1100],[7,3,1000],[8,3,950],[9,3,900]];
const ASI_T=[{k:'whale',n:'حوت ضباب'},{k:'moth',n:'فراشة تكثف'},{k:'bird',n:'طائر'},{k:'light',n:'ومضة ضوء'}],ASI_P=['يسار','وسط','يمين'];
function asiMake(lv){const[E,nq,ms]=ASI_LV[lv-1];for(let t=0;t<200;t++){const ev=[...Array(E)].map(()=>({t:rnd(4),p:rnd(3)}));if(new Set(ev.map(e=>e.t)).size<3)continue;for(let i=1;i<E;i++)if(ev[i].t===ev[i-1].t&&ev[i].p===ev[i-1].p)ev[i].p=(ev[i].p+1)%3;
  const qs=[];const kinds=shuffle(['first','count','lastbird','after','where']);for(const kd of kinds){if(qs.length>=nq)break;let q=null;
    if(kd==='first')q={q:'ماذا ظهر أولًا؟',o:ASI_T.map(x=>x.n),a:ev[0].t};
    if(kd==='count'){const c=ev.filter(e=>e.t===3).length;q={q:'كم مرة ومض الضوء؟',o:[0,1,2,3,4].map(v=>XAR(v)),a:Math.min(4,c)}}
    if(kd==='lastbird'){const b=ev.map((e,i)=>[e,i]).filter(([e])=>e.t===2);if(b.length)q={q:'أين ظهر الطائر آخر مرة؟',o:ASI_P,a:b[b.length-1][0].p}}
    if(kd==='after'&&lv>=4){const i=ev.findIndex((e,j)=>e.t===0&&j<E-1&&ev.filter(x=>x.t===0).length===1);if(i>=0)q={q:'ماذا ظهر بعد حوت الضباب مباشرة؟',o:ASI_T.map(x=>x.n),a:ev[i+1].t}}
    if(kd==='where'){const w=ev.filter(e=>e.t===0);if(w.length===1)q={q:'من أي جهة مرّ حوت الضباب؟',o:ASI_P,a:w[0].p}}
    if(q)qs.push(q)}if(qs.length<nq)continue;return{ev,qs,ms}}return asiMake(Math.max(1,lv-1))}


Object.assign(I,{});
/* ================= v46: أثران — الدفعة الرابعة: الغابة المتحجرة، المدينة الحية، بحر المخلوقات، الموارد والقرارات ================= */
ATR.push(
 {m:0,t:'دفتر يعقوب في جذع متحجر: «عددت ٤١٢٠٣ شجرة… ثم توقفت. هنا شعرت لأول مرة أن الأشجار هي التي تعدّني».'},
 {m:2,t:'بين فوانيس الجذور أربعة أماكن نوم مرتبة، وقدر حمدان معلق فوق نار قديمة. لم يكونوا مخيمين هنا؛ كانوا يسكنون.'},
 {m:3,t:'على الشاطئ الداخلي أثر قارب صغير سُحب إلى الماء. محفور على خشبة بقيت: «عيسى — إلى البيت».'});
AENC.push(
 {k:'hollow',n:'سكان التجاويف',ty:'مخلوقات صغيرة',s:ASK('<path d="M24 54V10h32v44z" fill="#8A6F5A" stroke="#K" stroke-width="1.4"/><ellipse cx="40" cy="30" rx="8" ry="10" fill="#2B2B33"/><circle cx="37" cy="29" r="1.6" fill="#F2C553"/><circle cx="43" cy="29" r="1.6" fill="#F2C553"/>'),d:'كائنات بحجم الإصبع تسكن تجاويف الجذوع المتحجرة، وتنقش جدرانها بأسنانها نقوشًا تشبه الحروف. هي من نقش ما ظنناه آثارًا بشرية.'},
 {k:'lightfung',n:'فطر النور',ty:'نبات',s:ASK('<path d="M30 54v-14M50 54v-18" stroke="#K" stroke-width="2"/><path d="M18 40q12-18 24 0zM38 36q12-18 24 0z" fill="#C9E28E" stroke="#K" stroke-width="1.2"/><circle cx="30" cy="34" r="8" fill="#C9E28E" opacity=".3"/>'),d:'ينمو على الخشب المتحجر ويضيء حين تمر به الخنافس. يغذي الفوانيس، ويعيش على ما تتركه الخنافس.'},
 {k:'livingcity',n:'المدينة الحية',ty:'نظام لا يُصنَّف',s:ASK('<path d="M8 54V24h10v30M24 54V14h10v40M42 54V20h10v34M60 54V28h10v26" fill="#8A6F5A" stroke="#K" stroke-width="1.2"/>'+[[13,30],[29,20],[47,26],[65,34],[29,40],[47,44]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.2" fill="#F2C553"/>`).join('')),d:'ليست مدينة بناها أحد. هي أنواع كثيرة تتبادل الضوء والماء والغذاء والتنظيف، حتى صار لها شوارع وأحياء ومخازن. لا ملك فيها ولا قصر.'},
 {k:'glowwhale',n:'الحيتان المضيئة',ty:'مخلوقات عميقة',s:ASK('<path d="M4 34q12-20 40-16q20 2 28 14l6-6v16l-6-6q-22 12-48 6q-16-4-20-8z" fill="#2F6E8A" stroke="#K" stroke-width="1.3"/>'+[[20,30],[32,26],[44,28],[56,32]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.8" fill="#BFF0F0"/>`).join('')),d:'تهاجر في دائرة طويلة كل سنة. لكل قطيع أغنية بشكل ثابت، وتغنيها أعلى أو أخفض حسب العمق، لكن شكلها لا يتغير.'},
 {k:'mirrorswarm',n:'أسراب المرايا',ty:'ظاهرة',s:ASK([...Array(14)].map((_,i)=>`<path d="M${8+(i*29)%64} ${10+(i*17)%40}l4-3 4 3-4 3z" fill="#DCE8EC" stroke="#5E7F8E" stroke-width=".6"/>`).join('')),d:'أسماك شفافة صغيرة تتحرك معًا وتعكس ما حولها، فتصنع صورًا متحركة للسماء والشاطئ. البحارة القدامى ظنوها جزرًا تظهر وتختفي.'},
 {k:'deepjelly',n:'قناديل العمق',ty:'مخلوقات عميقة',s:ASK('<path d="M24 30q0-18 16-18t16 18q-8 4-16 0q-8 4-16 0z" fill="#8A6AA0" opacity=".8" stroke="#K" stroke-width="1"/>'+[28,36,44,52].map(x=>`<path d="M${x} 32q-3 8 1 14t-1 10" fill="none" stroke="#8A6AA0" stroke-width="1"/>`).join('')),d:'تنقسم أسرابها عند كل مفترق تيار إلى نصفين بالضبط. من يعرف المفترقات يعرف أين تجتمع، وأين يبقى الماء هادئًا.'});
const ARES=[{k:'shell',n:'أصداف الصوت',d:'تحفظ الأصوات. معنا منها ما يكفي لنسمع أغنية سلمى متى أردنا.',from:'pz_ashell'},{k:'crystal',n:'بلورة الاهتزاز',d:'ترتجف حين يقترب شيء ضخم. تنبهنا قبل أن نرى العمالقة.',from:'pz_aecho'},{k:'fiber',n:'ألياف الضباب',d:'خيوط نباتية تصير شفافة في الرطوبة. صنع منها بدر شراعًا لا يراه الطوّاف.',from:'pz_abridge'},{k:'lightstone',n:'حجر الضوء',d:'يخزن ضوء النهار ويطلقه في الليل.',choice:'city'}];
const ACHO={city:{q:'في قلب المدينة حجر يخزن الضوء. لو أخذناه أضأنا سفينتنا كل ليلة، لكن حيًّا كاملًا من الفوانيس سيبقى بلا ضوء.',a:[['take','نأخذه','أخذنا حجر الضوء. أضاءت السفينة… وانطفأ حي صغير خلفنا.'],['leave','نتركه','تركنا الحجر في مكانه. في تلك الليلة، أضاءت الفوانيس الطريق لنا حتى الشاطئ.']]},
 sea:{q:'أقصر طريق للعبور يمر بخليج تضع فيه القناديل صغارها. الطريق الطويل يأخذ يومين أكثر.',a:[['short','الطريق القصير','عبرنا الخليج ببطء شديد. لم نؤذِ أحدًا… لكن القناديل تفرقت ولم تعد إليه تلك الليلة.'],['long','الطريق الطويل','أخذنا الطريق الطويل. في الليلة الثانية رأينا الحيتان المضيئة تمر تحتنا كلها.']]}};
const ASC_CITY=`<svg viewBox="0 0 360 160"><rect width="360" height="160" fill="#2A2420"/>${[30,80,140,200,260,320].map((x,i)=>`<path d="M${x-14} 160V${40+i%3*18}h28V160z" fill="#5E4A3A" stroke="#1E1712"/>`).join('')}${[...Array(30)].map((_,i)=>`<circle cx="${(i*53)%350+5}" cy="${60+(i*37)%90}" r="${1.5+i%3}" fill="#F2C553" opacity="${.5+(i%4)*.12}"/>`).join('')}<path d="M0 140q90-10 180 0t180 0" stroke="#F2C553" stroke-width="1.4" stroke-dasharray="2 6" fill="none" opacity=".7"/></svg>`;
const ASC_SEA=`<svg viewBox="0 0 360 160"><rect width="360" height="160" fill="#1E3A4A"/><path d="M0 50h360" stroke="#5E7F8E"/><rect y="50" width="360" height="110" fill="#14303E"/>${[...Array(26)].map((_,i)=>`<circle cx="${(i*67)%350+5}" cy="${70+(i*29)%80}" r="1.6" fill="#BFF0F0" opacity=".8"/>`).join('')}<circle cx="300" cy="24" r="10" fill="#EDE6D6"/></svg>`;
ASTN.push(
 {id:'pz_alayer',n:'طبقات الزمن',ch:'navigator',reg:6,x:270,y:284,story:'جذع متحجر مقطوع يكشف طبقات من المعادن الحية، وعروقًا شقّت طريقها عبرها، وشقوقًا أزاحتها. رتّب ما حدث من الأقدم إلى الأحدث.',
  fx:{atlas:{6:3},tr:[9],enc:['hollow','lightfung']},sc:[['navigator','«الطبقة اللي تحت أقدم من اللي فوق… والعرق اللي يشقها أحدث منها. البحر علّمني نفس الشيء عن الحطام».'],['mapgirl','«والنقوش داخل التجاويف؟ ظننتها كتابة بشر».'],['navigator','«انظري إلى عمقها. ما نحتها إزميل، نحتتها أسنان».']]},
 {id:'pz_acity',n:'المدينة الحية',ch:'mapgirl',reg:6,x:314,y:322,story:'حي من الغابة المتحجرة انطفأ فجأة. كل نوع هنا يعيش على أنواع أخرى. واحد منها فقط اختفى، والباقي انطفأ بسببه. اعرف من اختفى أولًا.',
  fx:{tr:[10],enc:['livingcity']},pic:ASC_CITY,choice:'city',
  sc:[['mapgirl','«الأضواء ليست عشوائية… هذه شوارع. وهذه مخازن. وهذا… سوق؟»'],['shipwright','«مدينة! بدون ملك ولا جدار»'],['navigator','«كل الأقواس التي رأيناها في الطريق… ما بناها أحد. نمت»']]},
 {id:'pz_asong',n:'أغاني الأعماق',ch:'navigator',reg:7,x:176,y:368,story:'كل قطيع من الحيتان المضيئة يغني أغنية بشكل ثابت، ويغنيها أعلى أو أخفض حسب العمق. قارن تسجيل الأصداف القديم بما نسمعه الآن.',
  fx:{atlas:{7:3},tr:[11],enc:['glowwhale','mirrorswarm']},sc:[['navigator','«قطيع واحد سكت هذا العام. وين راح؟»'],['mapgirl','«ربما هاجر أبعد… أو ربما عرف شيئًا ما نعرفه»']]},
 {id:'pz_aflow',n:'مفترقات التيار',ch:'shipwright',reg:7,x:244,y:388,story:'أسراب قناديل العمق تنقسم عند كل مفترق تيار إلى نصفين. اعرف أي خليج سيبقى أهدأ لنعبر منه.',
  fx:{enc:['deepjelly']},pic:ASC_SEA,mov:'glowwhale',choice:'sea',
  sc:[['shipwright','«الحسبة بسيطة… لكن البحر مو بسيط»'],['navigator','وقف العجوز طويلًا عند الحافة. «هنا… هنا تركني القبطان أول مرة. قال: ارجع يا نوّار، وأخبرهم أن الطريق موجود»'],['mapgirl','لم يسأله أحد شيئًا بعدها.']]});
/* resources gathered by solving, and decisions with consequences */
{const _aw=aWin;aWin=function(api,id,msg){const a=aState();a.res=a.res||[];ARES.forEach(r=>{if(r.from===id&&!a.res.includes(r.k))a.res.push(r.k)});return _aw(api,id,msg)}}
function aChoice(key,m){const a=aState();a.ch=a.ch||{};const C=ACHO[key];if(!C||a.ch[key])return;const box=document.createElement('div');box.className='achoice';box.innerHTML=`<b>قرار</b><p>${C.q}</p><div>${C.a.map(([k,t])=>`<button data-c="${k}">${t}</button>`).join('')}</div>`;
  (m.querySelector('.xpin')||m).insertBefore(box,(m.querySelector('.xpin')||m).querySelector('[data-close]'));const cl=m.querySelector('[data-close]');if(cl)cl.style.display='none';const oc=m.onclick;m.onclick=null;
  box.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{a.ch[key]=b.dataset.c;if(key==='city'&&b.dataset.c==='take'){a.res=a.res||[];if(!a.res.includes('lightstone'))a.res.push('lightstone')}S.save();const r=C.a.find(x=>x[0]===b.dataset.c);box.innerHTML=`<b>قرار</b><p>${r[2]}</p>`;if(cl)cl.style.display='';m.onclick=oc;sfx.ok(1)})}
{const _sc=aScene;aScene=function(i){_sc(i);const s=ASTN[i];if(s.choice){const m=document.querySelector('.xvaultm:last-child');if(m)aChoice(s.choice,m)}}}
function aRes(){const a=aState(),r=a.res||[],ch=a.ch||{};zModal(`<h3 class="xvh">الموارد والقرارات</h3><div class="ares">${ARES.map(x=>`<div class="${r.includes(x.k)?'':'no'}"><b>${r.includes(x.k)?x.n:'؟'}</b><small>${r.includes(x.k)?x.d:'لم نجده… أو لم نأخذه'}</small></div>`).join('')}</div>${Object.keys(ACHO).filter(k=>ch[k]).map(k=>`<p class="zwhy"><b>قرارنا:</b> ${ACHO[k].a.find(x=>x[0]===ch[k])[2]}</p>`).join('')}`,310)}
{const _ah=aHubHTML;aHubHTML=function(){const a=aState();return _ah().replace('<div class="abtns">',`<div class="abtns"><button class="xvault" id="ares">الموارد <b>${XAR((a.res||[]).length)}</b></button>`)}}
{const _tb=txBind;txBind=function(){_tb();const e=document.querySelector('#ares');if(e)e.onclick=aRes}}

/* ================= petrified 1: طبقات الزمن — order layers, veins and faults from oldest to newest ================= */
const ALY_LV=[[3,1,0],[4,1,0],[4,2,0],[5,2,0],[5,2,1],[5,3,1],[6,3,1],[6,3,2]];
const ALY_C=['#C9A86A','#9C978E','#B87850','#D9C08A','#7A6A5A','#A8B88A'],ALY_V=['#E8B04A','#9CC8DC','#C0392B'];
function alyMake(lv){const[k,nv,nf]=ALY_LV[lv-1];const tops=shuffle([...Array(k).keys()]).slice(0,nv+nf);const ev=[];for(let i=0;i<k;i++)ev.push({t:'L',i});
  tops.forEach((tp,j)=>{const it=j<nv?{t:'V',i:j,top:tp,x:.2+.6*Math.random()}:{t:'F',i:j-nv,top:tp,x:.25+.5*Math.random()};ev.splice(ev.findIndex(e=>e.t==='L'&&e.i===tp)+1,0,it)});
  return{k,ev,items:shuffle(ev.slice())}}
const alyName=e=>e.t==='L'?`الطبقة ${'أبجدهوز'[e.i]}`:e.t==='V'?`العرق ${XAR(e.i+1)}`:`الشق ${XAR(e.i+1)}`;
function alyRelation(P,a,b){if(a===b||!P.items[a]||!P.items[b])return null;const ia=P.ev.indexOf(P.items[a]),ib=P.ev.indexOf(P.items[b]);if(ia<0||ib<0||ia===ib)return null;return{older:ia<ib?a:b,younger:ia<ib?b:a,distance:Math.abs(ia-ib)}}


/* ================= petrified 2: المدينة الحية — which species vanished first, given who went dark ================= */
const ACT_SP=[['نسغ الجذور','#6E4320'],['الماء الحي','#5F8E86'],['فطر النور','#C9E28E'],['خنافس الحجر','#2B2B33'],['فوانيس الجذور','#F2C553'],['سكان التجاويف','#8A6F5A'],['طحلب الندى','#7FA34F'],['نحل الضباب','#DCE8EC']];
const ACT_LV=[[5,0],[5,0],[6,0],[6,0],[7,1],[7,1],[8,1],[8,1]];
function actAlive(P,gone){const al=Array(P.n).fill(true);al[gone]=false;let ch=true;while(ch){ch=false;for(let i=0;i<P.n;i++){if(!al[i])continue;const R=P.req[i];const ok=R.length===0||(R.or?R.some(r=>al[r]):R.every(r=>al[r]));if(!ok){al[i]=false;ch=true}}}return al}
function actAudit(P,gone){const predicted=actAlive(P,gone),observed=P.al,extra=[],missing=[];for(let i=0;i<P.n;i++){if(!predicted[i]&&observed[i])extra.push(i);if(predicted[i]&&!observed[i])missing.push(i)}return{predicted,extra,missing,exact:extra.length===0&&missing.length===0,mismatch:extra.length+missing.length}}
function actMake(lv){const[n,or]=ACT_LV[lv-1];for(let t=0;t<400;t++){const ord=shuffle([...Array(8).keys()]).slice(0,n);const req=ord.map((_,i)=>{if(i<2)return[];const c=shuffle([...Array(i).keys()]).slice(0,1+rnd(Math.min(2,i)));if(or&&c.length===2&&Math.random()<.5)c.or=1;return c});
  const P={n,ord,req};const gone=rnd(n),al=actAlive(P,gone);const dark=al.map((v,i)=>!v?i:-1).filter(i=>i>=0);if(dark.length<2||dark.length>n-2)continue;
  const cands=dark.filter(x=>{const a2=actAlive(P,x);return a2.every((v,i)=>v===al[i])});if(cands.length!==1)continue;return{...P,gone,al}}return actMake(Math.max(1,lv-1))}


/* ================= migrating sea 1: أغاني الأعماق — recognise songs by shape, whatever the depth (transposition) ================= */
const ASO_N=['قطيع الشمال','قطيع الملح','قطيع الضوء','قطيع العمق','قطيع الصدى','قطيع الغروب'];
const ASO_LV=[[4,3,0,0],[4,3,1,0],[5,3,1,0],[5,4,1,1],[5,4,1,1],[6,4,1,1],[6,5,1,1],[6,5,1,1]];
function asoMake(lv){const[ns,len,tr,abs]=ASO_LV[lv-1];for(let t=0;t<300;t++){const sp=[...Array(ns)].map(()=>{const a=[2+rnd(3)];while(a.length<len)a.push(clamp(a[a.length-1]+pick([-2,-1,1,2,3]),0,8));return a});
  const sig=a=>a.slice(1).map((v,i)=>v-a[i]).join();if(new Set(sp.map(sig)).size<ns)continue;const tp=a=>{const d=tr?rnd(5)-2:0;const b=a.map(v=>v+d);return b.every(v=>v>=0&&v<=9)?b:a};
  if(!abs){const pres=shuffle([...Array(ns).keys()]).slice(0,2+rnd(ns-2));const rec=shuffle(pres.slice()).map(i=>tp(sp[i]));return{ns,sp,abs,pres:pres.sort(),rec}}
  const old=shuffle([...Array(ns).keys()]).slice(0,Math.max(3,ns-1));const gone=pick(old);const now=old.filter(i=>i!==gone);return{ns,sp,abs,gone,old,recO:shuffle(old.slice()).map(i=>tp(sp[i])),recN:shuffle(now.slice()).map(i=>tp(sp[i]))}}return asoMake(Math.max(1,lv-1))}
function asoFingerprint(song){return song.slice(1).map((v,i)=>v-song[i])}
function asoFormatFingerprint(song){return asoFingerprint(song).map(v=>v>0?`+${v}`:String(v)).join(' · ')}


/* ================= migrating sea 2: مفترقات التيار — swarms halve at every fork; find the calmest bay ================= */
const AFL_LV=[[2,3,0],[2,3,0],[3,4,0],[3,4,0],[3,4,1],[4,5,1],[4,5,1],[4,6,1]];
function aflMake(lv){const[depth,bays,hid]=AFL_LV[lv-1];for(let t=0;t<400;t++){const levels=[[{id:0}]];let id=1;for(let d=1;d<depth;d++){const w=Math.min(bays,d+1+rnd(2));levels.push([...Array(w)].map(()=>({id:id++})))}levels.push([...Array(bays)].map(()=>({id:id++,bay:1})));
  const nodes=levels.flat();const out={};for(let d=0;d<levels.length-1;d++){const nx=levels[d+1];levels[d].forEach((nd,j)=>{const a=Math.min(nx.length-1,Math.floor(j*nx.length/levels[d].length)),b=Math.min(nx.length-1,a+1+rnd(2));out[nd.id]=[...new Set([nx[a].id,nx[b].id])]});nx.forEach(c=>{if(!levels[d].some(p=>(out[p.id]||[]).includes(c.id))){const p=pick(levels[d]);out[p.id].push(c.id)}})}
  const src=8*(2+rnd(lv>4?6:3));const flow=a=>{const f={};nodes.forEach(n=>f[n.id]=0);f[0]=a;levels.forEach(L=>L.forEach(nd=>{const o=out[nd.id];if(!o||!o.length)return;const k=o.length,base=Math.floor(f[nd.id]/k),rem=f[nd.id]-base*k;o.forEach((c,q)=>f[c]+=base+(q<rem?1:0))}));return f};
  const f=flow(src);const bv=levels[levels.length-1].map(b=>f[b.id]);const mn=Math.min(...bv);if(bv.filter(v=>v===mn).length!==1)continue;if(nodes.some(n=>!n.bay&&!(out[n.id]||[]).length))continue;
  let obs=-1;if(hid){obs=levels[levels.length-1].findIndex(b=>f[b.id]!==mn);const cands=[...Array(200).keys()].map(a=>a+1).filter(a=>flow(a)[levels[levels.length-1][obs].id]===bv[obs]);const mins=new Set(cands.map(a=>{const g=flow(a),v=levels[levels.length-1].map(b=>g[b.id]),m=Math.min(...v);return v.filter(x=>x===m).length===1?v.indexOf(m):-1}));if(mins.size!==1||[...mins][0]<0)continue}
  return{levels,out,src,hid,obs,bv,ans:bv.indexOf(mn)}}return aflMake(Math.max(1,lv-1))}

Object.assign(AN,{jelly:['قنديل واحد','قنديلان','قناديل','قنديلًا']});

Object.assign(I,{});
/* ================= v47: أثران — الدفعة الخامسة: أرشيف الآثار الأولى، قلب أثران، النهاية ================= */
ATR.push({m:0,t:'في الأرشيف الأول، ورقة بخط يعقوب وهو شيخ: «لم نضِع. اخترنا. سلمى ترسم، وحمدان يطبخ للفوانيس، وأنا ما زلت أعدّ. أخبروا عيسى أننا بخير».'},
 {m:3,t:'في سجل الميناء القديم تحت القصر، سطر بخط مرتجف: «عاد صبي اسمه عيسى في قارب صغير، وقال: هم بخير، وهم سعداء. ثم مشى إلى بيت أمه».'});
AENC.push({k:'firstpeople',n:'أهل الأثر الأول',ty:'حضارة',s:ASK('<circle cx="40" cy="30" r="20" fill="none" stroke="#K" stroke-width="1.4"/><path d="M40 10v40M20 30h40M26 16l28 28M54 16L26 44" stroke="#C8A24A" stroke-width="1.2"/>'),d:'لم يبنوا مدنًا ولم يرسموا خرائط ثابتة. رسموا الدورات: أين تكون الأرض في كل موسم. تركوا القارة كما هي، وتركوا لنا طريقة لفهمها، لا لامتلاكها.'});
const ASC_HEART=`<svg viewBox="0 0 360 160"><defs><linearGradient id="hz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F2C553"/><stop offset="1" stop-color="#E8C9B0"/></linearGradient></defs><rect width="360" height="160" fill="url(#hz)"/><path d="M0 110q40-30 80-10t90-20 90 10 100-14v84H0z" fill="#7FA34F" opacity=".7"/><path d="M0 130q60-14 120-4t120-8 120 6v36H0z" fill="#5E8A4E"/><path d="M200 100l20-40 20 40z" fill="#8E7BA8" opacity=".6"/><path d="M40 112l14-24 14 24z" fill="#8E7BA8" opacity=".5"/><circle cx="300" cy="40" r="20" fill="#FFF3D6"/></svg>`;
ASTN.push(
 {id:'pz_arelic',n:'أرشيف الآثار الأولى',ch:'navigator',reg:8,x:262,y:188,story:'خمسة مصادر تروي كيف نشأت آثار القارة: وثائق الملوك، وسجلات البحارة، والرسوم الجدارية، وآثار المخلوقات، وطبقات الأرض. واحد منها فقط صادق في كل شيء، وكل مصدر غيره أخطأ في شيء واحد فقط.',
  fx:{tr:[12],enc:['firstpeople']},sc:[['navigator','«الملوك كتبوا أنهم بنوا كل شيء. البحارة كتبوا أنها لعنة. والجدران… الجدران ما كذبت»'],['mapgirl','«وسؤال واحد بقي بلا جواب: لماذا رحل أهل الأثر الأول؟»'],['navigator','«ربما ما رحلوا. ربما صاروا جزءًا من المكان»']]},
 {id:'pz_aheart',n:'قلب أَثْرَان',ch:'mapgirl',reg:8,x:302,y:224,story:'في القلب خريطة حجرية لساحل القارة كما هو اليوم، وتحتها سجل خطوات الطوّاف في كل موسم. كل خطوة تحرك الأرض. أي الخرائط القديمة رُسمت قبل كل هذه الخطوات؟',
  fx:{atlas:{8:3},tr:[13]},pic:ASC_HEART,mov:'twaf',
  sc:[['mapgirl','«الخرائط القديمة ما كانت غلطًا… كانت صحيحة في وقتها. الطوّاف يحرك الساحل في هجرته»'],['navigator','«وهذا سبب اختفاء خليج نجلاء. وسبب أن القبطان ما أكمل خريطته»'],['shipwright','«يعني الأرض نفسها… تمشي؟»'],['mapgirl','«ببطء. مثلنا»']]});
/* ================= relic archive: one source fully right, each other wrong in exactly one thing ================= */
const ARL_SRC=['وثائق الملوك','سجلات البحارة','الرسوم الجدارية','آثار المخلوقات','طبقات الأرض'];
const ARL_AT=[{n:'من صنعها',v:['الملوك السبعة','أهل الأثر الأول','كائنات التجاويف','البحارة']},{n:'متى',v:['قبل الملوك بقرون','في زمن الملوك','قبل مئة سنة','قبل آلاف السنين']},{n:'لماذا',v:['لتخزين الضوء','لتتبع الفصول','للعبادة','للتجارة']},{n:'أين بدأت',v:['في القلب','على الساحل','في الوادي','في الغابة']}];
const ARL_LV=[[3,3,2],[3,3,1],[4,3,1],[4,3,1],[4,4,1],[5,4,1],[5,4,0],[5,4,0]];
function arlHypotheses(S,ev){return S.map((row,i)=>i).filter(i=>ev.every(e=>S[i][e.k]===e.v)&&S.every((other,j)=>i===j||other.filter((v,k)=>v!==S[i][k]).length===1))}
function arlMake(lv){const[ns,na,nev]=ARL_LV[lv-1],A=ARL_AT.slice(0,na);for(let t=0;t<500;t++){const T=A.map(a=>rnd(a.v.length));const tr=rnd(ns);const S=[...Array(ns)].map((_,i)=>{if(i===tr)return T.slice();const s=T.slice(),k=rnd(na);let v;do v=rnd(A[k].v.length);while(v===T[k]);s[k]=v;return s});
  const ev=shuffle([...Array(na).keys()]).slice(0,nev).map(k=>({k,v:T[k]}));const hypotheses=arlHypotheses(S,ev);if(hypotheses.length!==1||hypotheses[0]!==tr)continue;const all=[];const rec=(a)=>{if(a.length===na){all.push(a.slice());return}for(let v=0;v<A[a.length].v.length;v++){a.push(v);rec(a);a.pop()}};rec([]);
  const ok=X=>ev.every(e=>X[e.k]===e.v)&&S.filter(s=>s.every((v,j)=>v===X[j])).length===1&&S.every(s=>{const d=s.filter((v,j)=>v!==X[j]).length;return d===0||d===1});const sols=all.filter(ok);if(sols.length!==1)continue;return{ns,na,A,T,S,tr,ev}}return arlMake(Math.max(1,lv-1))}

Object.assign(AN,{thing:['أمر واحد','أمران','أمور','أمرًا']});

/* ================= the heart: reverse discovery — undo the wanderer's seasons to find the original map ================= */
const AHT_LV=[[4,2,3],[4,3,3],[5,3,4],[5,4,4],[5,5,4],[6,5,5],[6,6,5],[6,7,6]];
function ahtApply(g,n,op){const a=g.slice();if(op.r!=null){const row=[...Array(n)].map((_,x)=>g[op.r*n+x]);row.forEach((v,x)=>a[op.r*n+(x+op.k+n)%n]=v)}else{const col=[...Array(n)].map((_,y)=>g[y*n+op.c]);col.forEach((v,y)=>a[((y+op.k+n)%n)*n+op.c]=v)}return a}
function ahtMake(lv){const[n,no,nc]=AHT_LV[lv-1];for(let t=0;t<200;t++){const o=[...Array(n*n)].map(()=>Math.random()<.45?1:0);if(o.every(v=>v)||o.every(v=>!v))continue;const ops=[...Array(no)].map(()=>Math.random()<.5?{r:rnd(n),k:pick([1,-1,2])}:{c:rnd(n),k:pick([1,-1,2])});
  let g=o;ops.forEach(op=>g=ahtApply(g,n,op));if(g.join()===o.join())continue;
  /* distractors: the map with one season forgotten, seasons applied backwards, or today's map itself */
  const fake=[];const skip=k=>{let h=o;ops.forEach((op,i)=>{if(i!==k)h=ahtApply(h,n,op)});return h};const inv=op=>op.r!=null?{r:op.r,k:-op.k}:{c:op.c,k:-op.k};
  let wrongDir=g;ops.forEach(op=>wrongDir=ahtApply(wrongDir,n,op));fake.push(wrongDir);fake.push(g);let ro=g;ops.slice().reverse().forEach(op=>ro=ahtApply(ro,n,{...inv(op),k:op.k}));fake.push(ro);
  for(let k=0;k<no&&fake.length<nc*2;k++){let h=g;ops.slice().reverse().forEach((op,i)=>{if(no-1-i!==k)h=ahtApply(h,n,inv(op))});fake.push(h)}
  const uniq=[o.join()];const cands=[o];for(const f of shuffle(fake)){if(!uniq.includes(f.join())){uniq.push(f.join());cands.push(f)}if(cands.length>=nc)break}if(cands.length<nc)continue;
  const order=shuffle([...Array(nc).keys()]);return{n,ops,o,g,cands:order.map(i=>cands[i]),ans:order.indexOf(0)}}return ahtMake(Math.max(1,lv-1))}

Object.assign(AN,{cell:['خانة','خانتين','خانات','خانة']});

/* ================= the finale: five quiet panels ================= */
function aFinalePanels(){const a=aState(),ch=a.ch||{};const tw=AENC.find(e=>e.k==='twaf').s;
 return[
 {t:'القرية التي انتظرت',pic:ASC_CITY,txt:['وجدنا القرية في قلب المدينة الحية: أربعة بيوت من خشب متحجر، وقدر حمدان ما زال معلقًا.','على باب أحد البيوت نافذة صغيرة تطل على البحر. كانوا يجلسون عندها كل ربيع، ينتظرون أن يعود عيسى بأخبار من البيت.','في الأرشيف الأول عرفنا الباقي: عيسى وصل. أخبر أمه أنهم بخير. ولم يعد أحد منهم، لأنهم كانوا قد وصلوا.']},
 {t:'الأفق الذي لا ينتهي',pic:ASC_HEART,txt:['من أعلى القلب رأينا القارة كلها لأول مرة.','الغابة التي ظنناها كبيرة كانت طرفًا. الصحراء كانت شريطًا. وخلف كل شيء، أرض لم يرسمها أحد.','لم يتكلم أحد. حتى بدر.']},
 {t:'الطوّاف',pic:ASC_TW,mov:'twaf',txt:['في الفجر الأخير مرّ الطوّاف قريبًا منا، أقرب من أي مرة.','لم يلتفت. أكمل طريقه نحو الجنوب، وخلفه تحرك الساحل ببطء، كما يتحرك كل موسم.','فهمنا الآن كل ما رأيناه: الخليج الذي اختفى، والخرائط التي لا تتطابق. لم يكن يتبعنا. كنا نحن في طريقه.']},
 {t:'العودة الأخيرة',pic:ASC_SEA,txt:[`أبحرنا عند الفجر.${ch.city==='take'?' حجر الضوء يضيء السطح، ونفكر في الحي الصغير الذي انطفأ.':' بلا ضوء على السفينة، لكن الفوانيس على الشاطئ ودّعتنا حتى غابت.'}`,`${ch.sea==='long'?'أخذنا الطريق الطويل مرة أخرى، ومرت الحيتان المضيئة تحتنا كأنها تودعنا.':ch.sea==='short'?'مررنا بخليج القناديل بصمت، وكان أكثر هدوءًا مما تركناه.':'كان البحر هادئًا.'}`,'غنّى بدر أغنية الميناء، وهذه المرة لم يرجعها أي صدى. ضحكنا رغم ذلك.','العم نوّار وقف عند المؤخرة حتى اختفت القارة. قال: «قلت لهم إن الطريق موجود. الآن صدقوني»']},
 {t:'الصفحة الأخيرة',txt:['فتحت ليان الأطلس على الصفحة الأخيرة. رسمت الساحل والغابة والصحراء والوادي… ثم توقفت.','ترك القلم جزءًا كبيرًا من الصفحة أبيض.','سألها بدر: «ليش ما كملتي؟»','قالت: «ليس كل ما نحبه يجب أن نضع له حدودًا».']}]}
function aFinale(start=0){const P=aFinalePanels();let i=start;const m=zModal(`<div id="afin"></div>`,330);const cl=m.querySelector('[data-close]');
 const show=()=>{const p=P[i];m.querySelector('#afin').innerHTML=`<h3 class="xvh">${p.t}</h3>${p.pic?`<div class="apic"><img alt="" src="${xImg('afin'+i,360,p.pic.includes('360 200')?200:160,p.pic.replace(/^<svg[^>]*>|<\/svg>$/g,''),'xMidYMid slice')}">${p.mov?`<div class="apicm">${AENC.find(e=>e.k===p.mov).s}</div>`:''}</div>`:''}<div class="afint">${p.txt.map((t,k)=>`<p style="animation-delay:${k*.9}s">${t}</p>`).join('')}</div>${i===P.length-1?aFinalAtlas():''}<div class="xkbtns">${i>0?'<button class="go-btn xsm alt2" data-fp>السابق</button>':''}${i<P.length-1?'<button class="go-btn xsm" data-fn>التالي</button>':''}</div>`;
  const n=m.querySelector('[data-fn]'),pv=m.querySelector('[data-fp]');if(n)n.onclick=e=>{e.stopPropagation();i++;show();tone(392,.3,'sine',.04)};if(pv)pv.onclick=e=>{e.stopPropagation();i--;show()};if(i===P.length-1)aTheme()};show();aState().fin=1;S.save()}
function aFinalAtlas(){const a=aState();return`<div class="afinmap"><img alt="" src="${xImg('amap',360,430,aMapArt(),'xMidYMid meet')}"><svg viewBox="0 0 360 430">${aAtlasOverlay(a)}<path d="M330 20q20 120-10 240t20 160" fill="none" stroke="#3A2616" stroke-width="1.2" stroke-dasharray="2 6"/><text x="320" y="200" font-size="10" fill="#3A2616" opacity=".6" font-family="'Aref Ruqaa',serif" transform="rotate(90 320 200)">لم يُرسم بعد</text></svg></div>`}
/* the journey's theme, in full, built from Salma's song */
function aTheme(){const m=AMOTIF.concat([4,5,7,5,4,2,1,2]);m.forEach((v,i)=>{tone(220*2**([0,2,3,5,7,8,10,12,14,15][v]/12),.6,'sine',.05,i*.42);if(i%4===0)tone(110*2**([0,2,3,5,7,8,10,12,14,15][v]/12),1.4,'sine',.03,i*.42)})}
{const _w=aWin;aWin=function(api,id,msg){const r=_w(api,id,msg);if(id==='pz_aheart'){const a=aState();a.finPend=1;S.save()}return r}}
{const _tb=txBind;txBind=function(){_tb();const a=aState();if(a.finPend&&$('#play').hidden&&!aFinale.wait){aFinale.wait=1;let n=0;const tick=()=>{n++;if(!$('#play').hidden||n>60){aFinale.wait=0;return}if(document.querySelector('.xvaultm')){setTimeout(tick,1000);return}a.finPend=0;S.save();aFinale.wait=0;aFinale()};setTimeout(tick,1200)}const b=document.querySelector('#afinb');if(b)b.onclick=()=>aFinale()}}
{const _ah=aHubHTML;aHubHTML=function(){const a=aState();let h=_ah();if(a.done&&a.done.pz_aheart)h=h.replace('<div class="abtns">','<div class="abtns"><button class="xvault" id="afinb">شاهد النهاية</button>');return h}}
{const e=AENC.find(x=>x.k==='twaf');const d0=e.d;Object.defineProperty(e,'d',{get(){const a=aState();return d0+(a.done&&a.done.pz_aheart?' — في القلب عرفنا سره: هو الذي يحرك الساحل في هجرته، موسمًا بعد موسم. لم تكن الخرائط القديمة خاطئة؛ كانت متأخرة.':'')}})}

Object.assign(I,{});
/* ================= v48: أثران — الدفعة السادسة: العوالم الخمسة السرية ================= */
let aHour=()=>new Date().getHours();
const ASW=[
 {k:'bones',id:'pz_wbone',n:'وادي الهياكل العملاقة',x:232,y:150,how:'تبعت آثار الطوّاف على الخريطة.',
  cond:a=>a.done.pz_agiant,trig:'twaf',story:'تبعنا آثار الطوّاف حتى وادٍ لا يظهر في أي خريطة. هياكل عظمية بحجم الجبال، مبعثرة كأن أحدًا رتبها ثم نسي. عظامها مفاصل محفورة بأشكال؛ كل مفصل يدخل في مثله.',
  end:'حين اكتمل الهيكل عرفنا شكله: طوّاف. لكنه أكبر بمرتين. هذا الوادي مقبرة أجداده، يأتي إليها كل طوّاف حين يشيخ.',enc:'oldtwaf'},
 {k:'spores',id:'pz_wspore',n:'حديقة الأبواغ المضيئة',x:300,y:336,how:'انتظرت حلول الليل بعد اكتشاف المدينة الحية.',
  cond:a=>a.done.pz_acity&&(!!a.nightPass||aHour()>=19||aHour()<5),trig:'mark',story:'بعد أن أظلمت السماء خلف المدينة الحية، ظهرت حديقة كاملة من الأبواغ تتكلم بالضوء: كل بوغة تضيء إذا أضاء جار واحد فقط من جاريها.',
  end:'ردّت الحديقة على رسالتنا بموجة ضوء عبرتها كلها، ثم سكتت. ليان قالت إنها أجمل جملة سمعتها في حياتها، ولم تفهم منها كلمة.',enc:'spore'},
 {k:'ship',id:'pz_wlog',n:'السفينة التي لم تُبحر',x:44,y:168,how:'بعد كشف قلب أَثْرَان، جمعت آثار بعثة الجذر الأربعة عشر.',
  cond:a=>!!a.done.pz_aheart&&ATR.every((_,i)=>(a.tr||[]).includes(i)),trig:'mark',story:'بعد أن انكشف سر القلب، قادنا الأثر الأخير إلى تجويف صخري قرب الساحل. هناك سفينة كاملة لم تلمس الماء أبدًا. بنتها بعثة الجذر لترجع إلى البيت. صفحات سجلها مبعثرة، وكل صفحة مؤرخة بطريقة مختلفة.',
  end:'آخر صفحة بخط سلمى: «أكملنا السفينة اليوم. وقفنا حولها طويلًا… ثم قررنا أن نتركها هنا. البيت صار هنا». تحتها توقيع الأربعة، واسم عيسى مشطوب بلطف، ومكتوب جنبه: «هو سيبحر عنا».'},
 {k:'lake',id:'pz_wlake',n:'بحيرة السماء الصافية',x:322,y:82,how:'أنهيت مراحل الماء الصافي الثلاث دون تلميح أو خطأ.',
  cond:a=>!!(a.perfect3||{}).pz_asilent,trig:'mark',story:'بعد إتقان مراحل الماء الصافي الثلاث، ظهرت بحيرة أصفى من الهواء. النجوم فيها مقلوبة، والريح تزيح صورتها قليلًا، وبعض النجوم لا تنعكس. أي كوكبة في السماء هي هذه في الماء؟',
  end:'كل كوكبة في البحيرة تشير إلى مكان في القارة. أهل الأثر الأول لم يرسموا خرائط على الورق؛ رسموها في الماء، حيث تتغير مع الفصول مثل الأرض.',enc:'reflbird'},
 {k:'first',id:'pz_wfirst',n:'موطن الأثر الأول',x:282,y:244,how:'وجدت العوالم السرية الأربعة الأخرى.',
  cond:a=>['bones','spores','ship','lake'].every(k=>(a.swd||{})[k]),trig:'mark',story:'في أعمق نقطة من القلب، عجلة حجرية بحلقات تدور. على كل حلقة رموز من العوالم التي زرناها. أهل الأثر الأول تركوها لمن يفهم الدورات.',
  end:'حين استقرت الحلقات انفتح تحت العجلة كتاب حجري واحد. لم يكن فيه تاريخ ولا أسماء ملوك. كان فيه رسم واحد: ملوك سبعة يجلسون حول هذه العجلة يتعلمون. الملوك لم يحكموا القارة؛ كانوا تلاميذها. وبنوا القصر ليحفظوا ما تعلموه، لا ليمتلكوه.'}];
AENC.push(
 {k:'oldtwaf',n:'الطوّاف القديم',ty:'أثر',s:ASK('<path d="M6 50l8-26M20 50l2-28M58 50l-2-28M72 50l-8-26M10 26q14-20 30-20t30 20" fill="none" stroke="#K" stroke-width="1.4"/>'+[16,26,36,46,56,64].map(x=>`<path d="M${x} 24v-6" stroke="#K" stroke-width="1"/>`).join('')),d:'أجداد الطوّاف كانوا أكبر منه بمرتين. هياكلهم في وادٍ واحد، وكل طوّاف يعود إليه حين يشيخ. ربما لهذا يمشي دائمًا في الطريق نفسه.'},
 {k:'spore',n:'الأبواغ المضيئة',ty:'نظام حي',s:ASK([...Array(12)].map((_,i)=>`<circle cx="${10+i*5.5}" cy="${30+Math.sin(i)*10}" r="2.6" fill="${i%3?'#C9E28E':'#5E8A4E'}"/>`).join('')),d:'تتكلم بالضوء بقاعدة بسيطة: تضيء البوغة إذا أضاء جار واحد فقط من جاريها. بهذه القاعدة وحدها تصنع موجات وأشكالًا لا تتكرر.'},
 {k:'reflbird',n:'طائر الانعكاس',ty:'مخلوق طائر',s:ASK('<path d="M10 24q14-12 30 0q16-12 30 0" fill="none" stroke="#K" stroke-width="1.6"/><path d="M10 40q14 12 30 0q16 12 30 0" fill="none" stroke="#9CC8DC" stroke-width="1.6"/><path d="M0 32h80" stroke="#5E7F8E" stroke-width=".6"/>'),d:'لا يطير إلا فوق البحيرة الصافية، ولا يُرى إلا انعكاسه. يقول البحارة إن من يرى الطائر نفسه لا ينعكس في الماء.'});
function aSwState(){const a=aState();a.sw=a.sw||{};a.swd=a.swd||{};return a}
function aSwOpen(k){const W=ASW.find(w=>w.k===k),a=aSwState();if(!a.sw[k]){a.sw[k]=1;S.save()}const m=zModal(`<h3 class="xvh">${W.n}</h3><p class="zwhy"><b>كيف وجدته:</b> ${W.how}</p><p class="zstory">${W.story}</p>${a.swd[k]?`<p class="zstory"><b>ما عرفناه:</b> ${W.end}</p>`:''}<button class="go-btn" data-play="${W.id}" style="--c:#5E8A4E;--c2:#C8A24A">${a.swd[k]?'العب مرة أخرى':'ادخل'}</button>`,340+ASW.indexOf(W));
 m.querySelector('[data-play]').onclick=()=>{m.remove();startRun([W.id])}}
function aSwWin(api,k,msg){const a=aSwState(),W=ASW.find(w=>w.k===k);const first=!a.swd[k];a.swd[k]=1;if(W.enc){a.enc=a.enc||[];if(!a.enc.includes(W.enc))a.enc.push(W.enc)}S.save();api.win(msg+(first?' '+W.end:''))}
function aSwList(){const a=aSwState();zModal(`<h3 class="xvh">العوالم السرية</h3><p class="zwhy">لا تظهر في الخريطة. تجدها بالملاحظة والفضول.</p><div class="ares">${ASW.map(W=>{const found=!!a.sw[W.k]||!!W.cond(a);return`<div class="${found?'':'no'}" ${found?`data-sw="${W.k}"`:''}><b>${found?W.n+(a.swd[W.k]?' (حُلّ)':''):'عالم لم يُكتشف'}</b><small>${found?W.how:'…'}</small></div>`}).join('')}</div>`,350).querySelectorAll('[data-sw]').forEach(e=>e.onclick=()=>{e.closest('.xvaultm').remove();aSwOpen(e.dataset.sw)})}
{const _ah=aHubHTML;aHubHTML=function(){const a=aSwState(),open=aOpen();let h=_ah();if(!open)return h;
  const marks=ASW.map(W=>{const vis=a.sw[W.k]||(W.trig==='mark'&&W.cond(a));return vis?`<button class="aswm ${a.swd[W.k]?'done':''} ${a.sw[W.k]?'':'new'}" data-swm="${W.k}" style="left:${W.x/3.6}%;top:${W.y/4.3}%" aria-label="${W.n}"><svg viewBox="0 0 20 20"><path d="M10 1l2.4 6.2 6.6.4-5.1 4.2 1.7 6.4L10 14.6 4.4 18.2l1.7-6.4L1 7.6l6.6-.4z" fill="${a.swd[W.k]?'#C8A24A':'#F4E9CC'}" stroke="#3A2616" stroke-width="1"/></svg></button>`:''}).join('');
  const n=ASW.filter(W=>!!a.sw[W.k]||!!W.cond(a)).length;h=h.replace('<div class="afx">',`${marks}<div class="afx">`);
  return h.replace('<div class="abtns">',`<div class="abtns"><button class="xvault" id="aswl">العوالم السرية <b>${XAR(n)}</b>/${XAR(ASW.length)}</button>`)}}
{const _tb=txBind;txBind=function(){_tb();const v=$('#v-puz');if(!v)return;v.querySelectorAll('[data-swm]').forEach(b=>b.onclick=e=>{e.stopPropagation();aSwOpen(b.dataset.swm)});const l=v.querySelector('#aswl');if(l)l.onclick=aSwList;
  const tw=v.querySelector('.atwaf');if(tw){tw.style.pointerEvents='auto';tw.onclick=e=>{e.stopPropagation();const a=aSwState(),W=ASW[0];if(W.cond(a))aSwOpen('bones');else zModal('<h3 class="xvh">الطوّاف</h3><p class="zstory">يمشي ببطء، ولا يلتفت. آثاره تمتد إلى مكان لا نعرفه بعد… ربما حين نفهم عادات العمالقة نفهم طريقه.</p>',360)}}}}

/* ================= secret 1: وادي الهياكل — rebuild the skeleton: every joint fits only its own shape ================= */
const WBO_J=['M10 4a6 6 0 1 1 0 12a6 6 0 1 1 0-12z','M4 4h12v12H4z','M10 3l7 13H3z','M10 2l2.4 5.4 5.6.4-4.3 3.6 1.4 5.6L10 14l-5.1 3 1.4-5.6L2 7.8l5.6-.4z','M10 2l8 8-8 8-8-8z','M3 10h14M10 3v14','M10 2l6 3v10l-6 3-6-3V5z','M3 5l7-3 7 3-7 3zM3 15l7-3 7 3-7 3z','M3 3h14v14H3zM6 6h8v8H6z','M10 2q3 4 0 8q-3 4 0 8M2 10q4-3 8 0q4 3 8 0','M4 3l12 14M16 3L4 17M10 2v16M2 10h16'];
const WBO_LV=[[4,0],[5,0],[5,0],[6,1],[6,1],[7,1],[8,1],[9,1]];
function wboMake(lv){const[nb,extra]=WBO_LV[lv-1];for(let t=0;t<400;t++){const J=[...Array(nb+1)].map(()=>rnd(WBO_J.length));const bones=[...Array(nb)].map((_,i)=>[J[i],J[i+1]]);if(new Set(bones.map(b=>b.slice().sort().join())).size<nb)continue;
  const all=bones.slice();if(extra){let e;let k=0;do e=[rnd(WBO_J.length),rnd(WBO_J.length)];while((bones.some(b=>b.slice().sort().join()===e.slice().sort().join()))&&k++<20);all.push(e)}
  let cnt=0;const used=Array(all.length).fill(0);const rec=(j,d)=>{if(cnt>1)return;if(d===nb){if(j===J[nb])cnt++;return}for(let i=0;i<all.length;i++){if(used[i])continue;const b=all[i];let nx=-1;if(b[0]===j)nx=b[1];else if(b[1]===j)nx=b[0];if(nx<0)continue;used[i]=1;rec(nx,d+1);used[i]=0;if(b[0]===j&&b[1]===j)break}};rec(J[0],0);
  if(cnt!==1)continue;const order=shuffle([...Array(all.length).keys()]);return{nb,J,all,order,extra:extra?nb:-1}}
  // Construct a unique open chain, plus one disconnected intruder when required.
  // The glyph bank has eleven distinct joints, enough for the longest nine-bone chain.
  const J=[...Array(nb+1)].map((_,i)=>i),all=[...Array(nb)].map((_,i)=>[J[i],J[i+1]]);
  if(extra)all.push([J[Math.floor(nb/2)],nb+1]);
  return{nb,J,all,order:shuffle([...Array(all.length).keys()]),extra:extra?nb:-1,_fallback:true,_requested:lv,_layout:'unique-open-chain'};
}


/* ================= secret 2: حديقة الأبواغ — light spreads by a one-neighbour rule; which spores to touch? ================= */
const WSP_LV=[[7,1,1],[7,2,1],[9,2,1],[9,2,2],[9,3,2],[11,3,2],[11,3,2],[13,3,2]];
const wspStep=a=>a.map((_,i)=>((a[i-1]||0)^(a[i+1]||0)));
const wspRun=(a,s)=>{const rows=[a];for(let k=0;k<s;k++)rows.push(wspStep(rows[rows.length-1]));return rows};
function wspMake(lv){const[n,s,nt]=WSP_LV[lv-1];for(let t=0;t<300;t++){const pick_=shuffle([...Array(n).keys()]).slice(0,nt);const a0=Array(n).fill(0);pick_.forEach(i=>a0[i]=1);const tg=wspRun(a0,s)[s];if(tg.every(v=>!v))continue;
  let cnt=0;const combos=[];const rec=(st,arr)=>{if(arr.length===nt){const b=Array(n).fill(0);arr.forEach(i=>b[i]=1);if(wspRun(b,s)[s].join()===tg.join())cnt++;return}for(let i=st;i<n;i++){arr.push(i);rec(i+1,arr);arr.pop()}};rec(0,[]);if(cnt!==1)continue;return{n,s,nt,a0,tg}}return wspMake(Math.max(1,lv-1))}

Object.assign(AN,{spore:['بوغة واحدة','بوغتين','بوغات','بوغة'],pulse:['نبضة واحدة','نبضتين','نبضات','نبضة']});

/* ================= secret 3: السفينة التي لم تُبحر — order log pages dated in four different calendars ================= */
const WLG_LV=[[4,2],[4,3],[5,3],[5,4],[6,4],[6,4],[7,4],[7,4]];
function wlgMake(lv){const[k,nf]=WLG_LV[lv-1];const Y0=388,M0=5+rnd(4),MIG=4,SPR=3;for(let t=0;t<300;t++){const ts=new Set();while(ts.size<k)ts.add(Y0*12+M0+1+rnd(60));const T=[...ts].sort((a,b)=>a-b);
  const fmt=T.map(abs=>{const opts=[0];if(nf>1)opts.push(1);const y=Math.floor(abs/12),m=abs%12;if(nf>2&&m===MIG)opts.push(2);if(nf>3&&m===SPR)opts.push(3);return pick(opts)});
  const pages=T.map((abs,i)=>{const y=Math.floor(abs/12),m=abs%12;const f=fmt[i];if(f===0)return{abs,kind:'kings',txt:`سنة ${XAR(y)} من تقويم الملوك، الشهر ${XAR(m+1)}.`};if(f===1)return{abs,kind:'moon',txt:`القمر ${XAR(abs-(Y0*12+M0))} بعد وصولنا.`};
    if(f===2){const r=Math.floor((abs-(Y0*12+MIG))/12)+(M0<=MIG?1:0);return{abs,kind:'whale',txt:`في الهجرة رقم ${XAR(r)} للحيتان المضيئة منذ وصلنا.`}}const s=Math.floor((abs-(Y0*12+SPR))/12)+(M0<=SPR?1:0);return{abs,kind:'spring',txt:`في الربيع رقم ${XAR(s)} منذ وصلنا.`}});
  if(new Set(pages.map(p=>p.txt)).size<k)continue;return{k,Y0,M0,MIG,SPR,pages,order:shuffle([...Array(k).keys()])}}return wlgMake(Math.max(1,lv-1))}
const WLG_LINE=['حمدان: «الهيكل اكتمل. يعقوب يقول إنه سيعدّ ألواحه أولًا».','سلمى: «رسمت الشراع اليوم. لونته بلون الأبواغ في الليل».','عيسى: «أمي ستعرفني من بعيد. ما زلت أذكر نافذتها».','يعقوب: «كل شيء جاهز… إلا نحن».','سلمى: «جلسنا حول السفينة حتى الفجر. لم يقل أحد: لنبحر».','حمدان: «طبخت للفوانيس الليلة. صاروا يعرفون رائحة قدري».','عيسى: «سأبحر وحدي بالقارب الصغير. هم سيبقون، وأنا سأخبر أمي».'];


/* ================= secret 4: بحيرة السماء — which constellation is this upside-down, wind-shifted reflection? ================= */
const WLK_LV=[[3,5,0,0],[3,5,1,0],[4,6,1,0],[4,6,1,1],[4,7,1,1],[5,7,1,1],[5,7,1,1],[5,8,1,1]];
const wlkNorm=pts=>{const mx=Math.min(...pts.map(p=>p[0])),my=Math.min(...pts.map(p=>p[1]));return pts.map(p=>[p[0]-mx,p[1]-my]).map(p=>p.join()).sort().join('|')};
function wlkMake(lv){const[no,ns,shift,miss]=WLK_LV[lv-1];for(let t=0;t<300;t++){const mk=()=>{const s=new Set();while(s.size<ns)s.add(rnd(6)+','+rnd(5));return[...s].map(v=>v.split(',').map(Number))};
  const truth=mk();const opts=[truth];opts.push(truth.map(([x,y])=>[x,4-y]));opts.push(truth.map(([x,y])=>[5-x,y]));while(opts.length<no)opts.push(mk());
  const keys=opts.map(wlkNorm);if(new Set(keys).size<no)continue;
  let refl=truth.map(([x,y])=>[x,4-y]);const dx=shift?pick([-1,1]):0;refl=refl.map(([x,y])=>[x+dx,y]);let hide=-1;if(miss){hide=rnd(ns)}const shown=refl.filter((_,i)=>i!==hide);
  const matches=opts.filter(o=>{const r=o.map(([x,y])=>[x,4-y]);const rk=r.map(p=>p.join());const sh=shown;for(let ox=-6;ox<=6;ox++)for(let oy=-5;oy<=5;oy++){const S2=new Set(r.map(([x,y])=>(x+ox)+','+(y+oy)));if(sh.every(([x,y])=>S2.has(x+','+y))&&sh.length>=r.length-(miss?1:0))return true}return false});
  if(matches.length!==1||matches[0]!==truth)continue;const order=shuffle([...Array(no).keys()]);return{opts:order.map(i=>opts[i]),ans:order.indexOf(0),shown,miss,shift:!!shift}}return wlkMake(Math.max(1,lv-1))}


/* ================= secret 5: موطن الأثر الأول — turn the rings of the cycle wheel ================= */
const WFI_S=['bones','spores','ship','lake','sun','moon','wave','root'];
const WFI_G={bones:'M4 10h12M6 6l-2 4 2 4M14 6l2 4-2 4',spores:'M6 10a2 2 0 1 0 .1 0M14 7a2 2 0 1 0 .1 0M12 14a2 2 0 1 0 .1 0',ship:'M3 12h14l-3 4H6zM10 3v9l5-4',lake:'M3 9q3-3 7 0t7 0M3 13q3-3 7 0t7 0',sun:'M10 6a4 4 0 1 0 .1 0M10 1v3M10 16v3M1 10h3M16 10h3',moon:'M13 3a7 7 0 1 0 4 11a6 6 0 0 1-4-11z',wave:'M2 12q4-6 8 0t8 0',root:'M10 2v8M10 10l-5 7M10 10l5 7M10 14v4'};
const WFI_N={bones:'العظام',spores:'الأبواغ',ship:'السفينة',lake:'البحيرة',sun:'الشمس',moon:'القمر',wave:'الموجة',root:'الجذر'};
const WFI_LV=[[2,6],[3,6],[3,6],[3,8],[4,6],[4,8],[4,8],[4,8]];
function wfiMake(lv){const[nr,ns]=WFI_LV[lv-1];const rings=[...Array(nr)].map(()=>shuffle(WFI_S.slice()).slice(0,ns));const rot=rings.map(()=>rnd(ns));const at=(r,p)=>rings[r][(p+rot[r])%ns];
  const proof=[{type:'outer',ring:0,slot:0,symbol:at(0,0)}],clues=[`في الأعلى، في الحلقة الخارجية: ${WFI_N[at(0,0)]}.`];for(let r=1;r<nr;r++){const p=rnd(ns),inner=at(r,p),outer=at(r-1,p);proof.push({type:'match',ring:r,slot:p,inner,outer});clues.push(`${WFI_N[inner]} من الحلقة ${XAR(r+1)} يقع عند ${WFI_N[outer]} من الحلقة ${XAR(r)}.`)}
  return{nr,ns,rings,rot,clues,proof}}

Object.assign(AN,{ring:['حلقة واحدة','حلقتان','حلقات','حلقة']});

Object.assign(I,{});
/* ================= v49: أثران — الدفعة السابعة: ألحان الأقاليم، العلامات السرية، ما بعد النهاية ================= */
/* ---------- each region has its own music; the journey's theme (Salma's song) returns in the heart ---------- */
const AREGM=[
 {root:130.81,mode:[0,1,4,5,7,8,10],gap:700,type:'triangle'},  /* coast: warm, a little foreign */
 {root:146.83,mode:[0,2,4,5,7,9,11],gap:620,type:'sine'},      /* forest: open, bright */
 {root:110,mode:[0,1,3,5,7,8,10],gap:820,type:'sine'},         /* desert: dry, sparse */
 {root:123.47,mode:[0,2,3,5,7,9,10],gap:760,type:'sine',echo:1},/* valley: every note returns */
 {root:98,mode:[0,2,4,7,9],gap:980,type:'sine'},                /* meadows: slow, low */
 {root:196,mode:[0,2,4,7,9],gap:1500,type:'sine',sparse:1},     /* sky sea: almost silence */
 {root:103.83,mode:[0,2,3,5,7,8,10],gap:880,type:'triangle'},  /* petrified forest */
 {root:87.31,mode:[0,2,3,7,8],gap:1100,type:'sine',glide:1},    /* inner sea: whales */
 {root:130.81,motif:1,gap:620,type:'sine'}];                      /* heart: the theme */
let aAmbT=null;
function aAmbStart(id){if(aAmbT){clearInterval(aAmbT);aAmbT=null}const s=ASTN.find(x=>x.id===id),w=ASW.find(x=>x.id===id);const reg=s?s.reg:w?{bones:4,spores:6,ship:0,lake:5,first:8}[w.k]:null;
  if(!pSt2().amb||S.st.mute)return;const A=AREGM[reg==null?0:reg];let k=0,last=0;const f=st=>A.root*2**(st/12),MS=[0,2,3,5,7,8,10,12,14,15];
  aAmbT=setInterval(()=>{if(!$('#pzb')||document.hidden)return;
    if(A.motif){const v=AMOTIF[k%AMOTIF.length];tone(A.root*2**(MS[v]/12),.9,'sine',.016);if(k%AMOTIF.length===0)tone(A.root/2,3,'sine',.012);k++;return}
    if(k%8===0)tone(f(0),2.8,'sine',.016);if(A.sparse&&Math.random()<.7){k++;return}
    if(Math.random()<.6){last=clamp(last+pick([-2,-1,1,1,2]),0,A.mode.length*2-1);const st=A.mode[last%A.mode.length]+12*(1+Math.floor(last/A.mode.length));tone(f(st),A.glide?1.6:.9,A.type,.014);if(A.echo)tone(f(st),.9,A.type,.007,.55)}k++},A.gap);
  cleanup.push(()=>{if(aAmbT){clearInterval(aAmbT);aAmbT=null}})}
/* ---------- a secret mark in every station of the continent ---------- */
const ASEC_LORE=['في درج سري: خريطة الأرشيف الأولى، رسمها شخص يكتب بيده اليسرى… مثل نوّار.','على حجر الميناء نقش صغير لطائر نحاسي.','في زجاج المنارة خدش: «نجلاء كانت هنا. والضوء رجع».','تحت الحطام ساعة رملية مقلوبة؛ رملها يصعد.','صدفة صغيرة جدًا فيها صوت ضحكة واحدة. لا غير.','بين الجذور حذاء طفل صغير. عيسى كان أصغر مما ظننا.','حلقة رفيعة جدًا في الشجرة: سنة جفاف. في تلك السنة وصلت بعثة الجذر.','تحت الرمل الأسود مرآة مستديرة تعكس السماء كما كانت أمس.','علامة حمراء لم يمسحها السرب، لأن سلمى رسمتها بدم التوت لا بالحبر.','في أعمق تجويف: صوت جرس بعيد. لا جرس في القارة كلها.','الطائر يغني نغمة ثامنة لا توجد في أغنية سلمى. ربما أضافها هو.','على ظهر عملاق نائم: خيمة صغيرة قديمة جدًا. أحد ما ركب العملاق يومًا.','آثار أقدام صغيرة تمشي بين العمالقة بلا خوف. أقدام طفل.','في الضباب نافذة حجرية بلا جدار، تطل على البحر.','تحت حجر الرسالة ريشة قلم مكسورة. سلمى كتبت حتى انكسر القلم.','في طبقة قديمة جدًا: ترس نحاسي. ترس من صنع البشر، أقدم من الملوك.','الفوانيس ترسم بأضوائها شكلًا يتكرر كل ليلة: نافذة.','قطيع الحيتان الذي سكت… رسمته سلمى في دفترها وهو يسبح جنوبًا، خلف الطوّاف.','أحد المفترقات لا ينقسم فيه السرب أبدًا. كأن شيئًا تحت الماء يمسكه.','مصدر سادس لم يحكِ شيئًا: صفحة بيضاء تمامًا، موقعة بختم القبطان الأول.','تحت القلب نقش صغير: «لمن يترك الصفحة الأخيرة بيضاء».'];
function aSecPlay(id){const i=ASTN.findIndex(s=>s.id===id),a=aState();a.sec=a.sec||{};const len=Math.min(8,3+Math.floor(i/4));let seq=[],at=0,busy=true,tries=0;
  const m=zModal(`<h3 class="xvh">علامة في الأرض</h3><p class="zwhy">راقب الأحجار تضيء، ثم اضغطها بالترتيب نفسه (${arN(len,AN.mv)}).</p><div class="psecg ltr">${[...Array(9)].map((_,k)=>`<button data-k="${k}"><i>${PSG(k)}</i></button>`).join('')}</div><p class="zwhy" id="asm"></p>`,400+i);
  const bs=[...m.querySelectorAll('[data-k]')],say=t=>{const e=m.querySelector('#asm');if(e)e.textContent=t};const flash=(k,on)=>bs[k].classList.toggle('lit',on);
  function show(){busy=true;at=0;seq=[...Array(len)].map(()=>rnd(9));for(let r=1;r<len;r++)while(seq[r]===seq[r-1])seq[r]=rnd(9);say('راقب…');seq.forEach((k,j)=>{setTimeout(()=>{if(!m.isConnected)return;flash(k,1);tone(330+k*40,.18)},500+j*650);setTimeout(()=>m.isConnected&&flash(k,0),500+j*650+420)});setTimeout(()=>{busy=false;say('دورك.')},500+len*650)}
  bs.forEach(b=>b.onclick=()=>{if(busy)return;const k=+b.dataset.k;flash(k,1);setTimeout(()=>flash(k,0),200);if(k!==seq[at]){tries++;sfx.bad();say(tries>=3?'غطّى الرمل العلامة… حاول لاحقًا.':'خطأ. شاهد من جديد.');if(tries<3)setTimeout(show,900);else busy=true;return}
    tone(330+k*40,.12);at++;if(at===seq.length){busy=true;a.sec[id]=1;S.save();sfx.lvl();m.querySelector('.psecg').outerHTML=`<div class="psecl"><b>ما وجدته</b><p>${ASEC_LORE[i]||''}</p></div>`;say(`العلامات المكتشفة في القارة: ${XAR(Object.keys(a.sec).length)} من ${XAR(ASTN.length)}.`);const mk=document.querySelector('.psec');if(mk)mk.classList.add('found')}});
  if(window.__test)window.__test.asec={seq:()=>seq,bs,busy:()=>busy};show()}
function aSecMark(id,api){const i=ASTN.findIndex(s=>s.id===id);if(i<0)return;const sh=api.body.querySelector('.xsheet');if(!sh)return;const r=seeded(4241*(i+5)),x=r()<.5?3+r()*4:90+r()*4,y=20+r()*64,a=aState();
  const b=document.createElement('button');b.className='psec'+((a.sec||{})[id]?' found':'');b.style.cssText=`left:${x}%;top:${y}%`;b.setAttribute('aria-label','علامة');b.innerHTML=sh.matches('.adventure-board')?'<span aria-hidden="true">✧</span>':`<svg viewBox="0 0 20 20"><path d="M10 2l2 6h6l-5 4 2 6-5-4-5 4 2-6-5-4h6z" fill="none" stroke="#3A2616" stroke-width="1.1"/><circle cx="10" cy="10" r="1.6" fill="#3A2616"/></svg>`;b.onclick=e=>{e.stopPropagation();aSecPlay(id)};sh.appendChild(b)}
{const _pp=pzPlay;pzPlay=function(id,build){const isA=ASTN.some(s=>s.id===id),isW=ASW.some(w=>w.id===id);if(!isA&&!isW)return _pp(id,build);return _pp(id,api=>{const r=build(api);aAmbStart(id);if(isA)aSecMark(id,api);return r})}}
/* ---------- after the ending ---------- */
const AAFTER=[
 {t:'بعد شهر',txt:['في الميناء، نسخت ليان الأطلس على ورق جديد. نسخة للأرشيف، ونسخة للملوك… ونسخة ثالثة تركتها بلا اسم.','بدر بنى قاربًا صغيرًا بشراع من ألياف الضباب. قال إنه للتجربة. الكل يعرف أنه ليس للتجربة.','العم نوّار أصلح الطائر النحاسي، ووضعه على حافة نافذته المطلة على البحر.']},
 {t:'رسالة من البعيد',txt:['وصلت للميناء صدفة لا يعرف أحد من أرسلها.','حين وضعتها ليان على أذنها، سمعت أغنية سلمى، وبعدها نغمة ثامنة جديدة.','ابتسمت، ولم تقل لأحد.']},
 {t:'موسم جديد',txt:['في الربيع التالي، رأى صيادو الميناء ساحلًا لم يكن هناك من قبل، بعيدًا جدًا في الغرب.','قالوا إنه جبل يمشي.','عرفنا أن الطوّاف رجع من الجنوب.']}];
const AFAREWELL={t:'وداع لمن رأى كل شيء',txt:['في ليلة صافية، صعد الثلاثة إلى أعلى برج في القصر.','دقّ جرس بعيد مرة واحدة. لا جرس في المدينة كلها.','على الأفق الغربي، وميض صغير من المنارة الأخيرة… ثم وميض يرد عليه من خلف البحر.','قالت ليان: «ما زالت هناك».','قال نوّار: «وستبقى. هذا أجمل ما فيها».']};
function aPanels(list,seed){let i=0;const m=zModal('<div class="aftw"></div>',seed);const show=()=>{const p=list[i];m.querySelector('.aftw').innerHTML=`<h3 class="xvh">${p.t}</h3><div class="afint">${p.txt.map((t,k)=>`<p style="animation-delay:${k*.8}s">${t}</p>`).join('')}</div><div class="xkbtns">${i>0?'<button class="go-btn xsm alt2" data-fp>السابق</button>':''}${i<list.length-1?'<button class="go-btn xsm" data-fn>التالي</button>':''}</div>`;
  const n=m.querySelector('[data-fn]'),pv=m.querySelector('[data-fp]');if(n)n.onclick=e=>{e.stopPropagation();i++;show();tone(392,.3,'sine',.04)};if(pv)pv.onclick=e=>{e.stopPropagation();i--;show()}};show();return m}
const aAllSecrets=a=>ASW.every(w=>(a.swd||{})[w.k]);
{const _ah=aHubHTML;aHubHTML=function(){const a=aState();let h=_ah();if(a.fin){h=h.replace('<div class="abtns">',`<div class="abtns"><button class="xvault" id="aaft">بعد العودة</button>${aAllSecrets(a)?'<button class="xvault" id="afare">وداع أخير</button>':''}`);
  if((a.sw||{}).bones)h=h.replace(/<div class="atwaf">[\s\S]*?<\/svg><\/div>/,'').replace('<div class="alegend">',`<p class="aseason">موسم جديد: الطوّاف في الجنوب، والساحل يتغير بهدوء.</p><div class="alegend">`)}
  const n=Object.keys(a.sec||{}).length;if(n)h=h.replace('<div class="abtns">',`<div class="abtns"><span class="xvault asecn">علامات القارة <b>${XAR(n)}</b>/${XAR(ASTN.length)}</span>`);return h}}
{const _tb=txBind;txBind=function(){_tb();const b=document.querySelector('#aaft');if(b)b.onclick=()=>aPanels(AAFTER,420);const f=document.querySelector('#afare');if(f)f.onclick=()=>{aPanels([AFAREWELL],430);aTheme()}}}
/* ================= v50: حذف القصة + بداية إعادة تصميم الألعاب القديمة ================= */
pzMapHTML=()=>'';pzMapBind=()=>{};


{const _d=pzDailyType;pzDailyType=function(){let t=_d();if(t==='pz_rid'){const r=seeded(+dayKey().replace(/-/g,'')+11),a=PZ_TYPES;t=a[Math.floor(r()*a.length)]}return t}}
/* old games moved onto the drawn map paper */
const XOLD=new Set(['pz_pipe']);
function xWrapOld(body){if(body.querySelector('.xsheet'))return;const d=document.createElement('div');d.innerHTML=xSheet('',520);const sh=d.firstElementChild,pin=sh.querySelector('.xpin');while(body.firstChild)pin.appendChild(body.firstChild);body.appendChild(sh)}
{const _pp=pzPlay;pzPlay=function(id,build){if(!XOLD.has(id))return _pp(id,build);return _pp(id,api=>{const r=build(api);try{xWrapOld(api.body,id)}catch(e){}return r})}}
/* hand-drawn city plan behind the old city puzzles */
let XCITY=null;
function xCitySVG(){if(XCITY)return XCITY;const R=seeded(5150),j=a=>(R()-.5)*a,W=600,H=900,ink='#4a3523';let g='';
  const ln=(x1,y1,x2,y2,w=1.6,c=ink,o=1)=>`<path d="M${x1+j(3)} ${y1+j(3)}Q${(x1+x2)/2+j(8)} ${(y1+y2)/2+j(8)} ${x2+j(3)} ${y2+j(3)}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" opacity="${o}"/>`;
  g+=`<rect width="${W}" height="${H}" fill="#ead6ae"/><rect width="${W}" height="${H}" fill="url(#xcn)" opacity=".5"/>`;
  /* canal */
  g+=`<path d="M-20 600C120 560 180 660 320 620S520 520 640 560" stroke="#7fa9b8" stroke-width="46" fill="none" opacity=".55"/><path d="M-20 600C120 560 180 660 320 620S520 520 640 560" stroke="${ink}" stroke-width="1.4" fill="none" stroke-dasharray="1 0" opacity=".5" transform="translate(0,-23)"/><path d="M-20 600C120 560 180 660 320 620S520 520 640 560" stroke="${ink}" stroke-width="1.4" fill="none" opacity=".5" transform="translate(0,23)"/>`;
  for(let i=0;i<9;i++){const x=20+i*70+j(10),y=590+Math.sin(i)*30;g+=ln(x,y,x+18,y-2,1,'#3d7fa6',.6)}
  /* streets */
  const xs=[0,95,215,330,440,600],ys=[0,120,260,400,520,700,800,900];
  xs.forEach(x=>g+=ln(x,0,x+j(12),H,2.2,ink,.55));ys.forEach(y=>{if(y<560||y>660)g+=ln(0,y,W,y+j(12),2.2,ink,.55)});
  /* blocks with houses */
  for(let a=0;a<xs.length-1;a++)for(let b=0;b<ys.length-1;b++){const x0=xs[a]+10,x1=xs[a+1]-10,y0=ys[b]+10,y1=ys[b+1]-10;if(y1>550&&y0<670)continue;
    if(R()<.18){for(let t=0;t<4;t++){const cx=x0+12+R()*(x1-x0-24),cy=y0+12+R()*(y1-y0-24);g+=`<circle cx="${cx}" cy="${cy}" r="${9+R()*6}" fill="#8fa86a" opacity=".55" stroke="${ink}" stroke-width="1"/>`}continue}
    for(let x=x0;x<x1-26;x+=30+R()*8)for(let y=y0+14;y<y1-10;y+=34+R()*8){const w=20+R()*6,h=16+R()*4,c=['#c98f5a','#b5754a','#d9b27a','#a8653f'][R()*4|0];
      g+=`<path d="M${x} ${y+h}V${y+6}L${x+w/2} ${y-4}L${x+w} ${y+6}V${y+h}Z" fill="${c}" opacity=".6" stroke="${ink}" stroke-width="1.1" stroke-linejoin="round"/>`}}
  /* water tower + pipes hint */
  g+=`<g transform="translate(470,760)" stroke="${ink}" stroke-width="1.6" fill="none"><path d="M-14 40L-8 0M14 40L8 0M-11 22H11"/><ellipse cx="0" cy="-6" rx="20" ry="10" fill="#7fa9b8" opacity=".7"/><path d="M-20 -6V-24H20V-6"/><ellipse cx="0" cy="-24" rx="20" ry="7" fill="#cfe0e4"/></g>`;
  g+=ln(470,800,470,880,4,'#8a5a2b',.6)+ln(470,880,120,880,4,'#8a5a2b',.6);
  /* compass */
  g+=`<g transform="translate(70,80)" stroke="${ink}" fill="none" stroke-width="1.3"><circle r="28"/><path d="M0 -34L6 0L0 34L-6 0Z" fill="#b8862b" opacity=".7"/><path d="M-34 0H34"/><text y="-38" text-anchor="middle" font-size="13" fill="${ink}" stroke="none">ش</text></g>`;
  /* bridges */
  [150,390].forEach(x=>g+=`<rect x="${x-14}" y="${x<300?584:600}" width="28" height="54" fill="#c9a676" stroke="${ink}" stroke-width="1.4" transform="rotate(-6 ${x} 610)"/>`);
  XCITY=`<svg class="xcity" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><defs><filter id="xcn"><feTurbulence baseFrequency=".9" numOctaves="2"/><feColorMatrix values="0 0 0 0 .4 0 0 0 0 .3 0 0 0 0 .2 0 0 0 .25 0"/></filter></defs><rect width="${W}" height="${H}" filter="url(#xcn)" opacity="0"/>${g}<rect x="6" y="6" width="${W-12}" height="${H-12}" fill="none" stroke="${ink}" stroke-width="3" rx="6"/></svg>`;return XCITY}
{const _f=xm3Fit;xm3Fit=function(sh){const bg=sh.querySelector('.xm3bg');if(bg&&bg.dataset.k==='city')return;return _f(sh)}}
/* per-puzzle hand-drawn backdrops */
const XBG={};
function xBgFrame(inner,bg='#ead6ae'){return`<svg class="xcity" viewBox="0 0 600 900" preserveAspectRatio="xMidYMid slice"><rect width="600" height="900" fill="${bg}"/>${inner}<rect x="6" y="6" width="588" height="888" fill="none" stroke="#4a3523" stroke-width="3" rx="6"/></svg>`}
const xIk='#4a3523';
function xTree(x,y,s=1,c='#7f9a5c'){return`<g transform="translate(${x},${y}) scale(${s})"><path d="M0 0V18" stroke="${xIk}" stroke-width="2"/><path d="M0-30L16 2H-16Z" fill="${c}" opacity=".75" stroke="${xIk}" stroke-width="1.3" stroke-linejoin="round"/><path d="M0-42L12-14H-12Z" fill="${c}" opacity=".85" stroke="${xIk}" stroke-width="1.3" stroke-linejoin="round"/></g>`}

XBG.piano=()=>{const R=seeded(7202);let g='';
  g+=`<rect width="600" height="900" fill="#e8d3b0"/>`;
  for(let k=0;k<6;k++){const y0=70+k*140;for(let l=0;l<5;l++)g+=`<path d="M20 ${y0+l*12}Q300 ${y0+l*12+(k%2?8:-8)} 580 ${y0+l*12}" stroke="${xIk}" stroke-width="1.1" fill="none" opacity=".45"/>`;
    for(let n=0;n<8;n++){const x=60+n*66+R()*20,y=y0+((R()*5)|0)*6;g+=`<ellipse cx="${x}" cy="${y+6}" rx="7" ry="5" fill="${xIk}" opacity=".55" transform="rotate(-20 ${x} ${y+6})"/><path d="M${x+6} ${y+5}V${y-26}" stroke="${xIk}" stroke-width="1.4" opacity=".55"/>`}}
  g+=`<g transform="translate(470,760)" stroke="${xIk}" stroke-width="2" fill="none"><path d="M0 0L60-70Q80-40 70-10Z" fill="#c9963e" opacity=".75"/><rect x="-30" y="0" width="60" height="40" fill="#8a5a2b" opacity=".7"/><circle cx="0" cy="-2" r="4" fill="${xIk}"/></g>`;
  g+=`<g transform="translate(60,800)" stroke="${xIk}" stroke-width="2" fill="#a8653f" opacity=".8"><path d="M0 0C-20-40 20-60 30-30C40-60 70-40 50 0Z"/><path d="M28-30V-90M28-90l20 6" fill="none"/></g>`;
  g+=`<path d="M0 0H600V40C500 70 420 30 300 50S100 70 0 40Z" fill="#8b2e2e" opacity=".55" stroke="${xIk}" stroke-width="1.5"/>`;return xBgFrame(g,'#e8d3b0')};



['piano'].forEach(k=>XOLD.add(k));
xWrapOld=function(body,id){if(body.querySelector('.xsheet'))return;const d=document.createElement('div');d.innerHTML=xSheet('',520);const sh=d.firstElementChild,pin=sh.querySelector('.xpin');while(body.firstChild)pin.appendChild(body.firstChild);body.appendChild(sh);const bg=sh.querySelector('.xm3bg'),f=XBG[id];if(bg&&f){bg.dataset.k='city';if(!f.c)f.c=f();bg.innerHTML=f.c}};
{const _pp=pzPlay;pzPlay=function(id,build){if(!XOLD.has(id)||id==='pz_pipe')return _pp(id,build);return _pp(id,api=>{const r=build(api);try{xWrapOld(api.body,id)}catch(e){}return r})}}
/* piano draws straight into #stage: wrap everything under the hud */
function xWrapStage(id){const st=$('#stage');if(!st||st.querySelector(':scope>.xsheet'))return;const d=document.createElement('div');d.innerHTML=xSheet('',520);const sh=d.firstElementChild,pin=sh.querySelector('.xpin');[...st.children].forEach(c=>{if(!c.classList.contains('hud')&&!c.classList.contains('qlv'))pin.appendChild(c)});st.appendChild(sh);const bg=sh.querySelector('.xm3bg'),f=XBG[id];if(bg&&f){bg.dataset.k='city';if(!f.c)f.c=f();bg.innerHTML=f.c}st.classList.add('xoldst')}
['piano'].forEach(id=>{const g=GM[id];if(!g||typeof g.run!=='function')return;const o=g.run;g.run=function(...a){const r=o.apply(this,a);return done=>{const x=r(done);try{xWrapStage(id)}catch(e){}return x}}});
const XART={"char_layan": "legacy/art/embedded-char_layan.webp", "char_badr": "legacy/art/embedded-char_badr.webp", "char_nawwar": "legacy/art/embedded-char_nawwar.webp", "char_keeper": "legacy/art/embedded-char_keeper.webp", "char_queen": "legacy/art/embedded-char_queen.webp", "char_engineer": "legacy/art/embedded-char_engineer.webp", "char_prisoner": "legacy/art/embedded-char_prisoner.webp", "char_librarian": "legacy/art/embedded-char_librarian.webp", "char_ghost": "legacy/art/embedded-char_ghost.webp", "char_pirate": "legacy/art/embedded-char_pirate.webp", "cr_twaf": "legacy/art/embedded-cr_twaf.webp", "cr_oldtwaf": "legacy/art/embedded-cr_oldtwaf.webp", "cr_shellcrab": "legacy/art/embedded-cr_shellcrab.webp", "cr_saltbirds": "legacy/art/embedded-cr_saltbirds.webp", "cr_lanterns": "legacy/art/embedded-cr_lanterns.webp", "cr_herder": "legacy/art/embedded-cr_herder.webp", "cr_whiteswarm": "legacy/art/embedded-cr_whiteswarm.webp", "cr_glassbeetle": "legacy/art/embedded-cr_glassbeetle.webp", "cr_echobird": "legacy/art/embedded-cr_echobird.webp", "cr_firstecho": "legacy/art/embedded-cr_firstecho.webp", "cr_giant": "legacy/art/embedded-cr_giant.webp", "cr_backbirds": "legacy/art/embedded-cr_backbirds.webp", "cr_fogwhale": "legacy/art/embedded-cr_fogwhale.webp", "cr_condmoth": "legacy/art/embedded-cr_condmoth.webp", "cr_returnrain": "legacy/art/embedded-cr_returnrain.webp", "cr_hollow": "legacy/art/embedded-cr_hollow.webp", "cr_lightfungus": "legacy/art/embedded-cr_lightfungus.webp", "cr_livingcity": "legacy/art/embedded-cr_livingcity.webp", "cr_glowwhale": "legacy/art/embedded-cr_glowwhale.webp", "cr_mirrorswarm": "legacy/art/embedded-cr_mirrorswarm.webp"};
/* ================= v51: الرسومات المولّدة (عينة: الشخصيات والموسوعة) ================= */
const XCHAR={mapgirl:'char_layan',shipwright:'char_badr',navigator:'char_nawwar'};
const XCRK={twaf:'cr_twaf',oldtwaf:'cr_oldtwaf',shellc:'cr_shellcrab',saltb:'cr_saltbirds',lant:'cr_lanterns',herd:'cr_herder',swarm:'cr_whiteswarm',gbeet:'cr_glassbeetle',echob:'cr_echobird',firstecho:'cr_firstecho',giant:'cr_giant',backbird:'cr_backbirds',fogwhale:'cr_fogwhale',condmoth:'cr_condmoth',returnrain:'cr_returnrain',hollow:'cr_hollow',lightfung:'cr_lightfungus',livingcity:'cr_livingcity',glowwhale:'cr_glowwhale',mirrorswarm:'cr_mirrorswarm'};
const xArt=(k,c='')=>XART[k]?`<img class="xart ${c}" alt="" src="${XART[k]}">`:'';
aScene=(o=>function(i){o(i);const m=document.querySelector('.xvaultm:last-child');if(!m)return;const s=ASTN[i];m.querySelectorAll('.ascl').forEach((r,k)=>{const c=s.sc[k]&&s.sc[k][0],f=XCHAR[c];if(f){r.classList.add('hasart');r.querySelector('i').innerHTML=xArt(f,'xport')}})})(aScene);
aEnc=(o=>function(){o();const m=document.querySelector('.xvaultm:last-child');if(!m)return;const en=aState().enc||[];m.querySelectorAll('.zcr').forEach((r,k)=>{const e=AENC[k];if(e&&en.includes(e.k)&&XCRK[e.k]){r.classList.add('hasart');r.querySelector('i').innerHTML=xArt(XCRK[e.k],'xcr')}})})(aEnc);
/* ================= v52: جزيرة الكنز — المرحلة الأولى ================= */
const XRM=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}};
/* ---------- 0) الخريطة الحية: بحر، نوارس، سفينة، نخيل، آثار أقدام، مشاعل، حفر، الطاقم ---------- */
const XLIFE_FOOT='<svg viewBox="0 0 10 14"><ellipse cx="5" cy="8" rx="3" ry="4.4" fill="#5A3A22" opacity=".55"/><circle cx="3.4" cy="2.6" r="1" fill="#5A3A22" opacity=".55"/><circle cx="5.6" cy="2" r="1" fill="#5A3A22" opacity=".55"/></svg>';
const XGULL='<svg viewBox="0 0 30 12"><path d="M1 8q7-8 14 0q7-8 14 0" fill="none" stroke="#3A2616" stroke-width="1.6" stroke-linecap="round"/></svg>';
const XPARROT='<svg viewBox="0 0 30 34"><path d="M15 6q8 0 9 9q1 10-6 15l-4 3-2-4q-6-5-5-12q1-11 8-11z" fill="#C23A2B" stroke="#3A2616" stroke-width="1.2"/><path d="M9 16q-5 6-2 14l5-3" fill="#2E8A5A" stroke="#3A2616" stroke-width="1.1" class="xpwing"/><path d="M22 9q5 1 5 5l-4 1z" fill="#E8B23A" stroke="#3A2616" stroke-width="1"/><circle cx="19" cy="11" r="1.6" fill="#1E140C"/><path d="M14 30l-2 4M17 30l1 4" stroke="#3A2616" stroke-width="1.2"/></svg>';
const XKID='<svg viewBox="0 0 30 44"><path d="M8 12q7-9 14 0z" fill="#3A2616"/><path d="M6 12h18" stroke="#3A2616" stroke-width="2.2" stroke-linecap="round"/><circle cx="15" cy="16" r="5.2" fill="#F0C9A0" stroke="#3A2616" stroke-width="1.1"/><path d="M9 22h12l2 12H7z" fill="#F4ECD8" stroke="#3A2616" stroke-width="1.1"/><path d="M8 26h14M8 30h14" stroke="#9B2B1F" stroke-width="1.6"/><path d="M7 27q-4 2-4 6M23 27q4 2 4 6" stroke="#3A2616" stroke-width="1.4" fill="none"/><path d="M10 34v8M20 34v8" stroke="#5A3A22" stroke-width="3" stroke-linecap="round"/></svg>';
const XFLAME=c=>`<svg class="xfl" viewBox="0 0 30 46"><g class="f1"><path d="M15 45q-12-6-8-20q2 6 5 7q-2-11 4-21q2 9 7 13q5 8-1 15q-2 4-7 6z" fill="${c||'#E8732A'}"/></g><g class="f2"><path d="M15 44q-8-4-5-14q2 4 4 4q-1-7 3-13q2 7 4 9q3 6-1 10q-2 3-5 4z" fill="#F4B23A"/></g><g class="f3"><path d="M15 43q-4-2-3-8q1 2 2 2q0-4 2-6q1 4 2 5q1 4-3 7z" fill="#FFF3C4"/></g></svg>`;
function xLifeHTML(prog,I){if(I.st!==XST)return'';const L=I.st,P=s=>[s.x/3.6,s.y/4.4];let h='';
  /* waves on the sea edge */
  h+=`<div class="xlw xlwa"></div><div class="xlw xlwb"></div>`;
  /* gulls */
  h+=[[18,8,0],[64,4,3],[80,16,6]].map(([x,y,d])=>`<i class="xgull" style="left:${x}%;top:${y}%;animation-delay:-${d}s">${XGULL}</i>`).join('');
  /* a distant ship on the horizon */
  h+=`<i class="xship2"><svg viewBox="0 0 40 30"><path d="M4 20h32l-5 7H9z" fill="#5A3A22"/><path d="M20 20V3M20 3l11 13H20zM20 6L11 17h9z" fill="#F4ECD8" stroke="#3A2616" stroke-width="1"/><path d="M20 3l6-2v3z" fill="#1E140C"/></svg></i>`;
  /* footprints between solved stations */
  for(let i=0;i<Math.min(prog,L.length-1);i++){const[a,b]=P(L[i]),[c,d]=P(L[i+1]);for(let k=1;k<4;k++){const t=k/4,x=a+(c-a)*t,y=b+(d-b)*t,ang=Math.atan2(d-b,(c-a)*.82)*180/Math.PI+90;h+=`<i class="xlfoot" style="left:${x}%;top:${y}%;transform:translate(-50%,-50%) rotate(${ang}deg) translateX(${k%2?3:-3}px);animation-delay:${(i*3+k)*.08}s">${XLIFE_FOOT}</i>`}}
  /* solved-station traces: the cave burns, digs leave holes, the reef has a boat */
  L.forEach((s,i)=>{if(i>=prog)return;const[x,y]=P(s);
    if(s.id==='pz_xcave')h+=`<i class="xltorch" style="left:${x-6}%;top:${y-6}%">${XFLAME()}</i><i class="xltorch" style="left:${x+6}%;top:${y-6}%">${XFLAME()}</i>`;
    if(s.id==='pz_tdig'||s.id==='pz_tmap')h+=`<i class="xlhole" style="left:${x+5}%;top:${y+4}%"></i>`;
    if(s.id==='pz_xreef')h+=`<i class="xlboat" style="left:${x-9}%;top:${y+2}%"><svg viewBox="0 0 30 20"><path d="M3 12h24l-4 6H7z" fill="#8A5A33" stroke="#3A2616"/><path d="M15 12V2l7 9z" fill="#F4ECD8" stroke="#3A2616"/></svg></i>`;
    if(s.id==='pz_xlock')h+=`<i class="xlglint" style="left:${x}%;top:${y}%"></i>`});
  /* the crew stands on the current station */
  const cur=L[Math.min(prog,L.length-1)];if(cur&&prog<L.length){const[x,y]=P(cur);h+=`<div class="xcrew" style="left:${x}%;top:${y}%"><i class="xkid">${XKID}</i><i class="xparrot">${XPARROT}</i></div>`}
  return`<div class="xlife${XRM()?' still':''}" aria-hidden="true">${h}</div>`}
xHubHTML=(o=>function(){let s=o();const t=txState(),I=txIsle(t);return s.replace('<div class="xstw">',xLifeHTML(t.prog,I)+'<div class="xstw">')})(xHubHTML);
/* the parrot squawks when tapped */
document.addEventListener('click',e=>{const p=e.target.closest&&e.target.closest('.xparrot');if(!p)return;p.classList.remove('hop');void p.offsetWidth;p.classList.add('hop');tone(1400,.05,'square',.03);tone(1100,.06,'square',.03,.07)});

/* ---------- 1) خريطة القرصان: لوحة أكبر، بوصلة حيّة، وشطب الأوامر ---------- */

/* zoom the board onto the island itself, keeping it square */
function xTpZoom(sh){const w=sh.querySelector('.xbw'),b=sh.querySelector('#xb');if(!w||!b)return;const cs=[...b.querySelectorAll('.xc[data-i]')];if(!cs.length)return;const B=b.getBoundingClientRect();if(!B.width)return;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;cs.forEach(c=>{const r=c.getBoundingClientRect();x0=Math.min(x0,r.left-B.left);y0=Math.min(y0,r.top-B.top);x1=Math.max(x1,r.right-B.left);y1=Math.max(y1,r.bottom-B.top)});const cell=cs[0].getBoundingClientRect().width,m=cell*.55,side=Math.max(x1-x0,y1-y0)+2*m,cx=(x0+x1)/2,cy=(y0+y1)/2,k=Math.min(2.2,B.width/side);if(k<1.05)return;w.classList.add('xzoom');b.style.transformOrigin='0 0';b.style.transform=`translate(${B.width/2-cx*k}px,${B.height/2-cy*k}px) scale(${k})`}


/* ---------- 2) ممر الشعاب: منطق حركة واحد، القارب يتجه حيث يتحرك ---------- */
const XBOAT_TOP='<svg viewBox="0 0 40 40"><g class="xbhull"><path d="M20 3q9 8 9 20v10q0 4-9 4t-9-4V23q0-12 9-20z" fill="#9A6230" stroke="#3A2616" stroke-width="1.6"/><path d="M20 7q6 7 6 16v8q0 2-6 2t-6-2v-8q0-9 6-16z" fill="#C9935A" stroke="#3A2616" stroke-width=".8"/><path d="M14 18h12M14 25h12" stroke="#3A2616" stroke-width=".8"/><circle cx="20" cy="21" r="2.2" fill="#3A2616"/><path d="M20 21L31 14" stroke="#3A2616" stroke-width="1.4"/><path d="M20 21q8-8 11-7q-2 6-11 7z" fill="#F4ECD8" stroke="#3A2616" stroke-width="1" class="xbsail"/><path d="M20 3l-3-3h6z" fill="#9B2B1F"/></g></svg>';
const XCORAL=(r,k)=>{const c=['#D9826A','#C96A7A','#E0A15A','#B97AA0'][k%4];let g=`<ellipse cx="20" cy="27" rx="15" ry="7" fill="#BFB49B" stroke="#3A2616" stroke-width="1.1"/>`;for(let i=0;i<3;i++){const x=10+i*10+(r()*4-2);g+=`<path d="M${x} 27q-1-8 ${r()*6-3} -14M${x} 22q3-3 5-4M${x} 20q-3-2-4-5" fill="none" stroke="${c}" stroke-width="2.6" stroke-linecap="round"/>`}g+=`<circle cx="${12+r()*16}" cy="${24+r()*4}" r="1.6" fill="#F4ECD8" stroke="#3A2616" stroke-width=".5"/>`;return`<svg viewBox="0 0 40 40">${g}</svg>`};
const XWHIRL=d=>`<svg viewBox="0 0 40 40"><g class="xwsp"><path d="M20 20m-14 0a14 14 0 1 1 6 11.5M20 20m-9 0a9 9 0 1 1 4 7.4M20 20m-4 0a4 4 0 1 1 2 3.3" fill="none" stroke="#3E6F62" stroke-width="1.4" stroke-linecap="round" opacity=".75"/></g><g transform="rotate(${d*90} 20 20)"><path d="M20 30V9M13 16l7-7 7 7" fill="none" stroke="#F4ECD8" stroke-width="5.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M20 30V9M13 16l7-7 7 7" fill="none" stroke="#1F4E5A" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`;
const XDV=[[0,-1],[1,0],[0,1],[-1,0]];
function xrPathDirs(P,path,d0){/* heading for each step, derived from the actual cells so arrow and motion can never disagree */const w=P.w,out=[];let d=d0;for(let k=1;k<path.length;k++){const a=path[k-1],b=path[k],dx=(b%w)-(a%w),dy=((b/w)|0)-((a/w)|0);d=XDV.findIndex(v=>v[0]===dx&&v[1]===dy);out.push(d)}return out}



/* ---------- 3) مشاعل الكهف: كهف مظلم، لهب حي، ضوء على الجدران، وباب سري ---------- */
function xcCaveWall(seed){const r=seeded(seed);let g='<rect width="320" height="210" fill="#1E1611"/>';
  for(let i=0;i<26;i++){const x=r()*320,y=r()*200,s=14+r()*30;g+=`<path d="M${x} ${y}q${s*.5} ${-s*.3} ${s} 0q${s*.2} ${s*.5} -${s*.2} ${s*.7}q-${s*.6} ${s*.1} -${s*.8} -${s*.7}z" fill="${['#3A2E26','#2E241D','#463729'][i%3]}" stroke="#120C08" stroke-width=".8"/>`}
  /* faint pirate carvings */
  g+=`<g stroke="#6E5A44" stroke-width="1.3" fill="none" opacity=".55" class="xccarv"><path d="M40 40l20 20M60 40L40 60"/><circle cx="270" cy="46" r="11"/><path d="M262 44h16M270 36v20"/><path d="M28 150q14-10 28 0t28 0"/><path d="M250 150l12-14 12 14z"/></g>`;
  /* glowing old stones */
  g+=[[70,180],[150,196],[250,186]].map(([x,y],k)=>`<ellipse class="xcgem" style="animation-delay:-${k}s" cx="${x}" cy="${y}" rx="6" ry="3.4" fill="#7FB7A8"/>`).join('');
  return`<svg class="xcwall" viewBox="0 0 320 210" preserveAspectRatio="xMidYMid slice">${g}</svg>`}


/* ================= v29: kids — exit to main profile, owl mascot, richer animation, 4 new games ================= */
const KSTAR='<svg viewBox="0 0 24 24" class="kst"><path d="M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.2 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8z" stroke="#2B2520" stroke-width="1.4" stroke-linejoin="round"/></svg>';
const OWL=`<svg viewBox="0 0 64 64" class="owl"><g class="owlb"><g class="owlw l"><path d="M14 34q-9 10-3 22q6-3 9-13z" fill="#7A5A3E" ${RK}/></g><g class="owlw r"><path d="M50 34q9 10 3 22q-6-3-9-13z" fill="#7A5A3E" ${RK}/></g>
 <ellipse cx="32" cy="38" rx="19" ry="21" fill="#9C7A5B" ${RK}/><ellipse cx="32" cy="45" rx="12" ry="13" fill="#F0DDB4"/><path d="M27 41q5 3 10 0M27 47q5 3 10 0M27 53q5 3 10 0" stroke="#C9A06A" stroke-width="1.6" fill="none"/>
 <path d="M15 22l3-11 8 8zM49 22l-3-11-8 8z" fill="#7A5A3E" ${RK}/><circle cx="24" cy="28" r="9" fill="#fff" ${RK}/><circle cx="40" cy="28" r="9" fill="#fff" ${RK}/>
 <g class="owle"><circle cx="25" cy="29" r="4.2" fill="#2B2520"/><circle cx="41" cy="29" r="4.2" fill="#2B2520"/><circle cx="26.5" cy="27.4" r="1.5" fill="#fff"/><circle cx="42.5" cy="27.4" r="1.5" fill="#fff"/></g>
 <path d="M29 35l3 5 3-5z" fill="#F0B43C" ${RK}/><path d="M24 59l-2 3M28 59v3M36 59v3M40 59l2 3" stroke="#F0B43C" stroke-width="2.4" stroke-linecap="round"/><circle cx="17" cy="36" r="3" fill="#F4A3A3" opacity=".6"/><circle cx="47" cy="36" r="3" fill="#F4A3A3" opacity=".6"/></g></svg>`;
function kidMascot(el){const bub=el&&el.querySelector('.kbub');const go=(c,t)=>{if(!el)return;el.classList.remove('happy','sad');void el.offsetWidth;el.classList.add(c);if(t)say(t)};
  const say=t=>{if(!bub)return;bub.textContent=t;bub.classList.remove('on');void bub.offsetWidth;bub.classList.add('on')};
  return{say,happy:()=>go('happy',pick(['رائع!','ممتاز!','برافو!','شاطر!','أحسنت!','يا سلام!'])),sad:()=>go('sad',pick(['مو مشكلة!','قرّبت!','نجرب غيرها!'])),cheer:t=>go('happy',t)}}
const khud=(N,extra='')=>`<div class="khud"><div class="kmasc" id="kmc">${OWL}<span class="kbub" id="kbub"></span></div>${N?`<div class="kstars" id="kst">${[...Array(N)].map(()=>`<i>${KSTAR}</i>`).join('')}</div>`:''}${extra}</div>`;
function kidBurst(el,col){const r=el.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,C=col?[col,'#FFD45A','#fff']:['#FFD45A','#FF5F7A','#3FD0E8','#8BE36A','#B48CFF'];
  for(let k=0;k<12;k++){const p=document.createElement('i');p.className='kconf';p.style.cssText=`left:${cx}px;top:${cy}px;background:${C[k%C.length]}`;document.body.appendChild(p);const a=k/12*Math.PI*2+Math.random()*.4,v=40+Math.random()*50;
    p.animate([{transform:'translate(-50%,-50%) scale(1)',opacity:1},{transform:`translate(calc(-50% + ${Math.cos(a)*v}px),calc(-50% + ${Math.sin(a)*v+20}px)) rotate(${Math.random()*360}deg) scale(.6)`,opacity:0}],{duration:650+Math.random()*250,easing:'cubic-bezier(.2,.8,.3,1)',fill:'forwards'});setTimeout(()=>p.remove(),950)}}
function kidStarFly(from,slot){if(!from||!slot)return;const a=from.getBoundingClientRect(),b=slot.getBoundingClientRect(),s=document.createElement('i');s.className='kflystar';s.innerHTML=KSTAR;s.style.cssText=`left:${a.left+a.width/2}px;top:${a.top+a.height/2}px`;document.body.appendChild(s);
  const dx=b.left+b.width/2-(a.left+a.width/2),dy=b.top+b.height/2-(a.top+a.height/2);s.animate([{transform:'translate(-50%,-50%) scale(.6) rotate(0)'},{transform:`translate(calc(-50% + ${dx*.5}px),calc(-50% + ${dy*.5-60}px)) scale(1.6) rotate(180deg)`,offset:.5},{transform:`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(1) rotate(360deg)`}],{duration:620,easing:'ease-in-out'});
  setTimeout(()=>{s.remove();slot.classList.add('on')},600)}
function kidStar(slot,ok){if(!slot)return;if(ok)slot.classList.add('on');else slot.classList.add('off')}



/* memory cards: real 3D flips */


/* follow the light: jelly pads with ripples */


/* copy the drawing: cells pop with paint */


/* ---------- new: فقاعات الألوان ---------- */
function runKidBubble(){return done=>{
  const id='k_bubble',lv=pzLv(id),st=$('#stage'),GOAL=8,COLS=[['#FF5F7A','الحمراء'],['#3FA0E0','الزرقاء'],['#6FCB4E','الخضراء'],['#FFC83D','الصفراء'],['#A77BF0','البنفسجية']];
  const nc=[2,3,3,4,5][lv-1],speed=[34,40,48,56,64][lv-1],every=[1000,900,800,700,620][lv-1],cols=shuffle(COLS.slice()).slice(0,nc),tgt=cols[0];let got=0,miss=0,run=true,last=0,lastSp=0,raf=0,fin=false;const bs=[];
  st.innerHTML=`${khud(0,`<div class="kbgoal"><i style="--c:${tgt[0]}"></i><span>فقّع الفقاعات <b style="color:${tgt[0]}">${tgt[1]}</b> بس!</span></div>`)}<div class="kbprog"><i id="kbp"></i></div><div class="kbtank" id="kbt"><i class="kweed w1"></i><i class="kweed w2"></i><i class="kweed w3"></i><i class="ksandb"></i></div>`;
  const M=kidMascot($('#kmc')),T=$('#kbt');M.say('فقّع!');
  function spawn(){const W=T.clientWidth,H=T.clientHeight,isT=Math.random()<.5||bs.filter(b=>!b.dead&&b.t).length===0,c=isT?tgt:pick(cols.slice(1).length?cols.slice(1):cols),s=50+rnd(24),x=rnd(Math.max(1,W-s));
    const e=document.createElement('button');e.className='kbubble';e.setAttribute('aria-label','فقاعة');e.style.cssText=`--c:${c[0]};width:${s}px;height:${s}px;left:${x}px`;e.innerHTML='<i></i>';T.appendChild(e);const b={e,y:H+4,s,ph:Math.random()*6,t:isT,dead:false};bs.push(b);
    e.onpointerdown=ev=>{ev.preventDefault();if(!run||b.dead)return;if(b.t){b.dead=true;got++;e.classList.add('pop');tone(620+got*45,.09,'sine',.08);kidBurst(e,c[0]);$('#kbp').style.width=(got/GOAL*100)+'%';if(got%3===0)M.happy();setTimeout(()=>e.remove(),320);if(got>=GOAL)end()}
      else{miss++;e.classList.remove('nope');void e.offsetWidth;e.classList.add('nope');tone(180,.15,'triangle',.05);M.sad()}}}
  function loop(ts){if(!run)return;const dt=last?Math.min(60,ts-last)/1000:0;last=ts;if(ts-lastSp>every){lastSp=ts;spawn()}
    for(const b of bs){if(b.dead)continue;b.y-=speed*dt;b.ph+=dt*2.2;b.e.style.transform=`translate(${(Math.sin(b.ph)*9).toFixed(1)}px,${b.y.toFixed(1)}px)`;if(b.y<-b.s-10){b.dead=true;b.e.remove()}}
    for(let k=bs.length-1;k>=0;k--)if(bs[k].dead&&!bs[k].e.isConnected)bs.splice(k,1);raf=requestAnimationFrame(loop)}
  raf=requestAnimationFrame(loop);cleanup.push(()=>{run=false;cancelAnimationFrame(raf)});later(()=>end(),70000);pzHook({tgt,bs,end:()=>end()});
  function end(){if(fin)return;fin=true;run=false;cancelAnimationFrame(raf);stopAll();const acc=got/((got+miss)||1),nl=got>=GOAL&&acc>=.85?Math.min(5,lv+1):acc<.6?Math.max(1,lv-1):lv;pzSetLv(id,nl);
    done({pts:Math.max(0,got*10-miss*3),metric:Math.round(acc*1000),detail:`فقّعت ${got} ${got===1?'فقاعة':'فقاعات'} ${miss?`ولمست ${miss} بلون ثاني`:'بدون أي غلطة'}.${nl>lv?' المرة الجاية ألوان أكثر!':''}`})}}}

/* ---------- new: وين الكرة؟ ---------- */
const CUP_SVG='<svg viewBox="0 0 64 64" class="kcupsv" preserveAspectRatio="xMidYMax meet"><ellipse cx="32" cy="58" rx="22" ry="4" fill="rgba(0,0,0,.25)"/><path d="M12 56L18 10h28l6 46z" fill="var(--cc)" stroke="#2B2520" stroke-width="2.4" stroke-linejoin="round"/><path d="M16 22h32M14 40h36" stroke="rgba(255,255,255,.55)" stroke-width="3"/><ellipse cx="32" cy="10" rx="14" ry="3.4" fill="rgba(0,0,0,.2)" stroke="#2B2520" stroke-width="2"/><path d="M22 14l-3 32" stroke="#fff" stroke-opacity=".35" stroke-width="3" stroke-linecap="round"/></svg>';
function runKidCups(){return done=>{
  const id='k_cups',lv=pzLv(id),N=5,n=lv>=4?4:3,swaps=[2,3,4,5,7][lv-1],dur=[720,620,520,440,360][lv-1],st=$('#stage'),CC=['#FF5F7A','#3FA0E0','#FFC83D','#8BE36A'];let r=0,ok=0,ball=0,listen=false;const slot=[...Array(n).keys()];
  st.innerHTML=`${khud(N)}<div class="kq" id="kq"></div><div class="kcups" id="kcp" style="--n:${n};--dur:${dur}ms">${[...Array(n)].map((_,i)=>`<button class="kcup" data-c="${i}" style="--cc:${CC[i%4]}"><i class="kball"></i>${CUP_SVG}</button>`).join('')}<i class="kcuptable"></i></div>`;
  const cups=[...st.querySelectorAll('.kcup')],M=kidMascot($('#kmc'));const put=()=>cups.forEach((c,i)=>c.style.left=(slot[i]*100/n)+'%');put();
  function round(){if(r>=N){end();return}listen=false;ball=rnd(n);cups.forEach((c,i)=>{c.classList.remove('up','win','no');c.classList.toggle('has',i===ball)});$('#kq').textContent='الكرة تحت هذا الكوب!';M.say('شوف الكرة!');pzHook({ball:()=>ball,listen:()=>listen});
    later(()=>cups[ball].classList.add('up'),300);later(()=>cups[ball].classList.remove('up'),1500);let t=2100;
    for(let k=0;k<swaps;k++){later(()=>{const a=rnd(n);let b=rnd(n-1);if(b>=a)b++;const ia=slot.indexOf(a),ib=slot.indexOf(b);slot[ia]=b;slot[ib]=a;cups[ia].classList.add('arcA');cups[ib].classList.add('arcB');put();tone(380+k*30,.05);later(()=>{cups[ia].classList.remove('arcA');cups[ib].classList.remove('arcB')},dur)},t);t+=dur+90}
    later(()=>{listen=true;$('#kq').textContent='وين الكرة؟';M.say('وين راحت؟')},t)}
  cups.forEach((c,i)=>c.onclick=()=>{if(!listen)return;listen=false;c.classList.add('up');const right=i===ball;
    if(right){ok++;c.classList.add('win');sfx.ok(2);M.happy();kidBurst(c);kidStarFly(c,$('#kst').children[r])}else{c.classList.add('no');sfx.bad();M.sad();kidStar($('#kst').children[r],false);later(()=>cups[ball].classList.add('up'),450)}
    r++;later(()=>{cups.forEach(x=>x.classList.remove('up'));later(round,450)},1500)});
  function end(){stopAll();const nl=ok>=4?Math.min(5,lv+1):ok<=2?Math.max(1,lv-1):lv;pzSetLv(id,nl);done({pts:ok*10,metric:ok/N*1000,detail:`لقيت الكرة ${ok} من ${N} مرات.${nl>lv?' المرة الجاية الأكواب أسرع!':''}`})}
  round()}}

/* ---------- new: المرآة السحرية ---------- */
function runKidMirror(){return done=>{
  const id='k_mirror',lv=pzLv(id),n=[4,4,6,6,6][lv-1],k=[3,4,5,7,8][lv-1],hz=lv>=5,N=3,st=$('#stage'),PAL=['#B48CFF','#FF5F7A','#3FA0E0'];let r=0,ok=0,giv,tgt,me;
  const half=i=>{const x=i%n,y=(i/n)|0;return hz?y<n/2:x<n/2},mir=i=>{const x=i%n,y=(i/n)|0;return hz?(n-1-y)*n+x:y*n+(n-1-x)};
  st.innerHTML=`${khud(N)}<div class="kq" id="kq"></div><div class="kmir ltr${hz?' hz':''}" id="kmr" style="--n:${n}"></div><button class="go-btn" id="kmok">خلصت</button>`;const M=kidMascot($('#kmc'));
  function round(){if(r>=N){end();return}const pool=[...Array(n*n).keys()].filter(half);giv=new Set(shuffle(pool).slice(0,k));tgt=new Set([...giv].map(mir));me=new Set();pzHook({tgt,tap});$('#kmr').style.setProperty('--pc',PAL[r%3]);draw(true);
    $('#kq').textContent=hz?'المرآة تحت! ارسم صورة الرسمة':'ارسم صورة الرسمة في المرآة';M.say('مثل المرآة!')}
  function draw(intro){$('#kmr').innerHTML=[...Array(n*n)].map((_,i)=>half(i)?`<i class="${giv.has(i)?'on':''}" style="--k:${i}"></i>`:`<button class="${me.has(i)?'on':''}" data-i="${i}" aria-label="مربع"></button>`).join('')+'<b class="kmline"></b>';if(intro){const e=$('#kmr');e.classList.remove('in');void e.offsetWidth;e.classList.add('in')}
    $('#kmr').querySelectorAll('button').forEach(b=>b.onclick=()=>tap(+b.dataset.i))}
  function tap(i){if($('#kmr').classList.contains('wait'))return;me.has(i)?me.delete(i):me.add(i);const b=$(`#kmr [data-i="${i}"]`);b.classList.toggle('on',me.has(i));b.classList.remove('pp');void b.offsetWidth;b.classList.add('pp');tone(me.has(i)?700:420,.05)}
  $('#kmok').onclick=()=>{const m=$('#kmr');if(m.classList.contains('wait'))return;const right=me.size===tgt.size&&[...me].every(i=>tgt.has(i));m.classList.add('wait');
    if(right){ok++;sfx.ok(2);M.happy();m.classList.add('yay');kidBurst(m);kidStarFly(m,$('#kst').children[r]);$('#kq').textContent='صورة مطابقة!'}else{sfx.bad();M.sad();kidStar($('#kst').children[r],false);$('#kq').textContent='شوف الفرق';m.querySelectorAll('button').forEach(b=>{const i=+b.dataset.i;if(me.has(i)!==tgt.has(i))b.classList.add(tgt.has(i)?'need':'diff')})}
    r++;later(()=>{m.classList.remove('wait','yay');round()},1800)};
  function end(){stopAll();const nl=ok===N?Math.min(5,lv+1):ok===0?Math.max(1,lv-1):lv;pzSetLv(id,nl);done({pts:ok*10,metric:ok/N*1000,detail:`${ok} من ${N} رسمات مطابقة للمرآة.${nl>lv?' المرة الجاية لوحة أكبر!':''}`})}
  round()}}

/* ---------- new: لا تلمس الذئب! ---------- */
const KWOLF='<svg viewBox="0 0 48 48"><path d="M10 18L8 4l10 8zM38 18l2-14-10 8z" fill="#6E7684" stroke="#2B2520" stroke-width="2" stroke-linejoin="round"/><path d="M8 22q0-14 16-14t16 14q0 10-6 14l-10 8-10-8q-6-4-6-14z" fill="#8E96A3" stroke="#2B2520" stroke-width="2" stroke-linejoin="round"/><path d="M14 30q10 4 20 0l-4 10h-12z" fill="#E8EDF2"/><path d="M16 22l6 3M32 22l-6 3" stroke="#2B2520" stroke-width="2.4" stroke-linecap="round"/><circle cx="18" cy="26" r="2" fill="#2B2520"/><circle cx="30" cy="26" r="2" fill="#2B2520"/><path d="M21 33h6l-3 3z" fill="#2B2520"/><path d="M19 38l2 3 2-3M25 38l2 3 2-3" fill="#fff" stroke="#2B2520" stroke-width="1"/></svg>';
function runKidGo(){return done=>{
  const id='k_go',lv=pzLv(id),H=lv>=3?9:6,show=[1400,1250,1100,950,850][lv-1],gap=[650,580,520,460,420][lv-1],TOT=[14,16,18,20,22][lv-1],flipAt=lv>=4?Math.floor(TOT/2):-1,st=$('#stage'),RAB=CHOICE('rabbit');let t=0,hit=0,fa=0,miss=0,rule=0,live=null,fin=false;
  st.innerHTML=`${khud(0,`<div class="kgrule" id="kgr"></div>`)}<div class="kbprog"><i id="kgp"></i></div><div class="kfield c${H===9?3:3}" id="kgf">${[...Array(H)].map((_,i)=>`<div class="khole"><button class="kcrit" data-h="${i}" aria-label="حفرة"></button><i class="kdirt"></i></div>`).join('')}</div>`;
  const M=kidMascot($('#kmc')),holes=[...st.querySelectorAll('.kcrit')];
  const setRule=()=>{$('#kgr').innerHTML=rule?`اضغط <b class="kw">الذئاب</b> بس! لا تلمس الأرانب`:`اضغط <b class="kr">الأرانب</b>، ولا تلمس الذئب!`;const e=$('#kgr');e.classList.remove('flash');void e.offsetWidth;e.classList.add('flash')};setRule();M.say('جاهز؟');
  function trial(){if(t>=TOT){end();return}if(t===flipAt){rule=1;setRule();M.cheer('العكس الحين!');t++;later(trial,1600);return}
    const h=rnd(H),wolf=Math.random()<.32,e=holes[h];live={h,wolf,hitDone:false};e.innerHTML=wolf?KWOLF:RAB;e.className='kcrit up '+(wolf?'w':'r');pzHook({live:()=>live,tapH:i=>holes[i].onpointerdown({preventDefault(){}})});t++;$('#kgp').style.width=(t/TOT*100)+'%';
    later(()=>{if(live&&live.h===h&&!live.hitDone){const target=rule?wolf:!wolf;if(target)miss++}e.classList.remove('up');live=null;later(trial,gap)},show)}
  holes.forEach((e,i)=>e.onpointerdown=ev=>{ev.preventDefault();if(!live||live.h!==i||live.hitDone)return;live.hitDone=true;const target=rule?live.wolf:!live.wolf;
    if(target){hit++;e.classList.add('bonk');tone(760,.08,'square',.05);kidBurst(e);if(hit%4===0)M.happy();later(()=>e.classList.remove('up','bonk'),220)}else{fa++;e.classList.add('grr');sfx.bad();M.sad();$('#kgf').classList.remove('red');void $('#kgf').offsetWidth;$('#kgf').classList.add('red');later(()=>e.classList.remove('grr'),400)}});
  later(trial,900);
  function end(){if(fin)return;fin=true;stopAll();const tg=hit+miss,acc=(hit/(tg||1))*(1-Math.min(1,fa/Math.max(4,TOT*.3))),nl=acc>=.8?Math.min(5,lv+1):acc<.5?Math.max(1,lv-1):lv;pzSetLv(id,nl);
    done({pts:Math.max(0,hit*10-fa*5),metric:Math.round(clamp(acc,0,1)*1000),detail:`ضربت ${hit} بالصح${fa?`، ولمست ${fa} غلط`:'، وما لمست ولا غلطة'}${miss?`، وفاتك ${miss}`:''}.${nl>lv?' المرة الجاية أسرع!':''}`})}}}

/* treasure map for kids: the chest pops where you tap right */
const _kidMap=kidMap;kidMap=function(lv){const q=_kidMap(lv);q.after=(i,right)=>{const c=$('#ko').children[q.ans];if(c){c.classList.add('kchest');c.innerHTML=`<span class="kmap xchestw s3">${xChestSVG()}</span>`}return 500};return q};

/* registry */
const KID_NEW=[
 {id:'k_bubble',band:'a',maxLv:5,emo:'<svg viewBox="0 0 48 48"><circle cx="18" cy="26" r="12" fill="#7FD8F0" stroke="#2B2520" stroke-width="2"/><circle cx="34" cy="16" r="8" fill="#FF8FB1" stroke="#2B2520" stroke-width="2"/><circle cx="34" cy="36" r="6" fill="#FFD45A" stroke="#2B2520" stroke-width="2"/><path d="M12 20q2-4 6-4" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>',col:['#7FD8F0','#3FA0E0'],name:'فقاعات الألوان',how:['شوف اللون المطلوب','فقّع الفقاعات اللي بهذا اللون بس'],run:runKidBubble},
 {id:'k_cups',band:'a',maxLv:5,emo:'<svg viewBox="0 0 48 48"><path d="M6 40l5-28h12l5 28z" fill="#FF5F7A" stroke="#2B2520" stroke-width="2" stroke-linejoin="round"/><path d="M22 40l5-28h12l5 28z" fill="#3FA0E0" stroke="#2B2520" stroke-width="2" stroke-linejoin="round" opacity=".9"/><circle cx="24" cy="42" r="4" fill="#FFD45A" stroke="#2B2520" stroke-width="1.6"/></svg>',col:['#FFB86B','#FF7A59'],name:'وين الكرة؟',how:['شوف الكرة تحت أي كوب','تابع الأكواب وهي تتحرك','اضغط الكوب اللي فيه الكرة'],run:runKidCups},
 {id:'k_mirror',band:'b',maxLv:5,emo:'<svg viewBox="0 0 48 48"><path d="M24 6v36" stroke="#2B2520" stroke-width="2.4" stroke-dasharray="3 3"/><path d="M22 14q-14-8-16 4q2 10 16 6zM26 14q14-8 16 4q-2 10-16 6zM22 26q-12 2-10 10q6 4 10-4zM26 26q12 2 10 10q-6 4-10-4z" fill="#B48CFF" stroke="#2B2520" stroke-width="1.8" stroke-linejoin="round"/></svg>',col:['#B48CFF','#FF8FD1'],name:'المرآة السحرية',how:['شوف الرسمة في نصف اللوحة','ارسم صورتها في المرآة'],run:runKidMirror},
 {id:'k_go',band:'b',maxLv:5,emo:'<svg viewBox="0 0 48 48">'+ICN.rabbit()+'</svg>',col:['#8BE36A','#3FBF6A'],name:'لا تلمس الذئب!',how:['اضغط الأرانب بسرعة','لا تلمس الذئب أبدًا','انتبه: ممكن تنقلب القاعدة!'],run:runKidGo}];
KID_NEW.forEach(g=>{Object.assign(g,{cat:g.id==='k_bubble'||g.id==='k_go'?'foc':g.band==='a'?'mem':'spa',kid:g.band,hidden:1,noIndex:1,nocd:1,lab:'',why:'',norm:m=>m});KID_GAMES.push(g);I[g.id]=`<span class="kemo">${g.emo}</span>`;G.push(g);GM[g.id]=g});

/* exit to the main profile: hold to leave (so a small child doesn't leave by accident) */
function kidExitBind(){const b=$('#kexit');if(!b)return;let t=null,tm=null;
  const start=e=>{e.preventDefault();clearTimeout(t);b.classList.remove('tip');b.classList.add('hold');t=setTimeout(()=>{t=null;b.classList.remove('hold');sfx.ok(2);KID_VIEW='home';setMode('main')},1100)};
  const stop=()=>{if(t){clearTimeout(t);t=null;b.classList.remove('hold');b.classList.add('tip');clearTimeout(tm);tm=setTimeout(()=>b.classList.remove('tip'),2200)}};
  b.addEventListener('pointerdown',start);['pointerup','pointerleave','pointercancel'].forEach(k=>b.addEventListener(k,stop));b.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();setMode('main')}});b.onclick=e=>e.preventDefault()}
const KEXIT=`<button class="kexit" id="kexit" aria-label="اضغط مطولًا للرجوع للملف الرئيسي"><span class="kxr"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" class="kxbg"/><circle cx="20" cy="20" r="17" class="kxfg" pathLength="100"/></svg><svg viewBox="0 0 24 24" class="kxi" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/></svg></span><small>الملف الرئيسي</small></button>`;

/* ================= v60: رحلة جزيرة الكنز in one card ================= */
let PZ_TRIP=false;
function tripCardHTML(){let voy=1,done=0,total=0,thumb='';
  try{const t=txState(),I=txIsle(t);voy=t.voy;done=t.prog;total=I.st.length;thumb=xImg('map',360,480,I.art(),'xMidYMid meet')}catch(e){}
  const pct=total?Math.round(done/total*100):0;
  return `<button class="card tripc" id="tripgo">${thumb?`<img class="tripimg" alt="" src="${thumb}">`:''}<span class="triptx"><span class="eyebrow">المغامرة الكاملة</span><b>رحلة جزيرة الكنز</b><small>جزيرة الكنز، مملكة البحار السبعة، قصر الملوك السبعة، وأطلس المجهول. كل محطاتها في مكان واحد.</small><span class="tripbar"><i style="width:${pct}%"></i></span><small class="num">الرحلة ${voy} · ${done} من ${total} محطات</small></span><span class="go">‹</span></button>`}
{const _rp=renderPuz;renderPuz=function(){_rp();const v=$('#v-puz');if(!v)return;v.classList.toggle('trip',PZ_TRIP);
  if(PZ_TRIP){v.insertAdjacentHTML('afterbegin',`<div class="triph"><button class="tripback" id="tripback" aria-label="رجوع للألغاز"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></button><div><span class="eyebrow">مدينة الألغاز</span><h1>رحلة جزيرة الكنز</h1></div></div>`);
    $('#tripback').onclick=()=>{PZ_TRIP=false;renderPuz();window.scrollTo(0,0)}}
  else{const anchor=v.querySelector('.pzstory')||v.querySelector('.pzwallet');if(anchor)anchor.insertAdjacentHTML('afterend',tripCardHTML());else v.insertAdjacentHTML('afterbegin',tripCardHTML());const g=$('#tripgo');if(g)g.onclick=()=>{PZ_TRIP=true;renderPuz();window.scrollTo(0,0)}}}}

/* ================= v61: every island station is three stages ================= */
function txStageOf(id){try{const t=txState(),st=txList(t)[t.prog];if(!st||st.id!==id)return null;const mx=pzMax(id),k=(t.stage||0)+1,L=[Math.max(1,Math.round(mx*.25)),Math.max(2,Math.round(mx*.6)),mx];return{k,lv:L[k-1]}}catch(e){return null}}
xHubHTML=(o=>function(){let s=o();try{const t=txState(),st=txList(t)[t.prog];if(!st)return s;const k=t.stage||0,dots='<em class="xstg">'+[0,1,2].map(i=>'<i class="'+(i<k?'on':'')+'"></i>').join('')+'</em>';
  s=s.replace(new RegExp('(class="xst cur"[^>]*>[\\s\\S]*?<span>'+st.n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')(</span>)'),'$1'+dots+'$2')}catch(e){}return s})(xHubHTML);

/* ================= v62: hand-painted frame for every treasure-island station ================= */
const XFRAME='legacy/art/embedded-XFRAME.webp';
document.documentElement.style.setProperty('--xframe','url('+XFRAME+')');
(function(){let cur='';
  function tick(){const pl=$('#play');if(!pl)return;let id='';try{id=RUN&&RUN.queue?RUN.queue[RUN.pos]:''}catch(e){}
    if(!window.XF_IDS){window.XF_IDS=new Set(TX_IDS);[typeof Z3!=='undefined'?Z3:[],typeof PW!=='undefined'?PW:[],typeof ASTN!=='undefined'?ASTN:[]].forEach(L=>L.forEach(x=>x&&x.id&&XF_IDS.add(x.id)))}
    const on=!pl.hidden&&XF_IDS.has(id)&&S_MODE()==='main';pl.classList.toggle('xframe',on);
    {const st0=$('#stage');if(st0)st0.classList.toggle('xin',on&&!!st0.querySelector(':scope>.intro'))}
    if(!on){cur='';const st=$('#stage');if(st)st.style.zoom='';return}
    let t=$('#xft');if(!t){t=document.createElement('div');t.id='xft';pl.appendChild(t)}
    if(cur!==id){cur=id;const s0=$('#stage');if(s0)s0.scrollTop=0;const g=GM[id],sg=txStageOf(id);t.textContent=g?g.name:''}
    }
  try{new MutationObserver(tick).observe($('#stage'),{childList:true})}catch(e){}

  /* fit a tall puzzle into the parchment once per mount (no live resizing, so nothing jitters) */
  let fitKey='';
  function fitOnce(){const pl=$('#play'),st=$('#stage'),b=$('#pzb');if(!pl||!st)return;
    if(!pl.classList.contains('xframe')||!b){fitKey='';if(b)b.style.zoom='';return}
    const k=(RUN&&RUN.queue?RUN.queue[RUN.pos]:'')+'|'+b.childElementCount+'|'+(b.firstElementChild?b.firstElementChild.className:'');if(k===fitKey)return;fitKey=k;
    b.style.zoom='';
    }
  try{new MutationObserver(()=>{tick();fitOnce()}).observe($('#stage'),{childList:true,subtree:true})}catch(e){}
  try{new MutationObserver(()=>{tick();fitOnce()}).observe($('#play'),{attributes:true,attributeFilter:['hidden']})}catch(e){}
  if(!window.__ML_CLASSIC_DIRECT){setInterval(fitOnce,600);setInterval(tick,250);}document.addEventListener('click',e=>{setTimeout(tick,30);if(e.target.closest&&e.target.closest('#play .go-btn'))setTimeout(()=>{const s0=$('#stage');if(s0)s0.scrollTop=0},60)},true)})();

/* ================= v66: three stages on every journey station (kingdom, palace, atlas too) ================= */
function hubStage(id){const H=[[typeof Z3!=='undefined'?Z3:[],typeof zState==='function'?zState:null],[typeof PW!=='undefined'?PW:[],typeof pState==='function'?pState:null],[typeof ASTN!=='undefined'?ASTN:[],typeof aState==='function'?aState:null]];
  for(const [L,st] of H){if(!st)continue;const i=L.findIndex(x=>x&&x.id===id);if(i<0)continue;const a=st();if(a.done[id]||i!==a.prog)return null;
    const mx=pzMax(id),k=Math.min(3,Math.max(1,(Number((S.st.stg||{})[id])||0)+1)),LV=[Math.max(1,Math.round(mx*.25)),Math.max(2,Math.round(mx*.6)),mx];return{k,lv:LV[k-1]}}return null}
txStageOf=(o=>function(id){return o(id)||hubStage(id)})(txStageOf);
function stageGate(orig){return function(api,id){
  const main=hubStage(id),replayInfo=!main&&typeof txStageOf==='function'?txStageOf(id):null,replay=!!(replayInfo&&replayInfo.replay),g=main||(replay?replayInfo:null);
  if(!g)return orig.apply(this,arguments);
  const bucket=replay?'stgRQ':'stgQ';S.st[bucket]=S.st[bucket]||{};const q=S.st[bucket][id]||{hints:0,wrongs:0};
  q.hints+=(Number(api.hints)||0);q.wrongs+=(Number(api.wrongs)||0);
  if(g.k<3){S.st[bucket][id]=q;S.st.stg=S.st.stg||{};if(!replay)S.st.stg[id]=g.k;S.save();api.win(`خلصت المرحلة ${g.k} من ٣. المرحلة ${g.k+1} أصعب وفيها قاعدة جديدة، والمحطة التالية تنفتح بعد المرحلة الثالثة.`);return}
  delete S.st[bucket][id];if(!replay){S.st.stg=S.st.stg||{};delete S.st.stg[id]}
  if(ASTN.some(x=>x.id===id)&&q.hints===0&&q.wrongs===0){const a=aState();a.perfect3=a.perfect3||{};a.perfect3[id]=1}
  S.save();const merged=new Proxy(api,{get(target,key,receiver){if(key==='hints')return q.hints;if(key==='wrongs')return q.wrongs;return Reflect.get(target,key,receiver)}});
  return orig.call(this,merged,id,...Array.prototype.slice.call(arguments,2))}}
if(typeof zWin==='function')zWin=stageGate(zWin);
if(typeof pWin==='function')pWin=stageGate(pWin);
if(typeof aWin==='function')aWin=stageGate(aWin);

/* campaign clock: the spores garden uses an in-world night transition, not a real-world waiting requirement */
{const _ah=aHubHTML;aHubHTML=function(){let h=_ah();const a=aState(),night=aHour()>=19||aHour()<5;if(a.done.pz_acity&&!a.sw?.spores&&!a.nightPass&&!night)h=h.replace('<div class="abtns">','<div class="abtns"><button class="xvault" id="anight">انتظر حلول الليل <b>حديقة الأبواغ</b></button>');return h}}
{const _tb=txBind;txBind=function(){_tb();const b=document.querySelector('#anight');if(b)b.onclick=()=>{const a=aState();a.nightPass=1;S.save();aSwOpen('spores')}}}

/* replays of finished stations also run in three stages */
const JOURNEY=new Set(TX_IDS);[typeof Z3!=='undefined'?Z3:[],typeof PW!=='undefined'?PW:[],typeof ASTN!=='undefined'?ASTN:[]].forEach(L=>L.forEach(x=>x&&x.id&&JOURNEY.add(x.id)));
txStageOf=(o=>function(id){const c=o(id);if(c)return c;if(!JOURNEY.has(id))return null;const mx=pzMax(id),k=((Math.max(0,Number((S.st.stgR||{})[id])||0)%3)+1),LV=[Math.max(1,Math.round(mx*.25)),Math.max(2,Math.round(mx*.6)),mx];return{k,lv:LV[k-1],replay:true}})(txStageOf);
/* the intro shows the stage, not "level x of 8" */
{const _si=showIntro;showIntro=function(){_si.apply(this,arguments);try{const id=RUN&&RUN.queue[RUN.pos],g=JOURNEY.has(id)&&txStageOf(id);if(!g)return;const b=$('#stage .intro .bestline');if(b)b.innerHTML=`المرحلة <b class="num">${g.k}</b> من 3`}catch(e){}}}
/* Campaign ledger: make the whole Atheran journey, its current sub-stage and secret-world progress visible from the atlas. */
{const _campaignHub=aHubHTML;aHubHTML=function(){let h=_campaignHub();if(!aOpen())return h;const a=aState(),done=Math.min(ASTN.length,Math.max(0,Number(a.prog)||0)),current=ASTN[done],stage=current&&!a.done[current.id]?Math.min(3,(Number((S.st.stg||{})[current.id])||0)+1):0,discovered=ASW.filter(w=>a.sw[w.k]||w.cond(a)).length,solved=ASW.filter(w=>a.swd[w.k]).length,traces=new Set(a.tr||[]).size,pct=Math.round(done/ASTN.length*100),next=current?`المحطة التالية: ${current.n}${stage?` · المرحلة ${XAR(stage)} من ٣`:''}`:'اكتملت المحطات الرئيسية؛ بقيت أسرار القارة.';const panel=`<section class="acampaign" aria-label="ملخص حملة أَثْرَان" style="margin:8px 12px 12px;padding:12px 14px;border:1px solid #8B6B43;border-radius:14px;background:linear-gradient(135deg,#F4E8C8,#E7D2A8);color:#49331F;box-shadow:inset 0 0 0 2px #F9F0D9,0 3px 9px #65432120"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center;font-weight:800"><span>سجل الرحلة</span><span>${XAR(done)} / ${XAR(ASTN.length)} محطة</span></div><div role="progressbar" aria-label="تقدم المحطات الرئيسية" aria-valuemin="0" aria-valuemax="${ASTN.length}" aria-valuenow="${done}" style="height:8px;margin:8px 0;background:#C9B48D;border-radius:20px;overflow:hidden"><span style="display:block;width:${pct}%;height:100%;background:#5E8A4E;border-radius:20px"></span></div><div style="font-size:13px;font-weight:700;margin-bottom:7px">${next}</div><div style="display:flex;flex-wrap:wrap;gap:6px;font-size:11px"><span style="padding:4px 8px;background:#FFF8E8;border:1px solid #B99A63;border-radius:20px">آثار البعثة ${XAR(traces)} / ${XAR(ATR.length)}</span><span style="padding:4px 8px;background:#FFF8E8;border:1px solid #B99A63;border-radius:20px">العوالم المكتشفة ${XAR(discovered)} / ٥</span><span style="padding:4px 8px;background:#FFF8E8;border:1px solid #B99A63;border-radius:20px">العوالم المكتملة ${XAR(solved)} / ٥</span></div><div style="font-size:10px;opacity:.78;margin-top:7px">نجمة للإكمال، ونجمة بلا تلميح، ونجمة بلا خطأ — تُحسب عبر المراحل الثلاث.</div></section>`;return h.replace('<div class="xfoot">',panel+'<div class="xfoot">')}}
if(window.__ML_CLASSIC_DIRECT){MODE='main'}else{applyMode();if(!MODE)showModePick();}
