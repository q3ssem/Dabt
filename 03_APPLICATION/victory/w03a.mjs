// R02: scoped to the active puzzle view; each track adds independent CSS
// properties without replacing the layout transform or the solved state.
const track=(selector,frames,duration,delay=0,all=false)=>({selector,frames,duration,delay,all});
const settle=(selector,delay=0)=>track(selector,[{translate:'0 -3px'},{translate:'0 1px'},{translate:'0 0'}],530,delay);
const breathe=(selector,delay=0,all=false)=>track(selector,[{scale:'1'},{scale:'1.06'},{scale:'1'}],720,delay,all);
export const cues={
  pz_parm:{label:'تستقر قطع الأثر في مواضعها ثم يلمع مرساها',tracks:[
    track('.board .cell .ceramic',[{scale:'.92'},{scale:'1.03'},{scale:'1'}],570,0,true),breathe('.board .anchor',570)]},
  pz_pjail:{label:'تثبت الشهادات في خط الأحداث ثم يبرز الشاهد المتهم',tracks:[
    settle('.timeline [data-slot]:first-child img'),settle('.timeline [data-slot]:last-child img',230),breathe('.witnesses .accused img',600)]},
  pz_pobs:{label:'تظهر مطابقة خريطتي النجوم حين يثبت الرسم الذهبي فوق الأزرق',tracks:[
    track('.gold-layer',[{opacity:'.30'},{opacity:'.88'},{opacity:'.58'},{opacity:'1'}],1220)]},
  pz_peng:{label:'تهدأ عقارب الساعات معًا عند توافق توقيتها',tracks:[
    track('.dialFace .hand',[{rotate:'-5deg'},{rotate:'1.5deg'},{rotate:'0deg'}],900,0,true)]},
  pz_pvalve:{label:'تتموّج المياه داخل الخزانات ثم يستقر الضغط',tracks:[
    track('.ab-tank-water-fill',[{translate:'0 0'},{translate:'0 -2px'},{translate:'0 1px'},{translate:'0 0'}],850,0,true),breathe('[data-result="ok"]',780)]},
  pz_plast:{label:'تنتظم بطاقات الأحداث بالترتيب ويُكشف صاحب الشهادة الكاذبة',tracks:[
    ...Array.from({length:5},(_,i)=>settle('.timeline [data-swap="'+i+'"]',i*115)),breathe('.witnesses [data-liar][aria-pressed="true"]',880)]},
  pz_pdragon:{label:'تنتقل نبضة عبر سلسلة رموز التنين حتى الرمز الأخير',tracks:[
    breathe('.runes button:first-child img'),breathe('.runes button:nth-child(2) img',240),breathe('.runes button:last-child img',560)]},
  pz_phall:{label:'تتعاقب أختام الملوك على أقراص الرمز المفتوح',tracks:[
    ...Array.from({length:7},(_,i)=>track('.royal[data-dial="'+i+'"] .dial-art',[{rotate:'-4deg'},{rotate:'1deg'},{rotate:'0deg'}],490,i*115))]},
  pz_pheart:{label:'يتأرجح عارض الميزان بخفة ثم يستقر على الاتزان',tracks:[
    track('.balance-moving',[{rotate:'0deg'},{rotate:'-2.5deg'},{rotate:'1.2deg'},{rotate:'-.45deg'},{rotate:'0deg'}],1380)]},
  pz_aroot:{label:'يستقر ورد عند ضفة الوصول وتبرز علامة الضفة',tracks:[
    track('.traveller',[{translate:'0 0'},{translate:'0 -5px'},{translate:'0 0'}],630),breathe('.bank.top strong',520)]},
  pz_aring:{label:'تضيء الحلقات المطابقة ثم يظهر موضعها في الجذع',tracks:[
    track('#log .ring.mark',[{opacity:'.42'},{opacity:'1'}],830,0,true),breathe('#trunk-location svg',580)]},
  pz_ashade:{label:'ينجلي الظل قليلًا ويبرز موضع المدخل الصحيح',tracks:[
    track('.shadow-overlay',[{opacity:'.95'},{opacity:'.28'},{opacity:'1'}],1000),breathe('.shade-board .tile.selected',680)]}
};
