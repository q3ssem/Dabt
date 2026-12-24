// إخراج «قبل الموعد»: لكل فصل أربعة حوارات [قبل، بين الأول والثاني، بين الثاني والثالث، بعد]. مكان واحد يجمعهما، ثم يبتعدان في الفصل الخامس، ثم ينشق البيت.
const RAIN = { place: ['place_street_back'], weather: 'rain', tone: [.92, .95, 1], rim: 1, wind: 1.8, near: 24 }, HOME = { place: ['place_newhome_back'] }, KITCHEN = { place: ['place_kitchen_back'] }, DARK = { ...KITCHEN, dark: 1, tone: [.8, .86, 1] }, EVE = { ...KITCHEN, weather: 'steam' }, COLD = { place: ['place_apart_a_back', 'place_apart_b_back'], back: 1, split: 1, glow: 0 }, CRACK = { place: ['place_threshold_back'], weather: 'fall', tone: [1, .93, .93] };
/** لوحات جمناي وموضع الرأسين فيها. dry: [من، إلى، تحت] مكان لا يصله المطر المتحرك */
const PAINT = {
  b1a: { id: 'b1a', dry: [.06, .6, .19], L: { x: 0.29, y: 0.425, s: 0.3697, r: -0.2449, flip: 0, tint: [0.988, 0.96, 0.931] }, F: { x: 0.7, y: 0.2851, s: 0.3868, r: -0.3493, flip: 1, tint: [0.978, 0.934, 0.886] } }
};
const D = [
  [{ weather: 'rain', paint: PAINT.b1a, acts: { 3: ['drag', 'cloth', [30, .66], [-8, .5], 'ارفع القماش من الماء'] } }, { ...RAIN, umbrella: 1, acts: { 2: ['knock', 'umbrella', 2, 'خطوتان معًا'] } }, { ...RAIN, umbrella: 1, wind: 3, acts: { 1: ['hold', 'umbrella', 'ثبّت المظلّة في الريح'] } }, { ...RAIN, umbrella: 1, acts: { 1: ['turn', 'rib', .45, 'اثنِ الضلع حتى يستقيم'], 5: ['slide', 'loaf', 'اقسم الرغيف'] } }],
  [{ ...HOME, acts: { 9: ['turn', 'table', .3, 'أدر المائدة نحو الباب'] } }, { ...HOME, acts: { 3: ['slide', 'door', 'افتح الباب أوسع'] } }, { ...HOME, acts: { 4: ['hold', 'table', 'ارفعاها من جديد'] } }, { ...HOME, acts: { 4: ['drag', 'chest', 'F', 'D', 'أسند الباب بالصندوق'], 7: ['drag', 'cup', 'L', 'F', 'أعطه كوبه الأزرق'] } }],
  [{ ...DARK, acts: { 1: ['seek', 'L', 'ابحث عنها بالضوء'] } }, { ...DARK, acts: { 1: ['drag', 'pot', 'L', 'D', 'ضع القِدر تحت القطرة'] } }, { ...DARK, acts: { 1: ['drag', 'lamp', 'F', 'L', 'ناولها المصباح'] } }, { ...KITCHEN, reel: 1, acts: { 4: ['knock', 'reel', 1, 'اضغط زرّ التسجيل'] } }],
  [{ ...EVE, acts: { 1: ['turn', 'clock', .5, 'قدّم الساعة'], 2: ['knock', 'door', 3, 'اطرق ثلاثًا، وتمهّل قبل الثالثة'], 5: ['drag', 'bread', 'F', 'L', 'ناولها الكيس'] } }, { ...EVE, acts: { 4: ['hold', 'knob', 'ضع يدك على المقبض'] } }, { ...EVE, acts: { 1: ['turn', 'clock', .4, 'دع العقرب ينزلق'] } }, { ...EVE, acts: { 4: ['knock', 'camera', 1, 'اضغط زرّ الكاميرا'], 6: ['turn', 'clock', .5, 'أخّر الساعة وحدك'] } }],
  [{ ...COLD, acts: { 3: ['drag', 'comb', 'L', 'D', 'ضع المشط وحده'] } }, { ...COLD, acts: { 4: ['hold', 'door', 'ضع يدك على الباب، ولا تطرق'] } }, { ...COLD, acts: { 3: ['rub', 'door', 'المس الباب بينهما'] } }, { ...COLD, acts: { 5: ['rub', 'paper', 'امسح السطر ليُقرأ'], 8: ['slide', 'paper', 'اطوِ الورقتين'] } }],
  [{ ...CRACK, acts: { 0: ['drag', 'cup2', 'C', [150, .62], 'ارفع الكوب عن الورقة'], 8: ['slide', 'switch', 'اقطع التيار'] } }, { ...CRACK, crack: .5, acts: { 2: ['seek', 'F', 'ابحث عنه في العتمة'] } }, { ...CRACK, crack: .8, acts: { 4: ['knock', 'camera', 3, 'عُدّ معه'] } }, { ...CRACK, crack: .95, acts: { 4: ['hands', 'مدّ يده إليها'] } }]
];
/** حوار المشهد i: قبله (0) أو بعده (1) */
export const direct = (i, end) => D[i / 3 | 0][end ? 3 : i % 3];
