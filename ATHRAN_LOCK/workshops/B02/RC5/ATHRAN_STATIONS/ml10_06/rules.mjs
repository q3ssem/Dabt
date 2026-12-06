// ml10_06 rules — split from DRAGON WAR III B02 rules.mjs (this station only).
import {level} from './level.mjs';
const integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
const distinct=a=>new Set(a).size===a.length;
export const present=a=>a.every(x=>x!==null);
export function validPlacements(p){return Array.isArray(p)&&p.length===6&&Array.from(p).every(v=>v===null||(Array.isArray(v)&&v.length===2&&integer(v[0],0,level.rows-1)&&integer(v[1],0,level.cols-1)))&&distinct(p.filter(v=>v!==null).map(v=>v.join(',')))}
export function viewpoints(p){
 const west=Array(level.rows).fill(null),north=Array(level.cols).fill(null),rows=Array(level.rows).fill(0),cols=Array(level.cols).fill(0);
 p.forEach((v,i)=>{if(!v)return;const [r,c]=v;rows[r]++;cols[c]++;if(west[r]===null||p[west[r]][1]>c)west[r]=i;if(north[c]===null||p[north[c]][0]>r)north[c]=i});return {west,north,rows,cols};
}
const partial=(p,ix,f)=>ix.every(i=>p[i]!==null)?f():null;
export function checks(p){
 if(!validPlacements(p))throw Error('invalid placements');
 const v=viewpoints(p),done=present(p),same=(a,b)=>a.every((x,i)=>x===b[i]);
 return [done?v.north[0]===2:null,done?!v.west.includes(3)&&!v.north.includes(3):null,partial(p,[3,4],()=>p[3][0]+1===p[4][0]),done?v.north[2]===4:null,done?v.west[0]===0:null,partial(p,[5,2],()=>p[5][1]===p[2][1]),done?same(v.rows,level.rowCounts)&&same(v.cols,level.colCounts):null];
}
export const CLUE_PIECES=[[2],[3],[3,4],[4],[0],[5,2],[0,1,2,3,4,5]];
export const mechanism=p=>viewpoints(p);
