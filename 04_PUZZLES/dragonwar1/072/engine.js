export function createEngine(L){
 const reef=L.number===72,bell=L.number===73,door=L.number===74;
 const dirs=[[0,-1],[1,0],[0,1],[-1,0]], mod=(x,m)=>(x%m+m)%m;
 const start=()=>reef?{pos:L.start,moves:0}:bell?{input:[],submitted:false}:{offsets:[...L.initial],moves:0};
 let state=start(),history=[];
 function slide(p,d){let x=p%L.cols,y=Math.floor(p/L.cols),[dx,dy]=dirs[d];while(true){let a=x+dx,b=y+dy,n=b*L.cols+a;if(a<0||a>=L.cols||b<0||b>=L.rows||L.rocks.includes(n))break;x=a;y=b;if(n===L.goal)break;}return y*L.cols+x;}
 function melodies(){let out=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++)for(let k=0;k<3;k++){if(new Set([i,j,k]).size!==3)continue;let [a,b,c]=[i,j,k].map(x=>L.fragments[x]);if(a.slice(-L.overlap).join()===b.slice(0,L.overlap).join()&&b.slice(-L.overlap).join()===c.slice(0,L.overlap).join()){let s=[...a,...b.slice(L.overlap),...c.slice(L.overlap)];if(s.length===L.length)out.push(s.length%2?s.reverse():s);}}return out;}
 const expected=bell?melodies()[0]:null;
 function solved(s=state){return reef?s.pos===L.goal&&s.moves<=L.limit:bell?s.submitted&&s.input.length===L.length&&s.input.every((v,i)=>v===expected[i]):s.offsets.every(x=>x===0)&&s.moves<=L.limit;}
 function apply(s,a){if(!a||typeof a!=='object'||solved(s))return null;
  if(reef&&a.type==='move'&&Number.isInteger(a.value)&&a.value>=0&&a.value<4&&s.moves<L.limit){let p=slide(s.pos,a.value);return p===s.pos?null:{pos:p,moves:s.moves+1};}
  if(door&&a.type==='pull'&&Number.isInteger(a.value)&&a.value>=0&&a.value<L.levers.length&&s.moves<L.limit)return {offsets:s.offsets.map((x,i)=>mod(x+L.levers[a.value][i],L.mod)),moves:s.moves+1};
  if(bell&&a.type==='ring'&&Number.isInteger(a.value)&&a.value>=1&&a.value<=4&&s.input.length<L.length&&!s.submitted)return {input:[...s.input,a.value],submitted:false};
  if(bell&&a.type==='submit'&&s.input.length===L.length&&!s.submitted)return {...s,submitted:true};
  return null;}
 function dispatch(a){if(a?.type==='undo'){if(!history.length||solved())return false;history.pop();state=start();for(const x of history)state=apply(state,x);return true;}let next=apply(state,a);if(!next)return false;state=next;history.push({type:a.type,...('value' in a?{value:a.value}:{})});return true;}
 function shortest(s=state){if(bell)return null;let q=[[s,[]]],seen=new Set([reef?s.pos:s.offsets.join()]);for(let i=0;i<q.length;i++){let [x,p]=q[i];if(reef?x.pos===L.goal:x.offsets.every(v=>v===0))return p;for(let d=0;d<(reef?4:3);d++){let y=reef?{pos:slide(x.pos,d),moves:0}:{offsets:x.offsets.map((v,j)=>mod(v+L.levers[d][j],L.mod)),moves:0},key=reef?y.pos:y.offsets.join();if(!seen.has(key)){seen.add(key);q.push([y,[...p,d]]);}}}return null;}
 function hint(){if(bell)return 'طابق آخر رمزين من مقطع مع أول رمزين من مقطع آخر؛ بعد وصل الثلاثة احسب الطول ثم طبّق قاعدة العكس.';let p=shortest();if(p===null||p.length>L.limit-state.moves)return 'المسار الحالي يتجاوز الحد؛ تراجع عن بعض الحركات ثم راجع القيود.';return reef?'فكّر في موضع التوقف بعد الانزلاق، لا في الخانة المجاورة. استفد من الشعاب لتغيير اتجاهك.':'ابدأ بحساب الحركات المطلوبة للحلقة الخارجية؛ ثم الوسطى، ثم الداخلية. لا تحرّكها عشوائيًا.';}
 return {snapshot:()=>structuredClone(state),isSolved:()=>solved(),dispatch,hint,shortest,melodies,reset(){state=start();history=[];},serialize:()=>({schemaVersion:1,puzzleId:L.id,engineVersion:'R01',levelId:'01',actions:structuredClone(history)}),restore(v){if(!v||v.schemaVersion!==1||v.puzzleId!==L.id||v.engineVersion!=='R01'||v.levelId!=='01'||!Array.isArray(v.actions)||v.actions.length>100)return false;let s=start(),h=[];for(let a of v.actions){let next=apply(s,a);if(!next)return false;s=next;h.push({type:a.type,...('value'in a?{value:a.value}:{})});}state=s;history=h;return true;},failed:()=>!solved()&&(bell?state.submitted:state.moves>=L.limit),dispose(){}};
}
