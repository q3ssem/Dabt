import {receivers,profiles} from './level.mjs';
const int=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b;
const copy=x=>structuredClone(x);
function arr(value, length) {
  if (!Array.isArray(value) || value.length !== length) return false;
  for (let index = 0; index < length; index++) {
    if (!Object.hasOwn(value, index)) return false;
  }
  return true;
}
const unique=x=>new Set(x).size===x.length;
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export const symbols=['نجمة','هلال','موج','غصن','صدفة'];
export function networkValid(s){return arr(s,5)&&s.every(row=>arr(row,2)&&row.every(x=>x===null||int(x,0,4))&&unique(row.filter(x=>x!==null)))&&symbols.every((_,i)=>s.flat().filter(x=>x===i).length<=2)}
export function networkFailure(s){for(let r=0;r<receivers.length;r++)for(let failed=-1;failed<5;failed++){const {towers,fragments}=receivers[r];for(const f of fragments)if(!towers.some(t=>t!==failed&&s[t].includes(f)))return {receiver:r,failed,fragment:f};}return null;}
const N={start:()=>Array.from({length:5},()=>[null,null]),valid:networkValid,solved:s=>s.every(r=>r.every(x=>x!==null))&&!networkFailure(s),hint:s=>{const f=networkFailure(s);return f?`المكتبة ${f.receiver+1} تحتاج نسختين من رقيم ${symbols[f.fragment]} ضمن الأبراج التي تستقبل منها.`:'راجع الرفوف.';},act(s,a){if(a.type!=='place'||!int(a.tower,0,4)||!int(a.slot,0,1)||!(a.fragment===null||int(a.fragment,0,4)))return null;const t=copy(s);t[a.tower][a.slot]=a.fragment;return networkValid(t)?t:null;}};
export const collars=[3,6,12],bridges=[5,10],long=[0,3,6,12],short=[0,1,2,4,8];
export function support(s){const[c,b,l,q]=s;return collars.reduce((m,v,i)=>m|(c&(1<<i)?v:0),0)|bridges.reduce((m,v,i)=>m|(b&(1<<i)?v:0),0)|long[l]|short[q];}
export function mechanicalValid(s){return arr(s,4)&&int(s[0],0,7)&&int(s[1],0,3)&&int(s[2],0,3)&&int(s[3],0,4)&&!(s[1]&1&&s[0]&5)&&!(s[1]&2&&s[0]&2)&&!(long[s[2]]&short[s[3]])&&support(s)===15;}
export function mechanicalAction(s,a){if(!a||typeof a!=='object')return null;let t=s.slice();if(a.type==='collar'&&int(a.index,0,2)&&typeof a.on==='boolean'){t[0]=a.on?s[0]|1<<a.index:s[0]&~(1<<a.index);}else if(a.type==='bridge'&&int(a.index,0,1)&&typeof a.on==='boolean'){t[1]=a.on?s[1]|1<<a.index:s[1]&~(1<<a.index);}else if(a.type==='brace'&&int(a.index,2,3)&&int(a.position,0,a.index===2?3:4)){if(s[a.index]&&a.position&&s[a.index]!==a.position)return null;t[a.index]=a.position;}else return null;return mechanicalValid(t)?t:null;}
const M={start:()=>[7,0,0,0],valid:mechanicalValid,solved:s=>equal(s,[0,3,0,0]),act:mechanicalAction,hint:s=>{const m=support(s);return 'قبل فصل طوق، تحقق من استمرار دعم نقاط الارتكاز الأربع ومن خلو مسار الوصلة.';}};
// Policy research model: profiles are unchanged from design-gate research. Full two-source testimony remains a review gate.
export function oathValid(s){return arr(s,5)&&s.every(x=>x===null||arr(x,2)&&int(x[0],0,4)&&int(x[1],0,1))&&unique(s.filter(Boolean).map(x=>x[0]));}
export function oathLaws(s){if(!oathValid(s)||s.some(x=>x===null))return [];const [r,pr,rv,ap,st]=s.map(([i,f])=>profiles[i][f]);return [r[0]===15,(pr[0]&6)===6&&!(pr[0]&1),!!(rv[0]&8)&&!(rv[0]&1),!!(ap[0]&4)&&!(ap[0]&3)&&ap[2],st[3]===3,pr[1]!==rv[1],rv[1]!==ap[1],st[1]!==pr[1],Array.from({length:4},(_,a)=>a).filter(a=>pr[0]&(1<<a)).every(a=>Array.from({length:4},(_,b)=>b).some(b=>a!==b&&(rv[0]&(1<<b))))];}
const messages=['القراءة حق لجميع الأطراف.','لا يمنح القارئ إذن الاقتراح تلقائيًا.','المراجعة تحتاج طرفًا مستقلًا.','التصحيح إضافة موثقة لا محو للأصل.','الحفظ يحتاج منطقتين.','جهة الاقتراح تختلف عن جهة المراجعة.','جهة المراجعة تختلف عن جهة الإضافة.','جهة الحفظ تختلف عن جهة الاقتراح.','لكل مقترح مراجع آخر متاح.'];
const O={start:()=>Array(5).fill(null),valid:oathValid,solved:s=>{const l=oathLaws(s);return l.length===9&&l.every(Boolean);},hint:s=>s.some(x=>x===null)?'ضع العهود في منافذها بحسب الوظائف والأذونات الظاهرة.':messages[oathLaws(s).findIndex(x=>!x)]??'راجع استقلال الجهات.',act(s,a){if(a.type!=='place'||!int(a.socket,0,4)||!(a.token===null||int(a.token,0,4)&&int(a.face,0,1)))return null;const t=copy(s);if(a.token!==null)for(let i=0;i<5;i++)if(t[i]?.[0]===a.token)t[i]=null;t[a.socket]=a.token===null?null:[a.token,a.face];return oathValid(t)?t:null;}};
export const rules=Object.freeze({ml10_23:N,ml10_24:M,ml10_25:O});
export function createSession(id){const rule=rules[id];if(!rule)throw Error('unknown station');let state=rule.start();let phase='START',feedback='';const snapshot=()=>({stationId:id,state:copy(state),solved:rule.solved(state),hasProgress:!equal(state,rule.start()),phase,feedback});const validateState=x=>!!x&&x.version===1&&x.stationId===id&&rule.valid(x.state);return Object.freeze({snapshot,isSolved:()=>rule.solved(state),serialize:()=>({version:1,stationId:id,state:copy(state)}),validateState,restore(x){if(!validateState(x))return false;state=copy(x.state);phase='RESTORE';feedback='';return true;},dispatch(a){feedback='';if(!a||typeof a!=='object'){phase='ERROR';feedback='حركة غير معروفة.';return snapshot();}if(a.type==='reset'){state=rule.start();phase='RESET';}else if(a.type==='hint'){phase='HINT';feedback=rule.hint(state);}else if(rule.solved(state)){phase='SUCCESS';}else{const t=rule.act(state,a);if(t===null){phase='ERROR';feedback='الحركة تخالف القيود؛ بقيت الحالة دون تغيير.';}else{state=t;phase=rule.solved(state)?'SUCCESS':'INTERACT';}}return snapshot();}});}
