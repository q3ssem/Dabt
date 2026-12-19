// W02, P19–P35. Only transform individual decorative layers in the puzzle root.
// The host owns the once-only confirmed-win transition, result, sound and cancellation.
const move = (selector,frames,duration,delay=0,all=false)=>({selector,frames,duration,delay,all});
const t=(...v)=>v.map(translate=>({translate}));
const r=(...v)=>v.map(rotate=>({rotate}));
const s=(...v)=>v.map(scale=>({scale}));
const o=(...v)=>v.map(opacity=>({opacity}));
const cue=(label,...tracks)=>({label,tracks});
export const cues={
 pz_door:cue('يدور المفتاح ويكشف الباب المختار عن الكنز',move('.doors .key-layer',r('0deg','-15deg','30deg','0deg'),680),move('.door.active img:first-child',s('.96','1.04','1'),850,610)),
 pz_lights:cue('تخفت صفوف المصابيح بعد انطفاء آخر مصباح',move('.lights .lamp:not(.stone):nth-child(odd) img:nth-child(2)',o(1,.62,1),760,70,true),move('.lights .lamp:not(.stone):nth-child(even) img:nth-child(2)',o(1,.65,1),760,400,true)),
 pz_untangle:cue('تستقر حبال الشبكة بعد زوال التقاطعات',move('.rope-board svg .art-rope',o(.65,1),650,160,true),move('.rope-board .ring img',s('1','1.1','1'),670,630,true)),
 pz_stroke:cue('يبرز المسار المكتمل ثم تستقر نقطة النهاية',move('.stroke .painted-edge',o(.5,1),790,60,true),move('.stroke .node.current',s('1','1.19','1'),700,760)),
 pz_binary:cue('تتعاقب الشموس ثم الأقمار تأكيدًا لاتزان اللوحة',move('.binary .sprite[data-v="0"]',s('1','1.09','1'),750,10,true),move('.binary .sprite[data-v="1"]',s('1','1.09','1'),750,610,true)),
 pz_ice:cue('ينهي البطريق انزلاقه ويحيّي عند البيت',move('.lake .piece',t('0 0','0 -11%','0 0'),640,710),move('.lake .house',s('1','1.08','1'),650,1040)),
 pz_tpath:cue('يظهر صندوق الغنيمة في نهاية الطريق المرسوم',move('.cell img.treasure:not([style*="display: none"])',[{translate:'0 12%',opacity:.15},{translate:'0 -3%',opacity:1},{translate:'0 0',opacity:1}],1050,230)),
 pz_xreef:cue('يكمل القارب انسيابه ثم يتمايل ويرسو في الخليج',move('#boat',r('0deg','-6deg','3deg','0deg'),700,720),move('.reef .cove',s('1','1.08','1'),700,1030)),
 pz_xbridge:cue('تستقر ألواح الجسر ويثبت مؤشر العبور على الضفة',move('.bridge-track .span img',t('0 0','0 4%','0 0'),560,20,true),move('.bridge-track .position',t('0 0','0 -18%','0 0'),650,670)),
 pz_xcave:cue('تتوهج المشاعل ويظهر ممر الكهف المفتوح',move('.torch-wrap .flame',s('1','1.12','1'),680,20,true),move('.cave-scene .door',o(.6,1),840,560)),
 pz_xloot:cue('تستقر حصة القبطان ثم حصة البحّار بالتساوي',move('.bag.captain .sack',t('0 0','0 -7%','0 0'),690,60,true),move('.bag.sailor .sack',t('0 0','0 -7%','0 0'),690,660,true)),
 pz_tdig:cue('يرتفع الكنز المكتشف من صينية الحفر',move('#tray .reward',[{translate:'0 15%',scale:'.82',opacity:.4},{translate:'0 -3%',scale:'1.05',opacity:1},{translate:'0 0',scale:'1',opacity:1}],1050,290)),
 pz_xlock:cue('تكتمل حركة المزلاج الأصلية ثم يظهر الصندوق المفتوح',move('#chestimg',s('1','1.035','1'),950,500)),
 pz_ytide:cue('تستقر قدما المستكشف على الشاطئ بعد آخر قفزة',move('.player',t('0 0','0 -13%','0 1%','0 0'),810,670)),
 pz_plock:cue('تستقر الأقفال تباعًا وتنكشف البوابة خلفها',move('.hanging-lock:nth-of-type(odd)',r('0deg','-5deg','2deg','0deg'),650,50,true),move('.hanging-lock:nth-of-type(even)',r('0deg','4deg','-2deg','0deg'),650,270,true),move('.locks .gate-art',o(.72,1),750,800)),
 pz_pboss1:cue('يتأرجح جرس الحارس عند الدقة الصحيحة ثم يستقر مفتاح الباب',move('.clock img[src$="/bell.png"]',r('0deg','-10deg','8deg','-3deg','0deg'),750,80),move('.door.selected .selected-key',r('0deg','24deg','0deg'),660,780)),
 pz_plib:cue('تستوي شرائط اليوميات في ترتيبها النهائي',move('.strips .strip:nth-child(odd)',t('0 0','2px -2px','0 0'),680,50,true),move('.strips .strip:nth-child(even)',t('0 0','-2px -2px','0 0'),680,540,true)),
};
