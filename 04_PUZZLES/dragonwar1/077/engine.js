export function createEngine(L){
 const clone=s=>structuredClone(s); const valid=i=>Number.isInteger(i)&&i>=0&&i<L.width*L.height;
 const neighbor=(a,b)=>Math.abs(a%L.width-b%L.width)+Math.abs(Math.floor(a/L.width)-Math.floor(b/L.width))===1;
const initial=()=>({p:L.start,t:0});
 const won=s=>Math.floor(s.p/L.width)===0;
 function rock(p,t){const row=Math.floor(p/L.width);if(row===0||row===L.height-1)return {safe:true,shore:true};const spec=L.rocks[p];if(!spec)return {safe:false,empty:true};const [period,phase]=spec;return {safe:!period||Math.floor((t+phase)/period)%2===0,remaining:period?period-(t+phase)%period:null};}
 function act(s,a){if(won(s)||!valid(a)||!(a===s.p||neighbor(s.p,a)))return {ok:false,msg:'اختر صخرة مجاورة أو المس موقعك للانتظار.'};if(!rock(a,s.t+1).safe)return {ok:false,msg:'الوجهة مغمورة في الدقة التالية؛ لم تمر الدقة.'};return {ok:true,state:{p:a,t:s.t+1}};}
 const hint=s=>rock(s.p,s.t).remaining?'احسب لحظة الانقلاب: لا تعتمد على لون الصخرة الآن فقط.':'استخدم المواضع الثابتة للانتظار حتى تتزامن الصخرتان التاليتان.';
 return {initial,won,act,hint,rock};
}