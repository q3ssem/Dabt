import L from './level.js';
export const names=['نداء الحارس','خطوات الحارس','إضاءة المصباح','صدى النداء','نسخة القصر','إيداع السجل'];
export const kinds=['سمع','شاهد','نسخ'];
export const initial=()=>({order:[0,1,2,3,4,5],types:[-1,-1,-1,-1,-1,-1]});
export const validate=s=>!!s&&Array.isArray(s.order)&&s.order.length===6&&new Set(s.order).size===6&&s.order.every(x=>Number.isInteger(x)&&x>=0&&x<6)&&Array.isArray(s.types)&&s.types.length===6&&s.types.every(x=>Number.isInteger(x)&&x>=-1&&x<=2);
export function checks(s){let p=s.order,t=s.types;return L.clues.map(([c,a,b,n])=>{let A=p.indexOf(a),B=p.indexOf(b);return c==='before'?A<B:c==='adj'?B===A+1:c==='gap'?B-A===n:c==='type'?t[a]===b:c==='same'?t[a]>=0&&t[a]===t[b]:t[a]>=0&&t[b]>=0&&t[a]!==t[b];});}
export const won=s=>validate(s)&&checks(s).every(Boolean)&&[0,1,2].every(k=>s.types.filter(x=>x===k).length===2);
export function act(s,a){if(!a||typeof a!=='object')return {ok:false,message:'حركة غير صالحة.'};if(!validate(s)||won(s))return {ok:false,message:'السجل مغلق.'};let order=[...s.order],types=[...s.types];if(a.kind==='swap'&&[a.a,a.b].every(x=>Number.isInteger(x)&&x>=0&&x<6)&&a.a!==a.b){[order[a.a],order[a.b]]=[order[a.b],order[a.a]];}else if(a.kind==='type'&&Number.isInteger(a.item)&&a.item>=0&&a.item<6){types[a.item]=(types[a.item]+1)%3;}else return {ok:false,message:'اختر قصاصتين مختلفتين أو غيّر نوع الدليل.'};return {ok:true,state:{order,types}};}
export const hint=(s,n=0)=>n===0?'ابدأ بالقصاصات المتتابعة مباشرة؛ عامل كل زوج كأنه قطعة واحدة.':n===1?'بين المصباح والخطوات قصاصتان فقط. اربط صدى النداء بالنداء.':'وزّع كل نوع من الأدلة مرتين بالضبط، بعد تثبيت ترتيب الوقائع.';
