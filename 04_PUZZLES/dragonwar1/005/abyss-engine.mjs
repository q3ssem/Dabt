import {stages} from './stages.mjs';
import {masterStages} from './master-stages.mjs';
export {stages};
export const key='mindlab6:pz_pvalve';
export const forecast=(d,r)=>d.start.map((v,i)=>v+r[(i+3)%4]-r[i]);
const dot=(a,b)=>a.reduce((n,x,i)=>n+x*b[i],0);
export const validRates=(d,r)=>Array.isArray(r)&&r.length===4&&r.every(x=>Number.isInteger(x)&&x>=0&&x<=d.maxRate);
export function checks(d,r){if(!validRates(d,r))return [false];const f=forecast(d,r);return [f.every(x=>x>=0&&x<=d.tankCapacity),...(d.constraints?d.constraints.map(c=>dot(c.coefficients,c.domain==='level'?f:r)===c.equals):[...d.relations.map(([i,j,n])=>f[i]-f[j]===n),r.reduce((a,b)=>a+b,0)===d.totalFlow])];}
export const solved=(d,r)=>checks(d,r).every(Boolean);
const byId=new Map(stages.map(d=>[d.id,d])),masters=new Map(masterStages.map(d=>[d.id,d]));
export const definition=(s,id=s.active)=>s.v==='ABYSS_MASTER_R01'&&!s.classicIds.includes(id)?masters.get(id):byId.get(id);
const fresh=()=>({rates:[0,0,0,0],submitted:false,hints:0});
const initialClassic=()=>({v:'ABYSS_R01',active:stages[0].id,legacyCompletion:false,proofs:{},stages:Object.fromEntries(stages.map(d=>[d.id,fresh()]))});
export const initial=()=>({...initialClassic(),v:'ABYSS_MASTER_R01',classicIds:[]});
const copy=x=>JSON.parse(JSON.stringify(x));
const exact=(x,keys)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k));
const validStage=(d,x)=>exact(x,['rates','submitted','hints'])&&validRates(d,x.rates)&&typeof x.submitted==='boolean'&&(!x.submitted||solved(d,x.rates))&&Number.isInteger(x.hints)&&x.hints>=0&&x.hints<=3;
export function validState(s){const m=s?.v==='ABYSS_MASTER_R01';return exact(s,['v','active','legacyCompletion','stages','proofs',...(m?['classicIds']:[])])&&(m||s.v==='ABYSS_R01')&&(!m||Array.isArray(s.classicIds)&&new Set(s.classicIds).size===s.classicIds.length&&s.classicIds.every(id=>byId.has(id))&&(!s.legacyCompletion||s.classicIds.includes('VALVE-10')))&&typeof s.legacyCompletion==='boolean'&&byId.has(s.active)&&exact(s.stages,stages.map(d=>d.id))&&stages.every(d=>validStage(definition(s,d.id),s.stages[d.id]))&&s.proofs&&typeof s.proofs==='object'&&!Array.isArray(s.proofs)&&Object.entries(s.proofs).every(([id,r])=>byId.has(id)&&solved(definition(s,id),r))&&(!s.legacyCompletion||Object.hasOwn(s.proofs,'VALVE-10'))&&stages.every(d=>!s.stages[d.id].submitted||Object.hasOwn(s.proofs,d.id));}
function migrate(s){if(s.v==='ABYSS_MASTER_R01')return s;const y={...copy(s),v:'ABYSS_MASTER_R01',classicIds:stages.filter(d=>{const x=s.stages[d.id];return d.id===s.active||x.rates.some(Boolean)||x.hints||x.submitted||Object.hasOwn(s.proofs,d.id)}).map(d=>d.id)};return validState(y)?y:null;}
export const completed=(s,id)=>Object.hasOwn(s.proofs,id);
export const won=s=>validState(s)&&(s.legacyCompletion||stages.every(d=>completed(s,d.id)));
export function decode(x){if(!exact(x,['schema','state','hints'])||x.schema!==1||!Number.isInteger(x.hints)||x.hints<0||x.hints>3)return null; const c=copy(x.state??null);if(exact(c,['v','active','legacyCompletion','stages'])&&c.stages&&typeof c.stages==='object'){c.proofs={};for(const d of stages)if(c.stages[d.id]?.submitted)c.proofs[d.id]=c.stages[d.id].rates;}if(validState(c)&&x.hints===c.stages[c.active].hints)return migrate(c); const l=x.state,d=stages.at(-1);if(!exact(l,['v','rates','submitted','hints'])||l.v!=='D8_R01'||!validStage(d,{rates:l.rates,submitted:l.submitted,hints:l.hints}))return null;const s=initialClassic();s.active=d.id;s.stages[d.id]={rates:l.rates.slice(),submitted:l.submitted,hints:l.hints};s.legacyCompletion=l.submitted;if(l.submitted)s.proofs[d.id]=l.rates.slice();return migrate(s);}
export const encode=s=>({schema:1,state:copy(s),hints:s.stages[s.active].hints});
export function step(s,a){if(!validState(s))throw Error('invalid state');s=copy(s);if(!a||typeof a!=='object')return s;if(a.type==='select'&&stages.some(d=>d.id===a.id)){s.active=a.id;return s;}const d=definition(s),x=s.stages[d.id];if(a.type==='reset'){s.stages[d.id]=fresh();return s;}if(x.submitted)return s;if(a.type==='turn'&&Number.isInteger(a.i)&&a.i>=0&&a.i<4&&[1,-1].includes(a.delta))x.rates[a.i]=(x.rates[a.i]+a.delta+d.maxRate+1)%(d.maxRate+1);if(a.type==='submit'){x.submitted=solved(d,x.rates);if(x.submitted)s.proofs[d.id]=x.rates.slice();}if(a.type==='hint')x.hints=Math.min(3,x.hints+1);return s;}
const ar=n=>String(n).replace(/\d/g,x=>'٠١٢٣٤٥٦٧٨٩'[x]);const A='أبجد';
export const title=d=>d.title??(d.legacyOriginal?'التحدي الأصلي':'التدفق الأساسي');
export const clues=d=>d.clueText??[...d.relations.map(([i,j,n])=>n===0?`منسوب ${A[i]} يساوي منسوب ${A[j]}.`:`منسوب ${A[n>0?i:j]} أعلى من ${A[n>0?j:i]} بمقدار ${ar(Math.abs(n))}.`),`إجمالي التدفق المطلوب ${ar(d.totalFlow)}.`];
export function hint(d,x){if(solved(d,x.rates))return 'الضبط مطابق للقرائن. اختبر الضغط.';return ['المنسوب المتوقع = الماء الأصلي + التدفق الداخل − الخارج.','مجموع الماء ثابت. اربط القرائن الخاصة بالمناسيب قبل تغيير التدفقات.','استخدم قرائن التدفق مع قرائن المناسيب وحدود الصمامات؛ راجع كل قرينة قبل الاختبار.'][Math.max(0,x.hints-1)];}
