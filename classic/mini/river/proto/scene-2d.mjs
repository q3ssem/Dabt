import {waterfront} from './waterfront.mjs';
// A 2D painter's renderer: no mesh, WebGL, perspective scene or 3D library.
// Scalar motion state comes from the original R07 timing and puzzle engine.
const PI=Math.PI,TAU=PI*2, lerp=(a,b,t)=>a+(b-a)*t;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const smooth=x=>(x=clamp(x))*x*(3-2*x);
const assetsHere=(file)=>new URL('./art2d/'+file,import.meta.url).href;
// Camera calibration for the R07 painted pier heads; world dimensions and voyage stay unchanged.
const WORLD_WIDTH=17.1875, WATERLINE=.713, REST_Z=1.45;
const heights={wolf:.91,dog:.81,fox:.69,cat:.53,hen:.52,corn:.38,sheep:.93,grass:.42,cheese:.32,mouse:.32};
const portraitFrames={
 side:{file:'wide-side.webp',width:5.26,rail:.67},near:{file:'wide-near.webp',width:4.55,rail:.69},
 head:{file:'wide-head.webp',width:2.92,rail:.73},far:{file:'wide-far.webp',width:4.55,rail:.68},
};
const boatAt=(h,x,y,z)=>{
 const p=h.pitch||0,r=h.roll||0,a=h.yaw||0;
 const xp=x*Math.cos(p)-y*Math.sin(p),yp=x*Math.sin(p)+y*Math.cos(p);
 const yr=yp*Math.cos(r)-z*Math.sin(r),zr=yp*Math.sin(r)+z*Math.cos(r);
 return {x:(h.x||0)+xp*Math.cos(a)+zr*Math.sin(a),y:(h.y||0)+yr,z:(h.z||0)-xp*Math.sin(a)+zr*Math.cos(a)};
};
const blend=(a,b,t)=>({x:lerp(a.x,b.x,t),y:lerp(a.y,b.y,t)});
const wrap=a=>((a+PI)%TAU+TAU)%TAU-PI;
function load(url){
 const image=new Image();
 return new Promise((resolve,reject)=>{image.onload=()=>resolve(image);image.onerror=()=>reject(new Error('Illustration missing'));image.src=url;});
}
export function createProtoScene({host,theme='light',reduced=false,asset,riderKeys=[],onReady=()=>{}}){
 const hullArt=portraitFrames,ambientEnabled=new URLSearchParams(location.search).get('riverAmbient')!=='0';
 const rowerShift=-.51;
 const waterline=WATERLINE;
 const canvas=document.createElement('canvas');
 canvas.style.cssText='display:block;width:100%;height:100%;pointer-events:none';
 canvas.setAttribute('aria-hidden','true');canvas.dataset.mode='painted-canvas';host.append(canvas);
 const scenery=waterfront(host);canvas.style.position='absolute';canvas.style.inset='0';
 const ctx=canvas.getContext('2d',{alpha:true});
 if(!ctx)throw new Error('Canvas 2D unavailable');
 let cw=1,ch=1,dpr=1,disposed=false,art=null,status='pending',inspecting=false,last={},frame=0,wetWas=false,trailClock=0,tone=theme,filterFor='',boatGrip=[];
 const penumbra=document.createElement('canvas');penumbra.width=penumbra.height=64;
 const sc=penumbra.getContext('2d');const shade=sc.createRadialGradient(32,32,3,32,32,32);
 shade.addColorStop(0,'#20473885');shade.addColorStop(.72,'#28514248');shade.addColorStop(1,'#28514200');sc.fillStyle=shade;sc.fillRect(0,0,64,64);
 const wash=[];let decorKey='',viewMemo='',lastRole='',speciesFrames=0;
 const inkGait={wolf:[.8,.032],dog:[1,.048],fox:[1.2,.057],cat:[1.12,.034],hen:[1.55,.072],corn:[0,0]};
 const required={
   ...Object.fromEntries(Object.entries(hullArt).map(([k,v])=>[k,assetsHere(v.file)])),
   rowSide:assetsHere('row-side.webp'),rowFront:assetsHere('row-front.webp'),rowBack:assetsHere('row-back.webp'),rowLeft:assetsHere('row-left.webp'),
   palm:assetsHere('palm.webp'),oar:asset('river/oar.webp'),wake:asset('river/wake.webp'),ring:asset('river/ripple.webp'),
   ...Object.fromEntries(riderKeys.map(k=>[k,['wolf','dog','cat','fox','hen','corn'].includes(k)?assetsHere(k+'.webp'):asset('river/'+k+'.webp')])),
 };
 Promise.all(Object.entries(required).map(async ([k,u])=>[k,await load(u)])).then(entries=>{
   if(disposed)return;art=Object.fromEntries(entries);status='ready';onReady(status);
 }).catch(()=>{if(!disposed){status='error';onReady(status);}});
 function resize(){
   const r=host.getBoundingClientRect();cw=Math.max(1,r.width);ch=Math.max(1,r.height);
   dpr=Math.min(devicePixelRatio||1,1.65);
   canvas.width=Math.max(1,Math.round(cw*dpr));canvas.height=Math.max(1,Math.round(ch*dpr));
 }
 const observer=new ResizeObserver(()=>{resize();if(art)render(last,0);});
 observer.observe(host);resize();
 function project(p){
   const view=inspecting?5.8:WORLD_WIDTH,metric=cw/view,c=inspecting?.54:PI/6,h=last.hull||{};
   const vx=inspecting?(h.x||0):0,vz=inspecting?(h.z||0):REST_Z,vy=inspecting?.28:0;
   const x=cw*.5+((p.x||0)-vx)*metric;
   const y=ch*(inspecting?.5:waterline)+(((p.z||0)-vz)*Math.sin(c)-((p.y||0)-vy)*Math.cos(c))*metric;
   return {x,y,u:x/cw,v:y/ch};
 }
 function waterAt(u,v){const unit=cw/WORLD_WIDTH;return {x:(u-.5)*cw/unit,y:0,z:REST_Z+(v-waterline)*ch/(unit*.5)};}
 function sprite(im,x,y,w,h,flip=false,angle=0,anchor=.95){
   ctx.save();ctx.translate(x,y);ctx.rotate(angle);if(flip)ctx.scale(-1,1);
   ctx.drawImage(im,-w*.5,-h*anchor,w,h);ctx.restore();
 }
 function shadow(x,y,sx,sy,alpha){
   ctx.save();ctx.globalAlpha=alpha;ctx.drawImage(penumbra,x-sx,y-sy,sx*2,sy*2);ctx.restore();
 }
 function hullViews(yaw){
   const a=wrap(yaw),flip=Math.cos(a)<0,theta=Math.asin(Math.sin(a));
   const near=theta<0,t=Math.abs(theta)/(PI*.5),quarter=near?'near':'far',end=near?'head':'far';
   if(t<=.5){const b=smooth((t-.11)/.30);return [{role:'side',alpha:1-b,stretch:1,flip},{role:quarter,alpha:b,stretch:1,flip}];}
   const b=smooth((t-.63)/.28);
   if(!near)return [{role:'far',alpha:1,stretch:lerp(1,.57,b),align:-.37*b,flip}];
   return [{role:'near',alpha:1-b,stretch:1,flip},{role:end,alpha:b,stretch:1,flip:false}];
 }
 function drawHull(h,metric,foreground=false){
   const p=project(h),tilt=(h.roll||0)*.52+(h.pitch||0)*.66;
   const views=hullViews(h.yaw||0).filter(v=>v.alpha>.001);
   for(const view of views){
     const desc=hullArt[view.role],im=art[view.role],w=desc.width*metric*view.stretch,hg=desc.width*metric*im.height/im.width;
     ctx.save();ctx.globalAlpha=view.alpha;ctx.translate(p.x,p.y);ctx.rotate(tilt+(view.align||0)*(view.flip?-1:1));if(view.flip)ctx.scale(-1,1);
     const y=-hg*.68;
     if(foreground){const sy=Math.floor(im.height*desc.rail),dy=hg*sy/im.height;ctx.drawImage(im,0,sy,im.width,im.height-sy,-w*.5,y+dy,w,hg-dy);}
     else ctx.drawImage(im,-w*.5,y,w,hg);
     ctx.restore();
   }
 }
 function plankWave(position,yaw,force,type){
   wash.push({position,yaw,force,type,age:0,life:type==='ring'?1.28:1.52});
   if(wash.length>12)wash.shift();
 }
 function waterPaint(metric,dt){
   for(let i=wash.length-1;i>=0;i--){
     const v=wash[i];v.age+=dt;
     if(v.age>=v.life){wash.splice(i,1);continue;}
     const a=v.age/v.life,at=project(v.position),w=metric*(v.type==='ring'?.65+a*1.4:1.15+a*1.55);
     ctx.globalAlpha=v.force*(1-a)*(v.type==='ring'?.72:.47);
     sprite(art[v.type],at.x,at.y,w,w*(v.type==='ring'?.35:.40),Math.cos(v.yaw)<0,v.type==='ring'?0:-.22*Math.sin(v.yaw),.5);
   }
   ctx.globalAlpha=1;
 }
 function drawAnimal(a,metric){
   const im=art[a.id];if(!im)return;
   const p=project(a),height=metric*(heights[a.id]||.70),width=height*im.width/im.height;
   const [cadence,stride]=inkGait[a.id]||[1,.035],gait=(a.walk||0)*cadence,tuck=a.legTuck||0,crouch=a.crouch||0;
   const tilt=clamp((a.pitch||0)*.54+stride*1.9*tuck-stride*crouch+stride*gait,-.23,.23);
   // Real joint displacement, not a change in body scale: keep the torso as
   // one rigid drawing, articulate only the feet below its hocks in 3 bands.
   const fold=height*(.10*tuck+.075*crouch);if(tuck+crouch+Math.abs(gait)<.003||a.id==='corn'){
     sprite(im,p.x,p.y,width,height,Math.cos(a.yaw||0)<0,tilt,.96);return;}
   speciesFrames++;
   ctx.save();ctx.translate(p.x,p.y+(crouch*height*.029)-Math.abs(gait)*stride*metric*.38);ctx.rotate(tilt);if(Math.cos(a.yaw||0)<0)ctx.scale(-1,1);
   const cut=Math.round(im.height*.75),mid=-.96*height+height*cut/im.height,srcH=im.height-cut,dstH=height*srcH/im.height;
   ctx.drawImage(im,0,0,im.width,cut, -width*.5,-.96*height,width,height*cut/im.height+.15);
   for(let i=0;i<3;i++){const a0=Math.round(im.width*i/3),b0=Math.round(im.width*(i+1)/3);
    const swing=(i===0?-1:i===2?1:0)*gait*stride*height,t=fold*(a.id==='hen'?.7:1);
    ctx.save();ctx.translate(-width*.5+width*a0/im.width,mid);ctx.transform(1,0,swing/Math.max(dstH,1),1,0,0);
    ctx.drawImage(im,a0,cut,b0-a0,srcH,0,0,width*(b0-a0)/im.width,Math.max(1,dstH-t));ctx.restore();}
   ctx.restore();
 }
 function rower(h,metric,stroke){
   const y=h.yaw||0,a=wrap(y),toward=-Math.sin(a),cos=Math.cos(a);
   let key=Math.abs(toward)>.68?(toward>0?'rowFront':'rowBack'):(cos<0?'rowLeft':'rowSide');
   const seat=project(boatAt(h,-1.07+rowerShift,.46,.06)),im=art[key];lastRole=key;
   const cycle=(Number.isFinite(stroke.cycle)?stroke.cycle:0)*TAU,effort=stroke.effort||0;
   const sway=effort*(.065*Math.sin(cycle)-.032*Math.cos(cycle)),hh=1.39*metric;
   sprite(im,seat.x,seat.y,hh*im.width/im.height,hh,false,sway+(h.pitch||0)*.46,.66);
   return {seat,cos,sway};
 }
 function strokeEndpoints(h,stroke){
   const t=(Number.isFinite(stroke.cycle)?stroke.cycle:0)*TAU,w=clamp(stroke.effort||0),s=Math.sin(t),c=Math.cos(t);
   const top=[-.91+rowerShift+.082*c*w,1.047+.055*s*w,.185+.016*c*w];
   const lower=[-.84+rowerShift-.72*c*w,-.02+.18*(1-w)-.18*s*w+.15*w*Math.max(0,-s),1.53+.065*c*w];
   const length=Math.hypot(...lower.map((v,i)=>v-top[i]));
   const endpoint=n=>boatAt(h,...top.map((v,i)=>v+(lower[i]-v)*n/length));
   return {head:endpoint(-.07),tip:endpoint(1.77),grips:[endpoint(.018),endpoint(.289)]};
 }
 function drawOar(o,metric){
   const a=project(o.head),raw=project(o.tip),at=o.tip.y>=0?raw:project({...o.tip,y:0});
   const length=Math.hypot(at.x-a.x,at.y-a.y);
   // The tip is clipped at the same world waterline that triggers a painted ring.
   const rawLength=Math.hypot(raw.x-a.x,raw.y-a.y),angle=Math.atan2(raw.y-a.y,raw.x-a.x);
   const w=Math.max(2,rawLength),h=w*art.oar.height/art.oar.width;
   if(length<1||rawLength<1)return;
   ctx.save();ctx.translate(a.x,a.y);ctx.rotate(angle);
   ctx.beginPath();ctx.rect(-1,-h,Math.min(length,w)+1,h*2);ctx.clip();ctx.drawImage(art.oar,0,-h/2,w,h);ctx.restore();
 }
 function drawHands(o,h,metric){
   // Sprite palms are cut from the existing illustrated rower, not a new 3D joint.
   // The final palm anchors are the same points used by the paddle.
   const hands=o.grips.map(project),side=Math.cos(h.yaw||0)<0?-1:1;
   for(let i=0;i<2;i++){
     const hand=hands[i],sh=project(boatAt(h,-1.04+rowerShift,.91+(i?.035:0),i?.14:-.13));
     const mid=blend(sh,hand,.51),dx=hand.x-sh.x,dy=hand.y-sh.y,d=Math.max(.1,Math.hypot(dx,dy));
     // Two fixed links, elbow bends towards the lap; the grip is derived from
     // the paddle, never from a sprite's moving edge.
     const bend=Math.sqrt(Math.max(0,(metric*.23)**2-(d*.5)**2))*.65;
     mid.x-=side*dy/d*bend;mid.y+=Math.abs(dx/d)*bend+metric*.045;
     ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
     const path=()=>{ctx.beginPath();ctx.moveTo(sh.x,sh.y);ctx.quadraticCurveTo(mid.x,mid.y,hand.x,hand.y);};
     const cloth=tone==='dark'?'#42766c':'#477f70';
     path();ctx.lineWidth=metric*.115;ctx.strokeStyle='#304c3e';ctx.stroke();
     path();ctx.lineWidth=metric*.076;ctx.strokeStyle=cloth;ctx.stroke();
     const sz=Math.max(2,metric*.11);ctx.drawImage(art.palm,hand.x-sz*.5,hand.y-sz*.5,sz,sz);ctx.restore();
   }
   return hands;
 }
 function render(s={},dt=0){
   if(disposed)return;
   last=s;inspecting=!!s.inspection;tone=s.theme||theme;
   const decor=ambientEnabled;
   const decoration={reduced:reduced||!decor,inspection:inspecting,busy:s.phase||'',paused:!!s.paused};
   const k=[decoration.reduced,inspecting,decoration.busy,decoration.paused].join(':');
   if(k!==decorKey){decorKey=k;scenery.set(decoration);}
   const metric=cw/(inspecting?5.8:WORLD_WIDTH),h=s.hull||{},stroke=s.stroke||{},r=(s.riders||[]).filter(a=>a.visible!==false&&(!inspecting||a.onboard));
   ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,cw,ch);
   if(!art)return;frame++;
   // Tint once at the composition boundary, not for each 2D draw call.
   if(filterFor!==tone){filterFor=tone;canvas.style.filter=tone==='dark'?'brightness(.76) saturate(.88)':'none';}
   const o=strokeEndpoints(h,stroke),wet=!!stroke.wet&&o.tip.y<=.075;
   const step=clamp(dt,0,.12);trailClock+=step;
   if(!inspecting&&!reduced&&wet&&!wetWas)plankWave({...o.tip,y:0},h.yaw||0,.8,'ring');
   if(!inspecting&&!reduced&&trailClock>.24&&(s.wake?.energy||0)>.025){
     trailClock=0;plankWave(boatAt(h,-2.47,.003,0),h.yaw||0,Math.min(.8,s.wake.energy),'wake');
   }
   wetWas=wet;
   if(!inspecting)waterPaint(metric,step);
   const center=project({...h,y:0});
   shadow(center.x,center.y,metric*2.29,metric*.54,.68);
   for(const a of r){
     if(!a.onboard){const on=project({...a,y:0});shadow(on.x,on.y,metric*.36,metric*.13,.6/(1+3*Math.max(0,a.y||0)));}
   }
   const shore=r.filter(a=>!a.onboard),aboard=r.filter(a=>a.onboard),waterline=center.y+metric*.20;
   const near=shore.filter(a=>project(a).y>waterline);
   for(const a of shore.filter(a=>!near.includes(a)).sort((a,b)=>project(a).y-project(b).y))drawAnimal(a,metric);
   drawHull(h,metric);
   const actors=[{depth:project(boatAt(h,-1.07+rowerShift,.085,.06)).y,draw:()=>rower(h,metric,stroke)},...aboard.map(a=>({depth:project(a).y,draw:()=>drawAnimal(a,metric)}))];
   for(const obj of actors.sort((a,b)=>a.depth-b.depth))obj.draw();
   drawHull(h,metric,true);
   drawOar(o,metric);boatGrip=drawHands(o,h,metric);
   for(const a of near.sort((a,b)=>project(a).y-project(b).y))drawAnimal(a,metric);
 }
 function clearEffects(){wash.length=0;wetWas=false;trailClock=0;}
 return {render,project,waterAt,setReduced(value){reduced=!!value;if(reduced)clearEffects();},clearEffects,setPaused(p){scenery.set({reduced,paused:p,busy:last.phase,inspection:inspecting});},
  destroy(){disposed=true;observer.disconnect();clearEffects();scenery.destroy();canvas.remove();},
  get diagnostics(){return {mode:'canvas2d',artStatus:status,frame,gripAnchors:boatGrip,pilotView:lastRole,jointedDraws:speciesFrames,decoration:scenery.stats(),
   worldScales:Object.fromEntries((last.riders||[]).map(a=>[a.id,[1,1,1]]))};}};
}
