// Fixed illustrated anatomy, measured in pixels of the approved 285×219
// watercolor. Kinematics are view-only and never feed the game model.
const PI=Math.PI, TAU=2*PI;
const W=285,H=219,CX=145,CY=212;
const clamp=(t,a=0,b=1)=>Math.min(b,Math.max(a,t));
const smooth=t=>(t=clamp(t))*t*t*(3-2*t);
const mix=(a,b,t)=>a+(b-a)*t;
const dot=(a,b)=>a.x*b.x+a.y*b.y;
const rotated=(x,y,t)=>({x:x*Math.cos(t)-y*Math.sin(t),y:x*Math.sin(t)+y*Math.cos(t)});
const keys=['nearHind','nearFore','farHind','farFore'];
const limbs={
 nearHind:{front:false,far:false,start:[-54,-92],foot:[-87,0],bones:[54,58],offset:.024},
 nearFore:{front:true,far:false,start:[56,-91],foot:[81,0],bones:[48,57],offset:.103},
 farHind:{front:false,far:true,start:[-42,-96],foot:[-55,-7],bones:[52,56],offset:.182},
 farFore:{front:true,far:true,start:[40,-95],foot:[34,-6],bones:[47,57],offset:.261},
};
export const artLayers=['body','tail',...['near','far'].flatMap(q=>['foreCoat','foreShin','hindCoat','hindShin','paw'].map(name=>name+'-'+q))];
export function posture(s) {
 const t=s.time,p=s.phase, down=s.reverse;
 let sit=down?1-smooth((t-1190)/390):smooth((t-3130)/625), crouch=0, tuck=0, absorb=0, pitch=0;
 if(p==='deck'&&!down)crouch=.67*smooth((t-2110)/330);
 if(p==='deck-step')pitch=-.10*Math.sin(PI*clamp((t-1400)/620));
 if(p==='seat-jump'){
   const q=clamp((t-2440)/580);tuck=Math.sin(PI*q)**1.02;pitch=-.35*Math.sin(TAU*q)*Math.sin(PI*q);
 }
 if(p==='seat-contact'){
   const q=clamp((t-3020)/430);absorb=.82*Math.sin(PI*clamp(q/.72));pitch=.14*absorb;
 }
 if(p==='unseat'){
    const q=clamp((t-1500)/740);tuck=.83*Math.sin(PI*q);pitch=-.20*Math.sin(TAU*q)*Math.sin(PI*q);
 }
 if(p==='deck-out')crouch=.28*Math.sin(PI*clamp((t-2240)/380));
 if(p==='pier-step'){
    const q=clamp((t-2620)/590);tuck=.32*Math.sin(PI*q);pitch=.12*Math.sin(PI*q);
 }
 const support=p==='deck'||p==='deck-out'?'stern-deck':s.animal.inside?'bench':p==='pier'?'pier':null;
 if(!s.animal.inside&&!(p==='unseat'&&t<1530))sit=0;
 const face=down&&t>=1600?-1:1;
 return {sit,crouch,tuck,absorb,pitch,support,face};
}
function gaitFoot(id,d,path,scale,face){
 const {start,end}=path, v={x:end.x-start.x,y:end.y-start.y},len=Math.max(.01,Math.hypot(v.x,v.y));
 const axis={x:v.x/len,y:v.y/len};
 const p=clamp(dot({x:d.x-start.x,y:d.y-start.y},axis)/len);
 const l=limbs[id], nX=l.foot[0]*.69*scale*face,nY=l.foot[1]*scale;
 let lastAnchor=l.offset*.49, lift=0, swing=false,index=0,fraction=0,contactToken=0;
 for(const lo of [l.offset,l.offset+.316,l.offset+.632]){
   const hi=Math.min(.982,lo+.11);
   const next=index===2?1:Math.min(1,hi+.103);
   if(p>=hi){lastAnchor=next;contactToken=index+1;index++;continue;}
   if(p>lo){
      fraction=clamp((p-lo)/(hi-lo));lastAnchor=mix(lastAnchor,next,smooth(fraction));
      lift=Math.sin(PI*fraction)**1.34*(l.front?18:23)*scale;
      swing=true;break;
   }break;
 }
 const X=start.x+v.x*lastAnchor+nX, Y=start.y+v.y*lastAnchor+nY;
 return {x:X,y:Y-lift,state:swing?'swing':'planted',anchor:swing?null:{key:p<=1?('lane-'+id+'-'+contactToken):'lane',x:X,y:Y},travel:p,lift,fraction};
}
function solve(a,b,l1,l2,sign){
 const dx=b.x-a.x,dy=b.y-a.y,d=Math.max(.001,Math.hypot(dx,dy));
 const q=clamp(d,Math.abs(l1-l2)+.001,l1+l2-.001), ux=dx/d,uy=dy/d,
       z=(l1*l1-l2*l2+q*q)/(2*q), bend=Math.sqrt(Math.max(0,l1*l1-z*z))*sign;
 return {mid:{x:a.x+ux*z-uy*bend,y:a.y+uy*z+ux*bend}, tip:{x:a.x+ux*q,y:a.y+uy*q}, requested:b, reach:d-q};
}
export function solveWolf(s,p,route,scale){
 const q=posture(s),down=s.reverse;
 const gait=s.phase==='pier-walk'||(s.phase==='pier-away'&&s.time<4100);
 const path=down?{start:route.pier,end:route.shore}:{start:route.shore,end:route.pier};
 const slopeL=Math.hypot(path.end.x-path.start.x,path.end.y-path.start.y);
 const journey=slopeL>0?clamp(Math.hypot(p.x-path.start.x,p.y-path.start.y)/slopeL):0;
 const bob=gait?Math.cos(journey*2.14*TAU)*2.6*Math.sin(PI*journey):0,
   roll=(q.pitch-q.sit*.266+(gait?-.031*Math.sin(journey*2.1*TAU):0));
 const displacement={x:-q.sit*6-q.crouch*11+q.tuck*5,y:bob+q.sit*17+q.crouch*19+q.absorb*14-q.tuck*5};
 const body=(x,y)=>{const v=rotated(x,y+82,roll);return {x:v.x+displacement.x,y:v.y-82+displacement.y};};
 const gaitPaws=gait?Object.fromEntries(keys.map(id=>[id,gaitFoot(id,p,path,scale,q.face)])):null;
 // Uphill in screen space is depth, not ground slope. Lower the shoulder
 // envelope over the longest load-bearing leg before solving its joints.
 // This keeps a 2D planted sole exact as the torso rises/falls between anchors.
 let loadDip=0;
 if(gaitPaws)for(const id of keys){
   const f=limbs[id],paw=gaitPaws[id],g=body(...f.start),x=(paw.x-p.x)/(scale*q.face)-5,y=(paw.y-p.y)/scale-5;
   const leg=f.bones[0]+f.bones[1]-.25;
   loadDip=Math.max(loadDip,y-g.y-Math.sqrt(Math.max(0,leg*leg-(x-g.x)**2)));
 }
 displacement.y+=loadDip;
 const rig={...q,poseName:q.sit>.92?'sit':q.sit>.08?'sit-transition':q.tuck>.10?'tuck':q.absorb>.12?'absorb':q.crouch>.12?'crouch':gait?'four-beat-walk':'stand',body:{angle:roll,displacement},paws:[],reachMax:0,loadDip};
 const support=s.animal.inside?'bench':q.support;
 for(const id of keys){
   const f=limbs[id], base=body(...f.start), n={x:f.foot[0],y:f.foot[1]};
   let paw,rx,ry,angle=0;
   if(gait){
     paw=gaitPaws[id];
     rx=(paw.x-p.x)/(scale*q.face);ry=(paw.y-p.y)/scale;angle=-(paw.lift/scale)*.012;
   }else {
     if(q.support==='stern-deck')n.x*=.66;
     if(['ready','pier','ashore'].includes(s.phase))n.x*=.69;
     if(s.phase==='deck-step'){
       const u=clamp((s.time-1400)/620);n.x=n.x*mix(.69,.66,smooth(u))+(f.front?8:-8)*Math.sin(PI*u);
       n.y-=Math.sin(PI*u)**2*(f.front?21:27);angle=-.12*Math.sin(PI*u);
     }
     if(q.tuck>0){
       n.x=mix(n.x,f.front?61:-44,q.tuck*(f.front?.69:.90));
       n.y-=q.tuck*(f.front?57:66);
       angle=-q.tuck*(f.front?.25:.10); // lower claws pitch down upon extension
     }
     if(s.phase==='seat-contact'&&!f.front){
       const d=clamp((s.time-3020)/145);n.y-=19*(1-smooth(d));angle=-.18*(1-d);
     }
     if(q.sit>0){
       // Forelimbs line up with the lifted chest. Hind hocks fold under a
       // distinct lowered haunch; the tail settles with that pivot, not gravity.
       n.x=mix(n.x,f.front?(f.far?42:65):(f.far?-47:-78),q.sit);
       n.y=mix(n.y,f.far?-6:0,q.sit);
     }
     rx=n.x;ry=n.y;
     const landing=s.phase==='seat-contact'&&(!f.front&&s.time<3165);
     const inFlight=['deck-step','seat-jump','unseat','pier-step'].includes(s.phase);
     const state=inFlight?'air':landing?'touching':'planted';
     paw={state,lift:Math.max(0,-n.y+(f.far?-6:0))*scale,
       anchor:state==='planted'?{key:(support??(s.phase==='pier'?'pier':'floor'))+'-'+id,x:p.x+n.x*scale*q.face,y:p.y+n.y*scale}:null};
   }
   // The sole graphic is 5px above the support contact, so the ink does not
   // cut below the floor even when the hock approaches extension.
   const b={x:rx-5,y:ry-5};
   const x=solve(base,b,...f.bones,f.front?1:-1);
   const residual=Math.abs(x.reach);
   rig.reachMax=Math.max(rig.reachMax,residual*scale);
   const tip={x:x.tip.x+5,y:x.tip.y+5};
   const actual={x:p.x+tip.x*scale*q.face,y:p.y+tip.y*scale};
   rig.paws.push({id,side:f.far?'far':'near',kind:f.front?'fore':'hind',...paw,x:actual.x,y:actual.y,
    support:paw.anchor?.key??null,slip:paw.anchor?Math.hypot(actual.x-paw.anchor.x,actual.y-paw.anchor.y):0,
    base,mid:x.mid,tip:x.tip,ink:tip,pawAngle:angle});
 }
 return rig;
}
export function renderWolf(surface,art,s,p,route,height){
 const scale=height/H, rig=solveWolf(s,p,route,scale),{ctx}=surface;
 const tex=k=>art['wolf-'+k];
 function segment(im,a,b,w,pad){
   const dx=b.x-a.x,dy=b.y-a.y,x=Math.hypot(dx,dy);
   ctx.save();ctx.translate(a.x,a.y);ctx.rotate(Math.atan2(dy,dx));
   ctx.drawImage(im,-pad,-w/2,x+pad*2,w);ctx.restore();
 }
 function drawLeg(l){
   const front=l.kind==='fore',far=l.side==='far',haunch=front?0:rig.sit*(far?9:15);
   segment(tex((front?'foreCoat':'hindCoat')+'-'+l.side),l.base,l.mid,(front?29:35)+haunch,8);
   segment(tex((front?'foreShin':'hindShin')+'-'+l.side),l.mid,l.tip,(front?16:16.5)+(far?-.8:0),4.2);
   ctx.save();ctx.translate(l.ink.x-7,l.ink.y-4);ctx.rotate(l.pawAngle);
   ctx.drawImage(tex('paw-'+l.side),-9,-7,22,11.1);ctx.restore();
 }
 ctx.save();ctx.translate(p.x,p.y);ctx.scale(scale*rig.face,scale);
 for(const l of rig.paws.filter(l=>l.side==='far'))drawLeg(l);
 // Tail rotation is anchored at the rear joint of the illustrated torso.
 ctx.save();ctx.translate(rig.body.displacement.x,rig.body.displacement.y-82);ctx.rotate(rig.body.angle);
 ctx.translate(-68,-26);
 ctx.rotate(.33*rig.sit+.19*rig.tuck+.06*Math.sin(TAU*s.time/2350)*(s.animal.inside?.52:1));
 ctx.drawImage(tex('tail'),-CX+68,-CY+108,W,H);ctx.restore();
 ctx.save();ctx.translate(rig.body.displacement.x,rig.body.displacement.y-82);ctx.rotate(rig.body.angle);
 ctx.drawImage(tex('body'),-CX,-CY+82,W,H);ctx.restore();
 for(const l of rig.paws.filter(l=>l.side==='near'))drawLeg(l);
 ctx.restore();
 return rig;
}
