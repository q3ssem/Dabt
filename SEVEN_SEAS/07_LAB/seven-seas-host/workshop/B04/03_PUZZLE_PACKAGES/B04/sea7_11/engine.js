export function initial(l){return {order:l.start.slice(),moves:0,won:false}}
export function matches(order,c){const [type,a,b,d]=c;const gap=order.indexOf(b)-order.indexOf(a);return type==='before'?gap>0:gap===d}
export function act(s,a,l){if(s.won)return {error:'انتهت المحاولة'};const {from,to}=a;if(![from,to].every(x=>Number.isInteger(x)&&x>=0&&x<8)||from===to)return {error:'اختر رقعتين مختلفتين.'};const order=s.order.slice();[order[from],order[to]]=[order[to],order[from]];return {state:{order,moves:s.moves+1,won:l.clues.every(c=>matches(order,c))}}}
export function hint(s,l,depth){return depth===1?'ابدأ بأزواج الأحداث المتجاورة، وتعامل معها كوحدات.':'اربط قيود الفواصل بين فتح المرصد وأول خلل وابتلال الرقعة؛ ثم اختبر مكان النفاذ.'}
