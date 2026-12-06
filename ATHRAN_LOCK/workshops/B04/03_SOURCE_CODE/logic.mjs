import {level} from './levels.mjs';
const ids=['ml10_10','ml10_11','ml10_12'];
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const int=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b;
const initial=id=>id===ids[0]?{config:Array(10).fill('OFF')}:id===ids[1]?{values:[7,0,0,0,0],tested:false}:{position:12,loaded:false,capacity:[...level.capacity],used:0};
export function circuit(config){
 let count=0,first=null;
 for(let i=0;i<64;i++){
 const [R1,R2,W1,W2,A,I]=Array.from({length:6},(_,j)=>Boolean(i&(1<<(5-j))));
 const active={R1,R2,W1,W2,A,'NC-I':!I,ON:true,OFF:false};const reached=new Set([0]);
 for(let pass=0;pass<8;pass++)for(let j=0;j<10;j++){const [a,b]=level.slots[j];if(active[config[j]]){if(reached.has(a))reached.add(b);if(reached.has(b))reached.add(a);}}
 const read=R1||R2,write=W1&&W2&&A&&!I;
 if(reached.has(3)===read&&reached.has(7)===write)count++;else if(!first)first={keys:{R1,R2,W1,W2,A,I},read,write,actualRead:reached.has(3),actualWrite:reached.has(7)};
 }return {count,first};
}
export function flow(values){const [a,x,y,c,spill]=values,b=18-a,ra=a-x-c,rb=b-y-spill;const outputs=[x,y+c,ra,rb,spill];let error=null;if(Math.min(a,b,x,y,c,ra,rb,spill)<0)error='التدفق الخارج يتجاوز كمية الماء الداخلة.';else if(a>11||b>11||x>6||y>6||c>3||ra>3||rb>5||spill>2)error='تجاوزت إحدى القنوات سعتها.';else if(c!==a+2-b)error='التحويل الجانبي لا يطابق فرق المستوى.';return {outputs,error,solved:!error&&eq(outputs,[5,7,2,4,0])};}
const adjacent=(a,b)=>int(b,0,15)&&level.capacity[b]>=0&&Math.abs((a>>2)-(b>>2))+Math.abs(a%4-b%4)===1;
const safe=n=>n===12||n===3;
const win=(id,s)=>id===ids[0]?circuit(s.config).count===64:id===ids[1]?s.tested&&flow(s.values).solved:s.position===12&&s.loaded;
const fail=(message)=>({accepted:false,message});const ok=()=>({accepted:true});
function step(id,s,a){
 if(!a||typeof a!=='object')return fail('حركة غير معروفة.');
 if(a.type==='reset')return {accepted:true,reset:true};
 if(a.type==='hint')return {accepted:true,hint:true,message:id===ids[0]?'اختبر استقلال القراءة أولًا، ثم شروط الكتابة والمراجعة.':id===ids[1]?'احسب كمية الرجوع من كل فرع، ثم فرق المستوى.':s.loaded?'احسب الطريق المتبقي بوزن وحدتين.':'خطط للعودة قبل استهلاك سعة الذهاب.'};
 if(win(id,s))return fail('اكتمل الاكتشاف. أعد المحاولة للعب من جديد.');
 if(id===ids[0]){if(a.type==='set'&&int(a.slot,0,9)&&level.slots[a.slot][2].includes(a.value)){s.config[a.slot]=a.value;return ok();}if(a.type==='check'){const t=circuit(s.config);if(t.count===64)return ok();const f=t.first;return fail('حالة مخالفة: '+Object.entries(f.keys).filter(([,v])=>v).map(([k])=>k).join('، ')+'؛ القراءة '+(f.actualRead?'متاحة':'مغلقة')+' والمطلوب '+(f.read?'متاحة':'مغلقة')+'؛ الكتابة '+(f.actualWrite?'متاحة':'مغلقة')+' والمطلوب '+(f.write?'متاحة':'مغلقة')+'.');}}
 if(id===ids[1]){const bounds=[[7,11],[0,6],[0,6],[0,3],[0,2]];if(a.type==='set'&&int(a.index,0,4)&&int(a.value,...bounds[a.index])){s.values[a.index]=a.value;s.tested=false;return ok();}if(a.type==='check'){const f=flow(s.values);if(f.error)return fail(f.error);if(!f.solved)return fail('التدفق قانوني، لكن المقادير المطلوبة لم تتحقق.');s.tested=true;return ok();}}
 if(id===ids[2]){const n=a.cell;if(!adjacent(s.position,n))return fail('اختر خلية مجاورة صالحة.');if(a.type==='move'){const w=s.loaded?2:1;if(!safe(n)&&s.capacity[n]<w)return fail('سعة الخلية لا تتحمل الوزن الحالي.');if(!safe(n))s.capacity[n]-=w;s.position=n;if(n===3)s.loaded=true;return ok();}if(a.type==='support'){if(safe(n)||s.used>=2)return fail('لا يمكن وضع دعامة هنا أو نفد المخزون.');s.capacity[n]+=2;s.used++;return ok();}}
 return fail('هذه الحركة غير قانونية.');
}
// Save payload is a bounded history of accepted physical actions, replayed on restore.
// No writable solved flag or arbitrary ice capacities can be supplied by a save.
export function createGame(id){if(!ids.includes(id))throw Error('unknown station');let s=initial(id),history=[];
 const replay=payload=>{if(!payload||payload.schemaVersion!==1||payload.stationId!==id||!Array.isArray(payload.history)||payload.history.length>4096)throw Error('invalid save');let x=initial(id);for(const a of payload.history){const r=step(id,x,a);if(!r.accepted||r.hint||r.reset)throw Error('invalid replay');}return x;};
 return Object.freeze({dispatch(a){const next=structuredClone(s);const r=step(id,next,a);if(r.reset){s=initial(id);history=[];}else if(r.accepted&&!r.hint){if(history.length>=4096)return fail('بلغ سجل المحاولات حده؛ أعد المحاولة.');s=next;history.push(structuredClone(a));}return {...r,solved:win(id,s)};},snapshot(){return {stationId:id,...structuredClone(s),solved:win(id,s),pristine:history.length===0,...(id===ids[0]?{tests:circuit(s.config).count}:id===ids[1]?{flow:flow(s.values)}:{})};},isSolved(){return win(id,s);},serialize(){return {schemaVersion:1,stationId:id,history:structuredClone(history)};},validateState(p){try{replay(p);return true;}catch{return false;}},restore(p){const x=replay(p);s=x;history=structuredClone(p.history);}});
}
