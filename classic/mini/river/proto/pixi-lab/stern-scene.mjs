import {createRiver} from '../../engine.mjs';
import {stages} from '../../stages.mjs';
import {preparePixi,claimPixi} from './pixi-surface.mjs';
import {REST,DECK,PIER_UV,LANES,REVIEW_TIME,DOWN_TIME,localPoint,sampleReview,sampleUnload,bladeLocal,mix,clamp,smooth} from './stern-choreo.mjs';
const stage=stages.find(s=>s.id==='RIVER-C07'), index=stage.items.indexOf('wolf'), TAU=Math.PI*2;
const root=document.querySelector('[data-stern]'),host=root.querySelector('.stern-art'),stageDom=root.querySelector('.stern-viewport');
const play=root.querySelector('[data-lab-play]'), unload=root.querySelector('[data-stern-unload]'), tone=root.querySelector('[data-lab-theme]'), motion=root.querySelector('[data-lab-motion]'), status=root.querySelector('[data-lab-status]');
const convention=matchMedia('(prefers-reduced-motion: reduce)'), boardKey='RIVER-C07', initialMasks=[5,0];
const fresh=()=>createRiver(stage,{v:1,stage:boardKey,crossings:initialMasks,selected:[]});
const load=url=>new Promise((res,rej)=>{const im=new Image();im.onload=()=>res(im);im.onerror=()=>rej(Error('Missing reviewed art: '+url));im.src=url;});
const path=name=>new URL(name,import.meta.url).href;
const legacy=name=>path('../art2d/'+name+'.webp');
const shoreArt=name=>path('../../../assets/river/'+name+'.webp');
const reports={
  ready:'المقطع جاهز. الذئب ينتظر قرب الرصيف.', 'pier-walk':'يمشي الذئب إلى الرصيف.',
  pier:'وقف على الرصيف.', 'deck-step':'يصعد إلى مؤخرة القارب.', deck:'وقف على منصة القارب.',
  'seat-jump':'ينتقل إلى المقعد.', 'seat-contact':'تهبط قدماه خلف حافة القارب.', seated:'استقر في المقعد.',
  'stroke-catch':'تدخل شفرة المجداف في الماء.', 'stroke-drive':'ضربة تجديف واحدة.', 'stroke-release':'ترتفع الشفرة من الماء.',
  'stroke-recovery':'ترجع الربّانة بالمجداف.',turn:'القارب يلتف، والمنصة تدور معه.',turned:'اكتمل الالتفاف. تقدر الآن تنزّل الذئب.',
  moor:'القارب يعود بمحاذاة الرصيف.', 'moor-contact':'القارب رسا عند الرصيف.',unseat:'الذئب ينتقل من المقعد إلى مؤخرة القارب.',
  'deck-out':'الذئب على منصة المؤخرة.', 'pier-step':'ينزل من المنصة إلى الرصيف.', 'pier-away':'يمشي إلى مكان انتظاره.',ashore:'رجع الذئب إلى مكانه على الضفة.',
};
const worldWidth=17.1875, waterLine=.713; let surface, ambience, images, ro, disposed=false;
let reduced=convention.matches,dark=false, model=fresh(), job='', raf=0, clock=0, paused=false, last=null,latest=null;
let cw=1,ch=1,ratio=1,unit=1,trace=[], total=0, prevPhase='', ambientRaf=0, prevAmb=-Infinity, ambientFrames=0, ambientPaused=false;
const descriptors={
 side:{plate:'side',w:5.99,deck:[.071,.574],shoulders:[[.238,.457],[.259,.447]]},
 angle:{plate:'angle',w:5.71,deck:[.096,.590],shoulders:[[.255,.466],[.277,.457]]},
};
function snapshot(){
 return {stage:boardKey,phase:latest?.phase||'ready',camera:{width:cw,height:ch},state:model.snapshot(),rules:model.view(),frozen:paused,mode:'one-boarding-stroke-turn',renderer:surface?.stats(),artStatus:images?'ready':'loading',reduced,ambientFrames,view:latest};
}
window.__sternLab={getSnapshot:()=>structuredClone(snapshot()),frames:()=>structuredClone(trace),plan:{boardMs:REVIEW_TIME,unloadMs:DOWN_TIME}};
function statusLine(phase,state){root.dataset.status=state;root.dataset.phase=phase;status.textContent=reports[phase]??reports.ready;}
function project(p){return {x:cw*.5+p.x*unit,y:ch*waterLine+((p.z-1.45)*.5-p.y*Math.sqrt(.75))*unit};}
function unproject([u,v]){return {x:(u-.5)*worldWidth,y:0,z:1.45+((v-waterLine)*ch/unit)*2};}
function ground(){return {shore:unproject(LANES.wolf),pier:unproject(PIER_UV)};}
function quad(im,x,y,w,h,{angle=0,flip=false,alpha=1}={}){
 const {ctx}=surface;ctx.save();ctx.globalAlpha=alpha;ctx.translate(x,y);ctx.rotate(angle);if(flip)ctx.scale(-1,1);
 ctx.drawImage(im,-w*.5,-h*.5,w,h);ctx.restore();
}
function shadow(x,y,sx,sy,alpha){
 const {ctx}=surface;ctx.save();ctx.globalAlpha=alpha;ctx.drawImage(images.shadow,x-sx,y-sy,sx*2,sy*2);ctx.restore();
}
const scales={wolf:.91,dog:.81,fox:.69,cat:.53,hen:.52,corn:.38};
function beast(key,a){
 const im=images[key],height=unit*scales[key],width=height*im.width/im.height,p=project(a);
 const step=a.step||0,walk=a.walk||0,fold=(a.duck||0)*.09+Math.abs(step)*.12,angle=.073*walk+.125*step;
 const {ctx}=surface;
 ctx.save();ctx.translate(p.x,p.y);ctx.rotate(a.flip?-angle:angle);if(a.flip)ctx.scale(-1,1);
 if(key==='wolf'&&(Math.abs(walk)+fold>.001)){
   const cut=Math.round(im.height*.75),sy=height*cut/im.height,bottom=height-sy;
   ctx.drawImage(im,0,0,im.width,cut,-width*.5,-height,width,sy+.12);
   for(let i=0;i<3;i++){
     const x0=Math.round(im.width*i/3),x1=Math.round(im.width*(i+1)/3),swing=(i-1)*walk*.049*height;
     ctx.save();ctx.translate(width*(x0/im.width-.5),-height+sy);ctx.transform(1,0,swing/Math.max(1,bottom),1,0,0);
     ctx.drawImage(im,x0,cut,x1-x0,im.height-cut,0,0,width*(x1-x0)/im.width,Math.max(1,bottom-height*fold));ctx.restore();
   }
 }else ctx.drawImage(im,-width*.5,-height,width,height);
 ctx.restore();
 return {x:p.x,y:p.y,height,width};
}
function viewInfo(s){
 const q=project(localPoint(s.hull,DECK)), tilt=s.hull.pitch*.64+s.hull.roll*.53;
 const angle=smooth(-s.hull.yaw/.46), views=[];
 for(const [key,v,w] of [['side',descriptors.side,1-angle],['angle',descriptors.angle,angle]]){
   if(w<.002)continue;
   const im=images[key+'Hull'],dx=v.w*unit,dy=dx*im.height/im.width;
   const center={x:-v.deck[0]*dx,y:-v.deck[1]*dy};
   views.push({key,v,im,w,dx,dy,center});
 }
 return {q,tilt,angle,views};
}
function obtainRig(p,s){
 const {q,tilt,angle}=p;
 const lookup=v=>v.shoulders.map(([x,y])=>{
   const im=images[v.plate+'Hull'],w=v.w*unit,h=w*im.height/im.width;
   const px=(x-v.deck[0])*w,py=(y-v.deck[1])*h;
   return {x:q.x+px*Math.cos(tilt)-py*Math.sin(tilt),y:q.y+px*Math.sin(tilt)+py*Math.cos(tilt)};
 });
 const left=lookup(descriptors.side),right=lookup(descriptors.angle),effort=s.stroke?.drive||0;
 const lean=effort*.046,
 shoulders=left.map((x,i)=>({x:mix(x.x,right[i].x,angle)+unit*lean,y:mix(x.y,right[i].y,angle)+unit*lean*.18}));
 const handle=s.stroke?.handle??0;
 // Both palm anchors are positions on this very same paddle segment. The
 // shifting endpoints are calculated in hull space, so wrist grip cannot drift.
 const nominal=project(localPoint(s.hull,[-1.37+handle*.13,1.02+.06*effort,.38]));
 const tip=project(localPoint(s.hull,bladeLocal(s.stroke)));
 const source=project({...localPoint(s.hull,bladeLocal(s.stroke)),y:0});
 const h={x:mix((shoulders[0].x+shoulders[1].x)*.5+unit*.245,nominal.x,.32),y:mix((shoulders[0].y+shoulders[1].y)*.5+unit*.23,nominal.y,.35)};
 const grips=[.09,.235].map(t=>({x:mix(h.x,tip.x,t),y:mix(h.y,tip.y,t)}));
 const wet=Boolean(s.stroke?.wet);
 return {h,tip,clipped:wet?source:tip,wet,shoulders,grips,lean};
}
function drawPaint(p,rail=false,lean=0){
 const {ctx}=surface,{q,tilt}=p;
 for(const {key,v,im,w,dx,dy,center} of p.views){
    ctx.save();ctx.globalAlpha=w;ctx.translate(q.x,q.y);ctx.rotate(tilt);
    if(rail){
      // Artist-traced gunwale mask from the same painting; hull remains sharp.
      ctx.drawImage(images[key+'Rail'],center.x,center.y,dx,dy);
    }else{
      ctx.drawImage(images[key+'Hull'],center.x,center.y,dx,dy);
      ctx.save();ctx.translate(center.x,center.y+dy*.53);ctx.transform(1,.005*lean,-lean*.70,1,lean*dx*.022,0);
      ctx.drawImage(images[key+'Pilot'],0,-dy*.53,dx,dy);ctx.restore();
    }
    ctx.restore();
 }
}
function waterRipple(at,age,strength){
 const {ctx}=surface,p=project(at),s=unit*(.81+age*1.11);
 const opacity=(1-age)*strength*.62;
 quad(images.ripple,p.x,p.y,s,s*.40,{alpha:opacity});
}
function arms(rig){
 const {ctx}=surface,{grips,shoulders}=rig;
 for(let i=0;i<2;i++){
  const a=shoulders[i],b=grips[i],x=mix(a.x,b.x,.46)-unit*.09,y=mix(a.y,b.y,.50)+unit*(i?.13:.21);
  ctx.save();ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.quadraticCurveTo(x,y,b.x,b.y);
  ctx.strokeStyle=i?'#34493e':'#253b34';ctx.lineWidth=unit*(i?.102:.12);ctx.stroke();
  ctx.strokeStyle=i?'#617968':'#4e6b5e';ctx.lineWidth=unit*(i?.067:.078);ctx.stroke();ctx.restore();
 }
}
function paintPaddle(rig){
 const {h,tip,clipped}=rig, {ctx}=surface, l=Math.max(1,Math.hypot(tip.x-h.x,tip.y-h.y)),r=unit*.052, ang=Math.atan2(tip.y-h.y,tip.x-h.x);
 let s=1;
 if(rig.wet)s=clamp(((clipped.x-h.x)*Math.cos(ang)+(clipped.y-h.y)*Math.sin(ang))/l,.74,.96);
 ctx.save();ctx.translate(h.x,h.y);ctx.rotate(ang);
 if(rig.wet){ctx.beginPath();ctx.rect(-2,-l,l*s+2,l*2);ctx.clip();}
 const hh=l*images.oar.height/images.oar.width;
 ctx.drawImage(images.oar,-l*.015,-hh*.50,l*1.015,hh);ctx.restore();
 for(const b of rig.grips)quad(images.palm,b.x,b.y,r*2.26,r*2.26,{angle:ang-.12});
 return s;
}
function portray(s,record=true){
 if(disposed||!images)return;
 const {ctx}=surface;
 ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,cw,ch);
 const p=viewInfo(s),g=obtainRig(p,s),w=project({...s.hull,y:0});
 for(const k of s.water)if(!reduced)waterRipple(k.at,k.age,k.strength);
 shadow(w.x,w.y+unit*.37,unit*2.71,unit*.53,.64);
 for(const [species,uv] of Object.entries(LANES)){
   if(species==='wolf')continue;
   const a=unproject(uv),q=project(a);
   const flip=uv[0]>.5;shadow(q.x,q.y,unit*.28,unit*.083,.53);beast(species,{...a,flip});
 }
 // The wolf remains a single sprite. Before entering the hull it has a
 // projected support shadow; once seated it is under the calibrated gunwale.
 if(!s.animal.inside){const q=project({...s.animal,y:0});shadow(q.x,q.y,unit*.29,unit*.092,.51/(1+3*s.animal.y));}
 drawPaint(p,false,g.lean);
 const animal=beast('wolf',{...s.animal,flip:!!s.reverse});
 arms(g);
 drawPaint(p,true);
 const paddleVisible=paintPaddle(g);
 surface.flush();
 const deckWorld=localPoint(s.hull,DECK);
 latest={phase:s.phase,time:s.time,hull:s.hull, deck:{coordinate:'hull-local',xyz:DECK,world:deckWorld,pixel:p.q,angle:p.angle},animal:{...s.animal,pixel:animal,height:animal.height},hands:g.grips,paddle:{gripLine:[g.h,g.tip],water:{clipped:paddleVisible,wet:g.wet},active:s.stroke?.phase??'rest'},railOccludes:!!s.animal.inside,
  ripples:reduced?0:s.water.length,quiet:s.quiet};
 if(record){if(trace.length>=1200)trace.shift();trace.push(latest);}
}
function resize(){
 const bbox=host.getBoundingClientRect();cw=Math.max(1,bbox.width);ch=Math.max(1,bbox.height);unit=cw/worldWidth;ratio=Math.min(devicePixelRatio||1,1.65);
 surface.resize(cw,ch,ratio);ambience.width=Math.round(cw);ambience.height=Math.round(ch);
 if(last){const {shore,pier}=ground();last=job==='unload'||latest?.phase==='ashore'?sampleUnload(last.time,shore,pier):sampleReview(last.time,shore,pier);portray(last,false);}
}
function decorate(now){
 ambientRaf=0;if(disposed||document.hidden||ambientPaused)return;
 const a=ambience.getContext('2d'), t=now/1000, age=now-prevAmb, quiet=last?.quiet;
 if(age>=(quiet?155:93)){
  prevAmb=now;a.clearRect(0,0,cw,ch);ambientFrames++;
  if(!reduced){
   const line=(x,y,x1,y1,u,v,w,ink)=>{a.strokeStyle=ink;a.lineWidth=w;a.beginPath();a.moveTo(x,y);a.quadraticCurveTo(x1,y1,u,v);a.stroke();};
   // River reeds plus unsynchronised distant bird steps and warm plant butterflies.
   a.globalAlpha=quiet?.43:.79;
   for(const [j,q] of [[0,[.168,.576]],[1,[.135,.852]],[2,[.834,.601]]]){
     for(let i=0;i<6;i++){
       const x=cw*q[0]+(i-3)*1.35,y=ch*q[1],h=8+(i*7+j*2)%12;
       const lean=4*Math.sin(t*.67+j)+1.1*i;
       line(x,y,x+lean*.15,y-h*.54,x+lean,y-h,1,['#718049','#566640','#a58854'][i%3]);
     }
   }
   for(let i=0;i<2;i++){
    const q=(t*.62+i*1.68),x=cw*(i?.82:.131)+Math.sin(q)*9,y=ch*(i?.578:.806)+Math.sin(q*1.3)*5, wing=.7+Math.abs(Math.sin(t*5+i))*1.15;
    a.fillStyle=i?'#bd9150':'#e2bd70';a.beginPath();
    a.ellipse(x-wing*.50,y,wing,1.43,-.47,0,TAU);a.ellipse(x+wing*.58,y,wing*.83,1.46,.48,0,TAU);a.fill();
   }
   a.globalAlpha=.36*(quiet?.63:1);
   const fly=(t%14)/7;
   if(fly<1)for(let i=0;i<3;i++){
      const x=cw*(.28+.32*fly+i*.017),y=ch*.515+Math.sin(fly*Math.PI)*10+i*3, wing=Math.sin(t*6+i)*1.13;
      line(x-3,y-1-wing,x-1,y-1,x,y,.85,'#304943');line(x,y,x+2,y-2,x+3,y-1-wing,.85,'#304943');
   }
   a.globalAlpha=1;
  }
 }
 if(!reduced)ambientRaf=requestAnimationFrame(decorate);
}
function ambient(){
 if(ambientRaf)cancelAnimationFrame(ambientRaf);
 ambientRaf=0;
 if(reduced){ambience?.getContext('2d')?.clearRect(0,0,cw,ch);return;}
 if(!disposed&&!document.hidden&&!ambientPaused)ambientRaf=requestAnimationFrame(decorate);
}
function controls(){
 const bus=!!job;
 play.disabled=disposed||!images||bus&&!paused;play.textContent=paused?'تابع المقطع':latest?.phase==='turned'||latest?.phase==='ashore'?'أعد المقطع':'شغّل المقطع';
 tone.disabled=!images||bus;motion.disabled=!images||bus;unload.disabled=disposed||!images||bus||!model.view().selected.includes(index)||latest?.phase!=='turned';
}
function renderAt(t){
 const {shore,pier}=ground();
 last=job==='unload'?sampleUnload(t,shore,pier):sampleReview(t,shore,pier);
 portray(last);
 root.dataset.phase=last.phase;
 if(last.phase!==prevPhase&&reports[last.phase]){
   prevPhase=last.phase;
   if(!disposed)status.textContent=reports[last.phase];
 }
}
function done(){
 if(job==='unload'&&!model.pick(index).ok)throw Error('In-memory duplicate disembark');
 job='';elapsed=0;paused=false;root.dataset.status='complete';controls();
}
let elapsed=0;
function animate(now){
 raf=0;if(!job||paused||disposed)return;
 if(!clock)clock=now;
 else {
   // Preserve each contact pose even during a laboratory GPU/CPU hitch. The
   // audition can take longer, but may never jump through the wooden platform.
   elapsed+=Math.min(105,now-clock);clock=now;
 }
 if(elapsed>=total){renderAt(total);done();return;}
 renderAt(elapsed);raf=requestAnimationFrame(animate);
}
function begin(kind){
 if(disposed||!images)return;
 if(paused&&job){paused=false;clock=0;root.dataset.status='running';controls();raf=requestAnimationFrame(animate);return;}
 if(job)return;
 if(kind==='board'){
   model=fresh();
   if(!model.pick(index).ok)throw Error('RIVER-C07 checkpoint no longer legal');
 }
 if(kind==='unload'&&!model.view().selected.includes(index))return;
 job=kind;elapsed=0;clock=0;total=kind==='unload'?DOWN_TIME:REVIEW_TIME;trace=[];prevPhase='';
 root.dataset.status='running';controls();
 if(reduced){renderAt(total);done();return;}
 renderAt(0);raf=requestAnimationFrame(animate);
}
function stopWithError(message){
 job='';if(raf)cancelAnimationFrame(raf);if(ambientRaf)cancelAnimationFrame(ambientRaf);
 root.dataset.status='error';status.textContent=message;
 play.disabled=unload.disabled=true;
}
async function boot(){
 let cancel;
 try{
  cancel=await preparePixi();
  if(disposed){cancel();return;}
  surface=claimPixi();
  surface.canvas.className='stern-stage';surface.canvas.setAttribute('aria-hidden','true');
  ambience=document.createElement('canvas');ambience.className='stern-ambience';ambience.setAttribute('aria-hidden','true');
  host.append(ambience,surface.canvas);
  surface.canvas.addEventListener('river-lab-context-lost',()=>stopWithError('فقد المتصفح الاتصال بالرسم. أعد تحميل المعاينة.'),{once:true});
  const files={oar:shoreArt('oar'),ripple:shoreArt('ripple'),palm:legacy('palm')};
  for(const k of Object.keys(LANES))files[k]=legacy(k);
  for(const k of ['side','angle'])for(const layer of ['Hull','Pilot','Rail'])files[k+layer]=path('stern-art/'+k+(layer?'-'+layer.toLowerCase():'')+'.webp');
  images=Object.fromEntries(await Promise.all(Object.entries(files).map(async ([k,p])=>[k,await load(p)])));
  if(disposed)return;
  images.shadow=document.createElement('canvas');images.shadow.width=images.shadow.height=64;
  const ctx=images.shadow.getContext('2d'),shade=ctx.createRadialGradient(32,32,1,32,32,32);
  shade.addColorStop(0,'#23473d8c');shade.addColorStop(.68,'#204f423a');shade.addColorStop(1,'#204f4200');
  ctx.fillStyle=shade;ctx.fillRect(0,0,64,64);
  resize();ro=new ResizeObserver(resize);ro.observe(host);
  const {shore,pier}=ground();last=sampleReview(0,shore,pier);portray(last,false);ambient();controls();
  statusLine('ready','ready');
 }catch(e){
   cancel?.();if(!disposed){stopWithError('تعذّر تحميل الرسوم أو تشغيل WebGL في هذا المتصفح.');root.dataset.error=e.message;}
 }
}
motion.setAttribute('aria-pressed',String(reduced));
play.addEventListener('click',()=>begin('board'));unload.addEventListener('click',()=>begin('unload'));
tone.addEventListener('click',()=>{dark=!dark;document.documentElement.dataset.theme=dark?'dark':'light';tone.setAttribute('aria-pressed',String(dark));tone.textContent=dark?'فاتح':'داكن';});
motion.addEventListener('click',()=>{if(job)return;reduced=!reduced;motion.setAttribute('aria-pressed',String(reduced));ambient();});
convention.addEventListener('change',e=>{if(job)return;reduced=e.matches;motion.setAttribute('aria-pressed',String(reduced));ambient();});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&job){paused=true;if(raf)cancelAnimationFrame(raf);root.dataset.status='paused';status.textContent='المقطع متوقف. اضغط تابع المقطع.';controls();}
 ambient();
});
window.addEventListener('pagehide',()=>{disposed=true;ambientPaused=true;if(raf)cancelAnimationFrame(raf);if(ambientRaf)cancelAnimationFrame(ambientRaf);ro?.disconnect();surface?.destroy();},{once:true});
void boot();
