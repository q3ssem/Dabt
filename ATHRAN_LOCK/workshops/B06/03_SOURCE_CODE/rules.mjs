const periods=[5,7,8]; const at=(offset,t)=>offset.map((o,i)=>(o+t)%periods[i]);
const c=[{t:4,kind:'sum',a:0,b:1,value:6},{t:9,kind:'sum',a:0,b:2,value:4},{t:13,kind:'diff',a:1,b:2,value:1}];
const checks=(x,k)=>{let v=at(x,k.t);return (k.kind==='sum'?v[k.a]+v[k.b]:v[k.a]-v[k.b])===k.value};
const rows=[['anchor','feather','moon','lamp'],['wax','reed','fiber','ink'],['note','gap','pen','seal']];
const clues=[['adj','ink','pen'],['adj','reed','pen'],['one','reed','feather','anchor'],['before','wax','gap'],['one','pen','moon','feather'],['adj','reed','note'],['one','ink','lamp','feather'],['one','seal','lamp','moon'],['one','wax','anchor','lamp']];
function perms(xs){if(!xs.length)return [[]];return xs.flatMap((x,i)=>perms(xs.filter((_,j)=>j!==i)).map(p=>[x,...p]))}
const col=(s,x)=>s.indexOf(x)%4;
function archivalCheck(s,[kind,x,y,z]){let a=col(s,x),b=col(s,y);return kind==='one'?a===b||a===col(s,z):kind==='adj'?Math.abs(a-b)===1:a<b}
function archiveValid(s){return Array.isArray(s)&&s.length===12&&s.every((x,i)=>x===null||rows[Math.floor(i/4)].includes(x))&&new Set(s.filter(x=>x!==null)).size===s.filter(x=>x!==null).length}
function archiveSolved(s){return archiveValid(s)&&s.every(x=>x!==null)&&clues.every(c=>archivalCheck(s,c))}
const initial={crate:'ground',stone:'block',A:null,B:null,rail:'shelf',w1:'rack',w3:'rack'};
const locs=['rack','A','B'];const rails=['shelf','block','dock','park'];const adjacent={shelf:['block'],block:['shelf','dock','park'],dock:['block'],park:['block']};
const force=(s,p)=>(s.w1===p?1:0)+(s.w3===p?3:0);
const loadPos=(s,p)=>s[p]?s[s[p]]:null;
function move(s,a){let n={...s};const [op,p,x]=a;const load=s[p];const pos=loadPos(s,p);
 if(op==='weight'){if(!['w1','w3'].includes(p)||!locs.includes(x)||s[p]===x)return null;for(let q of [s[p],x])if(q!=='rack'&&s[q]!==null)return null;n[p]=x;return n}
 if(op==='rail'){if(!adjacent[s.rail].includes(p))return null;if(s.B&&loadPos(s,'B')!=='airB')return null;if(s.stone==='block'&&s.rail==='block'&&p!=='shelf')return null;n.rail=p;return n}
 if(!['A','B'].includes(p))return null;
 if(op==='attach'){if(load!==null||!['crate','stone'].includes(x)||s.A===x||s.B===x)return null;if(p==='A'&&!(x==='crate'&&s.crate==='ground'))return null;if(p==='B'&&!(s[x]===s.rail&&((x==='stone'&&s.rail==='block'&&s.crate==='shelf'&&s.A===null)||(x==='crate'&&s.rail==='shelf'&&s.stone==='park'&&s.B===null))))return null;n[p]=x;return n}
 if(op==='lift'){if(!load||pos.startsWith('air')||force(s,p)!==(load==='crate'?4:1))return null;n[load]='air'+p;return n}
 if(op==='secure'){if(!load||pos!=='air'+p)return null;const dest=p==='A'?'shelf':s.rail;if((p==='A'&&load!=='crate')||(p==='B'&&load==='stone'&&dest!=='park')||(p==='B'&&load==='crate'&&dest!=='dock'))return null;n[load]=dest;return n}
 if(op==='detach'){if(!load||pos.startsWith('air'))return null;n[p]=null;return n}return null}
const craneSolved=s=>s.crate==='dock'&&s.stone==='park'&&s.A===null&&s.B===null;
const actions=[...['w1','w3'].flatMap(w=>locs.map(l=>['weight',w,l])),...rails.map(r=>['rail',r]),...['A','B'].flatMap(p=>[...['crate','stone'].map(x=>['attach',p,x]),['lift',p],['secure',p],['detach',p]])];
const key=s=>JSON.stringify(s);const visited=new Map([[key(initial),{state:initial,prev:null,action:null}]]);const queue=[initial];let win=null;for(let i=0;i<queue.length;i++){let s=queue[i];if(craneSolved(s)&&!win)win=s;for(let a of actions){let n=move(s,a);if(n&&!visited.has(key(n))){visited.set(key(n),{state:n,prev:key(s),action:a});queue.push(n)}}}

export {periods,at,c,checks,rows,clues,archivalCheck,archiveValid,archiveSolved,initial,move,craneSolved,actions,visited,key};
