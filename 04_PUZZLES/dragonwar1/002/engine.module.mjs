const module={exports:{}};
'use strict';
(function(root){
const NOW=[1,0,1,0,1,1,0,0,1,1,0,1,0,0,1,1],LINES=['r0','r2','r3','c1','c2'],R=[1,2,3,3],C=[3,2,3,1];
function shift(b,m){let [axis,line]=m.line;line=Number(line);let out=b.slice(),idx=Array.from({length:4},(_,k)=>axis==='r'?line*4+k:k*4+line);for(let k=0;k<4;k++)out[idx[(k+m.sign+4)%4]]=b[idx[k]];return out;}
const board=m=>m.reduce(shift,NOW),valid=m=>Array.isArray(m)&&m.length<=5&&m.every(a=>a&&LINES.includes(a.line)&&[-1,1].includes(a.sign))&&new Set(m.map(a=>a.line)).size===m.length;
const sum=a=>a.reduce((x,y)=>x+y,0),rows=b=>Array.from({length:4},(_,i)=>sum(b.slice(i*4,i*4+4))),cols=b=>Array.from({length:4},(_,i)=>sum(b.filter((_,k)=>k%4===i))),eq=(a,b)=>a.every((x,i)=>x===b[i]);
const order=m=>m.findIndex(x=>x.line==='r0')<m.findIndex(x=>x.line==='c1')&&m.findIndex(x=>x.line==='c2')<m.findIndex(x=>x.line==='r3');
const checks=[m=>order(m),m=>eq(rows(board(m)),R),m=>eq(cols(board(m)),C),m=>board(m)[3]===0];
const win=m=>valid(m)&&m.length===5&&checks.every(f=>f(m));
function enumerate(){let all=[];function visit(m){if(m.length===5){all.push(m);return}for(let l of LINES)if(!m.some(x=>x.line===l))for(let sign of [-1,1])visit([...m,{line:l,sign}])}visit([]);return all}
function restore(raw){return {v:8,moves:raw?.v===8&&valid(raw.moves)?raw.moves.map(x=>({...x})):[],hint:raw?.v===8&&Number.isInteger(raw.hint)?Math.max(0,Math.min(3,raw.hint)):0};}
function transition(s,a){if(a.type==='reset')return {state:restore(null)};if(a.type==='undo'&&!win(s.moves))return {state:{...s,moves:s.moves.slice(0,-1),hint:0}};if(a.type==='hint'&&!win(s.moves))return {state:{...s,hint:Math.min(3,s.hint+1)}};if(a.type==='shift'&&!win(s.moves)){let m=[...s.moves,{line:a.line,sign:a.sign}];if(!valid(m))return {state:s,error:'هذا المسار غير متاح أو استُخدم من قبل. يمكنك التراجع.'};return {state:{...s,moves:m,hint:0}}}return {state:s}}
const api={NOW,LINES,R,C,shift,board,valid,rows,cols,checks,win,enumerate,restore,transition};if(typeof module!=='undefined')module.exports=api;else root.Engine=api;
})(globalThis);

export default module.exports;
