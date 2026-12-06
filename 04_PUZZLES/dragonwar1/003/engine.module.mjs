import Board from './board.module.mjs';
const module={exports:{}};
const require=()=>Board;
((r)=>{'use strict';const B=typeof module!=='undefined'?require('./board'):r.Board;
const key=(x,y)=>`${x},${y}`, m=new Map(B.mirrors.map(([x,y],i)=>[key(x,y),i]));
const valid=o=>Array.isArray(o)&&o.length===B.mirrors.length&&o.every(v=>v===0||v===1);
function trace(o,src){if(!valid(o))throw new TypeError('orientation');let [x,y,dx,dy]=src;let points=[[x,y]],seen=new Set,hit=new Set,mirrors=new Set,exit=null,loop=false;while(true){x+=dx;y+=dy;points.push([x,y]);if(x<0||y<0||x>=B.size||y>=B.size){exit=[x,y];break}let k=[x,y,dx,dy].join();if(seen.has(k)){loop=true;break}seen.add(k);hit.add(key(x,y));let i=m.get(key(x,y));if(i!==undefined){mirrors.add(i);let s=o[i]?1:-1;[dx,dy]=[dy*s,dx*s]}}return {points,hit,mirrors,exit,loop}}
function evaluate(o){let rays=B.sources.map(s=>trace(o,s));let receiver=rays.map((t,i)=>!!t.exit&&t.exit.join()===B.targets[i].join());let g=B.gems.map(p=>rays.map(t=>t.hit.has(p.join())));let crystals=[g[0][0]&&!g[0][1],g[1][1]&&!g[1][0],g[2][0]&&g[2][1]];return{rays,receiver,crystals,won:receiver.every(Boolean)&&crystals.every(Boolean)}}
function initial(){return{v:1,orientation:B.initial.slice(),turns:0}}
function restore(raw){return raw?.v===1&&valid(raw.orientation)&&Number.isSafeInteger(raw.turns)&&raw.turns>=0?{v:1,orientation:raw.orientation.slice(),turns:raw.turns}:initial()}
function rotate(s,i){if(!Number.isInteger(i)||i<0||i>=B.mirrors.length||evaluate(s.orientation).won)return null;let orientation=s.orientation.slice();orientation[i]^=1;return{v:1,orientation,turns:Math.min(Number.MAX_SAFE_INTEGER,s.turns+1)}}
function solutions(){let a=[];for(let n=0;n<2**B.mirrors.length;n++){let o=B.mirrors.map((_,i)=>(n>>i)&1);if(evaluate(o).won)a.push(o)}return a}
function hint(s,stage){let e=evaluate(s.orientation);if(e.won)return 'اكتمل المساران.';if(stage===1){if(!e.crystals[2])return 'ابدأ بالبلورة المشتركة (أزرق + ذهبي): يجب أن يمر بها الشعاعان، لا مجرد أن يتقاطعا في أي موضع.';if(!e.receiver[0]||!e.receiver[1])return 'تتبّع كل شعاع من مستقبله نحو الفوّهة؛ الانعكاس قابل للعكس.';return 'تحقق من البلورتين المخصصتين: لا يجوز أن يمر بهما اللون الآخر.'}const target=solutions()[0],bad=target.map((v,i)=>v!==s.orientation[i]?i:-1).filter(i=>i>=0);let i=bad.find(i=>e.rays.some(ray=>ray.mirrors.has(i)))??bad[0];const [x,y]=B.mirrors[i];return stage===2?`راجع مسار المرآة في الصف ${y+1} والعمود ${x+1} (من اليسار). هل يربط الميل الحالي بين الشرطين؟`:`جرّب تدوير المرآة في الصف ${y+1} والعمود ${x+1}، ثم افحص أثرها على اللونين.`}
const api={B,initial,restore,rotate,evaluate,trace,solutions,hint};if(typeof module!=='undefined')module.exports=api;else r.Engine=api})(globalThis);

export default module.exports;
