// R07 render interpolators only. Positions in metres, angles in radians,
// metres/second for speed; +X is bow, +Y is up, +Z is toward the camera.
// Normalized time is seekable: no mutation, game-state or event dispatch here.
const clamp=(v,a=0,b=1)=>Math.max(a, Math.min(b, Number.isFinite(v)?v:a));
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=t=>(t=clamp(t))*t*(3-2*t);
const ease=t=>(t=clamp(t))*t*t*(t*(t*6-15)+10);
const PI=Math.PI, TAU=PI*2;
const range=(x,a,b)=>clamp((x-a)/(b-a));
const bell=t=>Math.sin(PI*clamp(t))**2;
const normMass=m=>clamp(m??.58);
export function transferDuration({mass=.58,kind='board'}={}){
  return (kind==='land'?1.48:1.62)+.18*normMass(mass);
}
export function voyageDuration({from=0,turn=!!from,load=0}={}){
  return 6.6+.28*clamp(load,0,2)+(turn?2:0);
}
// All foot origins are the same rig origin on the bank, in flight and aboard.
// Model joint animation uses crouch/tuck/gait rather than scaling the body.
export function sampleTransfer(time,{from=[0,0,0],to=[1,0,0],mass=.58,kind='board',side=1}={}){
  const t=clamp(time), m=normMass(mass), land=kind==='land';
  if(!from?.every(Number.isFinite)||!to?.every(Number.isFinite)||from.length!==3||to.length!==3)
    throw new TypeError('from and to must each be an xyz triplet');
  const ready=land?.13:.21, launch=land?.27:.33, hit=land?.63:.69;
  const approach=land?.055:.21, end=land?.77:.96;
  let u=0,v=0,alt=0,crouch=0,legTuck=0,gait=0,phase='approach';
  if(t<ready){let q=range(t,0,ready);u=approach*smooth(q); gait=bell(q)*Math.sin(q*TAU*1.5);}
  else if(t<launch){u=approach;phase='prepare';crouch=bell(range(t,ready,launch));}
  else if(t<hit){const q=range(t,launch,hit);u=mix(approach,end,q);v=q;
    alt=4*q*(1-q)*((land?.33:.43)+.085*(1-m));legTuck=bell(q);phase='flight';}
  else {const q=range(t,hit,1);u=mix(end,1,ease(q));v=1;
    crouch=bell(Math.min(q*2.6,1))*(land?.83:.70);gait=land?Math.sin(q*TAU)*bell(q)*.5:0;
    phase=q===1?'settled':q<.4?'contact':'settle';}
  const dt=land?(t-launch)/(hit-launch):(t-hit)/(1-hit);
  // Finite envelope: exactly zero before contact and at end, no persistent drift.
  const decay=dt>0&&dt<1?Math.exp(-4.5*dt)*Math.sin(2.55*PI*dt)*(1-smooth(dt)):0;
  const s=(land?1:-1)*decay*(.035+.07*m);
  return {x:mix(from[0],to[0],u),y:mix(from[1],to[1],v)+alt,z:mix(from[2],to[2],u),
    phase,progress:t,legTuck,crouch,gait,contact:t>=hit,landingTime:hit,
    hullDrop:s,hullRoll:s*(side<0?-1:1)*.78};
}
export function sampleStroke(cycles){
  const k=Math.max(0,Number.isFinite(cycles)?cycles:0), cycle=k-Math.floor(k);
  let phase,dip,handle,drive=0,bladeHeight;
  if(cycle<.17){phase='catch';const q=smooth(cycle/.17);dip=q;handle=-1;bladeHeight=mix(.25,-.14,q);}
  else if(cycle<.55){phase='drive';const q=range(cycle,.17,.55);dip=1;handle=mix(-1,1,smooth(q));drive=bell(q);bladeHeight=-.14-.045*drive;}
  else if(cycle<.70){phase='release';const q=smooth(range(cycle,.55,.70));dip=1-q;handle=1;bladeHeight=mix(-.14,.25,q);}
  else {phase='recovery';const q=range(cycle,.70,1);dip=0;handle=mix(1,-1,smooth(q));bladeHeight=.25+.055*bell(q);}
  return {phase,cycle,number:Math.floor(k),dip,drive,handle,bladeHeight,wet:bladeHeight<=0};
}
// Integrate actual stroke impulse and hull drag into route progress once, not per frame.
// Start and final braking envelopes have horizontal tangents. A little velocity
// persists through recovery rather than stopping the craft between strokes.
const N=512;
function makeKinematics(n){
 const s=new Float64Array(N+1),v=new Float64Array(N+1);let vel=0;
 for(let i=1;i<=N;i++){const t=i/N, dt=1/N, impulse=sampleStroke(n*t).drive;
  vel+=(.38+1.7*impulse-vel)*Math.min(1,dt*n*5);
  v[i]=vel*smooth(t/.15)*smooth((1-t)/.23);
  s[i]=s[i-1]+.5*dt*(v[i-1]+v[i]);}
 const total=s[N];for(let i=0;i<=N;i++){s[i]/=total;v[i]/=total;}
 return {s,v};
}
const STRAIGHT=makeKinematics(4), TURN=makeKinematics(5);
const at=(a,t)=>{const k=t*N,i=Math.min(N-1,Math.floor(k));return mix(a[i],a[i+1],k-i);};
export function sampleVoyage(time,{from=0,turn=!!from,load=0,dx=5.5,duration=voyageDuration({from,turn,load})}={}){
 const t=clamp(time), sign=from?-1:1, span=Number.isFinite(dx)&&dx>0?dx:5.5;
 const dir0=sign===1?0:PI, x0=-sign*span/2, kinematics=turn?TURN:STRAIGHT;
 const p=at(kinematics.s,t), rate=at(kinematics.v,t)/Math.max(.01,duration);
 const stroke=sampleStroke(t*(turn?5:4));
 let x=x0,z=0,yaw=dir0,ds=span,curvature=0;
 // Constant-radius heading reversal joined tangentially to a smooth drift back
 // to the berth centreline. Tiny outward excursion remains within dock clearance.
 const r=Math.min(.46,span*.09), arc=PI*r, total=span+(turn?arc:0), d=p*total;
 if(turn&&d<arc){
  const theta=d/r;
  x=x0-sign*r*Math.sin(theta);
  z=sign*r*(1-Math.cos(theta));
  // Tangent above has positive sign*z for side 0.
  yaw=dir0-PI+theta;
  curvature=1/r;ds=total;
 }else{
  const u=clamp((d-(turn?arc:0))/span), q=6*u*(1-u);
  x=x0+sign*span*u;z=turn?sign*2*r*(1-smooth(u)):0;
  const dz=turn?-sign*2*r*q:0;
  yaw=dir0-Math.atan2(dz*sign,span);
  ds=total*Math.hypot(span,dz)/span;
  curvature=turn?-(2*r/span**2)*(6-12*u)/(1+(dz/span)**2)**1.5:0;
 }
 const speed=rate*ds,env=Math.min(1,speed/.67);
 const y=.015*env*Math.sin(t*TAU*3)+.006*env*(stroke.drive-.25);
 const pitch=.011*env*Math.sin((stroke.cycle-.12)*TAU);
 const roll=.023*env*Math.sin(stroke.cycle*TAU)+.02*env*clamp(curvature,-1,1);
 const stern=[x-1.86*Math.cos(yaw),0,z+1.86*Math.sin(yaw)];
 return {x,y,z,yaw,roll,pitch,progress:p,speed,phase:t===0||t===1?'moored':turn&&d<arc?'turn':t>.79?'dock':'sail',
  stroke,wake:{stern,energy:env,curvature}};
}
