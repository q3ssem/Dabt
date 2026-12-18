(function(root){
const levels=[
 {id:'A01-01',w:5,h:4,crane:0,cargo:[6],goals:[18],walls:[7,12]},
 {id:'A01-02',w:5,h:5,crane:4,cargo:[5,19],goals:[20,2],walls:[7,8,12,17]},
 {id:'A01-03',w:6,h:5,crane:0,cargo:[7,16,25],goals:[4,23,28],walls:[8,9,14,20,21]}
];
function initial(l){return {pos:l.crane,cargo:l.cargo.slice().sort((a,b)=>a-b),carrying:false,moves:0};}
function won(l,s){return !s.carrying&&l.goals.every(x=>s.cargo.includes(x));}
function step(l,s,a){if(won(l,s))return s;let p=s.pos,c=s.cargo.slice(),held=s.carrying;
if(a==='hook'){if(held){if(l.walls.includes(p)||c.includes(p))return s;c.push(p);held=false;}else{if(!c.includes(p))return s;c=c.filter(x=>x!==p);held=true;}}
else{let d={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[a];if(!d)return s;let x=p%l.w+d[0],y=Math.floor(p/l.w)+d[1];if(x<0||y<0||x>=l.w||y>=l.h)return s;let n=y*l.w+x;if(held&&(l.walls.includes(n)||c.includes(n)))return s;p=n;}
return {pos:p,cargo:c.sort((a,b)=>a-b),carrying:held,moves:s.moves+1};}
const actions=['up','down','left','right','hook'];
function replay(l,log){let s=initial(l);for(const a of log){let n=step(l,s,a);if(n===s)throw Error('invalid action');s=n;}return s;}
function solve(l){let start=initial(l),q=[[start,[]]],seen=new Set();let key=s=>[s.pos,s.carrying,...s.cargo].join(',');seen.add(key(start));for(let i=0;i<q.length;i++){let [s,path]=q[i];if(won(l,s))return path;for(let a of actions){let n=step(l,s,a);if(n===s||seen.has(key(n)))continue;seen.add(key(n));q.push([n,path.concat(a)]);}}return null;}
function restore(raw){let d=JSON.parse(raw);if(d.v!==1||!Number.isInteger(d.level)||!levels[d.level]||!Array.isArray(d.log)||d.log.length>20000||!d.log.every(a=>actions.includes(a)))throw Error('invalid save');return {level:d.level,log:d.log,state:replay(levels[d.level],d.log)};}
const api={levels,initial,step,won,replay,solve,restore,actions};if(typeof module!=='undefined')module.exports=api;else root.Game=api;
})(globalThis);
