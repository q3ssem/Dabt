export const N=6,water=17,traces=[[14,15],[20,21],[11,17]],types=['bounce','orbit','pond'];
const D=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]],ok=p=>Number.isInteger(p)&&p>=0&&p<36;
export function candidates([a,b]){const out=new Map(),add=(type,s)=>{if(s[0]===a&&s[1]===b)out.set([type,...s].join(','),{type,seq:s});};for(let [dx,dy] of D){let x=a%6,y=Math.floor(a/6),s=[a];for(let k=0;k<3;k++){if(x+dx<0||x+dx>=6)dx=-dx;if(y+dy<0||y+dy>=6)dy=-dy;x+=dx;y+=dy;s.push(y*6+x);}add('bounce',s);}for(let x=1;x<5;x++)for(let y=1;y<5;y++)for(let i=0;i<8;i++)for(let d of [-1,1])add('orbit',Array.from({length:4},(_,k)=>{let [dx,dy]=D[(i+k*d+8)%8];return (y+dy)*6+x+dx;}));let x=a%6,y=Math.floor(a/6),s=[a];for(let k=0;k<3;k++){if(x!==5)x+=Math.sign(5-x);else if(y!==2)y+=Math.sign(2-y);s.push(y*6+x);}add('pond',s);return [...out.values()];}
export const bank=traces.map(candidates),end=c=>c.seq[3];
export function prove(){let distinct=0,sameRow=0,solutions=[];for(const a of bank[0])for(const b of bank[1])for(const c of bank[2]){if(new Set([a.type,b.type,c.type]).size!==3)continue;distinct++;if(Math.floor(end(a)/6)!==Math.floor(end(b)/6))continue;sameRow++;if(end(a)%6!==end(c)%6||new Set([end(a),end(b),end(c)]).size!==3)continue;solutions.push([a,b,c]);}return {candidateCounts:bank.map(b=>b.length),distinct,sameRow,solutions};}
const key='pz_agiant:D8_R01',init=()=>({active:0,entries:Array.from({length:3},()=>({type:null,cell:null})),confirmed:false});
export function createEngine(){let s=init();const solved=()=>s.confirmed;const matches=()=>prove().solutions.some(sol=>sol.every((v,i)=>v.type===s.entries[i].type&&end(v)===s.entries[i].cell));const snap=()=>structuredClone(s);function dispatch(a){if(!a||typeof a!=='object')return {ok:false,error:'أمر غير صالح'};if(a.type==='reset'){s=init();return {ok:true};}if(s.confirmed)return {ok:false,error:'اكتمل التحقيق'};if(a.type==='active'&&Number.isInteger(a.i)&&a.i>=0&&a.i<3)s.active=a.i;else if(a.type==='habit'&&types.includes(a.value))s.entries[s.active].type=a.value;else if(a.type==='cell'&&ok(a.value))s.entries[s.active].cell=a.value;else if(a.type==='check'){if(!matches())return {ok:false,error:'التوقعات لا تحقق الشواهد كلها. راجع العادات والصف والعمود.'};s.confirmed=true;}else return {ok:false,error:'أمر غير صالح'};return {ok:true};}function restore(r){s=init();if(r?.key!==key||!Array.isArray(r.entries)||r.entries.length!==3||!Number.isInteger(r.active)||r.active<0||r.active>2||typeof r.confirmed!=='boolean')return false;for(const e of r.entries)if(!e||!(e.type===null||types.includes(e.type))||!(e.cell===null||ok(e.cell)))return false;s={active:r.active,entries:r.entries.map(e=>({type:e.type,cell:e.cell})),confirmed:false};if(r.confirmed){if(!matches()){s=init();return false;}s.confirmed=true;}return true;}function hint(stage=1){
  if(s.confirmed)return 'اكتمل التحقيق.';
  const entries=s.entries;
  if(stage===1){
    if(entries.some(e=>!e.type))return 'الأثران لا يكفيان وحدهما؛ افحص أكثر من عادة لكل لون.';
    if(new Set(entries.map(e=>e.type)).size<3)return 'لكل عملاق عادة مختلفة؛ راجع العادة المكررة.';
    if(entries.some(e=>e.cell===null))return 'احسب حركتين من الأثر الثاني لكل فرضية.';
    return 'تحقق أولاً من علاقات الصف والعمود، ثم من مسار كل عملاق.';
  }
  if(stage===2)return 'ابدأ بالعملاق ج. في العمود نفسه أثران متتاليان؛ قارن الارتداد والدوران والتوجه للماء، ثم قارن عمود النهاية مع أ.';
  for(const [i,entry] of entries.entries()){
    const options=bank[i].filter(candidate=>candidate.type===entry.type);
    if(entry.type&&options.length===0)return 'عادة العملاق '+['أ','ب','ج'][i]+' لا تولد الأثرين بالترتيب المرسوم.';
    if(entry.type&&entry.cell!==null&&!options.some(candidate=>end(candidate)===entry.cell))
      return 'نهاية العملاق '+['أ','ب','ج'][i]+' ليست على مسار عادته بعد حركتين من الأثر الثاني.';
  }
  return 'ابدأ من النهاية: جرّب مواضع ج الممكنة واستبعد أي موضع لا يشاركه أ في العمود وب في الصف المطلوب لأ.';
}
return {snapshot:snap,dispatch,restore,serialize:()=>({key,...snap()}),hint,isSolved:solved};}
