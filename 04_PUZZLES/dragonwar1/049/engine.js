export const initial=l=>[...l.s0];
export function beam(l,s){let r=l.sy,c=-1,dr=0,dc=1,col=0,seen=new Set(),lit=new Set(),path=[];while(true){r+=dr;c+=dc;if(r<0||c<0||r>=l.n||c>=l.n)break;let i=r*l.n+c,key=[i,dr,dc,col].join(':');if(seen.has(key))break;seen.add(key);path.push({i,col});let a=l.cell[i];if(a.t==='w')break;if(a.t==='m'){let sign=s[a.m]===0?-1:1;[dr,dc]=[sign*dc,sign*dr]}if(a.t==='f')col=a.c;if(a.t==='x'&&col===a.c)lit.add(i)}return {path,lit:[...lit]}}
export const won=(l,s)=>beam(l,s).lit.length===l.crys.length;
export function act(l,s,a){if(won(l,s)||!Number.isInteger(a)||a<0||a>=s.length)return null;return s.map((v,i)=>i===a?1-v:v)}
export function hint(l,s){return 'تتبّع الشعاع من المصدر. ابحث عن أول مرآة تغير مساره بعيدًا عن مرشح اللون المطلوب.'}
export function solve(l){let count=0,witness;for(let n=0;n<2**l.s0.length;n++){let s=l.s0.map((_,i)=>Math.floor(n/2**i)%2);if(won(l,s)){count++;witness=s}}return {count,witness}}
