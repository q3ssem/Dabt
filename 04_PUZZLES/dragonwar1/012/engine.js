export function createEngine(l){
 const fixed=l.fixed,n=l.n,validBits=a=>Array.isArray(a)&&a.length===n&&a.every(v=>v===0||v===1)&&Object.entries(fixed).every(([i,v])=>a[i]===v);
 const rotations=Array.from({length:n},(_,k)=>Array.from({length:n},(_,i)=>l.reference[(i+k)%n])).filter(validBits);
 const same=(a,b)=>a.every((v,i)=>v===b[i]);const won=a=>rotations.some(r=>same(a,r));
 const initial=()=>({bits:l.initial.slice(),success:false});
 function restore(s){if(s?.schema!==1||!validBits(s.bits))return null;return {bits:s.bits.slice(),success:s.checked===true&&won(s.bits)}}
 function apply(s,a){const state={bits:s.bits.slice(),success:s.success};if(a.type==='reset')return {state:initial(),kind:'reset',message:'بدأت محاولة جديدة.'};if(a.type==='hint')return {state,kind:'hint',message:'ابدأ من الفتحات المثبتة. قارن أطوال مجموعات الضوء والظلام بين كل فتحتين، ولا تعتمد على العدد الكلي.'};if(s.success)return {state,kind:'success',message:'وصلت الإشارة إلى السفن.'};if(a.type==='toggle'&&Number.isInteger(a.index)&&a.index>=0&&a.index<n&&!(a.index in fixed)){state.bits[a.index]^=1;return {state,kind:'interact',message:'تغيرت الإشارة التجريبية.'}}if(a.type==='check'){state.success=won(state.bits);return {state,kind:state.success?'success':'error',message:state.success?'وصلت الإشارة الصحيحة إلى السفن.':'الإشارة لا تطابق تسلسل الومضات. راجع اتجاه القراءة والمجموعات.'}}return {state,kind:'error',message:'هذه الفتحة ثابتة.'}}
 return {id:'pz_alight',initial,restore,serialize:s=>({schema:1,checked:s.success===true,bits:s.bits.slice()}),apply,won,solutions:()=>rotations.map(r=>r.slice())};
}
