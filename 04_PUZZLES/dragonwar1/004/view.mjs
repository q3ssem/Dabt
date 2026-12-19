import {STAGES} from './stages.mjs';
import {smartHint,formatMove} from './hint.mjs';
const assets=new URL('./assets/',import.meta.url);const url=name=>new URL(name,assets).href;
const labels={gold:'الذهبية',teal:'الفيروزية',purple:'البنفسجية',red:'الحمراء'};
export function createView(target,scope,state,send,signal){
 const doc=target.ownerDocument,win=doc.defaultView,root=target.shadowRoot??target.attachShadow({mode:'open'}),controller=new AbortController();let dustR10=null,laurelR10=null,prevCarsR10=null,prevStageR10=null,disposed=false,drag=null,stageId=null,vehicles=[],seals=[],gateEl,board,grid,builds=0,hint=null,hintWorker=null,hintRelease=null;
 const releases=[];const listen=(el,event,fn,opts)=>{if(scope?.listen)releases.push(scope.listen(el,event,fn,opts));else{el.addEventListener(event,fn,opts);releases.push(()=>el.removeEventListener(event,fn,opts));}};
 const style=doc.createElement('link');style.rel='stylesheet';style.href=new URL('./rush.css',import.meta.url).href;
 const shell=doc.createElement('main');shell.dir='rtl';shell.className='rush';shell.innerHTML=`<header><div><small>مختبر العقل VI · THE GRID OF ESCAPE</small><h1>موقف السيارات</h1><p>حرّر طريق الحمراء وأخرجها من البوابة.</p></div><img class="hero" alt="رواء"></header><div class="stageNav"><button class="prev" aria-label="المرحلة السابقة">السابق</button><select class="stages" aria-label="اختيار المرحلة"></select><button class="next" aria-label="المرحلة التالية">التالي</button></div><div class="meta"><span class="progress"></span><span class="moves"></span></div><h2 class="title"></h2><div class="board" aria-label="ساحة السيارات"><div class="grid"></div><div class="exit" aria-label="المخرج"></div></div><div class="gateInfo"></div><div class="status" role="status" aria-live="polite"></div><div class="actions"><button class="hint">تلميح</button><button class="undo">تراجع</button><button class="reset">إعادة</button></div><p class="note">اسحب المركبة في محورها؛ كل انزلاق قانوني يُحسب حركة واحدة. أخرج الحمراء من البوابة لتكتمل المرحلة.</p>`;
 root.replaceChildren(style,shell);{const panel=doc.createElement('div');panel.className='panelR10';panel.setAttribute('aria-hidden','true');const foot=doc.createElement('div');foot.className='footR10';foot.setAttribute('aria-hidden','true');shell.prepend(panel,foot);}const $=q=>shell.querySelector(q);board=$('.board');grid=$('.grid');gateEl=$('.exit');const hero=$('.hero'),selector=$('.stages');
 for(const st of STAGES){const o=doc.createElement('option');o.value=st.id;o.textContent=`${st.displayOrder} — ${st.id}`;selector.append(o);}
 const sendSafe=a=>{if(disposed||signal?.aborted)return;try{return send(a);}catch(e){$('.status').textContent='تعذر حفظ التقدم. أعد المحاولة.';}};
 const transform=(c,dx=0,dy=0)=>`translate3d(calc(${c[1]*100/(c[3]?1:c[2])}% + ${dx}px),calc(${c[0]*100/(c[3]?c[2]:1)}% + ${dy}px),0)`;
 // Input is in screen pixels; only the engine's legal interval can be displayed.
 // Latch intent once. Diagonal drift later in the gesture must not reset a moving car.
 const reduced=()=>win.matchMedia('(prefers-reduced-motion: reduce)').matches||doc.documentElement.dataset.motion==='reduce';
 function sample(d,e){
  const u=d.car[3]?e.clientY:e.clientX,v=d.car[3]?e.clientX:e.clientY;
  const along=u-d.from,across=v-d.crossFrom;
  if(!d.intent&&Math.max(Math.abs(along),Math.abs(across))>=4)
   d.intent=!d.touch||Math.abs(along)>Math.abs(across)?'axis':'cross';
  const raw=d.offset+(d.intent==='axis'?along/d.screenUnit:0);
  d.n=Math.min(d.hi,Math.max(d.lo,raw));d.contact=d.intent==='axis'&&Math.abs(d.n-raw)*d.screenUnit>3;
 }
 function paint(d){
  const px=d.n*d.layoutUnit;
  d.el.style.transform=transform(d.car,d.car[3]?0:px,d.car[3]?px:0);
  d.el.classList.toggle('at-stop',Boolean(d.contact));
 }
 function stop(cancel=true,e=null){
  if(!drag||e&&e.pointerId!==drag.id)return;
  const d=drag;drag=null;if(d.frame!==null)win.cancelAnimationFrame(d.frame);
  if(!cancel&&e)sample(d,e);
  const n=!cancel&&d.intent==='axis'?Math.round(d.n):0;
  // Flush the last finger pose, NOT the previously saved cell. CSS interpolates
  // directly to the position accepted by the engine, without a return-to-origin frame.
  paint(d);void d.el.getBoundingClientRect();
  const ms=reduced()?0:Math.round(65+65*Math.min(1,Math.abs(d.n-n)));
  d.el.style.setProperty('--rush-settle',ms+'ms');
  d.el.classList.remove('dragging','at-stop');
  try{if(d.el.hasPointerCapture?.(d.id))d.el.releasePointerCapture(d.id);}catch{}
  if(n)sendSafe({type:'move',i:d.i,n});
  // Driver updates the model synchronously; a rejected/cancelled move snaps home.
  const c=state.engine.snapshot().cars[d.i];if(c&&d.el.isConnected)d.el.style.transform=transform(c);
 }
 function build(st){stop();stageId=st.id;builds++;grid.replaceChildren();vehicles=[];seals=[];
  for(let i=0;i<36;i++){const tile=doc.createElement('div');tile.className='cell';tile.style.left=`${i%6*100/6}%`;tile.style.top=`${Math.floor(i/6)*100/6}%`;grid.append(tile);}
  st.gates.forEach((g,j)=>{const c=st.cars[g.car],el=doc.createElement('div'),rim=doc.createElement('span');el.className='seal';el.dataset.seal=j;el.style.setProperty('--seal',j?'#217f8a':'#b78225');el.style.width=`${(c[3]?1:c[2])*100/6}%`;el.style.height=`${(c[3]?c[2]:1)*100/6}%`;const at=[...c];at[c[3]?0:1]=g.offset;el.style.transform=transform(at);rim.textContent=`◆ ${j+1}`;el.append(rim);grid.append(el);seals.push(el);});
  st.cars.forEach((c,i)=>{const el=doc.createElement('button'),im=doc.createElement('img');el.type='button';el.className='car';el.dataset.car=i;el.style.width=`${(c[3]?1:c[2])*100/6}%`;el.style.height=`${(c[3]?c[2]:1)*100/6}%`;/* P09 harbor R01: one organic asset per colour and length, from the car's own state (both banks). */const k=['red','teal','purple','gold'].includes(c[4])&&(c[2]===2||c[2]===3)?c[4]+'_'+(c[2]===3?'long':'short'):null;if(k){im.src=url(`harbor-r01/${k}.webp`);im.className='r10';el.dataset.asset=k;el.style.setProperty('--angle',c[3]?'90deg':'0deg');el.style.setProperty('--art-w',c[3]?`calc(100% * ${c[2]} - 8px)`:'calc(100% - 8px)');el.style.setProperty('--art-h',c[3]?`calc(100% / ${c[2]} - 8px)`:'calc(100% - 8px)');}else throw Error('P09 harbor vehicle missing for '+st.id+' car '+i);im.alt='';im.draggable=false;el.append(im);const j=st.gates.findIndex(g=>g.car===i);if(j>=0){el.dataset.seal=j;const badge=doc.createElement('span');badge.className='crest';badge.textContent=`◆${j+1}`;el.append(badge);}grid.append(el);vehicles.push(el);});
  grid.dataset.builds=String(builds);
 }
 function patch(action,error){if(disposed)return;const engine=state.engine,st=engine.stage,snap=engine.snapshot();if(stageId!==st.id){build(st);hint=null;}if(action?.type!=='hint')hint=null;
  const gs=engine.gate(),b=engine.bounds(0);vehicles.forEach((el,i)=>{const c=snap.cars[i];el.style.transform=transform(c);el.classList.toggle('escaped',snap.won&&i===0);el.classList.toggle('focusCar',hint?.car===i);el.disabled=snap.won;el.setAttribute('aria-label',`${labels[c[4]]} ${i+1}، صف ${c[0]+1}، عمود ${c[1]+1}`);if(el.dataset.seal!==undefined)el.dataset.ready=String(gs[+el.dataset.seal]);});seals.forEach((el,j)=>el.dataset.ready=String(gs[j]));
  gateEl.dataset.open=String(b.exit);gateEl.textContent=b.exit?'→':'×';{/* W01 P09 R10: rolling dust on a confirmed slide, laurel on the confirmed win. Presentation only. */
   if(!dustR10){dustR10=doc.createElement('img');dustR10.className='dustR10';dustR10.alt='';dustR10.src=url('harbor-r01/tire_dust.webp');laurelR10=doc.createElement('img');laurelR10.className='laurelR10';laurelR10.alt='';laurelR10.src=url('harbor-r01/victory_wreath.webp');shell.append(laurelR10);}
   if(dustR10.parentNode!==board)board.append(dustR10);
   const prev=prevCarsR10&&prevStageR10===st.id?prevCarsR10:null;prevCarsR10=snap.cars.map(c=>c.slice());prevStageR10=st.id;
   laurelR10.classList.toggle('show',!!snap.won);
   const reduce=reduced();shell.classList.toggle('reduce-motion',reduce);
   if(prev&&action?.type==='move'&&!error&&!reduce&&typeof dustR10.animate==='function'){const i=snap.cars.findIndex((c,k)=>c[0]!==prev[k][0]||c[1]!==prev[k][1]);if(i>=0){const c=snap.cars[i],o=prev[i],dir=(c[0]-o[0])+(c[1]-o[1]),u=100/6,x=(c[1]+(c[3]?.5:(dir>=0?0:c[2])))*u,y=(c[0]+(c[3]?(dir>=0?0:c[2]):.5))*u;dustR10.style.left=x+'%';dustR10.style.top=y+'%';dustR10.style.transform=`translate(-50%,-50%) rotate(${c[3]?90:0}deg)`;dustR10.getAnimations().forEach(an=>an.cancel());dustR10.animate([{opacity:0},{opacity:.8,offset:.3},{opacity:0}],{duration:260,easing:'ease-out'});}}}grid.classList.toggle('focusCorridor',hint?.focus==='corridor');grid.classList.toggle('focusSeals',hint?.focus==='seals');
  selector.value=st.id;for(const o of selector.options){o.disabled=!state.unlocked(o.value);o.textContent=`${STAGES.find(s=>s.id===o.value).displayOrder} — ${o.value}${state.isComplete(o.value)?' ✓':''}`;}
  $('.prev').disabled=st.displayOrder===1||!state.unlocked(STAGES[st.displayOrder-2]?.id);$('.next').disabled=st.displayOrder===20||!state.unlocked(STAGES[st.displayOrder]?.id);$('.undo').disabled=snap.won||!engine.moves;$('.hint').disabled=snap.won;
  $('.progress').textContent=`الإنجاز ${state.completed}/20`;$('.moves').textContent=`الحركات ${engine.moves}`;$('.title').textContent=st.title;$('.gateInfo').textContent=gs.length?`الأختام ${gs.filter(Boolean).length}/${gs.length} · ${b.exit?'البوابة مفتوحة':'البوابة مغلقة'}`:b.exit?'المخرج متاح':'حرّر الممر أمام الحمراء';
  $('.status').textContent=error|| (snap.won?'أحسنت! خرجت الحمراء من الموقف.':hint?.text||'خطط لحركة واحدة في كل مرة.');$('.status').dataset.kind=error?'error':snap.won?'success':'normal';$('.status').dataset.pending=String(Boolean(hint?.pending));if(hint?.move) $('.status').dataset.hintMove=JSON.stringify(hint.move);else delete $('.status').dataset.hintMove;const pose=snap.won?'success':error?'concerned':hint?'thinking':'welcome';if(hero.dataset.pose!==pose){hero.src=url(`leader_${pose}.png`);hero.dataset.pose=pose;}
 }
 listen(grid,'pointerdown',e=>{
  const el=e.target.closest('.car');if(!el||drag||state.engine.won||e.button!==0||disposed)return;
  const i=+el.dataset.car,c=state.engine.snapshot().cars[i],l=state.engine.bounds(i),r=grid.getBoundingClientRect();
  const screenUnit=(c[3]?r.height:r.width)/6,layoutUnit=(c[3]?grid.clientHeight:grid.clientWidth)/6;
  if(screenUnit<=0||layoutUnit<=0)return;e.preventDefault();
  // Read the interpolated transform when a player catches a car mid-settle.
  const css=win.getComputedStyle(el).transform;
  const matrix=css==='none'?null:new win.DOMMatrixReadOnly(css);
  const offset=matrix?(c[3]?matrix.m42:matrix.m41)/layoutUnit-c[c[3]?0:1]:0;
  drag={id:e.pointerId,i,el,car:c,from:c[3]?e.clientY:e.clientX,crossFrom:c[3]?e.clientX:e.clientY,
   touch:e.pointerType==='touch',intent:null,screenUnit,layoutUnit,lo:l.left,hi:l.right+(l.exit?1:0),
   offset:Math.abs(offset)<.002?0:offset,n:offset,contact:false,frame:null};
  try{el.setPointerCapture(e.pointerId);}catch{}el.classList.add('dragging');paint(drag);
 });
 listen(grid,'pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return;const d=drag;sample(d,e);
  if(d.frame===null)d.frame=win.requestAnimationFrame(()=>{d.frame=null;if(drag===d)paint(d);});
 });
 listen(grid,'pointerup',e=>stop(false,e));listen(grid,'pointercancel',e=>stop(true,e));listen(grid,'lostpointercapture',e=>stop(true,e));listen(win,'resize',()=>stop());listen(win,'blur',()=>stop());listen(win,'pagehide',()=>stop());listen(doc,'visibilitychange',()=>{if(doc.hidden)stop();});
 listen(grid,'keydown',e=>{const el=e.target.closest('.car');if(!el)return;const i=+el.dataset.car,c=state.engine.snapshot().cars[i],n=(c[3]?{ArrowUp:-1,ArrowDown:1}:{ArrowLeft:-1,ArrowRight:1})[e.key];if(n){e.preventDefault();sendSafe({type:'move',i,n});}});
 listen(selector,'change',()=>sendSafe({type:'selectStage',stageId:selector.value}));listen($('.prev'),'click',()=>{const s=STAGES[state.engine.stage.displayOrder-2];if(s)sendSafe({type:'selectStage',stageId:s.id});});listen($('.next'),'click',()=>{const s=STAGES[state.engine.stage.displayOrder];if(s)sendSafe({type:'selectStage',stageId:s.id});});
 for(const type of ['hint','undo','reset'])listen($('.'+type),'click',()=>sendSafe({type}));
 function cancelHintWorker(){const release=hintRelease;hintRelease=null;if(release)release();else hintWorker?.terminate();hintWorker=null;}
 function requestHintWorker(){if(!hint?.pending)return;const e=state.engine,snap=e.snapshot();if(typeof Worker!=='function'){hint=formatMove(snap.cars,null);patch({type:'hint'});return;}try{const w=new Worker(new URL('./hint-worker.mjs',import.meta.url),{type:'module'});hintWorker=w;hintRelease=scope?.add(()=>w.terminate())??(()=>w.terminate());const finish=r=>{if(hintWorker!==w||disposed||state.engine!==e)return;cancelHintWorker();hint=formatMove(snap.cars,r);patch({type:'hint'});};w.onmessage=ev=>finish(ev.data);w.onerror=()=>finish(null);w.postMessage({cars:snap.cars,gates:e.stage.gates});}catch{cancelHintWorker();hint=formatMove(snap.cars,null);patch({type:'hint'});}}
 function dispose(){if(disposed)return;cancelHintWorker();stop();disposed=true;controller.abort();for(const release of releases.splice(0).reverse())release();root.replaceChildren();}
 patch();return {patch(action,error){cancelHintWorker();stop();if(action?.type==='hint'&&!error)hint=smartHint(state.engine,state.hints);patch(action,error);if(action?.type==='hint'&&!error)requestHintWorker();},dispose};
}
