import stages from './stages.mjs';
import masterStages from './master-stages.mjs';
import {conflicts as originalConflicts, act as originalAct} from './original-engine.mjs';
export {stages};
export const copy=x=>structuredClone(x), defs=new Map(stages.map(s=>[s.stageId,s.definition])), ids=stages.map(s=>s.stageId);
const masterDefs=new Map(masterStages.map(s=>[s.stageId,s.definition]));
export const definition=(s,id)=>s.schema===3&&!s.classicIds.includes(id)?masterDefs.get(id):defs.get(id);
const init=d=>({grid:d.givens.slice(),undo:[],redo:[],checked:false});
export const initial=()=>({schema:3,bank:'binary-master-v1',classicIds:[],stageId:ids[0],records:Object.fromEntries(ids.map(id=>[id,init(masterDefs.get(id))]))});
export const current=s=>s.records[s.stageId];
export const conflicts=(d,g)=>originalConflicts({definition:d,grid:g});
export const legal=(d,g)=>Array.isArray(g)&&g.length===d.size*d.size&&g.every((v,i)=>[-1,0,1].includes(v)&&(d.givens[i]===-1||d.givens[i]===v));
export const solved=(d,g)=>legal(d,g)&&!g.includes(-1)&&conflicts(d,g).length===0;
export const isSolved=s=>ids.every(id=>s.records[id].checked&&solved(definition(s,id),s.records[id].grid));
const editOk=(d,h)=>Array.isArray(h)&&h.length===3&&Number.isInteger(h[0])&&h[0]>=0&&h[0]<d.givens.length&&d.givens[h[0]]===-1&&[-1,0,1].includes(h[1])&&h[2]===(h[1]+2)%3-1;
export function validateState(s){
 if(!s||![2,3].includes(s.schema)||!defs.has(s.stageId)||!s.records||Object.keys(s.records).length!==ids.length)return false;
 if(s.schema===3&&(s.bank!=='binary-master-v1'||!Array.isArray(s.classicIds)||new Set(s.classicIds).size!==s.classicIds.length||s.classicIds.some(id=>!defs.has(id))))return false;
 return ids.every(id=>{const r=s.records[id],d=definition(s,id);if(!r||!legal(d,r.grid)||typeof r.checked!=='boolean'||(r.checked&&!solved(d,r.grid))||!Array.isArray(r.undo)||!Array.isArray(r.redo)||r.undo.length+r.redo.length>2048||![...r.undo,...r.redo].every(h=>editOk(d,h)))return false;
 const b=r.grid.slice();for(let i=r.undo.length-1;i>=0;i--){const [k,a,z]=r.undo[i];if(b[k]!==z)return false;b[k]=a}if(!b.every((v,i)=>v===d.givens[i]))return false;
 const c=r.grid.slice();for(let i=r.redo.length-1;i>=0;i--){const [k,a,z]=r.redo[i];if(c[k]!==a)return false;c[k]=z}return true;});
}
export function normalize(s){if(!validateState(s))return null;if(s.schema===3)return copy(s);const classicIds=ids.filter(id=>id===s.stageId||s.records[id].checked||s.records[id].undo.length||s.records[id].redo.length);const out=initial();out.stageId=s.stageId;out.classicIds=classicIds;for(const id of classicIds)out.records[id]=copy(s.records[id]);return validateState(out)?out:null;}
export function transition(s,a){
 const r=current(s),d=definition(s,s.stageId),bad=()=>({accepted:false,message:'الحركة غير متاحة.'}); if(!a||typeof a.type!=='string')return bad();
 if(a.type==='stage'){const id=a.stageId;if(!defs.has(id))return bad();s.stageId=id;return {accepted:true,message:'تم اختيار المرحلة.'}}
 if(a.type==='hint')return {accepted:true,message:hint(d,r.grid,a.level)};
 if(a.type==='reset'){s.records[s.stageId]=init(d);return {accepted:true,message:'أعيدت المرحلة إلى بدايتها.'}}
 if(a.type==='check'){if(r.checked)return bad();const out=originalAct({definition:d,grid:r.grid,won:false,last:r.undo.at(-1)?.[0]??null},a);if(!out.accepted)return bad();r.checked=out.state.won;return {accepted:true,message:out.state.message}}
 if(a.type==='cell'){const i=a.args?.[0];if(!Number.isInteger(i)||i<0||i>=r.grid.length||d.givens[i]>=0||r.undo.length>=2048||r.checked)return bad();const old=r.grid[i],out=originalAct({definition:d,grid:r.grid,won:false,last:r.undo.at(-1)?.[0]??null},a);if(!out.accepted)return bad();r.grid=out.state.grid;r.undo.push([i,old,r.grid[i]]);r.redo=[];return {accepted:true,message:out.state.message}}
 if(a.type==='undo'||a.type==='redo'){const from=a.type==='undo'?r.undo:r.redo,to=a.type==='undo'?r.redo:r.undo; if(!from.length)return bad();const h=from.pop();r.grid[h[0]]=a.type==='undo'?h[1]:h[2];to.push(h);r.checked=false;return {accepted:true,message:a.type==='undo'?'تم التراجع.':'تمت الإعادة.'}}
 return bad();
}
const patterns=new Map();function rows(n){if(!patterns.has(n)){const a=[];for(let k=0;k<2**n;k++){const r=Array.from({length:n},(_,i)=>(k>>i)&1);if(r.reduce((a,b)=>a+b,0)===n/2&&r.every((v,i)=>i<2||v!==r[i-1]||v!==r[i-2]))a.push(r)}patterns.set(n,a)}return patterns.get(n)}
function domains(d,b){const n=d.size;return [0,1].flatMap(axis=>Array.from({length:n},(_,j)=>{const indices=Array.from({length:n},(_,k)=>axis?k*n+j:j*n+k);return {axis,j,indices,candidates:rows(n).filter(p=>indices.every((i,k)=>b[i]===-1||b[i]===p[k]))}}))}
function propagate(d,b){const board=b.slice();for(let round=0;round<=board.length;round++){const dom=domains(d,board);if(dom.some(l=>!l.candidates.length))return false;const f=new Map();for(const l of dom)for(let k=0;k<l.indices.length;k++){const i=l.indices[k],v=l.candidates[0][k];if(board[i]===-1&&l.candidates.every(p=>p[k]===v)){if(f.has(i)&&f.get(i)!==v)return false;f.set(i,v)}}if(!f.size)return true;for(const [i,v] of f)board[i]=v;}return true}
const label=(n,i)=>`الصف ${Math.floor(i/n)+1}، العمود ${i%n+1}`;
export function hint(d,b,level=1){level=Math.min(3,Math.max(1,Number(level)||1));const n=d.size,half=n/2;if(conflicts(d,b).length)return `راجع التعارض المميز: في كل صف وعمود ${half} شموس و${half} أقمار، ولا ثلاثة متشابهة.`;if(!b.includes(-1))return 'اللوحة ممتلئة؛ اضغط تحقّق.';
 const dom=domains(d,b);const impossible=dom.find(l=>!l.candidates.length);if(impossible)return `راجع ${impossible.axis?'العمود':'الصف'} ${impossible.j+1}: لا يمكن إكماله وفق القواعد الحالية.`;
 for(const l of dom)for(let k=0;k<n;k++){const i=l.indices[k],v=l.candidates[0][k];if(b[i]===-1&&l.candidates.every(p=>p[k]===v)){const line=`${l.axis?'العمود':'الصف'} ${l.j+1}`;return level===1?`ركّز على ${line}.`:level===2?`في ${line}، افحص التوازن (${half} من كل رمز) ومنع الثلاثيات معًا؛ جميع الإكمالات القانونية تتفق على خانة.`:`في ${label(n,i)}، لا ينجح إلا ${v===0?'رمز الشمس':'رمز القمر'} ضمن الإكمالات القانونية لذلك الخط.`}}
 for(let i=0;i<b.length;i++)if(b[i]===-1){const a=b.slice(),z=b.slice();a[i]=0;z[i]=1;const aa=propagate(d,a),zz=propagate(d,z);if(aa!==zz)return level===1?`ركّز على ${label(n,i)}.`:level===2?`اختبر الاحتمالين في ${label(n,i)}، ثم تتبع قيود الصفوف والأعمدة حتى يظهر التناقض.`:`في ${label(n,i)}، فرض ${aa?'القمر':'الشمس'} يقود إلى تناقض عند انتشار القيود؛ استنتج الرمز الآخر.`}
 return 'لا يوجد استنتاج محلي بسيط الآن؛ قارن احتمالات خطين متقاطعين أو تراجع عن افتراض سابق.';
}
