export function makeEngine(level){
 let s=initial(level); const log=[];
 function dispatch(a){if(solved(s,level))return {ok:false,message:'انتهى التحدي'};const r=transition(s,a,level);if(r.ok){s=r.state;log.push(JSON.parse(JSON.stringify(a)));}return r;}
 return {dispatch,snapshot:()=>structuredClone(s),isSolved:()=>solved(s,level),hint:()=>hint(s,level),serialize:()=>({schemaVersion:1,puzzleId:level.id,levelId:1,engineVersion:'R01',actions:structuredClone(log)}),restore(data){if(!data||data.schemaVersion!==1||data.puzzleId!==level.id||data.levelId!==1||data.engineVersion!=='R01'||!Array.isArray(data.actions)||data.actions.length>10000)return false;let tmp=initial(level);for(const a of data.actions){if(solved(tmp,level))return false;const r=transition(tmp,a,level);if(!r.ok)return false;tmp=r.state;}s=tmp;log.splice(0,log.length,...structuredClone(data.actions));return true;},reset(){s=initial(level);log.length=0;}};
}
const ok=(state,message='')=>({ok:true,state,message}); const no=message=>({ok:false,message});
function initial(l){return {assign:Array(5).fill(-1),seen:[]};}
function violations(s,l){let e=[];if(s.seen.length!==Object.keys(l.samples).length)e.push('افحص العينتين');if(s.assign.some(x=>x<0))e.push('أكمل التصنيف');if(new Set(s.assign).size!==5)e.push('كل محتوى مرة واحدة');if(s.assign.some((x,i)=>x===i))e.push('كل الملصقات خاطئة');for(const [i,v] of Object.entries(l.samples)){if(!l.sets[s.assign[i]]?.includes(v))e.push('العينات');}for(const [a,b] of l.adjacent){if(s.assign.indexOf(a)<0||s.assign.indexOf(a)+1!==s.assign.indexOf(b))e.push('ترتيب الصناديق');}return [...new Set(e)];}
function solved(s,l){return violations(s,l).length===0;}
function transition(s,a,l){if(!a||!Number.isInteger(a.i)||a.i<0||a.i>4)return no('اختيار غير صالح');if(a.type==='sample'){if(!Object.hasOwn(l.samples,a.i)||s.seen.includes(a.i))return no('لا عينة جديدة هنا');return ok({...s,seen:[...s.seen,a.i]},'العينة: '+l.fruit[l.samples[a.i]]);}if(a.type==='assign'&&Number.isInteger(a.value)&&a.value>=0&&a.value<5){let assign=[...s.assign];assign[a.i]=a.value;return ok({...s,assign});}return no('اختيار غير صالح');}
function hint(s,l){return 'العينة تثبت وجود ثمرة واحدة فقط، لا أنها المحتوى الوحيد. استبعد الملصق الخاطئ ثم اختبر ترتيب الصناديق المتجاورة.';}
export function check(s,l){return violations(s,l)}
