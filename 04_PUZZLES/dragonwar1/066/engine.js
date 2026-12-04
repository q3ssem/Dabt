export function createEngine(l){
 const cards=new Map(l.cards.map(c=>[c.id,c])); const dates=new Map();
 function date(id,stack=[]){if(dates.has(id))return dates.get(id);if(stack.includes(id)||!cards.has(id))throw Error('invalid calendar');const c=cards.get(id);const v=c.ref?date(c.ref,[...stack,id])+c.offset:c.year*12+c.month-1;dates.set(id,v);return v;}
 for(const id of cards.keys())date(id);if(new Set(dates.values()).size!==cards.size)throw Error('ambiguous dates');
 let order=[]; const solved=()=>order.length===cards.size&&order.every((id,i)=>!i||date(order[i-1])<date(id));
 return {snapshot:()=>({order:[...order],won:solved()}),dispatch(a){if(solved()||a?.type!=='pick'||!cards.has(a.id))return {ok:false};if(order.includes(a.id))order=order.filter(x=>x!==a.id);else order.push(a.id);return {ok:true,error:order.length===cards.size&&!solved()};},hint(){return 'حوّل السنوات والأقمار إلى مقياس واحد. احسب تاريخ كل حدث من مرجعه قبل المقارنة.'},reset(){order=[];}};
}
