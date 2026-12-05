// Independent cargo transfer engine. A float may protect its own parcel.
export const names=['عوامة المرجان','عوامة اللؤلؤ','عوامة الصدف','بريد المرجان','بريد اللؤلؤ','بريد الصدف'];
export const initial=()=>({mask:0,side:0});
const safe=(mask)=>[0,1].every(side=>{const b=i=>((mask>>i)&1)===side;return [0,1,2].every(i=>!b(i+3)||b(i)||![0,1,2].some(j=>b(j)));});
export function step(s,a){if(!valid(s))return null;if(!Array.isArray(a)||a.length<1||a.length>2||new Set(a).size!==a.length||!a.every(i=>Number.isInteger(i)&&i>=0&&i<6&&((s.mask>>i)&1)===s.side))return null;let mask=s.mask;for(const i of a)mask^=1<<i;return safe(mask)?{mask,side:1-s.side}:null;}
export const won=s=>s.mask===63&&s.side===1;
export const valid=s=>s&&Number.isInteger(s.mask)&&s.mask>=0&&s.mask<=63&&[0,1].includes(s.side)&&safe(s.mask);
export function moves(s){const available=names.map((_,i)=>i).filter(i=>((s.mask>>i)&1)===s.side);return available.flatMap((i,j)=>[[i],...available.slice(j+1).map(k=>[i,k])]).filter(a=>step(s,a));}
export function solve(s){const q=[[s,[]]],seen=new Set([`${s.mask}:${s.side}`]);for(let n=0;n<q.length;n++){const [v,path]=q[n];if(won(v))return path;for(const a of moves(v)){const t=step(v,a),k=`${t.mask}:${t.side}`;if(!seen.has(k)){seen.add(k);q.push([t,[...path,a]]);}}}return null;}
export function hint(s){const p=solve(s);return p?.length?`جرّب نقل ${p[0].map(i=>names[i]).join(' و')}، وراقب حماية البريد على الضفتين.`:'راجع توزيع العوامات أو تراجع عن آخر عبور.';}
