// Painted games: pieces cut from one sheet, a day and a night ground drawn in the same units as the board
import{art,loader}from"./art.js";export{art};
export const load=MAP=>loader(MAP,[],["bg"]);
const kept=new Map;
/** a piece washed with one colour: night, or a shadow */
export const tint=(n,a,c)=>{const k=n+a+c;let q=kept.get(k);if(!q){const i=art[n];q=document.createElement("canvas");q.width=i.width;q.height=i.height;const h=q.getContext("2d");h.drawImage(i,0,0);h.globalCompositeOperation="source-atop";h.fillStyle=`rgba(${c},${a})`;h.fillRect(0,0,q.width,q.height);kept.set(k,q)}return q};
/** draw a piece by its middle. h null: as tall as it is painted. night: how dark. lift: how far its shadow falls */
export const pic=(g,n,x,y,w,h=null,{r=0,a=1,night=0,lift=0}={})=>{const i=art[n];h??=w*i.height/i.width;w??=h*i.width/i.height;const go=(q,x2,y2,a2)=>{g.save();g.globalAlpha*=a2;g.translate(x2,y2);r&&g.rotate(r);g.drawImage(q,-w/2,-h/2,w,h);g.restore()};lift&&go(tint(n,1,"30,14,6"),x+lift*.6,y+lift,.34*a);go(night?tint(n,night,"16,20,66"):i,x,y,a)};
/** the ground: 430 by 932, and its mirror beyond that on a wide or a tall glass */
export const ground=(g,b,night)=>{const i=art[night?"bg_night":"bg_day"],W=430,H=932;for(let u=Math.floor(b.x/W);u*W<b.x+b.w;u++)for(let v=Math.floor(b.y/H);v*H<b.y+b.h;v++){const mx=u&1,my=v&1;g.save();g.translate((u+(mx?1:0))*W,(v+(my?1:0))*H);g.scale(mx?-1:1,my?-1:1);g.drawImage(i,0,0,W+.4,H+.4);g.restore()}};
/** fill the path with a painted ground that repeats every so many units */
const pats=new Map;export const weave=(g,n,size,night=0)=>{const k=n+size+night;let p=pats.get(k);if(!p){const i=night?tint(n,night,"16,20,66"):art[n];p=g.createPattern(i,"repeat");p.setTransform(new DOMMatrix().scale(size/i.width));pats.set(k,p)}g.fillStyle=p};
