import {bounds,next,tile,gate} from './engine.module.mjs';
const color={red:'الحمراء',gold:'الذهبية',teal:'الفيروزية',purple:'البنفسجية'};
const name=(c,i)=>`المركبة ${color[c[4]]} رقم ${i+1}`;
export const key=c=>c.map(v=>v.slice(0,2).join('')).join('');
export function blocked(cars){const r=cars[0];return cars.map((c,i)=>i&&Array.from({length:c[2]},(_,j)=>tile(c,j)).some(([y,x])=>y===r[0]&&x>=r[1]+r[2])?i:0).filter(Boolean);}
export function boundedHint(cars,gates,{maxNodes=1500,maxMs=8}={}){
 const deadline=performance.now()+maxMs;let q=[{cars,first:null}],seen=new Set([key(cars)]),visited=0;
 for(let j=0;j<q.length&&visited<maxNodes;j++){if(performance.now()>=deadline)break;let s=q[j];visited++;const b=bounds(s.cars,0,gates);if(b.exit)return {move:s.first??[0,b.right+1],optimal:true,visited};
  for(let i=0;i<s.cars.length;i++){if(performance.now()>=deadline)return {move:null,optimal:false,visited};if(seen.size>=maxNodes)break;const l=bounds(s.cars,i,gates);for(let n=l.left;n<=l.right;n++){if(!n)continue;const t=next(s.cars,i,n,gates);const k=key(t.cars);if(!seen.has(k)&&seen.size<maxNodes){seen.add(k);q.push({cars:t.cars,first:s.first??[i,n]});}}}}
 return {move:null,optimal:false,visited};
}
export function smartHint(engine,tier){const{cars,won}=engine.snapshot(),gates=engine.stage.gates,b=engine.bounds(0),bad=blocked(cars),mis=gates.filter((g,i)=>!engine.gate()[i]);
 if(won)return{text:'اكتملت هذه المرحلة.'};if(b.exit)return{text:'الممر جاهز؛ اسحب الحمراء إلى خارج البوابة.',...(tier===3?{move:[0,b.right+1]}:{})};
 if(tier===1)return{text:bad.length?'ركّز على الممر أمام مقدمة السيارة الحمراء.':mis.length?'راجع مواضع الأختام قبل الخروج.':'افحص الممر الأمامي.',focus:bad.length?'corridor':'seals'};
 if(tier===2){if(mis.length&&b.corridor)return{text:`${name(cars[mis[0].car],mis[0].car)} لم تصطف مع ختمها.`,car:mis[0].car};const i=bad[0]??mis[0]?.car;if(i!==undefined){const c=cars[i],l=engine.bounds(i);if(l.left===0&&l.right===0){for(const delta of [-1,c[2]]){const[y,x]=tile(c,delta);const j=cars.findIndex((v,k)=>k!==i&&Array.from({length:v[2]},(_,n)=>tile(v,n)).some(p=>p[0]===y&&p[1]===x));if(j>=0)return{text:`${name(cars[j],j)} تقيد حركة ${name(c,i)}.`,car:j};}}return{text:`حرّر حركة ${name(c,i)} قبل محاولة الخروج.`,car:i};}return{text:'راقب حركة الحمراء.'};}
 const r=boundedHint(cars,gates);if(!r.move)return{text:'لم يثبت البحث السريع خطوة مثلى؛ يُستكمل بحث محدود عند توفره.',search:r,pending:true};return formatMove(cars,r);}
export function formatMove(cars,r){if(!r?.move)return{text:'لم يثبت البحث المحدود خطوة مثلى. جرّب تحرير إحدى المركبات التي تسد الممر.'};const[i,n]=r.move;return{text:`${name(cars[i],i)}: ${Math.abs(n)} خانة ${cars[i][3]?(n>0?'للأسفل':'للأعلى'):(n>0?'لليمين':'لليسار')}.`,move:r.move,car:i,search:r};}
