// ساعي الريح — authored view. Display only: every change goes through `send`; the flight animation
// replays the engine's own frames after a confirmed send. No timer.
import {plan,compass,stageOf,hint,ORDER} from './engine.js';
import {F100_ART,F100_SHARED,dirMarker,vaneMarker} from './f100-art.mjs';
const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const DIRS=['شرق','جنوب','غرب','شمال'],SYM=['→','↓','←','↑'];
export function createView({document:doc,send,assetURL,loadAsset,signal}){
 const $=s=>doc.querySelector(s),root=$('#app'),scene=$('.wind-scene'),surface=$('.wind-surface'),area=$('.wind-area'),msg=$('#feedback'),launch=$('#launch'),again=$('#again'),hintBtn=$('#hint'),title=$('.wind-title'),brief=$('.wind-brief'),meter=$('.wind-meter');
 const win=root.ownerDocument.defaultView;
 const reduced=()=>root.ownerDocument.documentElement.dataset.motion==='reduce'||win.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 let state=null,built=null,flight=0,flying=false;
 const timers=new Set();const sleep=ms=>new Promise(r=>{const t=win.setTimeout(()=>{timers.delete(t);r()},ms);timers.add(t)});
 const art=n=>assetURL('assets/'+n+'.webp');
 // FINAL100: a new stage's art is requested only while that stage is open (loadAsset, verified offline store).
 const load=p=>loadAsset?loadAsset(p):Promise.resolve(assetURL(p));
 const lazy=(p,cls,parent)=>{const i=el('img',cls,parent);i.alt='';i.draggable=false;i.decoding='async';load(p).then(u=>{i.src=u},()=>{});return i};
 const el=(tag,cls,parent)=>{const n=root.ownerDocument.createElement(tag);if(cls)n.className=cls;parent?.append(n);return n};
 const img=(n,cls,parent)=>{const i=el('img',cls,parent);i.src=art(n);i.alt='';i.draggable=false;i.decoding='async';return i};
 function setpos(node,[r,c],def){node.style.left=(c+.5)*100/def.board.columns+'%';node.style.top=(r+.5)*100/def.board.rows+'%'}
 function build(){
  const def=stageOf(state.active);flight++;flying=false;area.replaceChildren();
  const fa=F100_ART[def.id];root.classList.toggle('f100',!!fa);scene.style.backgroundImage='';surface.removeAttribute('src');
  if(fa){load(fa.dir+'background.webp').then(u=>{if(built?.id===def.id)scene.style.backgroundImage='url("'+u+'")'},()=>{});
   load(fa.dir+'surface.webp').then(u=>{if(built?.id===def.id)surface.src=u},()=>{});area.style.backgroundSize=100/def.board.columns+'% '+100/def.board.rows+'%'}
  const pic=(n,f,cls,parent)=>fa?lazy(f,cls,parent):img(n,cls,parent);
  const obstacles=new Map(),stamps=new Map();
  for(const o of def.obstacles){const k=o.cell.join(',');const e=pic(o.art,fa?.props[k],'wind-piece',area);setpos(e,o.cell,def);obstacles.set(k,e)}
  const windowEl=pic('window_open',fa?.dir+'goal.webp','wind-piece wind-window',area);setpos(windowEl,def.goal.cell,def);
  for(const s of def.stamps){const e=pic('stamp_'+s.id,F100_SHARED[s.id],'wind-piece wind-stamp',area);setpos(e,s.cell,def);stamps.set(s.id,e)}
  const vanes=def.windVanes.map((v,i)=>{const b=el('button','wind-vane',area);b.type='button';b.dataset.vane=String(i);setpos(b,v.cell,def);pic('wind_base',F100_SHARED.base,'wind-base',b);const r=pic('wind_rotor',F100_SHARED.rotor,'wind-rotor',b);
   // R08: new stages show a separate live arrow (heading from the engine state) and the vane letter; protected stages keep their badge.
   const badge=fa?Object.assign(el('img','wind-dir',b),{alt:'',draggable:false,decoding:'async'}):el('span','wind-badge',b);badge.setAttribute('aria-hidden','true');if(fa)lazy(vaneMarker(v.id),'wind-letter',b).setAttribute('aria-hidden','true');
   b.addEventListener('click',()=>{if(flying)return;send({type:'rotate',i})},{signal});return {b,r,badge,turns:null}});
  const plane=el('div','wind-plane',area);const paper=pic('paper_plane',F100_SHARED.plane,'wind-paper',plane);
  title.textContent='المرحلة '+ar(ORDER.indexOf(def.id)+1)+' · '+def.titleAr;brief.textContent=def.briefAr;
  built={id:state.active,def,obstacles,stamps,windowEl,vanes,plane,paper,fa};
 }
 function paintMeter(picked){const req=built.def.goal.requiredStamps;meter.hidden=!req.length;meter.textContent=req.length?(req.includes('sun')?(picked.includes('sun')?'☀':'○'):'')+' '+(req.includes('moon')?(picked.includes('moon')?'☾':'○'):'')+'  '+ar(picked.length)+'/'+ar(req.length):'';for(const [id,e] of built.stamps)e.classList.toggle('got',picked.includes(id))}
 function home(){const d=built.def;built.plane.classList.remove('delivered');built.plane.style.transition='none';setpos(built.plane,d.start.cell,d);built.paper.style.transform='rotate('+compass.indexOf(d.start.heading)*90+'deg)';void built.plane.offsetWidth;built.plane.style.transition='';for(const e of [...built.obstacles.values(),built.windowEl,built.plane])e.classList.remove('marked');paintMeter([])}
 function paintVanes(){const rec=state.stages[state.active],done=state.completed.includes(state.active);built.vanes.forEach((v,i)=>{const ix=compass.indexOf(rec.headings[i]);if(v.turns===null)v.turns=ix;else{let d=(ix-(v.turns%4)+4)%4;v.turns+=d}v.r.style.transform='rotate('+v.turns*90+'deg)';if(built.fa){const u=dirMarker(compass[ix]);if(v.badge.dataset.h!==compass[ix]){v.badge.dataset.h=compass[ix];load(u).then(x=>{if(v.badge.dataset.h===compass[ix])v.badge.src=x},()=>{})}}else v.badge.textContent=SYM[ix];v.b.setAttribute('aria-label','دوّارة '+built.def.windVanes[i].id+'، اتجاه '+DIRS[ix]);v.b.disabled=flying||done})}
 function controls(){const rec=state.stages[state.active],done=state.completed.includes(state.active);launch.disabled=flying||done;launch.textContent=rec.last&&rec.last!=='win'?'أعد المحاولة':'أرسل الطائرة';again.disabled=flying||done;hintBtn.disabled=flying}
 function settle(){const rec=state.stages[state.active],d=built.def;
  if(state.completed.includes(state.active)){built.plane.classList.add('delivered');setpos(built.plane,d.goal.cell,d);paintMeter(d.goal.requiredStamps.slice());root.dataset.phase='success';msg.textContent='وصلت الرسالة'+(d.goal.requiredStamps.length===2?' مختومة بالشمس والهلال.':d.goal.requiredStamps.length?' مختومة بالشمس.':'.');return}
  root.dataset.phase=rec.last?'error':'play';
  if(!rec.last){home();msg.textContent='المس الدوّارات لاختيار اتجاه الريح، ثم أرسل الطائرة.';return}
  const r=plan(d,rec.headings),f=r.frames.at(-1);home();if(f){setpos(built.plane,f.cell,d);built.paper.style.transform='rotate('+compass.indexOf(f.heading)*90+'deg)';paintMeter(f.picked)}
  (built.obstacles.get(r.at.join(','))||(r.result==='missing'?built.windowEl:built.plane)).classList.add('marked');
  msg.textContent=({chimney:built.fa?'اعترض عائقٌ طريق الرسالة.':'اعترضت المدخنة طريق الرسالة.',edge:'خرجت الرسالة عن مسار الأسطح.',missing:'وصلت الرسالة قبل جمع الأختام المطلوبة.',loop:'عادت الرسالة إلى المسار نفسه.'})[rec.last]||''}
 async function fly(){const d=built.def,rec=state.stages[state.active],r=plan(d,rec.headings),id=++flight;flying=true;paintVanes();controls();home();msg.textContent='الرسالة في الطريق…';
  // The result panel appears ~1.85 s after a saved win: the whole flight must land before it.
  const step=reduced()?60:Math.max(70,Math.min(250,Math.floor(1450/Math.max(1,r.frames.length))));for(const f of r.frames){if(id!==flight||signal.aborted)return;built.paper.style.transform='rotate('+compass.indexOf(f.heading)*90+'deg)';setpos(built.plane,f.cell,d);await sleep(step);if(id!==flight)return;paintMeter(f.picked)}
  if(r.result==='win'&&!reduced())await sleep(160);if(id!==flight)return;flying=false;paintVanes();controls();settle()}
 launch.addEventListener('click',()=>{if(flying)return;const rec=state.stages[state.active];if(rec.last&&rec.last!=='win'){send({type:'retry'});return}send({type:'send'})},{signal});
 again.addEventListener('click',()=>{if(!flying)send({type:'resetStage'})},{signal});
 hintBtn.addEventListener('click',()=>send({type:'hint'}),{signal});
 return {
  setState(next,meta={},error){const prev=state;state=next;if(!built||built.id!==state.active)build();paintVanes();
   if(meta.type==='send'&&!error&&prev&&!flying){fly();return}
   if(meta.type==='send'&&error&&!flying){fly();return}
   if(meta.type==='hint'){msg.textContent=hint(state);root.dataset.phase='hint';controls();return}
   if(meta.type==='rotate'&&error){msg.textContent=error;controls();return}
   if(!flying){controls();settle()}
   if(meta.type==='rotate'&&!error){const i=meta.i;msg.textContent='الدوّارة '+built.def.windVanes[i].id+' باتجاه '+DIRS[compass.indexOf(state.stages[state.active].headings[i])]+' · جاهزة للإرسال.'}},
  dispose(){flight++;for(const t of timers)win.clearTimeout(t);timers.clear()}
 };
}
