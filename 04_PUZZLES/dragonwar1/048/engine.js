const steps=[[-1,0],[0,1],[1,0],[0,-1]];
export const initial=l=>({p:l.start,t:0});
export const won=(l,s)=>s.p===l.goal;
export function ports(l,s,i){let m=l.masks[i];for(let k=0;k<(l.rot[i]?s.t%4:0);k++)m=(m*2)%16+(m>=8?1:0);return m}
export function destination(l,p,d){if(!Number.isInteger(d)||d<0||d>3)return -1;let r=Math.floor(p/l.n)+steps[d][0],c=p%l.n+steps[d][1];return r<0||c<0||r>=l.n||c>=l.n?-1:r*l.n+c}
export function act(l,s,d){if(won(l,s)||s.t>=l.limit)return null;let p=destination(l,s.p,d);if(p<0||!(ports(l,s,s.p)&2**d)||!(ports(l,s,p)&2**((d+2)%4)))return null;return {p,t:s.t+1}}
export function solve(l,start=initial(l)){let q=[{s:start,path:[]}],seen=new Set([`${start.p}:${start.t%4}`]);for(let i=0;i<q.length;i++){let {s,path}=q[i];if(won(l,s))return {witness:path,min:path.length,visited:seen.size};for(let d=0;d<4;d++){let n=act(l,s,d);if(!n)continue;let key=`${n.p}:${n.t%4}`;if(!seen.has(key)){seen.add(key);q.push({s:n,path:[...path,d]})}}}return null}
export function hint(l,s){return solve(l,s)?'تخيّل اتجاه الغرف الذهبية بعد الخطوة القادمة؛ لا تختَر الممر المفتوح الآن فقط.':'لا يوجد مسار ضمن الحركات المتبقية؛ أعد المحاولة.'}
