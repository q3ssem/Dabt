// Presentation only. Run with the final board mounted, after a genuine accepted win.
// Directions are small local movements; no positions, save fields, or audio are changed.
const t=(selector,frames,duration,delay=0,all=false)=>({selector,frames,duration,delay,all});
const lift=(y)=>[{translate:'0 0'},{translate:'0 '+y+'px',offset:.55},{translate:'0 0'}];
const glow=(peak)=>[{filter:'brightness(1)'},{filter:'brightness('+peak+')',offset:.55},{filter:'brightness(1)'}];
const swell=(peak)=>[{scale:'1'},{scale:String(peak),offset:.56},{scale:'1'}];
const sway=(deg)=>[{rotate:'0deg'},{rotate:deg+'deg',offset:.42},{rotate:(-deg*.45)+'deg',offset:.72},{rotate:'0deg'}];
const cue=(label,...tracks)=>({label,tracks});
export const cues={
 pz_pgarden:cue('تصل المياه إلى أزهار الحديقة',t('.fountain',glow(1.17),620),t('.flower',swell(1.085),760,570,true)),
 pz_aarch:cue('تستقر سفن السجل في ترتيبها',...Array.from({length:5},(_,i)=>t('.ledger-row:nth-last-child('+(5-i)+') .ship img',lift(-3),680,i*170)),t('.ledger-title img',sway(-3),650,950)),
 pz_aport:cue('يرسو المركب وتضيء منارة الميناء',t('.p38-boat',lift(-5),850),t('.p38-beacon',glow(1.35),880,600)),
 pz_acur:cue('تهدأ الدوامة وتستقر المراسي',t('.chart .whirl',sway(13),850),t('.dock .load',swell(1.075),780,680,true)),
 pz_ashell:cue('تتعاقب الأصداف بصرياً دون تغيير اللحن',...Array.from({length:6},(_,i)=>t('.slots [data-slot="'+i+'"] .shell',lift(-4),520,i*205))),
 pz_tmap:cue('تستقر علامة الحفر فوق موضع الكنز',t('.map-grid .dig-marker[src*="treasure_chest_reward"]',lift(-5),760),t('.map-grid .dig-marker[src*="treasure_chest_reward"]',glow(1.25),820,750)),
 pz_zcomp:cue('تستقر إبرة البوصلة عند التقاطع',t('.royal-needle',sway(8),850),t('.mapgrid .crossing, .bearing-plot .crossing',swell(1.12),780,670)),
 pz_zroute:cue('ترسو السفينة في آخر خلية من الطريق الآمن',t('.sea img[src$="/boat.webp"], .sea img[src$="ship.png"]',sway(-7),900),t('.sea img[src$="/boat.webp"], .sea img[src$="ship.png"]',lift(-3),850,680)),
 pz_zcur:cue('تضيء محطات المرجان بالترتيب بعد وصول القنديل',...Array.from({length:3},(_,i)=>t('.oceangrid .checkpoint[aria-label="محطة '+['١','٢','٣'][i]+'"]',glow(1.13),590,i*420))),
 pz_zcode:cue('ينكشف نص السجل سطراً بعد سطر',...Array.from({length:5},(_,i)=>t('.journal .cipherrow:nth-child('+(i+1)+')',glow(1.16),620,i*208))),
 pz_zharp:cue('تسكن أوتار القيثارة بعد الجملة الأخيرة',...Array.from({length:5},(_,i)=>t('.raster-strings img:nth-child('+(i+1)+')',sway(1.6),640,i*178))),
 pz_zshadow:cue('تضيء المصابيح التي كشفت ظلال الخندق',t('.lamp.active .lantern',glow(1.25),850,0,true),t('.lamp.active .halo',swell(1.15),850,570,true)),
 pz_znim:cue('ينحني التنين فوق أوعية اللعب',t('.dragon',sway(-5),1000),t('.pile .bowl',glow(1.12),720,690,true)),
 pz_zthrone:cue('تستقر الأدوات في العرش ثم يلمع المقعد',t('.socket .object',swell(1.065),640,0,true),t('#throne .chair',glow(1.19),930,580)),
 pz_pliar:cue('ينفتح الباب الذي أثبتته الأقوال',t('.door[aria-pressed="true"] .art',glow(1.22),870),t('.door[aria-pressed="true"] .art',swell(1.035),760,620)),
 pz_pmirror:cue('يعبر الضوء المرايا ويستقر على الجواهر',t('.board .beam',glow(1.26),850,0,true),t('.status-gem.lit',swell(1.12),790,680,true)),
 pz_pqueen:cue('يمر الضوء من محور المرآة إلى الجانب المطابق',t('.mirror-grid .axis',glow(1.3),700,0,true),t('.mirror-grid .tile[data-act="flip"] img',swell(1.055),780,650,true))
};
