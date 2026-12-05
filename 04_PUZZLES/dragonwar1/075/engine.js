export function createEngine(L){
 const clone=s=>structuredClone(s); const valid=i=>Number.isInteger(i)&&i>=0&&i<L.width*L.height;
 const neighbor=(a,b)=>Math.abs(a%L.width-b%L.width)+Math.abs(Math.floor(a/L.width)-Math.floor(b/L.width))===1;
const initial=()=>({p:L.start,key:false,gate:false,t:0});
 const won=s=>s.p===L.exit&&s.key&&s.gate;
 const flooded=(p,t)=>Math.floor(p/L.width)>=L.height-Math.floor(t/L.interval);
 function act(s,a){if(won(s)||!valid(a)||!neighbor(s.p,a))return {ok:false,msg:'اختر خانة مجاورة.'};
 if(L.walls.includes(a))return {ok:false,msg:'البرميل يسد الطريق.'};
 if(L.doors.includes(a)&&!s.gate)return {ok:false,msg:'الباب مغلق؛ ابحث عن الذراع.'};
 if(a===L.exit&&!(s.key&&s.gate))return {ok:false,msg:'المخرج يحتاج المفتاح وفتح الأبواب.'};
 if(flooded(a,s.t+1))return {ok:false,msg:'الماء سيغمر هذه الخانة عند الحركة.'};
 return {ok:true,state:{p:a,key:s.key||a===L.key,gate:s.gate||a===L.lever,t:s.t+1}};}
 const hint=s=>!s.key?'راقب موقع المفتاح ومسار العودة؛ الماء يصعد كل أربع حركات.':!s.gate?'قارن الممرات المؤدية إلى الذراع قبل غرق الصف التالي.':'لا يكفي الوصول إلى الباب؛ احسب الصفوف التي ستظل جافة.';
 return {initial,won,act,hint,flooded};
}