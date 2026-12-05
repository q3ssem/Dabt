// R04.37 — reusable gameplay mechanics (TITAN). Pure, immutable helpers; engines opt in and
// keep specialised logic where needed. Directions: 0 up, 1 right, 2 down, 3 left.
export const grid={
 index:(r,c,w)=>r*w+c,pos:(i,w)=>[Math.floor(i/w),i%w],
 inside:(r,c,w,h)=>r>=0&&c>=0&&r<h&&c<w,
 neighbors(i,w,h,{diagonal=false}={}){const [r,c]=grid.pos(i,w),d=diagonal?[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]]:[[-1,0],[0,1],[1,0],[0,-1]];return d.filter(([a,b])=>grid.inside(r+a,c+b,w,h)).map(([a,b])=>grid.index(r+a,c+b,w))}
};
export const toggle=(cells,indices)=>{const out=cells.slice();for(const i of indices)out[i]=out[i]?0:1;return out};
export const rotate=(value,steps=1,mod=4)=>((value+steps)%mod+mod)%mod;
// Rotate an edge mask (bit d = open toward direction d).
export const rotateMask=(mask,steps=1)=>{let m=mask;for(let i=0;i<((steps%4)+4)%4;i++)m=((m<<1)|(m>>3))&15;return m};
export const swap=(arr,a,b)=>{const out=arr.slice();[out[a],out[b]]=[out[b],out[a]];return out};
export const move=(arr,from,to)=>{const out=arr.slice();const [x]=out.splice(from,1);out.splice(to,0,x);return out};
export const isSorted=(arr,cmp=(a,b)=>a-b)=>arr.every((x,i)=>i===0||cmp(arr[i-1],x)<=0);
// Connection/flow: cells carry edge masks; returns set of cells reachable from sources through matching open edges.
export function flow(masks,w,h,sources){
 const opp=d=>(d+2)%4,step=[[-1,0],[0,1],[1,0],[0,-1]],seen=new Set(),q=[...sources];
 while(q.length){const i=q.shift();if(seen.has(i))continue;seen.add(i);const [r,c]=grid.pos(i,w);
  for(let d=0;d<4;d++){if(!(masks[i]>>d&1))continue;const [a,b]=step[d],nr=r+a,nc=c+b;if(!grid.inside(nr,nc,w,h))continue;const j=grid.index(nr,nc,w);if(masks[j]>>opp(d)&1)q.push(j)}}
 return seen;
}
// Path on a grid of walkable cells (BFS shortest path, null if none).
export function path(walkable,w,h,from,to){const prev=new Map([[from,null]]),q=[from];while(q.length){const i=q.shift();if(i===to){const out=[];for(let x=to;x!==null;x=prev.get(x))out.unshift(x);return out}for(const j of grid.neighbors(i,w,h))if(walkable[j]&&!prev.has(j)){prev.set(j,i);q.push(j)}}return null}
// Matching pairs (memory): reveal at most two, resolve match/mismatch on the next reveal.
export function revealPair(state,i){
 const s={...state,open:state.open.slice(),matched:state.matched.slice()};
 if(s.matched[i]||s.open.includes(i))return {state,error:'already open'};
 if(s.open.length===2)s.open=[];
 s.open.push(i);
 if(s.open.length===2&&s.cards[s.open[0]]===s.cards[s.open[1]]){s.matched[s.open[0]]=s.matched[s.open[1]]=true;s.open=[];}
 return {state:s};
}
// Drag and drop into slots: one item per slot, items move back to the tray when replaced.
export function place(state,item,slot){if(!(slot in state.slots))return {state,error:'no such slot'};const slots={...state.slots};for(const k of Object.keys(slots))if(slots[k]===item)slots[k]=null;const prev=slots[slot];slots[slot]=item;const tray=state.tray.filter(x=>x!==item).concat(prev!=null?[prev]:[]);return {state:{...state,slots,tray}}}
// Time is injected: a timed phase is pure data, the clock belongs to the host.
export const timer={start:(ms,now)=>({deadline:now+ms,paused:null}),remaining:(t,now)=>Math.max(0,(t.paused??now)>t.deadline?0:t.deadline-(t.paused??now)),pause:(t,now)=>t.paused?t:{...t,paused:now},resume:(t,now)=>t.paused===null?t:{deadline:t.deadline+(now-t.paused),paused:null}};
// Finite state machine guard.
export function machine(transitions){return (state,event)=>{const next=transitions[state]?.[event];return next?{state:next}:{state,error:`event ${event} not allowed in ${state}`}}}
