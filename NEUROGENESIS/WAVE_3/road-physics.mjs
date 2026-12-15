// NG15 continuous driving sandbox. SI units. Independent of cognitive scoring.
export const DT=1/120, ROAD_HALF=5.4, CAR_HALF=.85, LENGTH=2.55;
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function road(z){ // smooth analytic S-curves; no discontinuities or randomized challenge changes
 const a=2*Math.PI/112,b=2*Math.PI/235;
 return {x:9*Math.sin(a*z)+5*Math.sin(b*z),slope:9*a*Math.cos(a*z)+5*b*Math.cos(b*z),second:-9*a*a*Math.sin(a*z)-5*b*b*Math.sin(b*z)};
}
export function initial(){const p=road(0);return {z:0,x:p.x,yaw:Math.atan(p.slope),steer:0,v:9,time:0,distance:0,contacts:0,contact:false,offset:0};}
export function step(s,control,dt=DT){
 const steer=clamp(Number.isFinite(control.steer)?control.steer:0,-1,1), brake=!!control.brake;
 const p=road(s.z), maxSteer=.28/(1+s.v*.035), desired=steer*maxSteer;
 s.steer+=clamp(desired-s.steer,-1.65*dt,1.65*dt);
 const accel=brake?-7.2:clamp((15-s.v)*1.2,-3,2.8);
 s.v=clamp(s.v+accel*dt,0,16);
 s.yaw+=s.v/LENGTH*Math.tan(s.steer)*dt;
 // heading constraint prevents reverse travel; forward-only training on a defined road.
 const heading=Math.atan(p.slope);s.yaw=clamp(s.yaw,heading-.95,heading+.95);
 const dx=Math.sin(s.yaw)*s.v*dt,dz=Math.cos(s.yaw)*s.v*dt;
 s.x+=dx;s.z+=dz;s.distance+=Math.hypot(dx,dz);s.time+=dt;
 const q=road(s.z), norm=Math.hypot(1,q.slope), offset=(s.x-q.x)/norm,edge=ROAD_HALF-CAR_HALF;
 if(Math.abs(offset)>edge){
  s.x=q.x+Math.sign(offset)*edge*norm;
  // inelastic shoulder contact: lose speed, rotate towards tangent, do not teleport to center.
  if(!s.contact){s.contacts++;s.v*=.78;}
  s.v=Math.max(0,s.v-3.5*dt);s.yaw+=(Math.atan(q.slope)-s.yaw)*Math.min(1,3.8*dt);s.contact=true;
 }else if(Math.abs(offset)<edge-.12){s.contact=false;}
 s.offset=(s.x-q.x)/norm;return s;
}
export function createStepper(state=initial()){
 let accum=0;return {state,advance(seconds,control){accum+=clamp(Number.isFinite(seconds)?seconds:0,0,.1);let n=0;while(accum+1e-10>=DT){step(state,control);accum-=DT;n++;}return n;},resetClock(){accum=0;}};
}
