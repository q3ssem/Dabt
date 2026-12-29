// أي وجه لأي شعور (R36-MOOD). المرسوم في اللوحة هو P، وx1 وx2 تعبيران إضافيان. شعور غير مذكور يبقى على P. وT وجه من يسمع الشريط.
export const MOODS = {
  m1a: { L: { sad: 'x1', calm: 'x1' } }, m1b: { F: { shock: 'x1' } }, m2a: { L: { soft: 'x1' } }, m2b: { L: { shock: 'x1' } }, m3a: { L: { calm: 'x1' }, F: { sad: 'x1' } },
  m3b: { L: { laugh: 'x1', calm: 'x1', sad: 'x2' }, F: { soft: 'x1', calm: 'x2' }, T: { L: 'P' } }, m4a: { L: { sad: 'x1', shock: 'x2' } }, m4b: { L: { calm: 'x1' } }, m5a: { L: { sad: 'x1' } }, m5b: { L: { sad: 'x1', calm: 'x1' }, F: { sad: 'x1', calm: 'x1' } },
  m6b: { L: { shock: 'x1' } }, m7a: { L: { tired: 'x1', calm: 'x1' }, F: { soft: 'x1', calm: 'x1' } }, m7b: { L: { sad: 'x1', calm: 'x1' }, F: { soft: 'x1', calm: 'x1' } }, m9a: { F: { calm: 'x1' } }, m9b: { L: { sad: 'x1' } }, m10a: { F: { shock: 'x1' } }, m10b: { L: { shock: 'x1' } },
  m11b: { L: { sad: 'x1', calm: 'x1' }, F: { sad: 'x1', calm: 'x1' } }, m12b: { L: { shock: 'x1' } },
  b1a: { L: { angry: 'x1', laugh: 'x2', soft: 'x2' }, F: { soft: 'x1', calm: 'x1' } }, b1b: { L: { shock: 'x1' } }, b2a: { L: { shock: 'x1' }, F: { shock: 'x1' } }, b2b: { L: { shock: 'x1' } }, b3a: { L: { laugh: 'x1', shock: 'x2' }, F: { shock: 'x1' } },
  b3b: { L: { soft: 'x1', calm: 'x1', sad: 'x2' } }, b4a: { F: { shock: 'x1' } }, b4b: { L: { shock: 'x1', laugh: 'x2' }, F: { shock: 'x1' } }, b4c: { L: { angry: 'x1' } }, b6a: { F: { calm: 'x1' } }, b6b: { L: { calm: 'x1', sad: 'x1' }, F: { calm: 'x1' } },
  e0: { L: { sad: 'x1' }, F: { sad: 'x1' } }, ea: { F: { calm: 'x1' } }, e19a: { L: { sad: 'x1', calm: 'x1' } }, e20b: { L: { sad: 'x1' } }, e20a: { L: { sad: 'x1', calm: 'x1' }, F: { shock: 'x1' } }, e21b: { L: { sad: 'x1' } }
};
/** مزاج المشهد: لون فوق اللوحة، وشدة اقتراب الكاميرا */
export const AIR = { calm: null, sad: ['28,44,104', .3], tear: ['28,44,104', .36], tired: ['30,34,60', .26], angry: ['120,16,8', .26], shock: ['255,244,214', .2], soft: ['255,176,84', .2], laugh: ['255,190,90', .24] };
