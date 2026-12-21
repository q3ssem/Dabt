import {stages} from './stages.mjs';
import {createRiver,names} from './engine.mjs';
import {animateFrames,fly,position,tripDuration,tripPose,parkedHeading,yawAngle,turningPose,TURN_MS,RIDER_FOOTPRINTS} from './motion.mjs';
export {stages};
let sheet;
function css(){if(!sheet?.isConnected){sheet=document.createElement('link');sheet.rel='stylesheet';sheet.href=new URL('river.css',import.meta.url).href;const mark=e=>{e.currentTarget.dataset.riverReady='1';};sheet.addEventListener('load',mark,{once:true});sheet.addEventListener('error',mark,{once:true});document.head.append(sheet);}return sheet;}
const tag=(type,cls,txt)=>{const e=document.createElement(type);if(cls)e.className=cls;if(txt)e.textContent=txt;return e;};
// World anchors are measured against the exact 3:4 artwork, not the viewport.
const land=[[.090,.360],[.235,.390],[.084,.459],[.233,.485],[.085,.549],[.220,.566]];
const dockTravel=106;
const n=x=>x.toLocaleString('ar');const bankName=['ضفة البداية','ضفة الوصول'];
export function mount(host,{stage,restored,onChange,commitWin,onWin,settings,asset,play,signal}){
 const styles=css(),model=createRiver(stage,restored);
 let prefs=settings,busy=false,dead=false,gesture=null,suppressClick=0,helpOpen=false,movingCargo=[],rejected=[],heading=1,stopTrip=null,waitingWin=false;
 const effects=new Set();
 const own=new AbortController(),opts={signal:own.signal},flights=new Set(),tokens=new Map();
 const scope=tag('section','r02-river');scope.dir='rtl';scope.dataset.capacity=stage.capacity;scope.setAttribute('aria-label','معبر النهر');
 // Insertions race a lazy stylesheet on slow connections. Do not expose
 // default browser button bounds or allow taps until the art layout is ready.
 if(!styles.sheet&&!styles.dataset.riverReady){
   scope.style.visibility='hidden';const show=()=>scope.style.removeProperty('visibility');
   styles.addEventListener('load',show,opts);styles.addEventListener('error',show,opts);
   if(styles.sheet)show();
 }
 const art=(key,cls)=>{const e=tag('img',cls);e.alt='';e.draggable=false;e.decoding='async';e.src=asset('river/'+key+'.webp');return e;};
 const hud=tag('div','rv2-hud'),side=tag('b'),trips=tag('span'),seats=tag('span');
 side.dataset.riverSide='';trips.dataset.riverTrips='';seats.dataset.riverSeats='';hud.append(side,trips,seats);
 const frame=tag('div','rv2-frame');frame.dir='ltr';frame.append(art('river-valley-r05','rv2-bg'));
 const banks=[0,1].map(i=>{const e=tag('section','rv2-bank rv2-bank-'+i);e.dir='rtl';e.dataset.riverBank=i;e.setAttribute('aria-label',bankName[i]);const top=tag('span','rv2-bank-title',bankName[i]),list=tag('div','rv2-tokens');e.append(top,list);frame.append(e);return list;});
 const boat=tag('div','r02-watercraft'),rig=tag('div','rv2-rig'),profile=tag('span','rv2-keel-profile');boat.dataset.riverBoat='';rig.dataset.riverRig='';profile.setAttribute('aria-hidden','true');boat.setAttribute('role','group');boat.setAttribute('aria-label','حمولة القارب');
 const wake=art('wake','rv2-wake'),rear=art('hull-r06','rv2-rear'),hero=art('hero_rowing','rv2-hero'),cargo=tag('div','rv2-cargo'),front=art('hull-r06','rv2-front'),oar=art('oar','rv2-oar');
 hero.dataset.pose='rowing';hero.dataset.riverSeated='';
 const grip=tag('div','rv2-grip');grip.dataset.riverOar='';grip.append(oar);
 rig.append(rear,grip,hero,cargo,front);boat.append(wake,rig,profile);frame.append(boat);
 const message=tag('p','rv2-notice');message.setAttribute('role','status');message.setAttribute('aria-live','polite');
 const commands=tag('div','rv2-command'),sail=tag('button','rv2-sail','اعبر النهر'),help=tag('button','rv2-help','قواعد الرحلة');sail.type=help.type='button';sail.dataset.riverSail='';help.setAttribute('aria-expanded','false');commands.append(sail,help);
 const rules=tag('div','rv2-rules');rules.hidden=true;rules.append(tag('b',null,'لا تترك هذين معًا على ضفة بلا ربّانة:'));
 const list=tag('ul');for(const [a,b] of stage.conflicts)list.append(tag('li',null,names[stage.items[a]]+' و'+names[stage.items[b]]));rules.append(list,tag('p',null,'يمكن للربّانة العودة بالقارب فارغًا.'));
 frame.append(message);scope.append(hud,frame,commands,rules);host.replaceChildren(scope);
 const reduced=()=>prefs.reducedMotion===true||prefs.motion==='reduce'||document.documentElement.dataset.motion==='reduce';
 const sprite=i=>scope.querySelector('[data-index="'+i+'"] img');
 const passenger=(i)=>scope.querySelector('[data-index="'+i+'"]');
 function token(i,where,enabled){
   const key=stage.items[i];let el=tokens.get(i);
   if(!el){
     el=tag('button','rv2-token');el.type='button';el.dataset.riverPassenger=key;el.dataset.index=i;
     const [width,height,weight]=RIDER_FOOTPRINTS[key]??[.8,.8,.6];
     el.style.setProperty('--rv-rider-w',width);el.style.setProperty('--rv-rider-h',height);el.dataset.riverLoad=weight;
     el.append(art(key),tag('span',null,names[key]));tokens.set(i,el);
   }
   el.dataset.place=where;el.disabled=!enabled;
   el.setAttribute('aria-label',names[key]+(where==='boat'?'، أنزل من القارب':'، '+(enabled?'اصعد إلى القارب':'على الضفة المقابلة')));
   el.setAttribute('aria-pressed',String(where==='boat'));el.classList.toggle('rv2-bad',rejected.includes(i));return el;
 }
 function seatTokens(parent,next){
   next.forEach((node,i)=>{const old=parent.children[i];if(old!==node)parent.insertBefore(node,old??null);});
 }
 function paint(){const s=model.view();scope.dataset.reduced=reduced()?'1':'0';scope.dataset.theme=prefs.theme;scope.dataset.won=s.won?'1':'0';scope.dataset.busy=busy?'1':'0';scope.dataset.crossings=String(s.trips);
 side.dataset.value=s.side;side.textContent=bankName[s.side];trips.dataset.value=s.trips;trips.textContent='الرحلات: '+n(s.trips);
 const aboard=busy?movingCargo:s.selected;const total=tag('bdi',null,n(aboard.length)+' / '+n(stage.capacity));total.dir='ltr';seats.replaceChildren('المقاعد: ',total);boat.dataset.side=s.side;boat.dataset.heading=heading;
 if(!busy){scope.dataset.phase='bank';heading=parkedHeading(s);boat.dataset.heading=heading;rig.dataset.facing=heading;}
 const seatsAt=[0,0],groups=[[],[],[]];
 for(const [i] of stage.items.entries()){
   const loc=(s.right>>i)&1,inBoat=aboard.includes(i);
   if(inBoat){const item=token(i,'boat',!busy&&!s.won);item.style.left='';item.style.top='';delete item.dataset.groundX;delete item.dataset.groundY;groups[2].push(item);}
   else{
    const seat=land[seatsAt[loc]++],a=token(i,String(loc),loc===s.side&&!busy&&!s.won);
    a.style.left=(loc?1-seat[0]:seat[0])*100+'%';a.style.top=seat[1]*100+'%';
    a.dataset.groundX=(loc?1-seat[0]:seat[0]);a.dataset.groundY=seat[1];groups[loc].push(a);
   }
 }
 // Reconcile without dropping a second passenger's in-flight animation.
 groups[2].sort((a,b)=>aboard.indexOf(+a.dataset.index)-aboard.indexOf(+b.dataset.index));
 for(const [i,parent] of [...banks,cargo].entries())seatTokens(parent,groups[i]);
 sail.disabled=busy||s.won;help.disabled=busy;help.setAttribute('aria-expanded',String(helpOpen));rules.hidden=!helpOpen;}
 const feedback=msg=>{message.textContent=msg;};
 function track(anim){if(!anim)return;flights.add(anim);const remove=()=>flights.delete(anim);anim.onfinish=remove;anim.oncancel=remove;}
 function killFlights(){for(const anim of flights)anim.cancel();flights.clear();}
 function killPassengerFlight(i){
   const image=sprite(i);
   for(const anim of flights)if(anim.effect?.target===image||anim.effect?.target===boat)anim.cancel();
 }
 function hop(i,from,kind='board',delay=0){
 const image=sprite(i);if(reduced()||!image)return;
 const weight=RIDER_FOOTPRINTS[stage.items[i]]?.[2]??.6,mirrored=image.closest('[data-river-rig]')?.dataset.facing==='-1';
 const flight=fly(image,from,{weight,kind,mirrored,delay});
 if(!flight)return;track(flight.anim);
 if(kind!=='board'||busy||weight<.26||!boat.animate)return;
 const side=model.view().side,swing=side?1:-1,spot=dockTravel*side;
 const base=`translate3d(${spot}%,0,0)`,d=1.1+weight*2.5;
 track(boat.animate([
   {transform:base},
   {transform:`translate3d(${spot}%,${d}px,0) rotate(${swing*d*.44}deg)`,offset:.30},
   {transform:`translate3d(${spot}%,${-d*.33}px,0) rotate(${-swing*d*.17}deg)`,offset:.67},
   {transform:base}
 ],{duration:195,delay:flight.touchdown,easing:'ease-out'}));
 }
 function releaseGesture(){
   const g=gesture;gesture=null;if(!g)return null;
   const ghostRect=position(g.ghost);
   g.source?.classList.remove('rv2-drag-source');g.ghost?.remove();
   frame.classList.remove('rv2-drop-aim');
   if(frame.hasPointerCapture?.(g.id))frame.releasePointerCapture(g.id);
   return {g,ghostRect};
 }
 function stopMotion(){stopTrip?.();stopTrip=null;busy=false;movingCargo=[];boat.removeAttribute('style');rig.removeAttribute('style');}
 function clearWater(){for(const wave of effects){wave.getAnimations().forEach(a=>a.cancel());wave.remove();}effects.clear();}
 function water(x,y,dock=false){
   if(reduced()||document.hidden||dead||!frame.isConnected)return;
   const wave=art('ripple','rv2-eddy'),bounds=frame.getBoundingClientRect();effects.add(wave);
   // Keep whitewater on the river, not on the adjacent mapped sand.
   wave.style.left=clampPoint((x-bounds.left)/bounds.width,.23,.80)*100+'%';
   wave.style.top=clampPoint((y-bounds.top)/bounds.height,.49,.83)*100+'%';
   frame.append(wave);
   const a=wave.animate([{opacity:0,transform:'translate(-50%,-50%) scale(.34)'},{opacity:dock ? .58 : .76,transform:'translate(-50%,-40%) scale(.71)',offset:.25},{opacity:0,transform:'translate(-50%,-30%) scale(1.25)'}],{duration:dock?460:510,easing:'ease-out'});
   const remove=()=>{effects.delete(wave);wave.remove();};a.onfinish=remove;a.oncancel=remove;
 }
 const clampPoint=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
 function interrupt(){releaseGesture();killFlights();clearWater();stopMotion();waitingWin=false;}
 function cleanup(){if(dead)return;dead=true;interrupt();own.abort();scope.remove();}
 signal?.addEventListener('abort',cleanup,{once:true});
 function undo(){interrupt();if(model.undo()){rejected=[];onChange(model.snapshot());feedback('تراجعت عن آخر خطوة.');}else feedback('لا توجد خطوة للتراجع.');paint();}
 function reset(){interrupt();model.reset();heading=1;rejected=[];helpOpen=false;onChange(model.snapshot());feedback('بدأت الرحلة من جديد.');paint();}
 function pick(i,feedbackFrom=null,focus=true){if(busy)return false;const before=model.view(),was=before.selected.includes(i),r=model.pick(i);rejected=[];
 if(r.error){if(r.error==='capacity'){play('error');feedback('القارب ممتلئ. أنزل راكبًا أولًا.');}if(feedbackFrom)hop(i,feedbackFrom,'rebound');return false;}
 const first=feedbackFrom??position(sprite(i));killPassengerFlight(i);play('select');onChange(model.snapshot());feedback((was?'نزل ':'صعد ')+names[stage.items[i]]+(was?' إلى الضفة.':' إلى القارب.'));paint();hop(i,first,was?'land':'board');
 if(focus)passenger(i)?.focus({preventScroll:true});return true;}
 function finish({silent=false}={}){
   if(dead||!busy)return;const departed=movingCargo.map(i=>[i,position(sprite(i))]);
   stopMotion();paint();if(!silent)for(const [k,[i,from]] of departed.entries())hop(i,from,'land',k*36);
   if(model.view().won){feedback('وصل الجميع إلى ضفة الوصول.');if(silent)waitingWin=true;else onWin(model.snapshot());}
   else feedback('وصل القارب. اختر حمولة الرحلة التالية، أو عُد فارغًا.');
 }
 function cross(){if(busy||model.view().won)return;const before=model.view(),r=model.sail();rejected=[];
 if(!r.ok){if(r.error==='unsafe'){rejected=r.pair;feedback('ستترك '+r.pair.map(i=>names[stage.items[i]]).join(' و')+' معًا دون ربّانة. غيّر الحمولة.');play('error');paint();}return;}
 killFlights();clearWater();const saved=model.snapshot();onChange(saved);if(r.won)commitWin?.(saved);
 busy=true;movingCargo=before.selected;helpOpen=false;const prior=parkedHeading(before);heading=before.side?-1:1;const turning=prior!==heading;rig.dataset.facing=prior;scope.dataset.phase=turning?'turn':'launch';feedback('يعبر القارب النهر…');paint();
 if(reduced()){if(!r.won)play('move');finish();return;}
 play('ripple');
 const start=before.side,movingBefore=before.selected.length;
 const ride=tripDuration(movingBefore),turn=turning?TURN_MS:0,total=ride+turn;
 let heard=0,docked=false,turned=false,turnSplash=false;
 stopTrip=animateFrames(window,total,t=>{
   const elapsed=t*total;
   if(elapsed<turn){
    const q=turningPose(elapsed/turn,prior,heading);
    boat.style.transform=`translate3d(calc(${dockTravel*start}% + ${q.x}px),${q.y}px,0) rotate(${q.roll}deg)`;
    boat.style.setProperty('--rv-profile',q.profile);
    rig.style.setProperty('--rv-yaw',q.yaw+'deg');
    if(q.spray&&!turnSplash&&!document.hidden){
      turnSplash=true;const hull=boat.getBoundingClientRect();
      water(hull.left+hull.width*.5,hull.bottom-hull.height*.07,true);
    }
    return;
   }
   if(!turned){turned=true;rig.dataset.facing=heading;rig.style.removeProperty('--rv-yaw');boat.style.removeProperty('--rv-profile');}
   const p=tripPose((elapsed-turn)/ride,heading,movingBefore),x=dockTravel*(start+heading*p.shift);
   const isMooring=scope.dataset.phase==='moor';
   if(scope.dataset.phase!==p.phase)scope.dataset.phase=p.phase;
   boat.style.transform=`translate3d(${x}%,${p.heave}px,0) rotate(${p.tilt}deg)`;
   boat.style.setProperty('--rv-oar',p.oar+'deg');boat.style.setProperty('--rv-wake',p.wake);
   boat.style.setProperty('--rv-drift',p.passenger+'px');
   if(p.dips>heard&&p.phase==='row'&&!document.hidden){
    heard=p.dips;const joint=grip.getBoundingClientRect(),stem=boat.offsetWidth*.72*.66,radians=p.oar*Math.PI/180;
    water(joint.left+heading*stem*Math.cos(radians),joint.top+stem*Math.sin(radians));play('oar');
   }
   if(p.phase==='moor'&&!isMooring&&!docked&&!document.hidden){
    docked=true;const hull=boat.getBoundingClientRect();water(hull.left+hull.width*.51,hull.bottom-hull.height*.05,true);play('splash');
   }
 },finish);
 }
 // Mobile browsers may suppress a synthetic click on the first tap after a
 // consumed drag. Activate from a real short touch release, then dedupe click;
 // mouse/keyboard/assistive click remain the accessible native fallback.
 let sailPress=null,sailTouchAt=-Infinity;
 sail.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&e.isPrimary!==false)sailPress={id:e.pointerId,x:e.clientX,y:e.clientY};},opts);
 sail.addEventListener('pointercancel',()=>{sailPress=null;},opts);
 sail.addEventListener('pointerup',e=>{const press=sailPress;sailPress=null;
   if(!press||press.id!==e.pointerId||Math.hypot(e.clientX-press.x,e.clientY-press.y)>10)return;
   if(!sail.contains(document.elementFromPoint(e.clientX,e.clientY)))return;
   sailTouchAt=performance.now();cross();
 },opts);
 sail.addEventListener('click',e=>{if(e.detail===0||performance.now()-sailTouchAt>380)cross();},opts);
 help.addEventListener('click',()=>{if(busy)return;helpOpen=!helpOpen;paint();},opts);
 frame.addEventListener('click',e=>{if(busy||(performance.now()<suppressClick&&e.detail!==0))return;const b=e.target.closest('[data-river-passenger]');if(b&&!b.disabled)pick(+b.dataset.index);},opts);
 frame.addEventListener('pointerdown',e=>{if(gesture||busy||e.isPrimary===false||e.button!==0)return;
   const b=e.target.closest('[data-river-passenger]');if(b?.disabled||(!b&&!e.target.closest('[data-river-boat]')))return;
   gesture={id:e.pointerId,x:e.clientX,y:e.clientY,source:b,i:b?+b.dataset.index:null,place:b?.dataset.place};},opts);
 frame.addEventListener('pointermove',e=>{const g=gesture;if(g?.id!==e.pointerId)return;const dx=e.clientX-g.x,dy=e.clientY-g.y;
   if(Math.hypot(dx,dy)<=9&&!g.drag)return;
   if(!g.drag){g.drag=true;frame.setPointerCapture?.(e.pointerId);
     if(g.source){const first=position(sprite(g.i));if(first){g.anchor={x:first.x-g.x,y:first.y-g.y};g.ghost=art(stage.items[g.i],'rv2-finger');g.ghost.dataset.mirror=g.source.closest('[data-river-rig]')?.dataset.facing==='-1'?'1':'0';Object.assign(g.ghost.style,{width:first.w+'px',height:first.h+'px'});scope.append(g.ghost);g.source.classList.add('rv2-drag-source');}}}
   if(g.ghost)g.ghost.style.transform=`translate3d(${e.clientX+g.anchor.x}px,${e.clientY+g.anchor.y}px,0) translate(-50%,-100%) scaleX(${g.ghost.dataset.mirror==='1'?-1:1})`;
   const hit=document.elementFromPoint(e.clientX,e.clientY);
   frame.classList.toggle('rv2-drop-aim',g.place!=='boat'&&Boolean(g.ghost&&hit?.closest('[data-river-boat]')));
 },opts);
 frame.addEventListener('pointerup',e=>{
   const g=gesture;if(!g||g.id!==e.pointerId)return;
   const hit=document.elementFromPoint(e.clientX,e.clientY),s=model.view(),done=releaseGesture();
   if(busy)return;
   if(!g.drag){
     if(e.pointerType==='touch'&&g.source?.contains(hit)&&Math.hypot(e.clientX-g.x,e.clientY-g.y)<=10){
       suppressClick=performance.now()+360;pick(g.i,null,false);
     }return;
   }suppressClick=performance.now()+360;
   if(g.i!=null){
     const bounds=frame.getBoundingClientRect(),x=(e.clientX-bounds.left)/bounds.width,y=(e.clientY-bounds.top)/bounds.height;
     const onLand=x>=0&&x<=1&&y>.27&&y<.63&&(s.side?x>.704:x<.295);
     const valid=g.place==='boat'?onLand:!!hit?.closest('[data-river-boat]');
     if(valid)pick(g.i,done.ghostRect,false);else hop(g.i,done.ghostRect,'rebound');
   }else if(Math.abs(e.clientY-g.y)<80&&(s.side?g.x-e.clientX:e.clientX-g.x)>34)cross();
 },opts);
 function cancelPointer(e){if(gesture?.id!==e.pointerId)return;const done=releaseGesture();if(done?.g.drag)suppressClick=performance.now()+360;}
 frame.addEventListener('pointercancel',cancelPointer,opts);frame.addEventListener('lostpointercapture',e=>{if(e.target===frame)cancelPointer(e);},opts);
 window.addEventListener('blur',()=>releaseGesture(),opts);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){releaseGesture();killFlights();clearWater();if(busy)finish({silent:true});}else if(waitingWin){waitingWin=false;if(model.view().won)onWin(model.snapshot());}},opts);
 function setSettings(next){prefs=next;if(reduced()){killFlights();clearWater();if(busy)finish({silent:document.hidden});else paint();}else {scope.dataset.theme=prefs.theme;scope.dataset.reduced='0';}}
 paint();feedback(model.view().won?'سبق أن أكملت هذه الرحلة.':'المس الراكب أو اسحبه إلى القارب، ثم اعبر النهر.');
 return {undo,reset,setSettings,destroy:cleanup};
}
