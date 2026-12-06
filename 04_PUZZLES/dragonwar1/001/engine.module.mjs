const module={exports:{}};
'use strict';
(function(root){
const W=6,START=32,SKULL=23,WELL=4, lengths=[1,2,2,3,4];
const xy=k=>[Math.floor(k/W),k%W],dist=(a,b)=>{let [r,c]=xy(a),[s,t]=xy(b);return Math.abs(r-s)+Math.abs(c-t)};
function analyze(ends){if(!Array.isArray(ends)||ends.length>5)return null;let last=START,visited=new Set([START]),steps=[],axes=[],cells=[START];for(const k of ends){if(!Number.isInteger(k)||k<0||k>=36)return null;let [r,c]=xy(last),[s,t]=xy(k);if((r===s)===(c===t))return null;let ax=r===s?'h':'v';if(axes.at(-1)===ax)return null;let n=dist(last,k),remaining=lengths.filter((x,i)=>lengths.slice(0,i+1).filter(y=>x===y).length>steps.filter(y=>x===y).length);if(!remaining.includes(n))return null;let dr=Math.sign(s-r),dc=Math.sign(t-c);for(let i=1;i<=n;i++){let q=(r+i*dr)*W+c+i*dc;if(visited.has(q))return null;visited.add(q);cells.push(q)}steps.push(n);axes.push(ax);last=k;}return {steps,axes,cells};}
const checks=[e=>dist(START,e[0])<dist(e[1],e[2]),e=>xy(e[1])[0]===xy(SKULL)[0],e=>xy(e[2])[1]===xy(WELL)[1],e=>dist(e[4],SKULL)===dist(e[4],WELL)];
const complete=e=>e.length===5&&!!analyze(e),win=e=>complete(e)&&checks.every(f=>f(e));
function enumerate(){let all=[];function visit(e){if(e.length===5){all.push(e);return}for(let k=0;k<36;k++){let n=[...e,k];if(analyze(n))visit(n)}}visit([]);return all}
function restore(raw){let e=raw?.v===8&&analyze(raw.ends)?raw.ends.slice():[];return {v:8,ends:e,hint:raw?.v===8&&Number.isInteger(raw.hint)?Math.max(0,Math.min(3,raw.hint)):0};}
function transition(s,a){if(a.type==='reset')return {state:restore(null)};if(a.type==='undo'&&!win(s.ends))return {state:{...s,ends:s.ends.slice(0,-1),hint:0}};if(a.type==='hint'&&!win(s.ends))return {state:{...s,hint:Math.min(3,s.hint+1)}};if(a.type==='pick'&&!win(s.ends)){if(s.ends.length===5)return {state:s,error:'تراجع عن منعطف لتجربة فرضية أخرى.'};let e=[...s.ends,a.cell];if(!analyze(e))return {state:s,error:'المقطع يجب أن يكون مستقيمًا، بطول متبقٍ، دون تقاطع، مع تغيير المحور.'};return {state:{...s,ends:e,hint:0}}}return {state:s};}
const api={W,START,SKULL,WELL,lengths,analyze,checks,win,enumerate,restore,transition};if(typeof module!=='undefined')module.exports=api;else root.Engine=api;
})(globalThis);

export default module.exports;
