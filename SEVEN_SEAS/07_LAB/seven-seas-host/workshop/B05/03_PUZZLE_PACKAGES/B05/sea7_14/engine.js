const ok=state=>({accepted:true,state});const fail=(state,message)=>({accepted:false,state,message});
export function create(l){let cells=Array(l.n*l.n).fill(0);cells[l.void]=2;return {cells,won:false}}
export function runs(a){let out=[],k=0;for(let v of a){if(v===1)k++;else if(k){out.push(k);k=0}}if(k)out.push(k);return out.length?out:[0]}
export function match(a,b){return a.length===b.length&&a.every((x,i)=>x===b[i])}
export function valid(l,c){return c.every(x=>x!==0)&&c[l.void]===2&&l.rows.every((r,i)=>match(r,runs(c.slice(i*l.n,(i+1)*l.n))))&&l.cols.every((r,i)=>match(r,runs(Array.from({length:l.n},(_,j)=>c[j*l.n+i]))))}
export function step(l,s,a){let i=a.cell;if(s.won)return fail(s,'تم توثيق الطبعة');if(!Number.isInteger(i)||i<0||i>=l.n*l.n)return fail(s,'موضع غير صالح');if(i===l.void)return fail(s,'هذا أثر النحاس المفقود؛ لا يجوز ملؤه.');let cells=[...s.cells];cells[i]=(cells[i]+1)%3;return ok({cells,won:valid(l,cells)})}
export function hint(l,s,i){return ['كل رقم يمثل مجموعة متصلة من النحاس؛ بين المجموعات فراغ واحد على الأقل.','ابدأ بالصف الثالث: ست خانات متصلة من أصل سبع.','حافظ على الفراغ المثبت في المركز، واستعمل تداخل القرائن.'][i%3]}
