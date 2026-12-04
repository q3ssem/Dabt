export function makeEngine(level){
 let s=initial(level); const log=[];
 function dispatch(a){if(solved(s,level))return {ok:false,message:'انتهى التحدي'};const r=transition(s,a,level);if(r.ok){s=r.state;log.push(JSON.parse(JSON.stringify(a)));}return r;}
 return {dispatch,snapshot:()=>structuredClone(s),isSolved:()=>solved(s,level),hint:()=>hint(s,level),serialize:()=>({schemaVersion:1,puzzleId:level.id,levelId:1,engineVersion:'R01',actions:structuredClone(log)}),restore(data){if(!data||data.schemaVersion!==1||data.puzzleId!==level.id||data.levelId!==1||data.engineVersion!=='R01'||!Array.isArray(data.actions)||data.actions.length>10000)return false;let tmp=initial(level);for(const a of data.actions){if(solved(tmp,level))return false;const r=transition(tmp,a,level);if(!r.ok)return false;tmp=r.state;}s=tmp;log.splice(0,log.length,...structuredClone(data.actions));return true;},reset(){s=initial(level);log.length=0;}};
}
const ok=(state,message='')=>({ok:true,state,message}); const no=message=>({ok:false,message});
function initial(l){return {cells:Array(l.rows*l.half).fill(0)}}
function violations(s,l){const errors=[];for(let r=0;r<l.rows;r++){let n=0;for(let c=0;c<l.half;c++){const v=s.cells[r*l.half+c],g=l.given[r*l.half+l.half-1-c];n+=v;if(g!==null&&g!==v)errors.push('انعكاس القرائن');}if(n!==l.rowCounts[r])errors.push('عدد الصفوف');}for(let c=0;c<l.half;c++){if(s.cells.filter((_,i)=>i%l.half===c).reduce((a,b)=>a+b,0)!==l.colCounts[c])errors.push('عدد الأعمدة');}return [...new Set(errors)];}
function solved(s,l){return violations(s,l).length===0;}
function transition(s,a,l){if(a?.type!=='flip'||!Number.isInteger(a.i)||a.i<0||a.i>=s.cells.length)return no('اختيار غير صالح');let cells=[...s.cells];cells[a.i]=1-cells[a.i];return ok({cells});}
function hint(s,l){let r=l.rowCounts.findIndex((n,r)=>s.cells.slice(r*l.half,(r+1)*l.half).reduce((a,b)=>a+b,0)!==n);return r>=0?'راجعي عدد الجواهر في أحد الصفوف غير المتطابقة؛ الخانة الأقرب للمحور تبقى الأقرب.':'أعداد الصفوف متطابقة؛ راجعي أعداد الأعمدة والقرائن الظاهرة في الأصل.';}
export function check(s,l){return violations(s,l)}
