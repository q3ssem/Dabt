import Board from './board.module.mjs';
const module={exports:{}};
const require=()=>Board;
((r)=>{'use strict';const B=typeof module!=='undefined'?require('./board'):r.Board;const size=6;
const tile=(c,j)=>[c[0]+j*c[3],c[1]+j*(1-c[3])];const key=c=>c.map(v=>v.slice(0,2).join('')).join('');
const gate=c=>[c[5][0]===0,c[10][0]===3];
function bounds(c,i){if(!Number.isInteger(i)||!c[i])return null;let car=c[i],wall=new Set;for(let j=0;j<c.length;j++)if(j!==i)for(let k=0;k<c[j][2];k++)wall.add(tile(c[j],k).join());let open=([y,x])=>y>=0&&x>=0&&y<size&&x<size&&!wall.has([y,x].join());let left=0,right=0;while(open(tile(car,left-1)))left--;while(open(tile(car,car[2]+right)))right++;let corridor=i===0&&car[1]+car[2]+right===size;return{left,right,corridor,exit:corridor&&gate(c).every(Boolean)}}
function next(c,i,n){let b=bounds(c,i);if(!b||!Number.isInteger(n)||n===0||n<b.left||n>b.right+(b.exit?1:0))return null;let a=c.map(v=>v.slice()),v=a[i],won=b.exit&&n===b.right+1;if(won)n--;v[0]+=v[3]*n;v[1]+=(1-v[3])*n;return{cars:a,won}}
function initial(){return{v:1,cars:B.map(x=>x.slice()),won:false,journal:[]}}
function move(s,i,n){if(s.won||s.journal.length>=20000)return null;let t=next(s.cars,i,n);return t?{v:1,...t,journal:[...s.journal,[i,n]]}:null}
function restore(raw){let s=initial();if(raw?.v!==1||!Array.isArray(raw.journal)||raw.journal.length>20000)return s;for(let a of raw.journal){if(!Array.isArray(a)||a.length!==2)return initial();let t=move(s,...a);if(!t)return initial();s=t}return s}
function undo(s){
  if(s.won||s.journal.length===0)return s;
  return restore({v:1,journal:s.journal.slice(0,-1)});
}
function neighbors(c){let a=[];for(let i=0;i<c.length;i++){let b=bounds(c,i);for(let n=b.left;n<=b.right;n++)if(n)a.push({i,n,cars:next(c,i,n).cars})}return a}
function graph(){let start=initial().cars,q=[start],seen=new Map([[key(start),start]]),goals=[];for(let j=0;j<q.length;j++){let c=q[j];if(bounds(c,0).exit)goals.push(c);for(let t of neighbors(c)){let k=key(t.cars);if(!seen.has(k)){seen.set(k,t.cars);q.push(t.cars)}}}let ds=new Map(goals.map(c=>[key(c),1])),front=goals.slice();for(let j=0;j<front.length;j++){let c=front[j],d=ds.get(key(c));for(let t of neighbors(c)){let k=key(t.cars);if(!ds.has(k)){ds.set(k,d+1);front.push(t.cars)}}}return{seen,goals,ds}}
let cached;function hint(s,stage,ds){if(s.won)return'وصلت السيارة إلى الخارج.';const g=gate(s.cars),b=bounds(s.cars,0);if(b.exit)return'الممران متاحان والبوابة مفتوحة؛ اسحب السيارة الحمراء إلى الخارج.';if(stage===1)return !g[0]||!g[1]?'لا يكفي فتح المخرج. افحص كيف سيبقى ختمَا الاصطفاف مغطّيين عند خروج السيارة الحمراء.':'الختمان جاهزان الآن؛ قد تحتاج إلى تحريرهما مؤقتًا لتفتح ممرًا آخر.';ds=ds??(cached??=graph()).ds;let d=ds.get(key(s.cars)),a=neighbors(s.cars).find(t=>ds.get(key(t.cars))===d-1);if(!a)return'راجع السيارات المتقاطعة مع صف المخرج.';const v=s.cars[a.i],name={red:'الحمراء',teal:'الفيروزية',purple:'البنفسجية',gold:'الذهبية'}[v[4]];let loc=`السيارة ${name} عند الصف ${v[0]+1} والعمود ${v[1]+1} من اليسار`;return stage===2?`فكّر في تحرير مساحة قرب ${loc}.`:`${loc}؛ حرّكها ${Math.abs(a.n)} خانة ${v[3]?(a.n>0?'للأسفل':'للأعلى'):(a.n>0?'لليمين':'لليسار')}.`}
const api={B,size,key,tile,gate,bounds,next,initial,move,restore,undo,neighbors,graph,hint};if(typeof module!=='undefined')module.exports=api;else r.Engine=api})(globalThis);

export default module.exports;
