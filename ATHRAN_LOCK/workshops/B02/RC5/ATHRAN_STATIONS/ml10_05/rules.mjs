// ml10_05 rules — split from DRAGON WAR III B02 rules.mjs (this station only).
import {level} from './level.mjs';
const integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
const distinct=a=>new Set(a).size===a.length;
export const present=a=>a.every(x=>x!==null);
export function validPlacements(p){return Array.isArray(p)&&p.length===6&&Array.from(p).every(v=>v===null||(Array.isArray(v)&&v.length===2&&integer(v[0],0,level.windows-1)&&integer(v[1],0,level.sources-1)))&&distinct(p.filter(v=>v!==null).map(v=>v.join(',')))}
const partial=(p,ix,f)=>ix.every(i=>p[i]!==null)?f():null;
export function checks(p){
 if(!validPlacements(p))throw Error('invalid placements');
 const t=i=>p[i][0],s=i=>p[i][1],q=(a,b,f)=>partial(p,[a,b],f);
 return [partial(p,[0],()=>s(0)===0),q(1,2,()=>t(1)===t(2)+1&&s(1)!==s(2)),q(3,4,()=>t(3)<t(4)&&s(3)!==s(4)),q(0,3,()=>t(0)+2===t(3)&&s(0)!==s(3)),q(5,1,()=>t(5)===t(1)+1&&s(5)!==s(1)),present(p)?new Set(p.map(v=>v[0])).size===level.windows&&p.filter(v=>v[1]===0).length===level.sourceQuota:null];
}
export const CLUE_PIECES=[[0],[1,2],[3,4],[0,3],[5,1],[0,1,2,3,4,5]];
export const mechanism=()=>null;
