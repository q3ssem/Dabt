// house/1: the old house as the rules see it. Every room is 430 wide, its floor starts at 566 and the ledge at 726;
// each place that opens has its middle, its size, the size of what fits in it (s) and the kind of sound it makes.
export const W = 430, FLOOR = 566, EDGE = 726;
export const HOUSE = [
  { n: 'المدخل', spots: [
    { id: 'clock', n: 'الساعة', x: 78, y: 474, w: 76, h: 150, s: 50, snd: 'door' },
    { id: 'painting', n: 'اللوحة', x: 215, y: 236, w: 130, h: 108, s: 58, snd: 'door' },
    { id: 'bench', n: 'صندوق الأحذية', x: 190, y: 520, w: 122, h: 100, s: 56, snd: 'lid' },
    { id: 'jar', n: 'الجرّة', x: 290, y: 520, w: 88, h: 130, s: 50, snd: 'clay' }
  ] },
  { n: 'المجلس', spots: [
    { id: 'curtain', n: 'الستارة', x: 122, y: 300, w: 140, h: 214, s: 60, snd: 'cloth' },
    { id: 'cushion', n: 'الوسادة', x: 78, y: 502, w: 100, h: 86, s: 54, snd: 'soft' },
    { id: 'dome', n: 'غطاء الصينية', x: 336, y: 546, w: 104, h: 92, s: 52, snd: 'metal' },
    { id: 'rug', n: 'طرف السجادة', x: 290, y: 684, w: 92, h: 66, s: 46, snd: 'cloth' }
  ] },
  { n: 'المطبخ', spots: [
    { id: 'cupboard', n: 'الخزانة العالية', x: 110, y: 256, w: 156, h: 134, s: 62, snd: 'door' },
    { id: 'oven', n: 'الفرن', x: 94, y: 530, w: 116, h: 110, s: 58, snd: 'metal' },
    { id: 'bread', n: 'صندوق الخبز', x: 228, y: 400, w: 108, h: 76, s: 46, snd: 'lid' },
    { id: 'fridge', n: 'الثلاجة', x: 352, y: 376, w: 108, h: 236, s: 66, snd: 'fridge' }
  ] },
  { n: 'المكتبة', spots: [
    { id: 'books', n: 'الكتب', x: 120, y: 292, w: 82, h: 104, s: 54, snd: 'book' },
    { id: 'radio', n: 'المذياع', x: 330, y: 306, w: 124, h: 92, s: 56, snd: 'door' },
    { id: 'drawer', n: 'درج المكتب', x: 190, y: 508, w: 118, h: 72, s: 52, snd: 'slide' },
    { id: 'globe', n: 'الكرة الأرضية', x: 366, y: 494, w: 108, h: 116, s: 52, snd: 'lid' }
  ] },
  { n: 'غرفة النوم', spots: [
    { id: 'shutters', n: 'النافذة', x: 132, y: 244, w: 140, h: 150, s: 58, snd: 'door' },
    { id: 'pillow', n: 'المخدة', x: 72, y: 480, w: 96, h: 76, s: 54, snd: 'soft' },
    { id: 'stand', n: 'درج السرير', x: 284, y: 522, w: 80, h: 66, s: 44, snd: 'slide' },
    { id: 'wardrobe', n: 'دولاب الملابس', x: 374, y: 384, w: 100, h: 340, s: 66, snd: 'door' }
  ] }
];
