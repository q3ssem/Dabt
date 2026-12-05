// Evidence order + independent stamp assignment. The engine checks all constraints.
export const names=['رسالة الأصل','قصاصة المدّ','رقعة الطي','إيصال المرفأ','نسخة المنارة'];
export const stamps=['مرجان','موجة','صدفة','مرساة','نجمة'];
export const clues=[
'رسالة الأصل تسبق رقعة الطي، وبينهما رقعة واحدة فقط.',
'إيصال المرفأ يأتي بعد رقعة الطي مباشرة.',
'نسخة المنارة آخر السجل.',
'ختم الموجة يسبق ختم المرساة بثلاثة مواقع.',
'ختم الصدفة يأتي مباشرة قبل ختم النجمة.',
'رسالة الأصل لا تحمل الموجة ولا الصدفة، وتحمل ختمًا قبل الموجة.',
'إيصال المرفأ يحمل ختمًا متأخرًا عن الصدفة، وليس المرساة.',
'نسخة المنارة تحمل المرجان أو المرساة.',
'أمر الإغلاق أضيف في الرقعة التي تحمل ختم النجمة.' ];
export const initial=()=>({order:[4,3,0,2,1],marks:[2,0,4,1,3],accused:-1});
export function checks(s){const p=i=>s.order.indexOf(i),m=i=>s.order.findIndex(k=>s.marks[k]===i);return [p(2)-p(0)===2,p(3)-p(2)===1,p(4)===4,m(3)-m(1)===3,m(4)-m(2)===1,![1,2].includes(s.marks[0])&&p(0)<m(1),p(3)>m(2)&&s.marks[3]!==3,[0,3].includes(s.marks[4]),s.accused>=0&&s.marks[s.accused]===4];}
const perm=a=>Array.isArray(a)&&a.length===5&&new Set(a).size===5&&a.every(i=>Number.isInteger(i)&&i>=0&&i<5);
export const valid=s=>s&&perm(s.order)&&perm(s.marks)&&Number.isInteger(s.accused)&&s.accused>=-1&&s.accused<5;
export const won=s=>checks(s).every(Boolean);
export function step(s,a){if(!valid(s))return null;if(!a||!Number.isInteger(a.i)||a.i<0||a.i>4)return null;const n=structuredClone(s);if(a.type==='accuse'){n.accused=a.i;return n;}if(!Number.isInteger(a.j)||a.j<0||a.j>4||a.i===a.j||!['order','marks'].includes(a.type))return null;[n[a.type][a.i],n[a.type][a.j]]=[n[a.type][a.j],n[a.type][a.i]];return n;}
export function hint(s){const idx=checks(s).findIndex(x=>!x);return idx<0?'تحققت القرائن.':`ركّز على القرينة ${idx+1}: ${clues[idx]}`;}
export function permutations(a){if(!a.length)return [[]];return a.flatMap((x,i)=>permutations(a.filter((_,j)=>j!==i)).map(t=>[x,...t]));}
export function solutions(){const p=permutations([0,1,2,3,4]);return p.flatMap(order=>p.flatMap(marks=>{const s={order,marks,accused:marks.indexOf(4)};return won(s)?[s]:[];}));}
