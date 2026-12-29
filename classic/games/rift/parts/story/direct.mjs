// إخراج الانتقالات والخاتمة. اللوحات في home/plates.mjs، ومواضع الأدوات في show/show.mjs
import { PLATES } from '../home/plates.mjs';
const P = (n, k, more) => ({ ...PLATES[n][k], ...more });
export const DIRECT = {
  A: P('A', 0), B: P('B', 0, { weather: 'rain' }), C: P('C', 0),
  '19-before': P(19, 0, { acts: { 8: ['drag', 'driver', 'F', 'D', 'ضع المفكّ على المائدة'] } }), '19-mid': P(19, 1), '19-after': P(19, 2, { acts: { 12: ['hold', 'void', 'ابقَ معهما في الصمت'] } }),
  '20-before': P(20, 0, { acts: { 11: ['drag', 'void', 'D', 'L', 'ارفع القطعة إلى يدها'] } }), '20-mid': P(20, 1), '20-after': P(20, 2, { acts: { 8: ['knock', 'void', 1, 'شغّل الشريط، ودعه يدور'] } }),
  '21-before': P(21, 0, { weather: 'rain', acts: { 11: ['drag', 'void', 'F', 'L', 'ناولها المظلّة'] } }), '21-mid': P(21, 1), '21-after': P(21, 2, { tune: 'epic', acts: { 1: ['knock', 'void', 3, 'اطرق ثلاثًا، وتمهّل قبل الثالثة'] } })
};
