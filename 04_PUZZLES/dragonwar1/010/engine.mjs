export const config={n:8,start:56,goal:7,relays:[54,25],mod:4,phase:1,routes:[[5,6,7,6,5,4,3,2,1,0,1,2,3,4],[42,41,40,41,42,43,44,45,46,47,46,45,44,43],[32,24,16,8,0,8,16,24,32,40,48,56,48,40],[15,7,15,23,31,39,47,55,63,55,47,39,31,23],[52,60,52,44,36,28,20,12,4,12,20,28,36,44],[51,52,53,45,37,36,35,43],[14,22,21,20,12,4,5,6]]};
export const at=t=>config.routes.map(r=>r[t%r.length]); const dist=(a,b)=>Math.abs(a%8-b%8)+Math.abs(Math.floor(a/8)-Math.floor(b/8));
export function next(s,to){let {pos,turn,stage}=s;const c=config;if(!Number.isInteger(to)||to<0||to>=64||dist(pos,to)>1)return {error:'المس خانة مجاورة أو انتظر في مكانك.'};const now=at(turn),after=at(turn+1);if(after.includes(to)||now.some((v,i)=>v===to&&after[i]===pos))return {error:'خطر: يتقاطع مسارك مع عملاق في هذه الخطوة.'};if(to===c.relays[1]&&stage===0)return {error:'مرّ أولاً بموضع الإشارة الأولى.'};if(to===c.relays[stage])stage++;if(to===c.goal&&(stage!==2||(turn+1)%c.mod!==c.phase))return {error:stage!==2?'الممر مغلق حتى تجمع الإشارتين.':'الممر يفتح عند النبضة الأولى فقط.'};return {pos:to,turn:turn+1,stage};}
export function solve(s={pos:56,turn:0,stage:0}){const q=[[s,[]]],seen=new Set([`${s.pos}:${s.turn%56}:${s.stage}`]);let states=0;for(let i=0;i<q.length;i++){let [v,p]=q[i];states++;if(v.pos===config.goal)return {path:p,states};for(const to of [v.pos,v.pos-8,v.pos+8,v.pos-1,v.pos+1]){let w=next(v,to);if(w.error)continue;let k=`${w.pos}:${w.turn%56}:${w.stage}`;if(seen.has(k))continue;seen.add(k);q.push([w,[...p,to]]);}}return {path:null,states};}
const key='pz_aherd:D8_R01';export const EXPERT_LIMIT=25;
export function createEngine(){let mode='classic',stack=[{pos:56,turn:0,stage:0}];const state=()=>stack.at(-1),solved=()=>state().pos===7;function dispatch(a){if(!a||typeof a!=='object')return {ok:false,error:'أمر غير صالح'};if(a.type==='reset'){mode='classic';stack=stack.slice(0,1);return {ok:true};}if(a.type==='challenge'){if(stack.length!==1||!['classic','expert'].includes(a.mode))return {ok:false,error:'اختر التحدي قبل أول حركة.'};mode=a.mode;return {ok:true};}if(a.type==='undo'){if(stack.length>1)stack.pop();return {ok:true};}if(solved())return {ok:false,error:'اكتمل العبور.'};if(a.type!=='move')return {ok:false,error:'أمر غير صالح'};if(mode==='expert'&&state().turn>=EXPERT_LIMIT)return {ok:false,error:'نفدت الخطوات؛ تراجع وأعد التخطيط.'};if(stack.length>10000)return {ok:false,error:'تراجع أو أعد المحاولة قبل مواصلة اللعب.'};let n=next(state(),a.to);if(n.error)return {ok:false,error:n.error};stack.push(n);return {ok:true};}function restore(r){stack=stack.slice(0,1);mode='classic';if(r?.key!==key||!Array.isArray(r.actions)||r.actions.length>10000||r.mode!==undefined&&r.mode!=='expert')return false;mode=r.mode??'classic';for(const to of r.actions)if(!dispatch({type:'move',to}).ok){stack=stack.slice(0,1);mode='classic';return false;}return true;}function hint(stage=1){
  const s=state();
  const p=solve(s).path;
  if(!p)return 'لا يوجد عبور من هذا الوضع؛ تراجع خطوة.';
  if(!p.length)return 'اكتمل العبور.';
  if(mode==='expert'&&p.length>EXPERT_LIMIT-s.turn)return 'الطريق الآمن يحتاج خطوات أكثر مما بقي؛ تراجع إلى نقطة قرار سابقة.';
  if(stage>=3){
    if(p[0]===s.pos)return 'المس رواء للانتظار خطوة هنا؛ ثم افحص مسارات القطيع من جديد.';
    const [r,c]=[Math.floor(p[0]/8)+1,p[0]%8+1];
    return 'جرّب الخانة المجاورة في الصف '+r+' والعمود '+c+' من اليسار.';
  }
  if(stage===2){
    const target=s.stage===0?'الإشارة ١':s.stage===1?'الإشارة ٢':'المخرج';
    return 'هدفك الآن '+target+'. افحص علامات الخطوتين وتبادل المواضع قبل اختيار أقرب جار؛ قد يفتح الانتظار ممرًا.';
  }
  if(s.stage===0)return 'اتجه إلى الإشارة ١. قارن حركة القطيع خلال الخطوتين التاليتين قبل اختيار الطريق.';
  if(s.stage===1)return 'الإشارة ٢ هي الوجهة الآن؛ قد يكون الالتفاف أو الانتظار أكثر أمانًا من التقدم.';
  return 'الوصول يحتاج نبضة ١. احسب عدد الخطوات المتبقية، وغيّر التوقيت في خانة آمنة.';
}
return {dispatch,restore,serialize:()=>({key,actions:stack.slice(1).map(s=>s.pos),...(mode==='expert'?{mode}:{})}),snapshot:()=>({...state(),solved:solved(),giants:at(state().turn),future:at(state().turn+1),canUndo:stack.length>1,...(mode==='expert'?{mode,budget:EXPERT_LIMIT}:{})}),hint,isSolved:solved};}
