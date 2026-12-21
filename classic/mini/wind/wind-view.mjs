// R02 organic postal roof, never an opaque board. All positions in logical LTR geometry.
import {addEngineeringProp} from '../engineering-stages.mjs';
import {directions} from './wind-engine.mjs';
import {isPortraitReview} from '../portrait-review.mjs';
import {flightPlan,flightPose,shortTurn} from './flight-motion.mjs';
const names=['شمال','شرق','جنوب','غرب'];
const arabic=n=>n.toLocaleString('ar', {numberingSystem:'arab'});
function element(type,cl,text){const n=document.createElement(type);if(cl)n.className=cl;if(text!==undefined)n.textContent=text;return n}
export function makeWindBoard({root,stage,asset,onVane,onLaunch,onStamp,reduced=()=>false,campaign=false}){
 const shell=element('div','wd-app'), card=element('div','wd-roof'),bg=element('img','wd-background'),surface=element('div','wd-field');
 const instruction=element('p','wd-instruction','وجّه الدوّارات نحو الختمين ثم النافذة. اضغط لتدويرها أو اسحب لتوجيهها.');
 const post=element('div','wd-status'),score=element('span','wd-score'),live=element('span','wd-msg'),launch=element('button','wd-launch','أطلق الطائرة');
 shell.lang='ar';shell.dir='rtl';surface.dir='ltr';surface.setAttribute('aria-label','سطح البريد وشبكة الريح');surface.setAttribute('role','group');live.setAttribute('role','status');live.setAttribute('aria-live','polite');launch.type='button';bg.alt='';bg.draggable=false;
 launch.onclick=()=>onLaunch();post.append(score,launch);shell.append(instruction,card,post,live);card.append(bg,surface);root.replaceChildren(shell);
 const lab=Boolean(stage.engineering);
 const pilot=campaign||lab||stage.id==='WIND-EXPERT-R02-01' && new URLSearchParams(location.search).get('windPrototype')==='1';
 let reviewStyle,front;
 if(pilot){shell.classList.add('wd-r07');reviewStyle=document.createElement('link');reviewStyle.rel='stylesheet';reviewStyle.href=new URL('./proto/review.css',import.meta.url);document.head.append(reviewStyle);}
 const fixedPaint=!campaign && !lab && pilot && new URLSearchParams(location.search).get('designR07')==='1';
 const portrait=campaign||lab||fixedPaint && isPortraitReview();
 // Resolve the source once. An abandoned square-image request still competes with a cold portrait load.
 bg.src=asset(portrait?'portrait-roof.webp':'background.webp');
 if(portrait){shell.classList.add('wd-portrait');shell.insertBefore(post,card);}
 if(lab)addEngineeringProp(card,stage,name=>asset('../'+name));
 if(fixedPaint){const baked=element('img','wd-installed'); baked.src=new URL('./proto/roof-fixtures.webp',import.meta.url).href;baked.alt='';baked.draggable=false;card.insertBefore(baked,surface);shell.classList.add('wd-painted');}
 const art=name=>new URL('./proto/'+name,import.meta.url).href;
 const rows=stage.rows,cols=stage.cols,place=(n,cell)=>{n.style.left=100*cell[1]/cols+'%';n.style.top=100*cell[0]/rows+'%';n.style.width=100/cols+'%';n.style.height=100/rows+'%';return n};
 function img(name,label=''){const i=element('img');i.src=asset(name);i.alt=label;i.draggable=false;return i}
 function piece(role,cell,file){const p=place(element('div','wd-piece wd-'+role),cell);if(file)p.append(img(file));surface.append(p);return p}
 if(!fixedPaint)for(const x of stage.obstacles)piece('chimney',x.cell,'shared/chimney_'+(x.art==='obstacle_b'?'teal':'terracotta')+'.webp');
 const window=piece('window',stage.goal.cell,portrait?null:'shared/window_closed.webp');let windowOpen=false;
 // Brickwork, shaded inner room and two timber leaves occupy the identical
 // art registration. Only this stage's review presentation uses these layers.
 function mural(name,cls){const i=element('img',cls);i.alt='';i.draggable=false;i.src=art(name);return i}
 if(portrait){
  shell.classList.add('wd-arch-polish');window.append(mural('brick-gate-recess.webp','wd-chamber'));
  for(const side of ['left','right'])window.append(mural('brick-gate-doors.webp','wd-leaf wd-leaf-'+side));
  instruction.textContent=stage.brief||'وجّه الدوّارات نحو الختمين ثم باب البريد. اضغط لتدويرها أو اسحب لتوجيهها.';
 }
 window.dataset.open='false';window.setAttribute('role','img');window.setAttribute('aria-label',portrait?'باب البريد مغلق حتى جمع الختمين':'نافذة التسليم مغلقة حتى جمع الختمين');
 if(pilot){front=place(element('div','wd-piece wd-portal-front'),stage.goal.cell);const jamb=element('img');jamb.src=art(portrait?'brick-gate-front.webp':'arch-foreground.webp');jamb.alt='';front.append(jamb);front.hidden=!portrait;front.setAttribute('aria-hidden','true');surface.append(front);}
 const seals=new Map(stage.stamps.map(x=>[x.id,piece('stamp',x.cell,'shared/stamp_'+x.id+'.webp')]));
 let headings=[],anim=0,busy=false,dead=false,controller=null;
 const dials=stage.windVanes.map((v,idx)=>{
  const b=place(element('button','wd-dial'),v.cell);b.type='button';b.dataset.vane=String(idx);
  const base=fixedPaint?null:img('shared/wind_base.webp'),assembly=element('span','wd-vane-assembly'),rotor=img('shared/wind_rotor.webp'),arrow=element('i','wd-heading');
  rotor.className='wd-rotor';assembly.setAttribute('aria-hidden','true');assembly.append(rotor,arrow);if(base)b.append(base);b.append(assembly);surface.append(b);
  let origin=null,skipClick=false,angle=null;
  function aim(dir){const target=(dir-1)*90;if(angle===null)angle=target;else {const d=shortTurn(angle,target);angle+=(d===-180?180:d)}assembly.style.transform='rotate('+angle+'deg)';}
  function cardinal(dx,dy){const ax=Math.abs(dx),ay=Math.abs(dy);if(Math.max(ax,ay)<12||Math.max(ax,ay)<1.16*Math.min(ax,ay))return null;return ax>ay?(dx>0?1:3):(dy>0?2:0)}
  function clearPreview(){delete b.dataset.previewHeading;if(headings[idx]!==undefined)aim(headings[idx]);}
  function cancel(){if(!origin)return;origin=null;skipClick=true;clearPreview();}
  b.addEventListener('pointerdown',e=>{if(busy||!e.isPrimary||e.button!==0)return;skipClick=false;origin={id:e.pointerId,x:e.clientX,y:e.clientY};try{b.setPointerCapture(e.pointerId)}catch{}});
  b.addEventListener('pointermove',e=>{if(!origin||e.pointerId!==origin.id||busy)return;const d=cardinal(e.clientX-origin.x,e.clientY-origin.y);if(d===null){clearPreview();return;}b.dataset.previewHeading=directions[d];aim(d);});
  b.addEventListener('pointerup',e=>{
   if(!origin||origin.id!==e.pointerId)return;const dx=e.clientX-origin.x,dy=e.clientY-origin.y;origin=null;
   if(Math.max(Math.abs(dx),Math.abs(dy))<12){clearPreview();return;}skipClick=true;
   const d=cardinal(dx,dy);if(!busy&&d!==null){delete b.dataset.previewHeading;onVane(idx,d);aim(headings[idx]);}else clearPreview();
  });
  b.addEventListener('pointercancel',cancel);b.addEventListener('lostpointercapture',cancel);
  b.addEventListener('click',e=>{if(e.detail!==0&&skipClick){skipClick=false;return}if(!busy)onVane(idx,(headings[idx]+1)%4)});
  b.addEventListener('keydown',e=>{const dir=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(e.key);if(dir>=0){e.preventDefault();if(!busy)onVane(idx,dir)}});
  return {b,aim};
 });
 const plane=element('div','wd-plane');plane.style.width=100/cols+'%';plane.style.height=100/rows+'%';const actor=img('shared/paper_plane.webp');plane.append(actor);surface.append(plane);
 const effects=element('div','wd-effects');surface.append(effects);
 let lastEffect=null;function fx(file,cell,angle=0){clearFX();const e=place(element('div','wd-fx'),cell);e.append(img(file));e.style.transform='rotate('+angle+'deg)';effects.append(e);lastEffect=e}
 function clearFX(){lastEffect?.remove();lastEffect=null}
 const stateText={win:'وصل البريد بالختمين.',missing:'النافذة تحتاج الختمين. غيّر مسار الطائرة.',edge:'بلغت الطائرة حافة السطح. جرّب اتجاهًا آخر.',chimney:'مدخنة تعترض الطريق.',loop:'تكرّر المسار. غيّر اتجاه إحدى الدوّارات.'};
 function paint(x,y,angle,rise=0,bank=0){
  plane.style.transform='translate3d('+x*100+'%, '+y*100+'%, 0)';actor.style.transform='translateY('+(-rise*54)+'%) rotate('+angle+'deg) skewX('+bank*.3+'deg) scale('+(.84+rise*.65)+')';
 }
 function progress(p){const st=new Set(p.stamps);for(const [s,n] of seals)n.classList.toggle('collected',st.has(s));const open=stage.goal.requiredStamps.every(k=>st.has(k));if(open!==windowOpen){if(!portrait){window.firstChild.src=(pilot&&open)?art('arch-recess.webp'):asset('shared/window_'+(open?'open':'closed')+'.webp');if(pilot)front.hidden=!open;}window.dataset.open=String(open);window.setAttribute('aria-label',portrait?(open?'باب البريد مفتوح':'باب البريد مغلق حتى جمع الختمين'):(open?'نافذة التسليم مفتوحة':'نافذة التسليم مغلقة حتى جمع الختمين'));windowOpen=open}score.textContent='الأختام '+arabic(st.size)+' / '+arabic(stage.stamps.length);}
 // The model's verified approach is from the south. Clip in world Y at a fixed
 // threshold inside the opening, independently of the plane art's bank angle.
 function pocket(cut){if(!pilot)return;const pct=Math.min(100,Math.max(0,cut))*1;plane.style.clipPath='inset('+pct.toFixed(2)+'% -25% -25% -25%)';plane.dataset.aperture=String(Math.round(pct));if(fixedPaint)plane.style.opacity=portrait?(pct>=100?'0':'1'):String(1-Math.min(1,Math.max(0,(pct-55)/45)));}
 function frame(p){paint(p.c,p.r,(p.h-1)*90);progress(p);}
 const initialFrame={r:stage.start.cell[0],c:stage.start.cell[1],h:directions.indexOf(stage.start.heading),stamps:[]};
 function lock(v){busy=v;launch.disabled=v;for(const x of dials)x.b.disabled=v}
 function interrupt(){if(pilot){plane.style.clipPath='';plane.style.opacity='';delete plane.dataset.aperture;}anim++;if(controller)controller.abort();controller=null;plane.classList.remove('flying');lock(false)}
 function update(h){interrupt();clearFX();headings=h.slice();live.textContent='';for(let idx=0;idx<dials.length;idx++){const {b,aim}=dials[idx],dr=h[idx],cell=stage.windVanes[idx].cell;delete b.dataset.previewHeading;aim(dr);b.setAttribute('aria-label','دوّارة الصف '+arabic(cell[0]+1)+'، العمود '+arabic(cell[1]+1)+'، اتجاه '+names[dr]);b.dataset.heading=directions[dr]}frame(initialFrame)}
 function frameClock(step,signal){
  return new Promise(resolve=>{
   if(signal.aborted){resolve(false);return}
   let request=0,start=null;
   const settle=value=>{cancelAnimationFrame(request);signal.removeEventListener('abort',abort);resolve(value)};
   const abort=()=>settle(false);
   const watch=time=>{if(start===null)start=time;if(!step(time-start)){settle(true);return}request=requestAnimationFrame(watch)};
   signal.addEventListener('abort',abort,{once:true});request=requestAnimationFrame(watch);
  });
 }
 async function animate(trace){interrupt();clearFX();const token=anim,ac=new AbortController();controller=ac;lock(true);live.textContent='';frame(initialFrame);
  const valid=()=>!dead&&!ac.signal.aborted&&token===anim;const finish=()=>{if(!valid())return false;live.textContent=stateText[trace.outcome];if(!reduced()){const pt=trace.path.at(-1);fx(trace.won?'fx/postmark.webp':'fx/contact_puff.webp',[pt.r,pt.c])}lock(trace.won);controller=null;return true};
  const legs=flightPlan(trace.path),end=trace.path.at(-1);let angle=(initialFrame.h-1)*90,idx=0,trailing=-1,presentationClock=null,entryProgress=0,previousEntryTick=null,sealPlayed=false;
  const collect=p=>{progress(p);if(!sealPlayed&&p.stamps.length){sealPlayed=true;onStamp?.();}};
  if(reduced()||!legs.length){frame(end);collect(end);if(trace.won)pocket(100);return finish()}
  plane.classList.add('flying');
  const complete=await frameClock(elapsed=>{
   if(!valid())return false;
   if(reduced()){frame(end);collect(end);if(trace.won)pocket(100);return false;}
   while(idx<legs.length&&elapsed>=legs[idx].endAt){collect(legs[idx].to);idx++;}
   if(idx===legs.length){frame(end);if(!trace.won)return false;
    if(pilot){
     if(presentationClock===null)presentationClock=elapsed;
     // Only the owner's decorative arrival may lengthen on a stalled renderer.
     // Don't skip the mouth and intermediate occlusion in one late frame.
     // Engine waypoints, stamps, win receipt and the saved result are untouched.
     if(portrait){const dt=previousEntryTick===null?0:elapsed-previousEntryTick;previousEntryTick=elapsed;
      entryProgress=Math.min(1,entryProgress+Math.min(.20,Math.max(0,dt)/530));}
     const lip=portrait?-.26:.50,t=portrait?entryProgress:Math.min(1,(elapsed-presentationClock)/290),depth=(1-lip)*(1-(1-t)**2);
     paint(end.c,end.r-depth,-90);pocket(t===1?100:100*(lip+depth));return t<1;
    }
    if(presentationClock===null){presentationClock=elapsed;fx('fx/delivery_envelope.webp',[end.r,end.c]);}
    return elapsed-presentationClock<200;
   }
   const leg=legs[idx];
   if(trailing!==idx){trailing=idx;fx(leg.from.h===leg.to.h?'fx/trail_straight.webp':'fx/trail_turn.webp',[leg.from.r,leg.from.c],(leg.to.h-1)*90);}
   const pose=flightPose(leg,(elapsed-leg.startAt)/leg.duration,angle);angle=pose.angle;paint(pose.x,pose.y,angle,pose.rise,pose.bank);if(pilot&&trace.won&&leg.last&&end.h===0){pocket(100*(end.r+(portrait?-.26:.50)-pose.y));}return true;
  },ac.signal);
  if(!complete||!valid())return false;plane.classList.remove('flying');return finish();
 }
 function destroy(){dead=true;interrupt();reviewStyle?.remove();shell.remove()}
 return {update,animate,interrupt,destroy,restoreVictory(result){frame(result.path.at(-1));if(result.won)pocket(100);live.textContent=stateText.win;lock(true)},root:shell};
}
