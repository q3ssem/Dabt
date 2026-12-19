
import level from './definition.mjs';

export function createView({window,document,scope,signal,send,assetBase,assetURL}) {
function mount(root,dispatch,opts,playSound=()=>{}){
 let e,guess=false,selected=1,drag=null,suppressClick=false,raf=0,timer=0,angle=0,busy=false,seen=0,shown=null,previousPlaces=[],physicsRAF=0,suppressTimer=0,historyKey=null,guessVisible=false,coinNodes=[],worlds=new Map();
 const reduced=()=>root.ownerDocument.hidden||root.ownerDocument.documentElement.dataset.motion==='reduce'||matchMedia('(prefers-reduced-motion: reduce)').matches;
 const b=(id,t)=>`<button id="${id}">${t}</button>`;
 root.innerHTML=`<div class="counter" id="count"></div><div class="scale" aria-label="ميزان ذو كفتين"><img class="pillar" src="${assetURL('assets/w01-r04/scale-08.webp')}" alt=""><img class="beam" src="${assetURL('assets/w01-r04/scale-09.webp')}" alt=""><div class="pan left" aria-label="الكفة اليسرى"><div class="load"></div></div><div class="pan right" aria-label="الكفة اليمنى"><div class="load"></div></div><div class="scale-label left-label">يسار</div><div class="scale-label right-label">يمين</div></div><p class="tray-label">المس القطعة أو اسحبها إلى الكفة</p><div class="coins"></div><div class="actions">${b('weigh','زِن')}${b('identify','تحديد المزيفة')}</div><div id="guess"></div><div class="history" aria-label="سجل الوزنات"></div>`;
 const q=s=>root.querySelector(s),scale=q('.scale'),beam=q('.beam'),coins=q('.coins'),panL=q('.pan.left'),panR=q('.pan.right');
 function geometry(a){angle=a;let w=scale.clientWidth,rad=a*Math.PI/180,half=w*.31*.94,pivot=44;beam.style.top=`${pivot-beam.offsetHeight/2}px`;beam.style.transform=`rotate(${a}deg)`;for(let [pan,sign] of [[panL,-1],[panR,1]]){pan.style.left=`${w/2+sign*half*Math.cos(rad)}px`;pan.style.top=`${pivot+sign*half*Math.sin(rad)+6}px`}}
 const ro=new ResizeObserver(()=>geometry(angle));ro.observe(scale);ro.observe(beam); /* Recenter R04 after the intrinsic beam height resolves. */ opts.signal?.addEventListener('abort',()=>{ro.disconnect();cancelAnimationFrame(raf);clearTimeout(timer);cancelAnimationFrame(physicsRAF);drag?.ghost?.remove();clearTimeout(suppressTimer);worlds.clear();drag=null},{once:true});
 // Decorative contact solver: equal visual masses, never reads the hidden fake or sign.
 function renderBodies(world){for(const body of world.bodies){body.el.style.width=body.el.style.height=(body.r*2)+'px';body.el.style.left=(body.x-body.r)+'px';body.el.style.top=(body.y-body.r)+'px';body.el.style.transform=`rotate(${body.spin}deg)`;}}
 function settle(world){const {bodies,W,H}=world;const g=0.33;let hit=false;for(const a of bodies){a.vy+=g;a.vx*=.96;a.vy*=.988;a.x+=a.vx;a.y+=a.vy;a.spin*=.96;if(a.x<a.r){a.x=a.r;a.vx=Math.abs(a.vx)*.28}if(a.x>W-a.r){a.x=W-a.r;a.vx=-Math.abs(a.vx)*.28}if(a.y>H-a.r){if(a.vy>2.5)hit=true;a.y=H-a.r;a.vy=-Math.abs(a.vy)*.24;a.vx*=.72;}if(a.y<a.r){a.y=a.r;a.vy=Math.max(0,a.vy)}}
 for(let k=0;k<5;k++){for(let i=0;i<bodies.length;i++)for(let j=i+1;j<bodies.length;j++){let a=bodies[i],b=bodies[j],dx=b.x-a.x,dy=b.y-a.y,dist=Math.hypot(dx,dy),min=a.r+b.r-1.4;if(dist<min){if(dist<.01){dx=.01;dy=0;dist=.01}let nx=dx/dist,ny=dy/dist,p=(min-dist)*.51;a.x-=nx*p;a.y-=ny*p;b.x+=nx*p;b.y+=ny*p;let rel=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;if(rel<0){let impulse=-rel*.54;a.vx-=impulse*nx;a.vy-=impulse*ny;b.vx+=impulse*nx;b.vy+=impulse*ny;if(-rel>2.5)hit=true}}}for(const a of bodies){a.x=Math.max(a.r,Math.min(W-a.r,a.x));a.y=Math.max(a.r,Math.min(H-a.r,a.y));}}return hit;}
 // Keep the visual contact solver at its authored 60 Hz regardless of panel Hz.
 // Retain residual time between frames; bound catch-up after stalls, never score here.
 const simStep=1000/60;
 let lastSimFrame=null,carry=0;
 function tick(now){
  carry+=lastSimFrame===null?simStep:Math.min(4*simStep,Math.max(0,now-lastSimFrame));
  lastSimFrame=now;
  const steps=Math.min(4,Math.floor((carry+1e-7)/simStep));
  carry=Math.max(0,carry-steps*simStep);
  let active=false;
  for(const w of worlds.values()){
   if(w.frames<=0)continue;
   let hit=false;
   for(let k=0;k<steps && w.frames>0;k++){hit=settle(w)||hit;w.frames--;}
   if(hit&&w.frames>7&&performance.now()-w.lastSound>110){w.lastSound=performance.now();playSound('contact')}
   if(steps)renderBodies(w);
   active ||= w.frames>0;
  }
  physicsRAF=active?requestAnimationFrame(tick):0;
 }
 function loads(places){for(const [pan,key] of [[panL,'L'],[panR,'R']]){const load=pan.querySelector('.load'),ids=places.map((p,i)=>p===key?i+1:0).filter(Boolean),old=worlds.get(key),W=load.clientWidth,H=load.clientHeight;if(old&&old.ids.join(',')===ids.join(',')&&old.W===W&&old.H===H)continue;load.replaceChildren();let cols=ids.length<=1?1:ids.length<=3?ids.length:ids.length<=8?4:5;let rows=Math.ceil(ids.length/cols);const r=Math.min(ids.length===1?25:19,(W-4)/(2*cols),(H-3)/(2*rows));const world={ids,W,H,bodies:[],frames:reduced()?0:95,lastSound:0};ids.forEach((id,i)=>{let el=document.createElement('span');el.className='load-object';el.dataset.object=id;let label=document.createElement('b');label.textContent=id;el.append(label);load.append(el);let prior=old?.bodies.find(b=>b.id===id),row=Math.floor(i/cols),n=Math.min(cols,ids.length-row*cols),slot=i%cols,x=W/2+(slot-(n-1)/2)*(r*2),y=H-r-row*(r*2);let body={id,el,r,x:prior?Math.max(r,Math.min(W-r,prior.x)):x,y:prior?Math.max(r,Math.min(H-r,prior.y)):Math.max(r,y-(reduced()?0:18)),vx:0,vy:0,spin:0};if(!prior&&!reduced()){body.vx=(i%2?-.3:.3);body.spin=i%2?4:-4}world.bodies.push(body)});worlds.set(key,world);if(reduced()){for(let i=0;i<45;i++)settle(world)}renderBodies(world)}previousPlaces=[...places];if(!physicsRAF&&[...worlds.values()].some(w=>w.frames>0)){lastSimFrame=null;carry=0;physicsRAF=requestAnimationFrame(tick);}}
 // Mount the twelve inventory nodes once; update only affected attributes.
 coins.innerHTML=Array.from({length:12},(_,i)=>`<button class="coin" data-i="${i+1}" data-object="${i+1}"><span class="object-number">${i+1}</span></button>`).join('');
 coinNodes=[...coins.children];
 function paint(){if(e.solved)guess=false;const places=shown||e.places;const count=`الوزنات المتبقية: ${e.l.budget-e.history.length} · الاحتمالات: ${e.candidates.length}`;if(q('#count').textContent!==count)q('#count').textContent=count;loads(places);
 coinNodes.forEach((el,i)=>{const p=places[i];if(el.dataset.place!==p){el.dataset.place=p;el.setAttribute('aria-label',`قطعة ${i+1} ${p==='T'?'صينية':p==='L'?'يسار':'يمين'}`)}el.disabled=busy||e.solved||e.history.length>=e.l.budget});
 if(guess!==guessVisible){guessVisible=guess;q('#guess').innerHTML=guess?`<div class="actions"><select id="pick" aria-label="رقم القطعة">${e.places.map((_,i)=>`<option value="${i+1}" ${selected===i+1?'selected':''}>${i+1}</option>`).join('')}</select>${b('heavy','أثقل')}${b('light','أخف')}</div>`:'';}
 const hk=JSON.stringify(e.history);if(hk!==historyKey){historyKey=hk;q('.history').innerHTML=e.history.length?e.history.map((h,i)=>`<div>وزنة ${i+1}: يسار ${h.p.map((p,j)=>p==='L'?j+1:null).filter(Boolean).join('،')} | يمين ${h.p.map((p,j)=>p==='R'?j+1:null).filter(Boolean).join('،')} — ${h.r===0?'تعادل':h.r>0?'اليسار أثقل':'اليمنى أثقل'}</div>`).join(''):'<div>سجل الوزنات · تظهر النتيجة هنا</div>'}
 root.querySelectorAll('.actions button,.actions select').forEach(n=>n.disabled=busy||e.solved);q('#weigh').disabled=busy||e.solved||e.history.length>=e.l.budget;root.setAttribute('aria-busy',String(busy));}
 function move(target,duration,done){cancelAnimationFrame(raf);if(reduced()){geometry(target);done?.();return}let start=performance.now(),from=angle;const step=now=>{let t=Math.min(1,(now-start)/duration),f=1-Math.exp(-6*t)*(Math.cos(10*t)+.6*Math.sin(10*t));geometry(t===1?target:from+(target-from)*f);if(t<1)raf=requestAnimationFrame(step);else done?.()};raf=requestAnimationFrame(step)}
 function render(x,rebase){if(e&&rebase){cancelDrag();cancelAnimationFrame(raf);clearTimeout(timer);busy=false;shown=null;guess=false;selected=1;seen=0;previousPlaces=[];worlds.clear();cancelAnimationFrame(physicsRAF);physicsRAF=0;geometry(0)}const fresh=!rebase&&e&&x.history.length>seen;e=x;seen=x.history.length;if(fresh){let last=x.history.at(-1);busy=true;shown=last.p;paint();playSound('chain');move(-last.r*9,780,()=>{playSound('settle');timer=setTimeout(()=>{shown=null;paint();move(0,460,()=>{busy=false;paint()})},reduced()?0:650)});}else{if(!busy){geometry(0);shown=null}paint()}}
 root.addEventListener('click',ev=>{if(suppressClick){suppressClick=false;return}if(busy||e.solved)return;let t=ev.target.closest('button');if(!t)return;if(t.dataset.i){let i=+t.dataset.i;dispatch({type:'place',i,p:{T:'L',L:'R',R:'T'}[e.places[i-1]]})}else if(t.id==='weigh')dispatch({type:'weigh'});else if(t.id==='identify'){guess=!guess;paint()}else if(t.id==='heavy'||t.id==='light'){selected=+q('#pick').value;dispatch({type:'guess',i:selected,s:t.id==='heavy'?1:-1})}},opts);
 root.addEventListener('pointerdown',ev=>{suppressClick=false;let t=ev.target.closest('.coin');if(t&&!t.disabled&&!drag&&!e.solved&&!busy){drag={i:+t.dataset.i,x:ev.clientX,y:ev.clientY,id:ev.pointerId};t.setPointerCapture?.(ev.pointerId)}},opts);
 root.ownerDocument.defaultView.addEventListener('pointermove',ev=>{if(!drag||drag.id!==ev.pointerId)return;if(!drag.ghost&&Math.hypot(ev.clientX-drag.x,ev.clientY-drag.y)>9){let g=document.createElement('div');g.className='coin-ghost';g.dataset.object=drag.i;g.innerHTML=`<span class="object-number">${drag.i}</span>`;root.closest("main").append(g);drag.ghost=g}if(drag.ghost){const main=root.closest('main'),r=main.getBoundingClientRect(),k=r.width/main.offsetWidth||1;drag.ghost.style.left=(ev.clientX-r.left)/k+'px';drag.ghost.style.top=(ev.clientY-r.top)/k+'px';let pan=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('.pan');panL.classList.toggle('drop',pan===panL);panR.classList.toggle('drop',pan===panR)}},opts);
 function finish(ev,cancel){if(!drag||drag.id!==ev.pointerId)return;let d=drag;drag=null;d.ghost?.remove();panL.classList.remove('drop');panR.classList.remove('drop');if(cancel){suppressClick=true;clearTimeout(suppressTimer);suppressTimer=setTimeout(()=>suppressClick=false,180);return}if(!d.ghost)return;suppressClick=true;let target=document.elementFromPoint(ev.clientX,ev.clientY),pan=target?.closest('.pan'),tray=target?.closest('.coins');if(root.contains(target)&&(pan||tray))dispatch({type:'place',i:d.i,p:pan?(pan===panL?'L':'R'):'T'});clearTimeout(suppressTimer);suppressTimer=setTimeout(()=>suppressClick=false,180)}
 function cancelDrag(){if(drag){const d=drag;drag=null;d.ghost?.remove();const el=coinNodes[d.i-1];if(el?.hasPointerCapture?.(d.id))el.releasePointerCapture(d.id);panL.classList.remove('drop');panR.classList.remove('drop')}clearTimeout(suppressTimer);suppressClick=false}
 root.ownerDocument.defaultView.addEventListener('pointerup',ev=>finish(ev,false),opts);root.ownerDocument.defaultView.addEventListener('pointercancel',ev=>finish(ev,true),opts);root.addEventListener('lostpointercapture',ev=>finish(ev,true),opts);
 function suspend(){cancelDrag();cancelAnimationFrame(raf);clearTimeout(timer);cancelAnimationFrame(physicsRAF);physicsRAF=0;for(const w of worlds.values()){w.frames=0;for(let i=0;i<60;i++)settle(w);renderBodies(w)}busy=false;shown=null;geometry(0);if(e)paint();cancelAnimationFrame(physicsRAF);physicsRAF=0;for(const w of worlds.values()){w.frames=0;for(let i=0;i<60;i++)settle(w);renderBodies(w)}}
 return {render,suspend};
}



 const board=document.getElementById('board'),feedback=document.getElementById('status'),model=window.Engine;
 const view=mount(board,command=>send({type:'source',command}),{signal});
 for(const type of ['hint','reset'])scope.listen(document.getElementById(type),'click',()=>send({type}));
 scope.listen(board.ownerDocument,'visibilitychange',()=>{if(board.ownerDocument.hidden)view.suspend()});
 return {
  setState(raw,action,error){
    const state=model.snapshot(raw);
    view.render(state,action.type==='reset'||action.type==='restore');
    feedback.textContent=state.solved?'أحسنت!':error||(action.type==='hint'?model.hint(raw):action.engineMessage||'');
    feedback.dataset.phase=state.solved?'success':error?'error':action.type==='hint'?'hint':'interact';
    feedback.dataset.error=String(!!error);
  },
  dispose(){for(const animation of board.getAnimations({subtree:true}))animation.cancel();board.replaceChildren()}
 };
}
