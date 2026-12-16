import {recordBrainRound} from "../results.mjs";
import {preloadArt,decorate,itemArt,artImg,withArt,hasArt,artUrl,artMeta,reducedMotion} from "../art.mjs";
// Art loads in the background: the lab (and its fair-resume/void listeners) never waits for it.
const ng08Index=preloadArt(["NG08"]);
const artReady=Promise.all([ng08Index,preloadArt(["NG04", "NG15", "NG16", "NG24"])]);
// A manifest does not mean its images are decoded. Publish only a complete bead set,
// then choose it once per exposure. A late/failed image must not change the visible count.
let ng24Beads=null;
artReady.then(async()=>{
 const beads=Array.from({length:6},(_,i)=>artImg('NG24',a=>a.role==='bead'&&a.variant===i,'ng-bead'));
 if(beads.some(img=>!img))return;
 try{await Promise.all(beads.map(img=>img.decode()));ng24Beads=beads}catch{/* keep the original glyph set */}
});

import {bindFairResume} from '../fair-resume.mjs';
import {coverGate,sfx} from '../phoenix.mjs';
import {createRound} from './session.mjs';
import {mountRoadTraining} from './road-training.mjs';
const $=s=>document.querySelector(s),root=$('#round'),game=$('#game'),level=$('#level'),mode=$('#mode'),feedback=$('#feedback');
const titles={NG04:'قصر الذاكرة',NG08:'المدينة الدوارة',NG15:'السائق اليقظ',NG16:'الرادار',NG24:'عين التقدير'};
const rooms=['المدخل','المجلس','المكتبة','الحديقة','المطبخ','الشرفة','الممر','المخزن','المرسم','النافورة','البرج','الفناء'];
const objects=['مفتاح','كتاب','جرس','إبريق','ريشة','ساعة','خاتم','مصباح','صدفة','مزهرية','كأس','صندوق','مرآة','بوصلة','ورقة','حجر'];
const headings=['الشمال','الشرق','الجنوب','الغرب'],turns={0:'تقدم للأمام',1:'انعطف يمينًا ثم تقدم',3:'انعطف يسارًا ثم تقدم'},shapes=['●','◆','▲'],textures=['═','≋','⋮'];
const ar=n=>new Intl.NumberFormat('ar-SA',{useGrouping:false}).format(n);
let round,seed=16,epoch=0,frame=0,timer=0,driverStart=null,steerEffect=null;
let roadTraining=null;
function stopSteer(){steerEffect?.cancel();steerEffect=null}
const el=(tag,t='',cls='')=>{const e=document.createElement(tag);e.textContent=t;e.className=cls;return e};
function add(tag,t,cls){const e=el(tag,t,cls);root.append(e);return e}
function btn(p,t,f,key,cls='',disabled=false){const b=el('button',t,cls),owner=round,ticket=epoch;b.type='button';b.dataset.action=key;b.disabled=disabled;b.onclick=e=>{if(b.disabled||!b.isConnected||!root.contains(b)||document.hidden||owner!==round||ticket!==epoch)return;return f(e)};p.append(b);return b}
function stop(){roadTraining?.dispose();roadTraining=null;stopSteer();epoch++;cancelAnimationFrame(frame);clearTimeout(timer);driverStart=null}
function act(type,args={},renderNow=true){const before=round.view();if(!round.dispatch({type,...args})){feedback.textContent='الحركة غير متاحة.';return false}feedback.textContent='';if(renderNow)render();sfx.after(type,before,round.view());return true}
function board(cols,cls=''){const b=add('div','','board '+cls);b.style.setProperty('--columns',String(cols));return b}
function startRoadTraining(){const owner=round;if(owner?.view().id!=='NG15'||owner.view().phase!=='study'||owner.view().mode!=='practice')return;stop();sfx.stop();root.dataset.phase='road-training';roadTraining=mountRoadTraining(root,{onExit:()=>{roadTraining=null;if(round===owner)render()}})}
function selectMode(){const opts=['NG15','NG24'].includes(game.value)?[['practice','تدريب ذاتي'],['timed','عرض موقوت تجريبي']]:[['practice','تدريب']];mode.replaceChildren(...opts.map(([v,t])=>{const e=el('option',t);e.value=v;return e}));$('#mode-label').hidden=opts.length===1}
function newRound(){stop();sfx.stop();seed=(seed+1)>>>0;try{round=createRound(game.value,seed,Number(level.value),mode.value);feedback.textContent='';render();sfx.roundStart(round.view());root.focus({preventScroll:true})}catch{round=null;root.replaceChildren(el('h2','تعذر توليد الجولة'));btn(root,'جرب جولة جديدة',newRound,'next','action')}}
function result(v){const r=v.result;add('h3',v.id==='NG24'?'نتيجة التقدير':r.correct?'أحسنت':'انتهت الجولة','result'+(r.correct?'':' fail'));
 if(v.id==='NG24'){add('p','تقديرك '+ar(r.estimate)+' · العدد الحقيقي '+ar(r.actual));add('p','الخطأ المطلق: '+ar(r.absoluteError)+' · الخطأ النسبي: '+ar(Math.round(r.relativeError*100))+'٪');if(r.observedMs!==null)add('p','تقدير زمن العرض بالمتصفح '+ar(Math.round(r.observedMs))+' ms','muted')}
 else {add('p','النتيجة: '+ar(r.score)+' / '+ar(r.max));if(v.id==='NG15'){const m=r.metrics;add('p','المسار: '+ar(m.roadCorrect)+' / '+ar(m.roadTotal)+' · الإشارات الصحيحة '+ar(m.hits)+' · الفائتة '+ar(m.misses)+' · الإنذارات الخاطئة '+ar(m.falseAlarms));add('p','درجة تجريبية مرجحة بالأولوية، ليست قياسًا معياريًا.','muted')}if(v.id==='NG16')add('p','صحيحة '+ar(r.hits)+' · فائتة '+ar(r.misses)+' · زائدة '+ar(r.falseAlarms))}
 btn(root,'جولة جديدة',newRound,'next','action')}
function scheduleExposure(v){const ticket=epoch;let start=null;function tick(now){if(ticket!==epoch)return;if(start===null)start=now;const elapsed=now-start;if(elapsed>=v.nominalMs){act('exposureComplete',{elapsed});return}frame=requestAnimationFrame(tick)}frame=requestAnimationFrame(tick)}
function scheduleDriver(){const ticket=epoch;let v=round.view();if(v.phase!=='play'||v.id!=='NG15')return;driverStart=null;function tick(now){if(ticket!==epoch)return;if(driverStart===null)driverStart=now;const elapsed=now-driverStart;if(elapsed>=v.stepMs){driverStart=null;act('tick',{elapsed});v=round.view();if(v.phase!=='play'||v.id!=='NG15')return}frame=requestAnimationFrame(tick)}frame=requestAnimationFrame(tick)}
// RC5 art helpers (verified art; chosen by model ids or static position, never by the answer)
// NG04: the room's art name is shown with its picture (same id); engine names stay as fallback
const roomName=id=>artMeta('NG04',x=>x.role==='room'&&x.id===id)?.nameAr??rooms[id];
const LM=['fountain','tower','olive-grove','market','palm-court','gate','red-dome','inn','well','terrace','bathhouse','library','kiln','smith','granary','sundial'];
// NG08 study/navigation is untimed. Prepare the same authored landmarks and
// headings while its cover is visible; never offer controls with bare arrows.
let ng08Scene=null,ng08Warm=null;
function warmCity(retry=false){
 if(!retry&&ng08Warm)return ng08Warm;
 ng08Warm=(async()=>{
  if(retry||!hasArt('NG08'))await (retry?preloadArt(['NG08']):ng08Index);
  const ground=artImg('NG08',a=>a.role==='board');
  const landmarks=LM.map(id=>artImg('NG08',a=>a.role==='landmark'&&a.id===id,'ng-art ng-landmark'));
  const headings=['north','east','south','west'].map(id=>artImg('NG08',a=>a.role==='heading'&&a.path.endsWith('/'+id+'.webp'),'ng-agent'));
  const scene=[ground,...landmarks,...headings];
  if(scene.some(img=>!img))return null;
  await Promise.all(scene.map(img=>img.decode()));
  return {ground,landmarks,headings};
 })().catch(()=>null);
 return ng08Warm;
}
async function prepareCity(retry=false){
 const owner=round,ticket=epoch,status=add('p','جارٍ تجهيز المدينة الدوارة…','muted');
 status.setAttribute('role','status');
 const current=()=>round===owner&&ticket===epoch&&root.contains(status)&&!document.hidden;
 let deadline;
 try{
  const scene=await Promise.race([warmCity(retry),new Promise(resolve=>{deadline=setTimeout(()=>resolve(null),8000)})]);
  if(!current())return;
  if(scene){ng08Scene=scene;render();return}
  status.textContent='تعذر تحميل صور المدينة الدوارة. لم تُحتسب الجولة.';
  const retryButton=btn(root,'إعادة المحاولة',()=>{
   retryButton.remove();status.remove();prepareCity(true)
  },'retry-city','action');
 }finally{clearTimeout(deadline)}
}
function cityCell(c,i,v){
 c.append(ng08Scene.landmarks[i%16].cloneNode());
 if(i===v.pos)c.append(ng08Scene.headings[v.heading]);
 return c
}
function carNode(on){const s=el('span','','car');if(on){const i=artImg('NG15',a=>a.role==='vehicle-state'&&a.path.endsWith('/straight.webp'),'ng-car');if(i)s.append(i);else s.textContent='▰'}return s}
// NG16 is untimed. Expose one coherent R09 scene only after the board,
// all shape/texture combinations and both frames decode. Never save a blind guess.
let radarScene=null;
async function prepareRadar(retry=false){
 const owner=round,ticket=epoch,status=add('p','جارٍ تجهيز الرادار…','muted');
 status.setAttribute('role','status');
 const active=()=>round===owner&&epoch===ticket&&root.contains(status);
 let timeout;
 try{
  const load=async()=>{
   if(retry&&!hasArt('NG16'))await preloadArt(['NG16']);
   else await artReady;
   if(!active())return null;
   const pick=predicate=>artImg('NG16',predicate);
   const scene=[pick(x=>x.role==='board'),pick(x=>x.role==='target-frame'),pick(x=>x.role==='interaction-overlay')];
   for(let shape=0;shape<3;shape++)for(let texture=0;texture<3;texture++){
    scene.push(pick(x=>x.role==='radar-piece'&&x.shape===shape&&x.texture===texture));
   }
   if(scene.some(img=>!img))throw new Error('Incomplete radar scene');
   await Promise.all(scene.map(img=>img.decode()));
   return scene;
  };
  const scene=await Promise.race([load(),new Promise((_,reject)=>{timeout=setTimeout(reject,8000)})]);
  if(active()&&scene){radarScene=scene;render()}
 }catch{
  if(!active())return;
  status.textContent='تعذر تحميل صور الرادار. لم تُحتسب الجولة.';
  const retryButton=btn(root,'إعادة المحاولة',()=>{
   retryButton.remove();status.remove();prepareRadar(true)
  },'retry-radar','action');
 }finally{clearTimeout(timeout)}
}
function radar(n,shape,texture,overlay){withArt(n,artImg('NG16',a=>a.role==='radar-piece'&&a.shape===shape&&a.texture===texture,'ng-art ng-radar'));if(overlay){const o=artImg('NG16',a=>a.path.endsWith((overlay==='reference'?'reference':'selection')+'.webp'),'ng-overlay');if(o)n.append(o)}return n}
function render(){stopSteer();const v=round.view();root.replaceChildren();root.dataset.phase=v.phase;recordBrainRound(v);root.dataset.game=v.id;
 if(v.id==='NG08'){
  root.classList.toggle('has-art',!!ng08Scene);
  if(ng08Scene)root.style.setProperty('--ng-board','url("'+ng08Scene.ground.src+'")');
  else root.style.removeProperty('--ng-board');
 }else decorate(root,v.id);
 add('h2',titles[v.id]);add('p','جولة '+ar(v.seed)+' · درجة '+ar(v.level),'muted');
 if(v.phase==='done'){result(v);return}if(v.phase==='cancelled'){add('p','أُلغيت الجولة بسبب انقطاع العرض أو تجاوز هامش التوقيت. لا نتيجة محتسبة.');btn(root,'جولة جديدة',newRound,'next','action');return}
 if(v.phase==='mask'){const mk=add('div','استعد للإجابة','mask');if(v.id==='NG24')withArt(mk,artImg('NG24',a=>a.role==='mask','ng-art ng-cover'));if(v.id==='NG04')withArt(mk,artImg('NG04',a=>a.role==='cover','ng-art ng-cover'));/* NG04/NG07 'cover' art is a concealment layer (cloth/sheet), not a title cover */const ticket=epoch;timer=setTimeout(()=>{if(ticket===epoch)act('maskComplete')},850);return}
 if(v.id==='NG04'){
  if(v.phase==='study'){add('p','احفظ كل مقتنى في موقعه، ثم استرجع المقتنيات بترتيب مختلف.');const b=board(2,'palace-grid');for(const pair of v.pairs){const c=el('div','','room');c.append(el('strong',roomName(pair.location)),el('span',objects[pair.object]));withArt(c,artImg('NG04',a=>a.role==='shared-collectible'&&a.researchModelId===pair.object,'ng-art ng-object'));withArt(c,artImg('NG04',a=>a.role==='room'&&a.id===pair.location,'ng-art ng-room'));b.append(c)}btn(root,'احجب المقتنيات',()=>act('begin'),'begin','action');return}
  add('p',ar(v.index+1)+' / '+ar(v.total),'stat');withArt(add('h3','ما المقتنى الموجود في '+roomName(v.location)+'؟'),artImg('NG04',a=>a.role==='room'&&a.id===v.location,'ng-art ng-room-q'));const b=board(4,'answers');objects.forEach((x,i)=>withArt(btn(b,x,()=>act('choose',{choice:i}),'object-'+i,'choice'),artImg('NG04',a=>a.role==='shared-collectible'&&a.researchModelId===i,'ng-art ng-object')));return
 }
 if(v.id==='NG08'){
  if(!ng08Scene){prepareCity();return}
  add('p',v.phase==='study'?'تعلم اتجاه البداية. في كل خطوة اختر الموقع التالي وفق الاتجاه النسبي.':'اتجاهك: '+headings[v.heading]+' · '+turns[v.command]);
  add('p','خطوة '+ar(v.index+1)+' / '+ar(v.total)+' · بعد الخطأ تعود للمسار الصحيح دون مضاعفة العقوبة.','muted');
  const b=board(v.n,'city');for(let i=0;i<v.n*v.n;i++){if(v.phase==='study')b.append(cityCell(el('div','','cell'+(i===v.pos?' current':'')),i,v));else{const c=cityCell(btn(b,'',()=>{const old=v.pos;act('move',{choice:i});if(round.view().phase==='play')feedback.textContent=round.view().pos===i?'انتقال صحيح.':'صُحح موقعك للمحطة التالية.'},'cell-'+i,'cell'+(i===v.pos?' current':'')),i,v);c.setAttribute('aria-label','خانة '+ar(i+1)+(i===v.pos?' موقعك الحالي، الاتجاه '+headings[v.heading]:''))}}
  if(v.phase==='study')btn(root,'ابدأ الملاحة',()=>act('begin'),'begin','action');return
 }
 if(v.id==='NG15'){
  if(v.phase==='study'){add('p','اختر المسار المحدد، واضغط الإشارة عند ظهور النجمة فقط. الأولوية تتبدل بين المسار والإشارات. '+(v.mode==='timed'?'تتقدم الخطوات تلقائيًا.':'انتقل يدويًا بعد اختيارك.'));btn(root,'ابدأ',()=>{if(act('begin')&&v.mode==='timed')scheduleDriver()},'begin','action');if(v.mode==='practice')btn(root,'تدريب القيادة — طريق ومنعطفات',startRoadTraining,'road-training','choice');return}
  withArt(add('p',ar(v.index+1)+' / '+ar(v.total)+' · الأولوية: '+(v.priority==='road'?'المسار':'الإشارات'),'stat'),artImg('NG15',a=>a.path.endsWith((v.priority==='road'?'steering':'signal')+'-priority.webp'),'ng-art ng-icon'));
  const b=add('div','','road');b.setAttribute('aria-label','مسارات القيادة');
  const lanes=Array.from({length:3},(_,i)=>{const e=el('div','','lane'+(i===v.road?' target':''));e.append(el('span',i===v.road?'مسار ✓':'','route'),carNode(i===v.lane));b.append(e);return e});{const t=artUrl('NG15',a=>a.path.endsWith('tarmac.webp'));if(t)b.style.setProperty('--ng-tarmac','url("'+t+'")')}
  function steer(i){
   const previous=round.view().lane;if(previous===i)return;
   const car=lanes[previous].querySelector('.car'),destination=lanes[i].querySelector('.car');
   const animate=v.mode==='practice'&&!document.hidden&&!reducedMotion()&&typeof car.animate==='function';
   const before=animate?car.getBoundingClientRect():null;
   if(!act('steer',{choice:i},false))return;
   stopSteer();
   car.replaceWith(carNode(false));destination.replaceWith(car);
   root.querySelectorAll('[data-action^="lane-"]').forEach((e,j)=>{e.classList.toggle('selected',i===j);e.setAttribute('aria-pressed',String(i===j))});
   if(before){const after=car.getBoundingClientRect(),dx=before.left-after.left,dy=before.top-after.top;
    try{
     const effect=car.animate([{translate:dx+'px '+dy+'px'},{translate:'0px 0px'}],{duration:180,easing:'cubic-bezier(.25,.65,.3,1)'});
     steerEffect=effect;effect.finished.then(()=>{if(steerEffect===effect)steerEffect=null}).catch(()=>{});
    }catch{stopSteer()} // Presentation failure must not interrupt an accepted engine action.
   }
  }
  function pointer(e){const r=b.getBoundingClientRect(),i=Math.max(0,Math.min(2,Math.floor((e.clientX-r.left)*3/r.width)));steer(i)}
  b.onpointerdown=e=>{if(!e.isPrimary||e.button!==0)return;try{b.setPointerCapture(e.pointerId)}catch{return}pointer(e)};b.onpointermove=e=>{if(e.isPrimary&&b.hasPointerCapture(e.pointerId))pointer(e)};
  b.onpointercancel=()=>stopSteer(); // Snap to the engine-committed lane, never submit another action.
  const controls=add('div','','road-choices');['يسار','وسط','يمين'].forEach((x,i)=>{const c=btn(controls,x,()=>steer(i),'lane-'+i,'choice'+(i===v.lane?' selected':''));c.setAttribute('aria-pressed',String(i===v.lane))});
  add('div',v.signal===1?'★':v.signal===2?'◆':'—','stimulus');
  btn(root,v.signaled?'تم تسجيل الإشارة':'إشارة!',()=>act('signal'),'signal','action',v.signaled);
  if(v.mode==='practice')btn(root,'الخطوة التالية',()=>act('tick'),'tick');return
 }
 if(v.id==='NG16'){
  if(!radarScene){prepareRadar();return}
  add('p','اختر جميع القطع المطابقة للشكل والنسيج معًا.');radar(add('div',hasArt('NG16')?'':shapes[v.shape]+' '+textures[v.texture],'target-example'),v.shape,v.texture,'reference');const b=board(4,'radar-grid');
  v.cells.forEach((x,i)=>{const c=radar(btn(b,hasArt('NG16')?'':shapes[x.shape]+' '+textures[x.texture],()=>act('choose',{choice:i}),'cell-'+i,'cell'+(v.picks.includes(i)?' selected':'')),x.shape,x.texture,v.picks.includes(i)?'selection':null);c.setAttribute('aria-label','قطعة '+ar(i+1)+': شكل '+ar(x.shape+1)+'، نسيج '+ar(x.texture+1));c.setAttribute('aria-pressed',String(v.picks.includes(i)))});add('p','المحدد: '+ar(v.picks.length),'muted');btn(root,'تحقق',()=>act('submit'),'submit','action');return
 }
 if(v.id==='NG24'){
  if(v.phase==='study'){add('p','قدّر عدد النقاط دون الحاجة إلى إجابة اختيارية. '+(v.mode==='timed'?'ستختفي تلقائيًا.':'أخفها عندما تكون جاهزًا.'));btn(root,'ابدأ العرض',()=>act('begin'),'begin','action');return}
  if(v.phase==='exposure'){const b=add('div','','dots'),beads=ng24Beads;for(let i=0;i<64;i++){const marked=v.positions.includes(i),d=el('span',marked&&!beads?'●':'','dot');if(marked&&beads){const img=beads[i%6].cloneNode();img.decoding='sync';d.append(img)}b.append(d)}if(v.mode==='timed')scheduleExposure(v);else btn(root,'إخفاء',()=>act('exposureComplete',{elapsed:0}),'hide','action');return}
  add('p','كم نقطة تتوقع؟');const input=el('input','','estimate-input');input.type='text';input.inputMode='numeric';input.id='estimate';input.maxLength=2;input.setAttribute('aria-label','العدد المقدر');root.append(input);
  btn(root,'أرسل التقدير',()=>{const value=input.value.trim().replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-1776));if(!/^\d{1,2}$/.test(value)||!act('estimate',{choice:Number(value)}))feedback.textContent='أدخل عددًا صحيحًا من ١ إلى ٦٤.'},'submit','action');return
 }
}
$('#start').onclick=newRound;game.onchange=()=>{selectMode();openGame()};level.onchange=newRound;mode.onchange=newRound;
bindFairResume({getRound:()=>roadTraining?null:round,stop,act,restart:newRound,redraw:render,notify:t=>{feedback.textContent=t}});
// PHOENIX III: the game's start screen (cover) before its first round; no round exists meanwhile
function openGame(){stop();sfx.stop();round=null;feedback.textContent='';if(game.value==='NG08')warmCity();coverGate(root,game.value,titles[game.value],newRound)}
window.addEventListener('pagehide',stop);window.addEventListener('pageshow',()=>{if(!root.children.length&&round?.view().id==='NG15'&&round.view().phase==='study')render()});sfx.mount(document.querySelector('.setup'));selectMode();openGame();
artReady.then(()=>{const v=round?.view?.();if(v&&v.id!=='NG08'&&!roadTraining)decorate(root,v.id)});
