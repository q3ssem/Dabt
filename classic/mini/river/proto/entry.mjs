import {pierUV} from './waterfront.mjs';
import {createRiver,names,departure,finished} from '../engine.mjs';
import {createProtoScene} from './scene-2d.mjs';
import {sampleVoyage,voyageDuration,sampleTransfer,transferDuration} from './motion.mjs';

const CHECKPOINT=[5,0],PAIR=['wolf','dog'],PROOF_MASK=24,DX=5.5,WATER_Z=1.45;
// Separate benches fore/aft make both illustrated animals readable in side view.
const SEATS=[[-.16,.085,-.32],[1.28,.085,.34]];
const GROUND=[[.068,.46],[.10,.54],[.073,.62],[.126,.67],[.084,.78],[.12,.88]];
const MASS={wolf:.86,sheep:1,grass:.17,cat:.38,mouse:.1,cheese:.15,dog:.92,hen:.3,corn:.21,fox:.62};
const REST={phase:0,kind:'rest',effort:0,dip:0,drive:0,wet:false};
const still=(side=0)=>({x:(side?1:-1)*DX*.5,y:0,z:WATER_Z,yaw:0,roll:0,pitch:0});
const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt)n.textContent=txt;return n;};
const fmt=n=>n.toLocaleString('ar');
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const matches=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
const closeAngle=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)))<.012;
const xyz=p=>[p.x,p.y,p.z];
const clone=o=>JSON.parse(JSON.stringify(o));
function vesselPoint(h,local){
 const [x,y,z]=local,p=h.pitch||0,r=h.roll||0,a=h.yaw||0;
 const xp=x*Math.cos(p)-y*Math.sin(p),yp=x*Math.sin(p)+y*Math.cos(p);
 const yr=yp*Math.cos(r)-z*Math.sin(r),zr=yp*Math.sin(r)+z*Math.cos(r);
 return {x:h.x+xp*Math.cos(a)+zr*Math.sin(a),y:h.y+yr,z:h.z-xp*Math.sin(a)+zr*Math.cos(a)};
}
function sheet(){
 const href=new URL('./review.css',import.meta.url).href;
 let link=[...document.querySelectorAll('link[data-river-proto-css]')].find(x=>x.href===href);
 if(!link){link=el('link');link.rel='stylesheet';link.href=href;link.dataset.riverProtoCss='';const settled=()=>{link.dataset.ready='1';};link.addEventListener('load',settled,{once:true});link.addEventListener('error',settled,{once:true});document.head.append(link);}
 return link;
}
function setup(stage){
 const fill=createRiver(stage);
 for(const mask of CHECKPOINT){
  for(let i=0;i<stage.items.length;i++)if(mask&(1<<i)){if(!fill.pick(i).ok)throw new Error('R07 checkpoint cargo mismatch');}
  if(!fill.sail().ok)throw new Error('R07 checkpoint crossing mismatch');
 }
 const s=fill.snapshot();
 const pairMask=PAIR.map(key=>stage.items.indexOf(key)).reduce((m,i)=>i<0?256:m|(1<<i),0);
 if(s.stage!=='RIVER-C07'||!matches(s.crossings,CHECKPOINT)||fill.view().side!==0||pairMask!==PROOF_MASK)
  throw new Error('R07 C07 stage/source changed');
 return s;
}

/** Local-only proof. Routing and UI are opt-in; no production storage callback. */
export function mountRiverPrototype(host,{stage,asset,settings={},play=()=>{},signal}={}){
 const params=new URLSearchParams(location.search);
 if(stage?.id!=='RIVER-C07'||params.get('riverPrototype')!=='1')throw new Error('R07 review opt-in required');
 if(signal?.aborted)return {destroy(){}};
 const styles=sheet();
 const checkpoint=setup(stage),own=new AbortController(),opts={signal:own.signal};
 let model=createRiver(stage,checkpoint),history=[],slots=new Map(),prefs=settings,hull=still(0),stroke={...REST},wake=null;
 let dead=false,paused=false,auto=false,inspecting=false,manualTurn=0,completed=false,epoch=0,raf=0,pending=null,busy='';
 let override=new Map(),trace=[],lastRiders=[],groundCache=new Map(),resizeObserver=null,cameraSize='';
 const scope=el('section','r07-river');scope.dataset.riverProto='';
 if(!styles.sheet&&!styles.dataset.ready){scope.style.visibility='hidden';const show=()=>scope.style.removeProperty('visibility');styles.addEventListener('load',show,opts);styles.addEventListener('error',show,opts);if(styles.sheet)show();}
 scope.setAttribute('aria-label','عرض النهر بالرسم اليدوي ثنائي الأبعاد');scope.dir='rtl';
 const badge=el('p','r07-badge','R07 · نهر مرسوم · ثنائي الأبعاد');
 const summary=el('p','r07-proof-note','بداية مثبتة من المرحلة الأصلية بعد رحلتين قانونيتين. ذهاب وعودة بالذئب والكلب، ولا تُكتب هذه التجربة في حفظ اللعبة.');
 const stats=el('p','r07-stats');
 const frame=el('div','r07-world');frame.dir='ltr';
 const backdrop=el('img','r07-background');backdrop.src=asset('river/portrait-banks.webp');backdrop.alt='';backdrop.decoding='async';backdrop.draggable=false;
 const world=el('div','r07-renderer');world.dataset.protoRenderer='';
 const overlays=el('div','r07-overlay');overlays.dir='rtl';
 const waterlog=el('p','r07-waterlog');waterlog.setAttribute('role','status');
 frame.append(backdrop,world,overlays,waterlog);
 const actionBar=el('div','r07-actions'),riderBar=el('div','r07-riderbar'),reviewBar=el('div','r07-tools');
 const button=(id,label,parent,cb)=>{
  const b=el('button','r07-command',label);b.type='button';b.dataset.protoAction=id;
  b.addEventListener('click',cb,opts);parent.append(b);return b;
 };
 const sail=button('sail','اعبر النهر',actionBar,()=>void cross());
 const undoButton=button('undo','تراجع',actionBar,()=>undo());
 const resetButton=button('reset','نقطة البداية',actionBar,()=>reset());
 const demo=button('play','شغّل مسار المراجعة',reviewBar,()=>void playRoute());demo.dataset.protoDemo='';
 const step=button('step','خطوة واحدة',reviewBar,()=>void nextProof());
 const spin=button('inspect','افحص ٣٦٠°',reviewBar,()=>void spinBoat());spin.dataset.protoSpin='';
 const pause=button('pause','إيقاف مؤقت',reviewBar,()=>{
   if(!busy&&!auto)return;paused=!paused;scene.setPaused?.(paused);updateControls();
   if(!paused&&!busy&&auto)void continueProof(epoch);
 });
 const inspectText=el('p','r07-inspection','الالتفاف بالزوايا المرسومة؛ الفحص يعرضها في مكانها دون تغيير المرحلة.');
 scope.append(badge,summary,stats,frame,riderBar,actionBar,reviewBar,inspectText);
 scope.insertBefore(actionBar,frame);
 host.replaceChildren(scope);
 let scene,artReady=false;
 try{scene=createProtoScene({host:world,theme:prefs.theme??'light',reduced:isReduced(),asset,riderKeys:stage.items,onReady(status){
   if(dead)return;
   artReady=status==='ready';scope.dataset.artStatus=status;
   if(!artReady)setStatus('تعذّر تحميل رسوم المرحلة. أعد فتح عرض المراجعة.');
   render();updateControls();
 }});}
 catch(e){
   world.replaceChildren(el('p','r07-error','تعذّر تشغيل لوحة الرسم في هذا المتصفح.'));
   scope.dataset.protoState='unsupported';[sail,undoButton,resetButton,demo,step,spin,pause].forEach(b=>b.disabled=true);
   return {undo(){},reset(){},destroy(){own.abort();scope.remove();},setSettings(){}};
 }
 function isReduced(){return prefs.reducedMotion===true||prefs.motion==='reduce';}
 function maskList(){return model.snapshot().crossings;}
 function setStatus(v){waterlog.textContent=v;}
 function bankOf(i,v=model.view()){return v.right>>i&1;}
 function shorePoint(i,side,v=model.view()){
   // Fixed species roles even when another moves, so the others cannot snap seats.
   const anchor=GROUND[i%GROUND.length],u=side?1-anchor[0]:anchor[0],v0=anchor[1],cacheKey=i+':'+side;
   if(groundCache.has(cacheKey))return groundCache.get(cacheKey);
   const at=scene.waterAt?.(u,v0),out={x:at?.x??(side?1:-1)*(4.7-i*.18),y:0,z:at?.z??(i*.45-2)};
   if(!Number.isFinite(out.x+out.z)||Math.abs(out.z)>30){out.x=(side?1:-1)*(4.7-i*.18);out.z=i*.45-2;}
   groundCache.set(cacheKey,out);return out;
 }
 function pierPoint(side,place=0){
   // R07 pier head planks: normalized to the uncropped two-bank painting.
   const {u,v}=pierUV(side,place);
   const q=scene.waterAt?.(u,v);
   return {x:q?.x??(side?3.44:-3.44),y:.06,z:q?.z??-.68};
 }
 function shoreWalk(from,to){return clamp(Math.hypot(to.x-from.x,to.z-from.z)/3.8,.36,1.20);}
 function transferPlan({from,to,dock,mass,kind,side}){
   const land=kind==='land';
   const walkFrom=land?dock:from,walkTo=land?to:dock,walk=shoreWalk(walkFrom,walkTo);
   const options={from:xyz(land?from:dock),to:xyz(land?dock:to),mass,kind,side};
   const jump=transferDuration(options),time=walk+jump;
   return {seconds:time,sample(t){
     const s=time*t;
     if(land?s>jump:s<walk){
       const u=clamp((s-(land?jump:0))/walk),e=u*u*(3-2*u);
       return {x:walkFrom.x+(walkTo.x-walkFrom.x)*e,y:walkFrom.y+(walkTo.y-walkFrom.y)*e,z:walkFrom.z+(walkTo.z-walkFrom.z)*e,phase:'walk',gait:Math.sin(u*Math.PI*6)*Math.sin(Math.PI*u),hullDrop:0,hullRoll:0,legTuck:0,crouch:0};
     }
     const tJump=clamp((s-(land?0:walk))/jump),hold=.14;
     // A real planted pause on the pier, carved out of the existing transfer
     // duration. No change to boat timing, legal state or voyage generator.
     if(!land&&tJump<hold)return {...dock,phase:'platform',legTuck:0,crouch:0,gait:0,hullRoll:0,hullDrop:0};
     if(land&&tJump>1-hold)return {...dock,phase:'platform',legTuck:0,crouch:0,gait:0,hullRoll:0,hullDrop:0};
     const q=sampleTransfer(land?tJump/(1-hold):(tJump-hold)/(1-hold),options);
     // Crouch at the precise painted deck centre; do not inch off the timber
     // before takeoff. Use the same unchanged motion curve for airborne arc.
     if(!land && (q.phase==='approach'||q.phase==='prepare')) {q.x=dock.x;q.z=dock.z;}
     else if(!land && q.phase==='flight'){
       const u=clamp((q.progress-.33)/.36);
       q.x=dock.x+(to.x-dock.x)*.96*u;q.z=dock.z+(to.z-dock.z)*.96*u;
     }
     if(land && q.phase==='contact'){/* original settle ends on dock */}
     return q;
   }};
 }
 function seatPoint(i,h=hull){return vesselPoint(h,SEATS[slots.get(i)??0]);}
 function staticPose(i,v){
   if(v.selected.includes(i)){return {...seatPoint(i),yaw:hull.yaw,roll:hull.roll,pitch:hull.pitch,onboard:true};}
   const side=bankOf(i,v);return {...shorePoint(i,side,v),yaw:side?Math.PI:0,onboard:false};
 }
 function noteFrame(kind,dt){
  const v=model.view();const out={now:performance.now(),phase:kind,visualPhase:scope.dataset.protoPhase,hull:{...hull},stroke:{...stroke},riders:lastRiders.map(r=>({...r})),side:v.side,trips:v.trips,onboard:lastRiders.filter(r=>r.onboard).map(r=>r.id),dt};
  if(trace.length>=3600)trace.shift();trace.push(out);
 }
 function render(kind='moored',dt=0){
   if(dead)return;
   const v=model.view();
   lastRiders=stage.items.map((id,i)=>({id,...(override.get(i)??staticPose(i,v))}));
   if(scope.dataset.protoPhase!==kind)scope.dataset.protoPhase=kind;
   if(scope.dataset.protoTrips!==String(v.trips))scope.dataset.protoTrips=v.trips;
   if(scope.dataset.protoSide!==String(v.side))scope.dataset.protoSide=v.side;
   scene.render({hull,riders:lastRiders,stroke,wake,theme:prefs.theme??'light',inspection:inspecting,phase:kind,paused},dt);
   if(busy||kind==='moored')noteFrame(kind,dt);
   if(!busy&&!auto)moveLabels(v);
 }
 function moveLabels(v){
   for(const a of overlays.children){
    const i=+a.dataset.riderIndex,p=lastRiders[i];if(!p)continue;
    // The renderer owns painted actors. This target remains hit-area only.
    const q=scene.project?.(p);
    if(q){a.style.left=(q.u*100)+'%';a.style.top=(q.v*100)+'%';}
    a.dataset.onboard=String(p.onboard===true);
    a.disabled=!artReady||!!busy||auto||bankOf(i,v)!==v.side||v.won;
    a.setAttribute('aria-pressed',String(v.selected.includes(i)));
   }
 }
 const riderButtons=new Map();
 stage.items.forEach((key,i)=>{
   const hot=el('button','r07-hotspot',names[key]);hot.type='button';hot.setAttribute('aria-label',names[key]);hot.dataset.riderIndex=i;hot.dataset.protoTarget=key;
   hot.addEventListener('click',()=>void pick(i),opts);overlays.append(hot);
   const b=el('button','r07-rider',names[key]);b.type='button';b.dataset.protoRider=key;
   b.addEventListener('click',()=>void pick(i),opts);riderBar.append(b);riderButtons.set(i,b);
 });
 function updateControls(){
   const v=model.view(),m=maskList(),routes=[...CHECKPOINT,PROOF_MASK,PROOF_MASK];
   completed=matches(m,routes)&&!busy&&!v.selected.length;
   scope.dataset.protoCompleted=completed?'1':'0';
   scope.dataset.protoRunning=(busy||auto)?'1':'0';scope.dataset.protoPaused=paused?'1':'0';
   const visibleLoad=busy==='voyage'||busy==='unload'?lastRiders.filter(r=>r.onboard).length:v.selected.length;
   const where=busy==='voyage'?'في المجرى':v.side?'ضفة الوصول':'ضفة البداية';
   stats.textContent=where+' · الرحلات: '+fmt(v.trips)+' · الركّاب: '+fmt(visibleLoad)+' / '+fmt(stage.capacity)+' · '+(completed?'اكتمل مسار الذهاب والعودة':'معرض للمراجعة');
   for(const [i,b] of riderButtons){b.disabled=!artReady||!!busy||auto||bankOf(i,v)!==v.side||v.won;b.setAttribute('aria-pressed',String(v.selected.includes(i)));}
   sail.disabled=!artReady||!!busy||auto||v.won;undoButton.disabled=!history.length;step.disabled=!artReady||!!busy||auto||completed;
   demo.disabled=!artReady||!!busy||auto;spin.disabled=!artReady||!!busy||auto;pause.disabled=!busy&&!auto;
   pause.textContent=paused?'تابع العرض':'إيقاف مؤقت';
 }
 function remember(){history.push({save:model.snapshot(),slots:[...slots],hull:{...hull}});}
 function cancel(){epoch++;paused=false;auto=false;inspecting=false;busy='';if(raf)cancelAnimationFrame(raf);raf=0;if(pending){const done=pending;pending=null;done(false);}stroke={...REST};wake=null;override.clear();scene?.clearEffects?.();}
 function finishVisual(){busy='';override.clear();wake=null;stroke={...REST};render();updateControls();}
 function reset(){
   cancel();model=createRiver(stage,checkpoint);slots.clear();history=[];hull=still(0);trace=[];manualTurn=0;setStatus('نقطة البداية: رحلتان مثبتتان. اختر حمولة الذهاب.');finishVisual();
 }
 function undo(){
   const h=history.pop();if(!h)return;cancel();model=createRiver(stage,h.save);slots=new Map(h.slots);hull=h.hull;
   setStatus('أُلغي آخر تغيير في هذه المعاينة فقط.');finishVisual();
 }
 function animate(seconds,draw){
  if(dead)return Promise.resolve(false);
  if(isReduced()){draw(1,0);return Promise.resolve(true);}
  const ownEpoch=epoch;let elapsed=0,last=0;const ms=seconds*1000;
  return new Promise(resolve=>{
   pending=resolve;
   function frameAt(now){
    if(dead||ownEpoch!==epoch)return;
    const d=last?now-last:0;last=now;
    if(!paused)elapsed+=d;
    if(isReduced()&&!paused)elapsed=ms;
    if(!paused)draw(Math.min(1,elapsed/ms),Math.min(.08,d/1000));
    if(elapsed>=ms){pending=null;raf=0;resolve(true);}
    else raf=requestAnimationFrame(frameAt);
   }
   draw(0,0);raf=requestAnimationFrame(frameAt);
  });
 }
 function refuse(r){
  if(r.error==='unsafe')setStatus('لا تترك '+r.pair.map(i=>names[stage.items[i]]??stage.items[i]).join(' و')+' معًا دون الربّانة.');
  else if(r.error==='capacity')setStatus('القارب يحمل راكبين فقط.');
  else setStatus('اختر من الضفة التي يقف عندها القارب.');
  play('error');updateControls();
 }
 async function pick(i){
   if(dead||busy||!Number.isInteger(i))return false;
   const v=model.view(),at=v.selected.includes(i),from=staticPose(i,v),previousSlot=slots.get(i);remember();
   const r=model.pick(i);if(!r.ok){history.pop();refuse(r);return false;}
   if(!at){const used=new Set(slots.values());slots.set(i,used.has(0)?1:0);}else slots.delete(i);
   const keepYaw=hull.yaw,baseHull={...hull},to=staticPose(i,model.view()),weight=MASS[stage.items[i]]??.5;
   const nextEpoch=epoch,kind=at?'land':'board',request=transferPlan({from,to,dock:pierPoint(v.side,previousSlot??slots.get(i)??0),mass:weight,kind,side:v.side?1:-1});
   play('select');busy=kind;paused=false;setStatus(at?'ينزل الراكب إلى الضفة…':'يصعد الراكب إلى القارب…');updateControls();
   const good=await animate(request.seconds,(t,dt)=>{
    const p=request.sample(t);
    hull={...baseHull,y:baseHull.y+p.hullDrop,roll:baseHull.roll+p.hullRoll};
    override.set(i,{x:p.x,y:p.y,z:p.z,yaw:at?to.yaw:keepYaw,legTuck:p.legTuck,crouch:p.crouch,step:p.gait,walk:p.gait,transfer:p.phase,onboard:at?['approach','prepare'].includes(p.phase):['contact','settle','settled'].includes(p.phase)||t===1});
    render(kind+':'+p.phase,dt);
   });
   if(!good||nextEpoch!==epoch||dead)return false;
   hull=baseHull;setStatus(at?'نزل الراكب.':'ركب '+(names[stage.items[i]]??stage.items[i])+' القارب.');finishVisual();return true;
 }
 async function cross(){
   if(dead||busy)return false;
   const startView=model.view(),nextEpoch=epoch,held=startView.selected.slice();remember();
   const r=model.sail();if(!r.ok){history.pop();refuse(r);return false;}
   busy='voyage';paused=false;updateControls();setStatus(startView.side?'يستدير القارب ويعود إلى الضفة الأولى…':'يعبر القارب إلى ضفة الوصول…');
   const dst=startView.side?Math.PI:0,opts={from:startView.side,turn:!closeAngle(hull.yaw,dst),load:held.length,dx:DX};
   let wasWet=false;
   if(!isReduced())play('ripple');else play('move');
   const good=await animate(voyageDuration(opts),(t,dt)=>{
    const q=sampleVoyage(t,opts),w=q.stroke;
    hull={x:q.x,y:q.y,z:q.z+WATER_Z,yaw:q.yaw,roll:q.roll,pitch:q.pitch};
    stroke=t>0&&t<1?{...w,kind:w.phase,phase:w.cycle,active:true,effort:1}:{...REST};
    wake=q.wake;
    for(const i of held)override.set(i,{...seatPoint(i),yaw:hull.yaw,onboard:true,roll:hull.roll,pitch:hull.pitch});
    if(!isReduced()&&stroke.wet&&!wasWet)play('oar');
    wasWet=stroke.wet;render(q.phase,dt);
   });
   if(!good||nextEpoch!==epoch||dead)return false;
   const m=model.view();
   stroke={...REST};wake=null;
   if(held.length){
    busy='unload';setStatus('هبط الركّاب على الضفة…');updateControls();
    const moves=held.map((i,k)=>{
      const end=shorePoint(i,m.side,m),from=seatPoint(i),request=transferPlan({from,to:end,dock:pierPoint(m.side,slots.get(i)??0),mass:MASS[stage.items[i]]??.5,kind:'land',side:m.side?1:-1});
      return {i,k,request,seconds:request.seconds};
    });
    const seconds=Math.max(...moves.map(q=>q.seconds+q.k*.16)),h0={...hull};
    const landed=await animate(seconds,(t,dt)=>{
     let bounce=0,roll=0;
     for(const {i,k,request,seconds:span} of moves){
      const progress=clamp((seconds*t-k*.16)/span),q=request.sample(progress);
      bounce+=q.hullDrop;roll+=q.hullRoll;
      override.set(i,{x:q.x,y:q.y,z:q.z,yaw:progress<.27?h0.yaw:m.side?Math.PI:0,legTuck:q.legTuck,crouch:q.crouch,step:q.gait,walk:q.gait,transfer:q.phase,onboard:progress===0||['approach','prepare'].includes(q.phase)});
     }
     hull={...h0,y:h0.y+bounce,roll:h0.roll+roll};render('unload',dt);
    });
    if(!landed||nextEpoch!==epoch||dead)return false;
    hull=h0;
   }
   slots.clear();
   if(!isReduced())play('splash');
   finishVisual();setStatus(completed?'اكتملت رحلة الذهاب والعودة. لا تُفعّل مراحل ولا تغيّر الحفظ.':m.side?'وصلنا إلى ضفة الوصول.':'رجعنا إلى ضفة البداية.');
   return true;
 }
 async function nextProof(){
   if(dead||busy||paused)return false;
   const list=maskList(),v=model.view();
   if(!matches(list,CHECKPOINT)&&!matches(list,[...CHECKPOINT,PROOF_MASK])){
    setStatus(completed?'مسار المراجعة مكتمل.':'اختر «نقطة البداية» لإعادة مسار المراجعة المحدد.');return false;
   }
   const pair=PAIR.map(key=>stage.items.indexOf(key));
   if(v.selected.some(i=>!pair.includes(i))){setStatus('أنزل أي راكب غير الذئب والكلب قبل متابعة المسار.');return false;}
   const next=pair.find(i=>!v.selected.includes(i));return next!==undefined?pick(next):cross();
 }
 async function continueProof(id){
   while(epoch===id&&auto&&!dead&&!paused&&!completed){
     if(!(await nextProof()))break;
   }
   if(epoch===id&&!paused){auto=false;updateControls();moveLabels(model.view());}
 }
 async function playRoute(){
   if(dead||busy||auto)return;
   reset();auto=true;updateControls();await continueProof(epoch);
 }
 async function spinBoat(){
   if(dead||busy||auto)return;
   const savedHull={...hull},id=epoch;manualTurn++;
   inspecting=true;busy='inspect';updateControls();setStatus('زوايا مرسومة في مكانها. لا تغيير في بيانات المرحلة.');
   const good=await animate(2.65,(t,dt)=>{
    hull={...savedHull,yaw:savedHull.yaw+Math.PI*2*t};
    render('inspect',dt);
   });
   if(!good||id!==epoch||dead)return;
   inspecting=false;hull=savedHull;finishVisual();
   setStatus(isReduced()?'تقليل الحركة مفعّل؛ لم يُشغّل دوران ممتد.':'اكتمل دوران المعاينة. القارب في مكانه.');
 }
 // Hints are read-only. On the review route prefer the approved pair; if
 // the owner explores a different legal state, search the exact stage rules.
 function hint(){
   if(busy||auto)return 'انتظر حتى يكتمل الانتقال الحالي.';
   if(completed)return 'اكتملت رحلة الذئب والكلب ذهابًا وعودة. يمكنك إعادتها من نقطة البداية.';
   const v=model.view();
   if(v.won)return 'وصل جميع الركاب إلى الضفة الأخرى.';
   const masks=maskList(),canonical=matches(masks,CHECKPOINT)||matches(masks,[...CHECKPOINT,PROOF_MASK]);
   let target=canonical?PROOF_MASK:null;
   if(target===null){
     const seen=new Set([v.side+':'+v.right]),queue=[{s:v,first:null}],n=1<<stage.items.length;
     for(let k=0;k<queue.length&&target===null;k++){
       const {s,first}=queue[k];
       for(let m=0;m<n;m++){
         const next=departure(stage,s,m).state;if(!next)continue;
         const token=next.side+':'+next.right;if(seen.has(token))continue;
         const lead=first??m;seen.add(token);
         if(finished(stage,next)){target=lead;break;}queue.push({s:next,first:lead});
       }
     }
   }
   if(target===null)return 'ارجع إلى آخر وضع آمن باستخدام تراجع.';
   const extra=v.selected.find(i=>!(target&(1<<i)));if(extra!==undefined)return 'أنزِل '+names[stage.items[extra]]+' من القارب أولًا.';
   const need=stage.items.findIndex((_,i)=>(target&(1<<i))&&!v.selected.includes(i));
   return need>=0?'أركِب '+names[stage.items[need]]+' من الضفة الحالية.':target?'الركاب جاهزون. اختر عبور.':'اترك القارب فارغًا ثم اختر عبور.';
 }
 function setSettings(next){prefs=next??{};scene.setReduced?.(isReduced());if(!busy)render();updateControls();}
 function onResize(){
   const rect=world.getBoundingClientRect(),size=rect.width+'×'+rect.height;if(size===cameraSize)return;
   cameraSize=size;groundCache.clear();if(!busy)render();
 }
 resizeObserver=new ResizeObserver(onResize);resizeObserver.observe(world);
 // Scoped inspection, copied snapshots; no mutation surface to the real app/save.
 const debug={getSnapshot(){
   const data=scene.diagnostics;
   return clone({phase:scope.dataset.protoPhase,busy,running:!!busy||auto,paused,completed,stage:stage.id,checkpoint:CHECKPOINT,masks:maskList(),engine:model.view(),onboard:lastRiders.filter(v=>v.onboard).map(v=>v.id),hull,riders:lastRiders,paddle:stroke,wake,renderer:typeof data==='function'?data():data,frames:trace.length,inspections:manualTurn,save:'in-memory-review'});
 },frames(){return clone(trace);}};
 host.__riverProto=debug;
 window.__riverR07=debug;window.__riverProto=debug;
 function destroy(){
   if(dead)return;dead=true;cancel();own.abort();resizeObserver?.disconnect();scene.destroy?.();
   if(host.__riverProto===debug)delete host.__riverProto;
   if(window.__riverR07===debug)delete window.__riverR07;
   if(window.__riverProto===debug)delete window.__riverProto;
   scope.remove();
 }
 signal?.addEventListener('abort',destroy,{once:true});
 reset();
 return {hint,undo,reset,setSettings,destroy};
}
