import {levels} from './levels.mjs';
const integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
const distinct=a=>new Set(a).size===a.length;
const present=a=>a.every(x=>x!==null);
const n=6;
export function validPlacements(id,p){
 if(!Array.isArray(p)||p.length!==n)return false;
 if(id==='ml10_04')return p.every(v=>v===null||integer(v,1,12))&&distinct(p.filter(v=>v!==null));
 const limit=id==='ml10_05'?[4,1]:id==='ml10_06'?[3,3]:null;
 return !!limit&&p.every(v=>v===null||(Array.isArray(v)&&v.length===2&&integer(v[0],0,limit[0])&&integer(v[1],0,limit[1])))&&distinct(p.filter(v=>v!==null).map(v=>v.join(',')));
}
export function balanceReadings(p){return levels.ml10_04.balances.map(([l,r])=>{if([...l,...r].some(([i])=>p[i]===null))return null;const sum=a=>a.reduce((s,[i,d])=>s+p[i]*d,0);return sum(l)-sum(r)})}
export function viewpoints(p){
 const west=Array(4).fill(null),north=Array(4).fill(null),rows=Array(4).fill(0),cols=Array(4).fill(0);
 p.forEach((v,i)=>{if(!v)return;const [r,c]=v;rows[r]++;cols[c]++;if(west[r]===null||p[west[r]][1]>c)west[r]=i;if(north[c]===null||p[north[c]][0]>r)north[c]=i;});return {west,north,rows,cols};
}
const partial=(p,indices,f)=>indices.every(i=>p[i]!==null)?f():null;
export function checks(id,p){
 if(!validPlacements(id,p))throw Error('invalid placements');
 if(id==='ml10_04')return [...balanceReadings(p).map(v=>v===null?null:v===0),present(p)?p.reduce((a,b)=>a+b,0)===39:null];
 if(id==='ml10_05'){
  const t=i=>p[i][0],s=i=>p[i][1];
  const q=(a,b,f)=>partial(p,[a,b],f);
  return [partial(p,[0],()=>s(0)===0),q(1,2,()=>t(1)===t(2)+1&&s(1)!==s(2)),q(3,4,()=>t(3)<t(4)&&s(3)!==s(4)),q(0,3,()=>t(0)+2===t(3)&&s(0)!==s(3)),q(5,1,()=>t(5)===t(1)+1&&s(5)!==s(1)),present(p)?new Set(p.map(v=>v[0])).size===5&&p.filter(v=>v[1]===0).length===3:null];
 }
 const v=viewpoints(p);const done=present(p); const same=(a,b)=>a.every((x,i)=>x===b[i]);
 return [done?v.north[0]===2:null,done?!v.west.includes(3)&&!v.north.includes(3):null,partial(p,[3,4],()=>p[3][0]+1===p[4][0]),done?v.north[2]===4:null,done?v.west[0]===0:null,partial(p,[5,2],()=>p[5][1]===p[2][1]),done?same(v.rows,levels[id].rowCounts)&&same(v.cols,levels[id].colCounts):null];
}
export function solved(id,p){return validPlacements(id,p)&&present(p)&&checks(id,p).every(v=>v===true)}
