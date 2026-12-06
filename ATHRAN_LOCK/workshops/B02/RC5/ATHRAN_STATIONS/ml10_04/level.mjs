// ml10_04 instance — DRAGON WAR III B02 (unchanged). Hints are the source's three tiers.
const freeze=x=>{if(x&&typeof x==='object'){Object.values(x).forEach(freeze);Object.freeze(x)}return x};
export const level=freeze({ids:['A','B','C','D','E','F'],range:[1,12],total:39,balances:[[[[0,1],[2,1]],[[1,3],[4,1]]],[[[0,2],[2,2]],[[3,3],[4,2]]],[[[0,2],[5,2]],[[2,2],[3,1]]],[[[5,3]],[[1,2],[4,1]]]],hints:['احسب العزم بضرب الكتلة في بُعدها عن المحور.','قارن السجل الأول بالثاني قبل تعيين الكتل.','استخدم مجموع الكتل مع علاقات الاتزان، ولا تفترض أن كل رقم مستخدم.']});
