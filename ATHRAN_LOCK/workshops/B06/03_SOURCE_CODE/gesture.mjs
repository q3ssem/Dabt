// Converts a completed pointer gesture into a single host action. No state mutation.
export function gestureAction(d,t,dx,dy){
 if(Math.hypot(dx,dy)<12){if(d.dial!==undefined)return {type:'rotate',index:Number(d.dial),delta:1};return null}
 if(d.dial!==undefined)return {type:'rotate',index:Number(d.dial),delta:(Math.abs(dx)>Math.abs(dy)?dx:-dy)>0?1:-1};
 if(d.piece&&t.slot!==undefined)return {type:'place',piece:d.piece,slot:Number(t.slot)};
 if(d.weight&&t.dest)return {type:'mechanical',move:['weight',d.weight,t.dest]};
 if(d.load&&t.pulley)return {type:'mechanical',move:['attach',t.pulley,d.load]};
 if(d.railSource&&t.rail)return {type:'mechanical',move:['rail',t.rail]};
 if(d.pulley&&Math.abs(dy)>=20)return {type:'mechanical',move:[dy<0?'lift':'secure',d.pulley]};
 return {type:'invalid-gesture'};
}
