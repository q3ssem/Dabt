// Presentation only: every engine waypoint remains exact. Curves do not affect rules.
const clamp=(x,min,max)=>Math.max(min,Math.min(max,x)), lerp=(a,b,t)=>a+(b-a)*t;
export const shortTurn=(from,to)=>((to-from+540)%360+360)%360-180;
const points=(p)=>({x:p.c,y:p.r});
const tangent=(before,at,after)=>{
 const ax=at.x-before.x,ay=at.y-before.y,bx=after.x-at.x,by=after.y-at.y;
 return {x:(ax+bx)*.5,y:(ay+by)*.5};
};
const bezier=(a,b,c,d,t)=>{
 const s=1-t;
 return {x:s*s*s*a.x+3*s*s*t*b.x+3*s*t*t*c.x+t*t*t*d.x,y:s*s*s*a.y+3*s*s*t*b.y+3*s*t*t*c.y+t*t*t*d.y,
 dx:3*s*s*(b.x-a.x)+6*s*t*(c.x-b.x)+3*t*t*(d.x-c.x),dy:3*s*s*(b.y-a.y)+6*s*t*(c.y-b.y)+3*t*t*(d.y-c.y)};
};
export function flightPlan(path){
 let elapsed=0;
 return path.slice(1).map((to,index)=>{
  const from=path[index],a=points(from),d=points(to),before=path[index-1],after=path[index+2],tx=d.x-a.x,ty=d.y-a.y;
  const start=before?tangent(points(before),a,d):{x:tx,y:ty},end=after?tangent(a,d,points(after)):{x:tx,y:ty};
  // Keep the tangents short; the plane never cuts across another cell or jumps.
  const b={x:a.x+start.x*.24,y:a.y+start.y*.24},c={x:d.x-end.x*.24,y:d.y-end.y*.24};
  const turning=from.h!==to.h||Boolean(after&&after.h!==to.h);
  const duration=index===0?190:!after?190:turning?174:134,startAt=elapsed;elapsed+=duration;
  return {a,b,c,d,from,to,index,duration,startAt,endAt:elapsed,turning,last:!after};
 });
}
export function flightPose(leg,progress,heading){
 const p=clamp(progress,0,1);
 const t=leg.index===0?p*p*(2-p):leg.last?1-(1-p)*(1-p)*(1+p):p;
 const v=bezier(leg.a,leg.b,leg.c,leg.d,t);
 const toward=(leg.to.h-1)*90;
 const measured=Math.abs(v.dx)+Math.abs(v.dy)>.003?Math.atan2(v.dy,v.dx)*180/Math.PI:toward;
 const target=leg.index===0?toward+shortTurn(toward,measured)*p:measured;
 const delta=shortTurn(heading,target);
 const angle=heading+delta*(p===1?.95:.34);
 const rise=leg.index===0?lerp(0,.1,p):leg.last?lerp(.1,0,p):.1;
 return {x:v.x,y:v.y,angle,bank:clamp(delta*.55,-22,22),rise};
}
