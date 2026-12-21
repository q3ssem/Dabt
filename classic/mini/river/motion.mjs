// The engine has already validated and committed the move. Presentation never
// uses DOM geometry or a rendered particle to decide game state.
const clamp=(x,low,high)=>Math.max(low,Math.min(high,x));
const smooth=x=>(1-Math.cos(Math.PI*x))*.5;
const dipStarts=[.23,.71];
export const LAUNCH_END=.09, MOOR_START=.92;
export function tripDuration(load){return 2120+clamp(load,0,2)*140;}
// Heading is derived from the last persisted side/trip, not newly stored state.
export const parkedHeading=s=>s.trips===0?1:s.side===1?1:-1;
export const TURN_MS=340;
export const yawAngle=heading=>heading<0?180:0;
export function turningPose(progress,from,to){
 const u=clamp(progress,0,1),turn=smooth(u),arc=Math.sin(Math.PI*u);
 const start=yawAngle(from),end=yawAngle(to),yaw=start+(end-start)*turn;
 // Show the narrow thickness of a real hull edge around the end-on view:
 // the flat texture itself temporarily projects to nearly zero width.
 return {yaw,x:to*arc*6,y:arc*3.8,roll:to*arc*1.1,profile:Math.max(0,1-Math.abs(Math.cos(yaw*Math.PI/180))/.18),spray:u>=.48&&u<1};
}
export function tripPose(progress,direction,load){
 const t=clamp(progress,0,1),dir=direction<0?-1:1;
 const r=t,env=Math.sin(Math.PI*r);
 const stroke=Math.sin(r*Math.PI*4),push=Math.sin((r-.11)*Math.PI*4);
 const phase=t<LAUNCH_END?'launch':t<MOOR_START?'row':'moor';
 const driven=smooth(r)+env*stroke*.019;
 const bladeDepth=env*clamp((push+.18)/1.18,0,1);
 const dips=phase==='launch'?0:dipStarts.filter(x=>r>=x).length;
 return {t,phase,
  shift:driven,heave:-env*3.6+env*stroke*(1.38-load*.28),tilt:-dir*env*stroke*(2.25-load*.37),
  // Keep the same seated drawing and same starboard hand through outbound and
  // return; thrust reverses with the route, not with a mirrored art swap.
  oar:-23+env*17+bladeDepth*53,
  dips,bladeDepth,wake:env*(.31+.37*bladeDepth),passenger:-dir*env*stroke*(1.2-load*.14),
  splash:clamp((bladeDepth-.48)*1.8,0,1)};
}
export function animateFrames(win,duration,draw,finish){
 if(duration<=0){draw(1);finish();return ()=>{};}
 let started=null,handle=0,active=true;
 const stop=()=>{active=false;if(handle)win.cancelAnimationFrame(handle);};
 const tick=now=>{if(!active)return;if(started===null)started=now;
   const t=clamp((now-started)/duration,0,1);draw(t);
   if(!active)return;
   if(t<1)handle=win.requestAnimationFrame(tick);else{active=false;handle=0;finish();}
 };
 draw(0);handle=win.requestAnimationFrame(tick);return stop;
}
// Relative footprints describe the painted animals, not their tap buttons.
export const RIDER_FOOTPRINTS=Object.freeze({
 wolf:Object.freeze([1,.98,.85]),sheep:Object.freeze([1,.93,1]),grass:Object.freeze([.67,.62,.22]),
 cat:Object.freeze([.70,.72,.42]),mouse:Object.freeze([.46,.43,.12]),cheese:Object.freeze([.51,.47,.16]),
 dog:Object.freeze([.96,.92,.87]),hen:Object.freeze([.73,.78,.36]),corn:Object.freeze([.61,.62,.21]),fox:Object.freeze([.88,.83,.66])
});
export function position(el){
 if(!el?.isConnected)return null;
 const r=el.getBoundingClientRect();if(!r.width||!r.height)return null;
 const ratio=el.naturalWidth&&el.naturalHeight?el.naturalWidth/el.naturalHeight:r.width/r.height;
 const w=Math.min(r.width,r.height*ratio),h=Math.min(r.height,r.width/ratio);
 return {x:r.left+r.width*.5,y:r.bottom,w,h};
}
export function hopPlan(distance,weight,kind='board'){
 const mass=clamp(weight,0,1),d=clamp(distance,0,220);
 const air=Math.round(clamp(142+d*.43+mass*47,154,284));
 return {air,rest:Math.round(92+mass*31),lift:clamp(12+d*.069-mass*6+(kind==='board'?3:0),8,26),mass};
}
export function airPose(t,x,y,lift){const q=clamp(t,0,1);return {x:x*(1-q),y:y*(1-q)-4*lift*q*(1-q)};}
export function fly(el,first,{weight=.52,kind='board',mirrored=false,delay=0}={}){
 const last=position(el);if(!first||!last||!el?.animate)return null;
 const x=(mirrored?-1:1)*(first.x-last.x),y=first.y-last.y,distance=Math.hypot(x,y);
 if(distance<2)return null;
 const plan=hopPlan(distance,weight,kind),total=plan.air+plan.rest,scale=clamp(first.w/last.w,.62,1.5);
 const frames=Array.from({length:13},(_,i)=>{
  const t=i/12,a=airPose(t,x,y,plan.lift),sn=scale+(1-scale)*t;
  const tilt=Math.sign(x)*Math.sin(t*Math.PI)*(kind==='board'?-2.1:1.4);
  return {transform:`translate3d(${a.x}px,${a.y}px,0) rotate(${tilt}deg) scale(${sn})`,offset:t*plan.air/total};
 });
 for(let i=1;i<=8;i++){
  const t=i/8,decay=Math.exp(-4.5*t),hop=-Math.abs(Math.sin(t*Math.PI*2.2))*decay*(2.9+plan.mass*4);
  const compression=Math.max(0,Math.cos(t*Math.PI*2.2))*decay*(.075+.035*plan.mass);
  frames.push({transform:i===8?'none':`translateY(${hop}px) scale(${1+compression*.45},${1-compression})`,offset:(plan.air+t*plan.rest)/total});
 }
 const anim=el.animate(frames,{duration:total,delay,easing:'linear'});
 return {anim,touchdown:delay+plan.air};
}
