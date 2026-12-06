export const rotate=m=>((m<<1)&15)|(m>>3);
export function createEngine(L){let masks=[...L.initial];const steps=[[-1,0],[0,1],[1,0],[0,-1]],bits=[1,2,4,8];function neighbor(i,d){let r=Math.floor(i/L.w)+steps[d][0],c=i%L.w+steps[d][1];return r<0||c<0||r>=L.h||c>=L.w?-1:r*L.w+c}
 function evaluate(a){let leaks=[],seen=new Set([L.src]),q=[L.src];for(let i=0;i<a.length;i++)for(let d=0;d<4;d++)if(a[i]&bits[d]){let j=neighbor(i,d);if(j<0||!(a[j]&bits[(d+2)%4]))leaks.push([i,d])}for(let k=0;k<q.length;k++){let i=q[k];for(let d=0;d<4;d++)if(a[i]&bits[d]){let j=neighbor(i,d);if(j>=0&&(a[j]&bits[(d+2)%4])&&!seen.has(j)){seen.add(j);q.push(j)}}}return {powered:[...seen],leaks,complete:true,solved:!leaks.length&&seen.size===a.length}}
 function dispatch(a){if(!a||a.type!=='rotate'||!Number.isInteger(a.i)||a.i<0||a.i>=masks.length||evaluate(masks).solved||rotate(masks[a.i])===masks[a.i])return false;masks[a.i]=rotate(masks[a.i]);return true}
 function snapshot(){return {masks:[...masks],...evaluate(masks)}}
 function hint(){let s=snapshot(),edge=s.leaks.find(([i,d])=>neighbor(i,d)<0);return edge?'ابدئي بالحواف: أي منفذ يتجه خارج اللوحة يجب أن يدور نحو الداخل.':'قارني المنافذ المتقابلة، ثم ابحثي عن جزء معزول حتى لو بدت وصلاته المحلية سليمة.'}
 return {dispatch,snapshot,reset:()=>{masks=[...L.initial]},hint,evaluate,neighbor};}
