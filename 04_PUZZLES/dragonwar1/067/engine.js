export function pulse(a){return a.map((_,i)=>(a[i-1]??0)^(a[i+1]??0));}
export function createEngine(l){let seeds=Array(l.count).fill(0), frames=[];let submitted=false;
 const match=()=>submitted&&frames.length===l.pulses&&frames.at(-1).every((v,i)=>v===l.target[i]);
 return {snapshot:()=>({seeds:[...seeds],frames:frames.map(f=>[...f]),won:match()}),dispatch(a){if(match())return {ok:false};if(a?.type==='seed'&&Number.isInteger(a.i)&&a.i>=0&&a.i<l.count){if(!seeds[a.i]&&seeds.reduce((s,v)=>s+v,0)>=l.seeds)return {ok:false,error:true};seeds[a.i]^=1;frames=[];submitted=false;return {ok:true};}if(a?.type==='send'){if(seeds.reduce((s,v)=>s+v,0)!==l.seeds)return {ok:false,error:true};frames=[];let v=seeds;for(let i=0;i<l.pulses;i++){v=pulse(v);frames.push(v);}submitted=true;return {ok:true,error:!match()};}return {ok:false};},hint(){return 'تذكّر أن إضاءة الجارين معاً تطفئ الوسط. تتبدّل فردية المواقع مع كل نبضة.'},reset(){seeds=Array(l.count).fill(0);frames=[];submitted=false;}};
}
