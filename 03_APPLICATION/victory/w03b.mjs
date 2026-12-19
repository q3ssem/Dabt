// Geometry is relative to the authored element. Never synthesize notes or dispatch moves.
const t=(selector,frames,duration,delay=0,all=false)=>({selector,frames,duration,delay,all});
const scale=(...values)=>values.map(scale=>({scale:String(scale)}));
const drift=(...values)=>values.map(translate=>({translate}));
export const cues={
  pz_aswarm:{label:'ينكشف الذهب بعد انحسار الرمل',tracks:[
    t('.digcell.gold.exposed .mark',scale(1,1.21,1.06,1),1260,100,true)
  ]},
  pz_aecho:{label:'نبضة مرئية من موضع المصدر إلى أبواق المستمعين',tracks:[
    t('.echo-cell.selected .wave',[{opacity:0,scale:'.25'},{opacity:.85,scale:'.82'},{opacity:0,scale:'1.8'}],950),
    t('.listeners img',drift('0 0','0 -3px','0 0'),680,700,true)
  ]},
  pz_avsong:{label:'نغمات الأغنية المسترجعة ترتفع بالتتابع',tracks:[
    ...Array.from({length:10},(_,i)=>t('.melody:last-child .pitch > span:nth-child('+(i+1)+')',drift('0 0','0 -5px','0 0'),480,90*i))
  ]},
  pz_agiant:{label:'تطبع القدمان أثر العملاق بالتتابع',tracks:[
    t('.foot-pair:not([style*="none"]) .foot.left',scale(1,.85,1.08,1),680,80,true),
    t('.foot-pair:not([style*="none"]) .foot.right',scale(1,.85,1.08,1),680,540,true)
  ]},
  pz_aherd:{label:'تعبر القائدة حدّ الخروج بينما يبقى القطيع في مكانه',tracks:[
    t('.token.hero img',[{translate:'0 0',opacity:1},{translate:'0 -12%',opacity:1},{translate:'0 -95%',opacity:0}],1200,150),
    t('.cell[data-cell="7"] .relay-label',scale(1,1.15,1),720,470)
  ]},
  pz_abridge:{label:'تصل الومضة وتضيء منارة الوادي',tracks:[
    t('.node.goal',scale(1,1.12,1.02,1.08,1),1500,100)
  ]},
  pz_asilent:{label:'يهدأ سطح الماء بعد اكتمال المشاهد',tracks:[
    t('.watermark.scene',[{scale:'1',opacity:1},{scale:'1.025',opacity:.73},{scale:'1.012',opacity:.91},{scale:'1',opacity:1}],1470,80)
  ]},
  pz_asong:{label:'القطيع المختار يسبح في قوس قصير',tracks:[
    t('.chosen-herd :is(.sprite,img,.pod-art)',[{translate:'0 0',rotate:'0deg'},{translate:'-5px -3px',rotate:'-2deg'},{translate:'-10px 0',rotate:'1deg'},{translate:'0 0',rotate:'0deg'}],1460,70)
  ]}
};
