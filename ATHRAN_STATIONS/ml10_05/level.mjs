// ml10_05 instance — DRAGON WAR III B02 (unchanged). Hints are the source's three tiers.
const freeze=x=>{if(x&&typeof x==='object'){Object.values(x).forEach(freeze);Object.freeze(x)}return x};
export const level=freeze({ids:['A','B','C','D','E','F'],windows:5,sources:2,sourceQuota:3,hints:['لكل مصدر ثلاثة تسجيلات. النافذة المشتركة لا تجمع تسجيلين من مصدر واحد.','قارن الفارق بين التسجيلات لا ترتيبها فقط.','تتبّع سلسلة الفروق بين التسجيلات ثم استبعد النوافذ المتعارضة.']});
