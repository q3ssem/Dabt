// Parameterized adaptation of original 003 engine, 91dd625c. Not a CORE VI driver.
import stages from './stages.mjs';
import masterStages from './master-stages.mjs';
const key=(x,y)=>`${x},${y}`;
const clone=x=>JSON.parse(JSON.stringify(x));
const byId=new Map(stages.map(x=>[x.stageId,x])),masterById=new Map(masterStages.map(x=>[x.stageId,x]));
export const stageIds=Object.freeze(stages.map(s=>s.stageId));
export function createEngine(stageId,bank='classic'){
 const stage=(bank==='master'?masterById:byId).get(stageId);if(!stage)throw new RangeError('stageId');
 const B=stage.definition, N=B.mirrors.length, m=new Map(B.mirrors.map(([x,y],i)=>[key(x,y),i]));
 const valid=o=>Array.isArray(o)&&o.length===N&&o.every(v=>v===0||v===1);
 function trace(o,src){if(!valid(o))throw new TypeError('orientation');let [x,y,dx,dy]=src;let points=[[x,y]],seen=new Set,hit=new Set,mirrors=new Set,exit=null,loop=false;while(true){x+=dx;y+=dy;points.push([x,y]);if(x<0||y<0||x>=B.size||y>=B.size){exit=[x,y];break}let k=[x,y,dx,dy].join();if(seen.has(k)){loop=true;break}seen.add(k);hit.add(key(x,y));let i=m.get(key(x,y));if(i!==undefined){mirrors.add(i);let s=o[i]?1:-1;[dx,dy]=[dy*s,dx*s]}}return {points,hit,mirrors,exit,loop}}
 function evaluate(o){let rays=B.sources.map(s=>trace(o,s));let receiver=rays.map((t,i)=>!!t.exit&&t.exit.join()===B.targets[i].join());let g=B.gems.map(p=>rays.map(t=>t.hit.has(p.join())));let crystals=[g[0][0]&&!g[0][1],g[1][1]&&!g[1][0],g[2][0]&&g[2][1]];return{rays,receiver,crystals,won:receiver.every(Boolean)&&crystals.every(Boolean)}}
 function initial(){return {v:1,orientation:B.initial.slice(),turns:0}}
 function validateState(s){return !!s&&s.v===1&&valid(s.orientation)&&Number.isSafeInteger(s.turns)&&s.turns>=0}
 function rotate(s,i){if(!validateState(s)||!Number.isInteger(i)||i<0||i>=N||evaluate(s.orientation).won)return null;let orientation=s.orientation.slice();orientation[i]^=1;return{v:1,orientation,turns:Math.min(Number.MAX_SAFE_INTEGER,s.turns+1)}}
 function hint(s){const e=evaluate(s.orientation);if(e.won)return 'اكتمل المساران.';if(!e.crystals[2])return 'تتبّع اللونين حتى البلورة المشتركة: هل يمر كلاهما بها؟';if(!e.receiver.every(Boolean))return 'تتبّع مسار الشعاع من مستقبله إلى المصدر؛ الانعكاس قابل للعكس.';return 'افحص البلورة المخصصة التي يمر بها لون غير مطلوب أو لا يصل إليها لونها.'}
 return Object.freeze({stageId,layoutId:stage.layoutId??stageId,definition:()=>clone(B),initial,validateState,rotate,evaluate,trace,hint});
}
