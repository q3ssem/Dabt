// Hydraulic state depends on the stage port masks only, never on image pixels.
export const turn = m => ((m << 1) & 15) | (m >> 3);
const bits = [1, 2, 4, 8];
export function neighbour(s, i, d) {
  switch(d) {
    case 0: return i >= s.w ? i - s.w : -1;
    case 1: return i % s.w + 1 < s.w ? i + 1 : -1;
    case 2: return i + s.w < s.w*s.h ? i + s.w : -1;
    case 3: return i % s.w > 0 ? i - 1 : -1;
  }
  return -1;
}
export function inspect(stage, masks) {
  const n = stage.w*stage.h, open = new Array(n).fill(0), wet = new Array(n).fill(false);
  // Port-directed rendering is derived from this shortest connected route.
  const distance=new Array(n).fill(-1), entry=new Array(n).fill(-1);
  const queue=[stage.src]; wet[stage.src]=true; distance[stage.src]=0;
  let connected = 0, openings = 0;
  for(let i=0;i<n;i++) for(let d=0;d<4;d++){
    const b=bits[d], j=neighbour(stage,i,d);
    if((masks[i]&b) && (j<0 || !(masks[j]&bits[(d+2)%4]))) {open[i] |= b;openings++;}
  }
  for(let front=0;front<queue.length;front++) {
    const i=queue[front];connected++;
    for(let d=0;d<4;d++) {
      const j=neighbour(stage,i,d), b=bits[d];
      if(j>=0 && !wet[j] && (masks[i]&b) && !(open[i]&b)){wet[j]=true;distance[j]=distance[i]+1;entry[j]=(d+2)%4;queue.push(j);}
    }
  }
  const leaks = open.map((m,i)=>wet[i]?m:0);
  return {wet,leaks,distance,entry,openings,connected,win:connected===n && openings===0};
}
function orbit(base, target) {
  for(let k=0;k<4;k++,base=turn(base)) if(base===target) return true;
  return false;
}
export function newBoard(s, save) {
  const n=s.w*s.h, initial=s.initial.slice();
  let masks=initial.slice(), actions=[];
  // Replay checked moves instead of trusting an advertised completion or arbitrary mask.
  if(save?.version===1 && save.stage===s.id && save.layout===s.layoutId && Array.isArray(save.actions) && save.actions.length<=50000) {
    const tested=initial.slice(); let valid=true;
    for(const i of save.actions){
      if(!Number.isInteger(i)||i<0||i>=n||turn(tested[i])===tested[i]){valid=false;break;}
      tested[i]=turn(tested[i]);
    }
    if(valid){masks=tested;actions=save.actions.slice();}
  }
  const state=()=>({version:1,stage:s.id,layout:s.layoutId,actions:actions.slice()});
  let flow=inspect(s,masks);
  return {
    state, get masks(){return masks.slice();}, get flow(){return flow;}, get moves(){return actions.length;},
    rotate(i) {
      if(flow.win||!Number.isInteger(i)||i<0||i>=n||actions.length>=50000||turn(masks[i])===masks[i])return false;
      masks[i]=turn(masks[i]);actions.push(i);flow=inspect(s,masks);return true;
    },
    undo() {
      if(!actions.length)return false;
      const i=actions.pop();masks[i]=turn(turn(turn(masks[i])));flow=inspect(s,masks);return true;
    },
    reset(){masks=initial.slice();actions=[];flow=inspect(s,masks);}
  };
}
export const shapes = [[1,'pipe_1_end'],[3,'pipe_3_elbow'],[5,'pipe_5_straight'],[7,'pipe_7_tee'],[15,'pipe_15_cross']];
export const pose=mask=>{
  for(const [base,name] of shapes){
    if(!orbit(base,mask))continue;
    let m=base;for(let angle=0;angle<4;angle++,m=turn(m))if(m===mask)return {name,angle};
  }
  throw new RangeError('Unknown pipe mask');
};
