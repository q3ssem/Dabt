// Equal timing and curve for both moving insects. No target or answer input.
export const SWARM_SWAP_MS=600;
export function swarmTrajectory(dx,dy,arc,horizontal,sign){
 return Array.from({length:25},(_,i)=>{
  const t=i/24,bend=Math.sin(Math.PI*t)*arc*sign;
  const x=dx*t+(horizontal?0:bend),y=dy*t+(horizontal?bend:0);
  return {offset:t,transform:`translate(-50%,-50%) translate(${x.toFixed(4)}px,${y.toFixed(4)}px)`};
 });
}
