const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b), sorted=a=>[...a].sort((x,y)=>String(x).localeCompare(String(y),'en',{numeric:true})), key=(a,b)=>[a,b].sort((x,y)=>x-y).join('-');
export function createEngine(l){
 const initial=()=>l.kind==='shadow'?{lamps:[]}:l.kind==='stars'?{edges:[],selected:null}:{placement:[null,null,null],selected:null,false:null};
 const inRange=(n,max)=>Number.isInteger(n)&&n>=0&&n<max;
 const shadows=lamps=>{let out=new Set(),stone=new Set(l.statues.map(p=>p.join(',')));for(let i of lamps){let [side,k]=l.slots[i],blocked=false;for(let j=0;j<5;j++){let p=side==='N'?[j,k]:side==='S'?[4-j,k]:side==='W'?[k,j]:[k,4-j],s=p.join(',');if(stone.has(s))blocked=true;else if(blocked)out.add(s)}}return sorted(out)};
 const matchSets=()=>{let result=[];for(let rotation=0;rotation<4;rotation++){let rotated=l.reference.map(([x,y])=>{for(let j=0;j<rotation;j++)[x,y]=[-y,x];return[x,y]});for(let dx=-6;dx<=6;dx++)for(let dy=-6;dy<=6;dy++){let ids=rotated.map(([x,y])=>l.stars.findIndex(p=>eq(p,[x+dx,y+dy])));if(ids.every(i=>i>=0))result.push(sorted(l.edges.map(([a,b])=>key(ids[a],ids[b]))))}}return result};
 const patterns=l.kind==='stars'?matchSets():[];
 const truth=(c,p)=>c.type==='distance'?(p[c.b]-p[c.a]+6)%6===c.d:c.group.includes(p[c.a]);
 function solved(s){if(l.kind==='shadow')return s.lamps.length===l.required&&eq(shadows(s.lamps),sorted(l.target.map(x=>x.join(','))));if(l.kind==='stars')return patterns.some(p=>eq(p,sorted(s.edges)));if(s.placement.some(x=>x===null)||s.false===null)return false;return l.clues.every((c,i)=>truth(c,s.placement)===(i!==s.false))}
 let state=initial(),history=[];
 function dispatch(a){if(!a||typeof a!=='object'||solved(state))return {accepted:false,reason:'locked'};let s=structuredClone(state),reason='';
 if(l.kind==='shadow'&&a.type==='slot'&&inRange(a.i,20)){if(s.lamps.includes(a.i))s.lamps=s.lamps.filter(x=>x!==a.i);else if(s.lamps.length<l.required)s.lamps.push(a.i);else reason='أزل مصباحًا أولًا لتغيير مكانه.';}
 else if(l.kind==='stars'&&a.type==='star'&&inRange(a.i,l.stars.length)){if(s.selected===null)s.selected=a.i;else if(s.selected===a.i)s.selected=null;else{let k=key(s.selected,a.i);if(s.edges.includes(k))s.edges=s.edges.filter(e=>e!==k);else if(s.edges.length<l.edges.length)s.edges.push(k);else reason='أزل وصلة قبل إضافة أخرى.';s.selected=null;}}
 else if(l.kind==='throne'&&a.type==='tool'&&inRange(a.i,3)){s.selected=s.selected===a.i?null:a.i;}
 else if(l.kind==='throne'&&a.type==='socket'&&inRange(a.i,6)){if(s.selected!==null){let occupant=s.placement.indexOf(a.i);if(occupant>=0&&occupant!==s.selected){reason='الفتحة مشغولة. أزل الأداة أولًا.';}else{s.placement[s.selected]=a.i;s.selected=null;}}else{let occupant=s.placement.indexOf(a.i);if(occupant>=0)s.placement[occupant]=null;else reason='اختر أداة من الصينية أولًا.';}}
 else if(l.kind==='throne'&&a.type==='clue'&&inRange(a.i,l.clues.length)){s.false=s.false===a.i?null:a.i;}
 else return {accepted:false,reason:'invalid'};
 if(reason)return {accepted:false,reason};state=s;history.push({type:a.type,i:a.i});return {accepted:true,won:solved(state)};}
 function snapshot(){let s=structuredClone(state);return {...s,won:solved(s),...(l.kind==='shadow'?{shadows:shadows(s.lamps)}:{})}}
 function restore(record){state=initial();history=[];if(!record||record.schema!==1||record.id!==l.id||record.version!=='R01'||!Array.isArray(record.actions)||record.actions.length>10000)return false;for(let a of record.actions)if(!dispatch(a).accepted){state=initial();history=[];return false;}return true;}
 return {dispatch,snapshot,reset(){state=initial();history=[]},serialize(){return {schema:1,id:l.id,version:'R01',actions:structuredClone(history)}},restore,hint(){return l.hint},check(){let s=snapshot();return s.won?'أضاء الختم!':l.kind==='shadow'?'الظلال لا تطابق النقوش بعد.':l.kind==='stars'?'الخطوط لا تطابق شكل اللوح بعد.':'النقوش لا تتفق مع هذا التوزيع.'},solutions(){if(l.kind==='stars')return patterns;if(l.kind==='shadow'){let a=[];for(let i=0;i<20;i++)for(let j=i+1;j<20;j++)for(let k=j+1;k<20;k++)if(solved({lamps:[i,j,k]}))a.push([i,j,k]);return a}let a=[];for(let i=0;i<6;i++)for(let j=0;j<6;j++)for(let k=0;k<6;k++)if(new Set([i,j,k]).size===3)for(let f=0;f<l.clues.length;f++)if(solved({placement:[i,j,k],false:f}))a.push({placement:[i,j,k],false:f});return a}};
}
