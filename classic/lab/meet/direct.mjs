// إخراج «موعد عند الشق»: لكل فصل حواران [قبل، بعد]. كل واحد منهما في عالمه وبينهما الشق، ويضيق الشق كلما لانا. acts: قبل أي سطر يقع الفعل.
const LAB = ['place_warm_back', 'place_lab_back'];
/** لوحات جمناي وموضع الرأسين في كل لوحة. gap ما بين ارتفاعين يختفي فيه الشق خلف ما في الوسط */
const PAINT = {
  m1b: { id: 'm1b', gap: [.485, .712], L: { x: .3789, y: .4474, s: .393, r: .8878, flip: 0, tint: [1, .983, .954] }, F: { x: .6385, y: .3769, s: .4255, r: -.3717, flip: 1, tint: [.994, .982, .956] } },
  m2b: { id: 'm2b', gap: [1.2, 1.3], L: { x: 0.2699, y: 0.3001, s: 0.4096, r: 0.3484, flip: 0, tint: [0.992, 0.964, 0.919] }, F: { x: 0.7299, y: 0.2951, s: 0.43, r: -0.3492, flip: 1, tint: [1.0, 0.976, 0.939] } },
  m3b: { id: 'm3b', gap: [.487, .612], L: { x: 0.2599, y: 0.2803, s: 0.3698, r: 0.0348, flip: 0, tint: [0.993, 0.984, 0.981] }, F: { x: 0.7399, y: 0.2853, s: 0.387, r: 0.0342, flip: 1, tint: [0.998, 0.985, 0.977] } },
  m4a: { id: 'm4a', gap: [1.2, 1.3], wob: .4, L: { x: 0.25, y: 0.2902, s: 0.3697, r: 0.2268, flip: 0, tint: [1.006, 0.971, 0.921] }, F: { x: 0.76, y: 0.2803, s: 0.3869, r: -0.2268, flip: 1, tint: [1.002, 0.973, 0.927] } },
  m5b: { id: 'm5b', gap: [1.2, 1.3], wob: .7, L: { x: 0.2701, y: 0.2658, s: 0.3607, r: 0.0688, flip: 0, tint: [0.998, 0.99, 0.97] }, F: { x: 0.6632, y: 0.442, s: 0.3657, r: -0.4884, flip: 1, tint: [1.003, 0.984, 0.962] } },
  m6a: { id: 'm6a', gap: [1.2, 1.3], wob: .35, L: { x: 0.25, y: 0.2851, s: 0.3697, r: 0.1047, flip: 0, tint: [0.993, 0.977, 0.954] }, F: { x: 0.76, y: 0.2701, s: 0.3873, r: -0.0706, flip: 1, tint: [0.985, 0.971, 0.95] } },
  m8b: { id: 'm8b', gap: [.108, 1.2], wob: .4, L: { x: 0.29, y: 0.29, s: 0.3698, r: 0.1211, flip: 0, tint: [0.978, 0.94, 0.897] }, F: { x: 0.71, y: 0.2801, s: 0.3871, r: -0.1222, flip: 1, tint: [0.974, 0.924, 0.866] } },
  m10a: { id: 'm10a', gap: [1.2, 1.3], wob: .35, L: { x: 0.2429, y: 0.278, s: 0.2717, r: 0.4263, flip: 0, tint: [0.988, 0.961, 0.936] }, F: { x: 0.8036, y: 0.4076, s: 0.292, r: -0.3283, flip: 1, tint: [0.97, 0.951, 0.941] } }
};
export const DIRECT = [
  [{ wide: 'scene_1', acts: { 4: ['drag', 'chest', 'F', 'L', 'ادفع الصندوق نحوها'] } }, { paint: PAINT.m1b, acts: { 1: ['rub', 'scratch', 'امسح الغبار عن الخدش'] } }],
  [{ wide: 'scene_2', acts: { 4: ['knock', 'door', 3, 'اطرق الباب ثلاث طرقات'] } }, { paint: PAINT.m2b, acts: { 1: ['drag', 'flower', 'L', [-56, .37], 'ضع الزهرة'] } }],
  [{ wide: 'scene_tape', reel: 1, acts: { 3: ['turn', 'reel', .9, 'أدر البكرة ليعود اللحن'] } }, { paint: PAINT.m3b, acts: { 1: ['knock', 'reel', 2, 'انقر نغمتين قصيرتين'] } }],
  [{ paint: PAINT.m4a, acts: { 1: ['turn', 'mirror', .5, 'أدر المرآة نحو يمينه'] } }, { wide: 'scene_3', acts: { 1: ['drag', 'photoR', 'F', 'C', 'قرّب النصفين'] } }],
  [{ wide: 'scene_letters', acts: { 3: ['slide', 'paper', 'اطوِ الورقة'] } }, { paint: PAINT.m5b, acts: { 0: ['rub', 'paper', 'امسح السطر ليُقرأ'] } }],
  [{ paint: PAINT.m6a, acts: { 2: ['slide', 'book', 'افتح الصفحة المثنية'] } }, { wide: 'scene_4', acts: { 5: ['drag', 'book', 'L', 'F', 'أعد إليه دفتره'] } }],
  [{ wide: 'scene_clocks', acts: { 1: ['turn', 'clock', .5, 'حرّك العقرب'] } }, { wide: 'scene_clocks', acts: { 6: ['hold', 'candle', 'أطفئ الشمعة'] } }],
  [{ wide: 'scene_dark', dark: 1, acts: { 1: ['seek', 'F', 'ابحث عنه بالضوء'] } }, { paint: PAINT.m8b, dark: .8, tone: [.78, .8, .84], acts: { 6: ['seek', 'L', 'ابحث عن يدها بالضوء'] } }],
  [{ wide: 'scene_5', acts: { 1: ['drag', 'thread', 'L', 'F', 'مُدّ الخيط إليه'] } }, { wide: 'scene_5', acts: { 4: ['hands', 'افتح كفّه لها'] } }],
  [{ paint: PAINT.m10a, acts: { 5: ['slide', 'tape', 'اسحب الشريط من تحت الكرسي'] } }, { wide: 'scene_room', acts: { 1: ['drag', 'chest', 'F', 'D', 'أعد الصندوق إلى أثره'] } }],
  [{ place: LAB, acts: { 5: ['drag', 'photoL', 'L', 'F', 'أعطه القطعة'] } }, { wide: 'scene_6', acts: { 3: ['knock', 'camera', 1, 'اضغط الغالق'] } }],
  [{ wide: 'scene_7', weather: 'fall', acts: { 5: ['drag', 'chest', 'F', [150, .66], 'اترك الصندوق'] } }, { weather: 'fall', merge: 1, finale: 'scene_end', tail: 3, acts: { 2: ['hands', 'ضع يده في يدها'], 7: ['turn', 'clock', .25, 'دع العقرب يتحرّك'] } }]
].map(p => p.map(d => ({ split: 1, ...d })));
