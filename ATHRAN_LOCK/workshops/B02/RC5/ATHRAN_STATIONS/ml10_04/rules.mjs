// ml10_04 rules — split from DRAGON WAR III B02 rules.mjs (this station only).
import {level} from './level.mjs';
const integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
const distinct=a=>new Set(a).size===a.length;
export const present=a=>a.every(x=>x!==null);
export function validPlacements(p){return Array.isArray(p)&&p.length===6&&Array.from(p).every(v=>v===null||integer(v,level.range[0],level.range[1]))&&distinct(p.filter(v=>v!==null))}
export function balanceReadings(p){return level.balances.map(([l,r])=>{if([...l,...r].some(([i])=>p[i]===null))return null;const sum=a=>a.reduce((s,[i,d])=>s+p[i]*d,0);return sum(l)-sum(r)})}
export function checks(p){if(!validPlacements(p))throw Error('invalid placements');return [...balanceReadings(p).map(v=>v===null?null:v===0),present(p)?p.reduce((a,b)=>a+b,0)===level.total:null]}
// pieces each clue reads (for state-linked hints; never values)
export const CLUE_PIECES=[...level.balances.map(([l,r])=>[...new Set([...l,...r].map(([i])=>i))]),[0,1,2,3,4,5]];
export const mechanism=p=>balanceReadings(p);
