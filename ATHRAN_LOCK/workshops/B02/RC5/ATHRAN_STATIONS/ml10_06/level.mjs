// ml10_06 instance — DRAGON WAR III B02 (unchanged). Hints are the source's three tiers.
const freeze=x=>{if(x&&typeof x==='object'){Object.values(x).forEach(freeze);Object.freeze(x)}return x};
export const level=freeze({ids:['A','B','C','D','E','F'],rows:4,cols:4,rowCounts:[2,2,1,1],colCounts:[2,2,1,1],hints:['أول ختم من جهة النافذة يحجب كل ختم يليه في المسار نفسه.','الختم المحتجب في المنظورين يحتاج إلى ختم أمامه في العمود وآخر في الصف.','اجمع أعداد الصفوف والأعمدة قبل تثبيت الختم المحتجب.']});
