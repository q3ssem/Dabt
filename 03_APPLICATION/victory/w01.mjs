// W01. Only the host's freshly committed win runs these DOM-only accents.
// Animate existing art; never dispatch a move, write a save, or play preview audio.
const track=(selector,frames,duration=1200,all=false,delay=0)=>({selector,frames,duration,all,delay});
const light=(selector,all=false,delay=0)=>track(selector,[{filter:'brightness(1)'},{filter:'brightness(1.26)',offset:.48},{filter:'brightness(1)'}],1160,all,delay);
const settle=(selector,all=false)=>track(selector,[{translate:'0 0'},{translate:'0 -4px',offset:.36},{translate:'0 1px',offset:.72},{translate:'0 0'}],920,all);
const cuespec=(label,...tracks)=>({label,tracks});
export const cues={
 pz_acity:cuespec('عودة الضوء إلى كائنات المدينة',light('.city-node[data-predicted="lit"] .state-art',true)),
 pz_pmaze:cuespec('وصول الرحالة إلى باب المتاهة',settle('.cell.current .traveler'),light('.maze-goal')),
 pz_yhold:cuespec('انكشاف فتحة النجاة بعد عبور السفينة',light('.cell.current img[src*="hatch"]'),track('.cell.crest',[{opacity:1},{opacity:.57},{opacity:1}],1080,true)),
 pz_pclock:cuespec('رنين أجراس البرج بعد اتساق الساعات',track('.bell',[{rotate:'0deg'},{rotate:'7deg'},{rotate:'-5deg'},{rotate:'2deg'},{rotate:'0deg'}],1240,true)),
 pz_rid:cuespec('ظهور الفاكهة الصحيحة على الصناديق',settle('.crates .fruit-pair',true)),
 pz_river:{...cuespec('رسو القارب ونزول الرفاق إلى الضفة',light('.raft .hull',false,940)),
  runFx({root}){
   // The winning sail has ALREADY been accepted, saved, and animated by R11.
   // Retiming that same final trip avoids drawing a second boat or cancelling the
   // driver's finished promise, which owns the real 520ms disembark of the passengers.
   const raft=root.querySelector('.raft[data-travel="true"]');
   if(!raft)return;
   for(const el of [raft,raft.querySelector('.wake')]){
    for(const a of el?.getAnimations?.()??[]){
     const fx=a.effect, frames=fx?.getKeyframes?.()??[];
     if(fx?.target!==el || !frames.some(k=>k.transform))continue;
     const left=Number(fx.getComputedTiming().endTime)-Number(a.currentTime??0);
     if(!Number.isFinite(left)||left<=0||a.playbackRate<=0)continue;
     const speed=Math.max(a.playbackRate,left/1230);
     if(speed>a.playbackRate){if(a.updatePlaybackRate)a.updatePlaybackRate(speed);else a.playbackRate=speed;}
    }
   }
  }
 },
 pz_rush:cuespec('خروج الحمراء من الموقف عبر البوابة',
  track('.car.escaped[data-car="0"]',[
   {visibility:'visible',translate:'0 0',opacity:1},
   {visibility:'visible',translate:'8% 0',opacity:1,offset:.18},
   {visibility:'visible',translate:'70% 0',opacity:1,offset:.55},
   {visibility:'visible',translate:'126% 0',opacity:0,offset:.89},
   {visibility:'hidden',translate:'126% 0',opacity:0}],1370),
  track('.laurelR10.show',[{opacity:0},{opacity:0,offset:.54},{opacity:1}],1510)),
 pz_lock:cuespec('ارتفاع جسم القفل بعد انفتاحه',settle('.lockart'),light('.code')),
 pz_pipe:cuespec('اندفاع الماء داخل القنوات المتصلة',light('.af-cell.is-powered .af-layer-water',true)),
 pz_grid:cuespec('اكتمال شبكة العلاقات',light('.logic button[data-i] img',true)),
 pz_scale:cuespec('استقرار كفتي الميزان بعد التعرف على القطعة',track('.beam',[{rotate:'0deg'},{rotate:'1.5deg'},{rotate:'-1deg'},{rotate:'0deg'}],1040),light('.load-object',true)),
 pz_laser:cuespec('النبضة الأخيرة عبر مسار الليزر',light('.screen .beam',true),settle('.r10-seal')),
 pz_sudo:cuespec('ثبات رموز السودوكو المكتملة',light('[data-cell]:not(.fixed) img',true)),
 pz_flow:cuespec('إضاءة مجاري الألوان عند اتصال الأختام',track('.route-light',[{opacity:.45},{opacity:1,offset:.6},{opacity:.72}],1230,true)),
 pz_tan:cuespec('التحام قطع الفسيفساء في الصورة النهائية',track('button.region img[src*="ceramic_"]',[{scale:'1'},{scale:'.95',offset:.28},{scale:'1'}],1110,true)),
 pz_tent:cuespec('استقرار خيام المخيم بين الأشجار',track('.tent-grid [aria-pressed="true"] img',[{scale:'1 1'},{scale:'1.05 .92',offset:.3},{scale:'.99 1.04',offset:.64},{scale:'1 1'}],1090,true))
};
