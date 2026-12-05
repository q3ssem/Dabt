import L from './level.js';
const {w,h,mirrors,start,sensors,exit}=L;
export const initial=()=>({bits:[...L.initial]});
export const validate=s=>!!s&&Array.isArray(s.bits)&&s.bits.length===mirrors.length&&s.bits.every(x=>x===0||x===1);
export function trace(s){let x=-1,y=start,d=0,p=[],seen=new Set();const ds=[[1,0],[0,1],[-1,0],[0,-1]];while(true){x+=ds[d][0];y+=ds[d][1];if(x<0||x>=w||y<0||y>=h)return {path:p,exit:[x,y],loop:false};let k=y*w+x,key=k+':'+d;if(seen.has(key))return {path:p,exit:[x,y],loop:true};seen.add(key);p.push(k);let i=mirrors.indexOf(k);if(i>=0)d=(s.bits[i]===0?[3,2,1,0]:[1,0,3,2])[d];}}
export function won(s){if(!validate(s))return false;let t=trace(s);return !t.loop&&t.exit[0]===exit[0]&&t.exit[1]===exit[1]&&sensors.every(x=>t.path.includes(x));}
export function act(s,a){if(!a||typeof a!=='object')return {ok:false,message:'حركة غير صالحة.'};if(!validate(s)||won(s))return {ok:false,message:'انتهت المحاولة.'};let i=mirrors.indexOf(a.cell);if(i<0)return {ok:false,message:'المس مرايا الضوء فقط.'};let bits=[...s.bits];bits[i]=1-bits[i];return {ok:true,state:{bits}};}
export const hint=(s,n=0)=>n===0?'تتبّع اتجاه الضوء من المدخل. المرآة / تحول اتجاهه بزاوية قائمة.':n===1?'ابدأ من مخرج السجل واعكس المسار ذهنيًا، ثم صِل الحساسات الثلاثة.':'لا يكفي بلوغ السجل: يجب إضاءة كل الحساسات وإغلاق مسار التسريب.';
