export const initial=l=>[...l.start];
export function stars(l,[dy,dx,q]){return l.points.map(([r,c])=>{for(let i=0;i<q;i++)[r,c]=[c,-r];return [r+dy,c+dx]})}
const key=a=>a.join(',');
export const matches=(l,s)=>stars(l,s).filter(a=>l.target.some(b=>key(a)===key(b))).length;
export const won=(l,s)=>matches(l,s)===l.points.length;
const inside=(l,s)=>stars(l,s).every(a=>a.every(v=>Math.abs(v)<=Math.floor(l.n/2)));
export function act(l,s,a){if(won(l,s)||!a||typeof a!=='object')return null;let n;if(a.rotate===true)n=[s[0],s[1],(s[2]+1)%4];else if(Number.isInteger(a.dy)&&Number.isInteger(a.dx)&&Math.abs(a.dy)+Math.abs(a.dx)===1)n=[s[0]+a.dy,s[1]+a.dx,s[2]];else return null;return inside(l,n)?n:null}
export function hint(l,s){return 'قارن شكل المجموعات أولًا لا موضعها؛ المسافات بين النجوم تبقى ثابتة عند الدوران.'}
export function solve(l){let count=0,witness;for(let y=-6;y<=6;y++)for(let x=-6;x<=6;x++)for(let q=0;q<4;q++){let s=[y,x,q];if(inside(l,s)&&won(l,s)){count++;witness=s}}return {count,witness}}
