export function feedback(v,g){let exact=v.filter((x,i)=>x===g[i]).length;return [exact,v.filter(x=>g.includes(x)).length-exact]}
export function initial(){return {code:[],checked:false}}
const valid=(s,l)=>s&&Array.isArray(s.code)&&s.code.length<=l.digits&&typeof s.checked==='boolean'&&s.code.every(x=>Number.isInteger(x)&&x>=0&&x<=9)&&new Set(s.code).size===s.code.length;
export function solved(s,l){if(!valid(s,l))return false;return s.checked&&s.code.length===l.digits&&l.clues.every(c=>feedback(s.code,c.g).every((x,i)=>x===c.fb[i]))}
export function step(s,a,l){if(!valid(s,l)||!a||typeof a!=='object'||Array.isArray(a)||typeof a.type!=='string')return null;if(solved(s,l))return null;let v=structuredClone(s);if(a.type==='digit'&&Number.isInteger(a.value)&&a.value>=0&&a.value<=9&&v.code.length<l.digits&&!v.code.includes(a.value)){v.code.push(a.value);v.checked=false}else if(a.type==='erase'&&v.code.length){v.code.pop();v.checked=false}else if(a.type==='check'&&v.code.length===l.digits){v.checked=true}else return null;return v}
export function hint(s,l){if(!s.code.length)return 'قارن دليلين يشتركان في الأرقام؛ العدد الكلي الصحيح هو مجموع العمودين.';return 'راجع الأرقام المتقاطعة بين الأدلة، وافصل انتماء الرقم للرمز عن موضعه.'}
export function error(s,l){return s.checked&&!solved(s,l)?'القفل لا يطابق جميع الأدلة. راجع المواضع.':''}
