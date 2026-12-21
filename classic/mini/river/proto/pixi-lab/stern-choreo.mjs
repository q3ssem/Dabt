// Visual choreography for the secluded lab only. All world coordinates are
// in the same camera space as Classic R08; +x bow, +y up, +z towards camera.
import {sampleStroke} from '../motion.mjs';
export const REST=Object.freeze({x:-2.75,y:0,z:1.45,yaw:0,roll:0,pitch:0});
export const DECK=Object.freeze([-2.87,.46,-.66]);
export const SEAT=Object.freeze([.13,.407,-.32]);
export const BODY=Object.freeze([-1.06,.55,.04]);
export const PIER_UV=Object.freeze([.174,.687]);
export const LANES=Object.freeze({wolf:[.133,.715],dog:[.129,.793],fox:[.077,.643],corn:[.084,.815],hen:[.862,.645],cat:[.900,.723]});
export const BOARD_TIME=3550, REVIEW_TIME=10100, DOWN_TIME=4100;
const PI=Math.PI;
export const mix=(a,b,t)=>a+(b-a)*t;
export const clamp=(t,a=0,b=1)=>Math.max(a,Math.min(b,t));
export const smooth=t=>(t=clamp(t))*t*(3-2*t);
const pulse=t=>Math.sin(PI*clamp(t));
export const interpolate=(a,b,t)=>({x:mix(a.x,b.x,t),y:mix(a.y,b.y,t),z:mix(a.z,b.z,t)});
export function localPoint(h,[x,y,z]){
  const p=h.pitch,r=h.roll,a=h.yaw;
  const xp=x*Math.cos(p)-y*Math.sin(p), yp=x*Math.sin(p)+y*Math.cos(p);
  const yr=yp*Math.cos(r)-z*Math.sin(r), zr=yp*Math.sin(r)+z*Math.cos(r);
  return {x:h.x+xp*Math.cos(a)+zr*Math.sin(a),y:h.y+yr,z:h.z-xp*Math.sin(a)+zr*Math.cos(a)};
}
const mooring=(p)=>({...REST,...p});
// The two hand-painted viewpoints have different foreshortening. Register
// the same middle bench to their depicted floor; raise the oblique virtual
// foot plane rather than sinking a stationary-scale passenger through the rail.
export function seatPoint(h){
  const opticalTrim=.571*smooth(-h.yaw/.46);
  return localPoint(h,[SEAT[0],SEAT[1]+opticalTrim,SEAT[2]]);
}

function impulse(t){
  if(t<0||t>=1)return 0;
  return Math.sin(2.8*PI*t)*Math.exp(-3.9*t)*.065;
}
const animator=(u,steps=3.5)=>Math.sin(u*2*PI*steps)*pulse(u);
export function sampleBoard(time,shore,pier){
  const t=clamp(time,0,BOARD_TIME),th=1200;
  let hull=mooring(),a,portion;
  function attach(q,k){hull=mooring({y:q,roll:-q*.53});return k===SEAT?seatPoint(hull):localPoint(hull,k);}
  if(t<330){
    a={...shore};portion='ready';
  }else if(t<th){
    const u=(t-330)/(th-330);
    a={...interpolate(shore,pier,smooth(u)),walk:animator(u,2.5)};portion='pier-walk';
  }else if(t<1400){
    a={...pier,duck:pulse((t-th)/200)*.22};portion='pier';
  }else if(t<2020){
    const u=(t-1400)/620,b=localPoint(hull,DECK);
    a={...interpolate(pier,b,smooth(u)),step:pulse(u)*.65};a.y+=pulse(u)*.345;portion='deck-step';
  }else if(t<2440){
    a={...attach(impulse((t-2020)/225)*-.60,DECK),duck:pulse((t-2020)/420)*.43,attached:'deck'};portion='deck';
  }else if(t<3020){
    const u=(t-2440)/580;
    const b=localPoint(hull,DECK),c=seatPoint(hull);
    a={...interpolate(b,c,smooth(u)),step:pulse(u)*1.05};a.y+=pulse(u)*.64;portion='seat-jump';
  }else{
    a={...attach(-impulse((t-3020)/460),SEAT),duck:pulse((t-3020)/530)*.4,inside:true,attached:'seat'};portion=t<3450?'seat-contact':'seated';
  }
  return {time:t,phase:portion,hull,animal:a,stroke:null,water:[],quiet:true};
}
const riseMs=4550, strokeMs=2650, turnMs=7200;
export function sampleReview(t0,shore,pier){
  const t=clamp(t0,0,REVIEW_TIME);
  if(t<=BOARD_TIME)return sampleBoard(t,shore,pier);
  let phase='seated',hull=mooring(),stroke=null;
  if(t>=riseMs&&t<turnMs){
    let q=(t-riseMs)/strokeMs;stroke=sampleStroke(Math.min(.9999,q));
    const u=smooth(clamp((q-.17)/.83));
    hull=mooring({x:REST.x+.66*u,z:REST.z+.105*u,y:.018*pulse(q)*Math.sin(PI*3*q),roll:-.051*stroke.drive,pitch:.019*pulse(q)});
    phase='stroke-'+stroke.phase;
  }else if(t>=turnMs){
    const q=smooth((t-turnMs)/2300);
    hull=mooring({x:REST.x+.66+.72*q,z:REST.z+.105-.41*q,y:.024*pulse(q),yaw:-.46*q,roll:-.095*pulse(q),pitch:.036*pulse(q)});
    phase=t<9500?'turn':'turned';
    if(t<7800)stroke={...sampleStroke(.9),handle:-.1,bladeHeight:mix(.25,.30,smooth((t-turnMs)/600)),wet:false,drive:0};
  }
  const water=[];
  // Timestamped one-shot footprints, reproducible when seeking and quiet under reduced motion.
  if(t>=5120&&t<6670){
    const q=sampleReviewWater(5120);
    water.push({at:q,age:(t-5120)/1550,strength:.82});
  }
  return {time:t,phase,hull,animal:{...seatPoint(hull),inside:true,attached:'seat'},stroke,water,quiet:phase==='seated'};
}
export function bladeLocal(stroke){
  if(!stroke)return [-.57,.205,1.27];
  return [-.65+stroke.handle*.61,stroke.bladeHeight,1.33+stroke.handle*.19];
}
function sampleReviewWater(t){
  const q=(t-riseMs)/strokeMs,p=sampleStroke(q),u=smooth(clamp((q-.17)/.83));
  const h=mooring({x:REST.x+.66*u,z:REST.z+.105*u,y:.018*pulse(q)*Math.sin(PI*3*q),roll:-.051*p.drive,pitch:.019*pulse(q)});
  return {...localPoint(h,bladeLocal(p)),y:0};
}
export function sampleUnload(t0,shore,pier){
  const t=clamp(t0,0,DOWN_TIME);
  let h=mooring(),a,phase,water=[];
  if(t<1240){
    const q=smooth(t/1240);
    h=mooring({x:REST.x+1.38*(1-q),z:REST.z-.305*(1-q),yaw:-.46*(1-q),roll:-.03*pulse(q)});
    a={...seatPoint(h),inside:true,attached:'seat'};phase='moor';
  }else if(t<1500){
    const q=(t-1240)/260;
    h=mooring({y:.024*pulse(q),roll:.024*pulse(q)});
    a={...seatPoint(h),inside:true,attached:'seat'};phase='moor-contact';
  }else if(t<2240){
    const q=(t-1500)/740,b=seatPoint(h),c=localPoint(h,DECK);
    a={...interpolate(b,c,smooth(q)),step:pulse(q)};a.y+=pulse(q)*.46;phase='unseat';
    if(q<.09)a.inside=true;
  }else if(t<2620){
    a={...localPoint(h,DECK),attached:'deck',duck:.19*pulse((t-2240)/380)};phase='deck-out';
  }else if(t<3210){
    const q=(t-2620)/590;
    a={...interpolate(localPoint(h,DECK),pier,smooth(q)),step:pulse(q)*.60};a.y+=pulse(q)*.30;phase='pier-step';
  }else{
    const q=smooth((t-3210)/(DOWN_TIME-3210));
    a={...interpolate(pier,shore,q),walk:animator(q,2.25)};phase=t<DOWN_TIME?'pier-away':'ashore';
  }
  if(t>=1220&&t<2310)water=[{at:{...localPoint(REST,[-2.4,0,.44]),y:0},age:(t-1220)/1090,strength:.54}];
  return {time:t,phase,hull:h,animal:a,stroke:null,water,quiet:true,reverse:true};
}
