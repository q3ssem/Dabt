// Thirty stages. n: things to hide; rooms: how much of the house is open; by: who hides them, 'you' or the 'house'; fly: fireflies between hiding and asking (they empty the short memory);
// ask: 'fetch' bring what is asked for, 'refill' put each thing back, 'thief' find what was swapped; pair: how many things have a twin in another colour; jump: rooms come in no order; swap: pairs the thief moved.
import { COLOURED, PLAIN, hues } from './things.js';
import { shuffle } from '../kit.js';
const S = (name, n, rooms, by, ask, o = {}) => ({ name, n, rooms, by, ask, fly: 0, pair: 0, swap: 1, ...o });
export const STAGES = [
  S('أول ليلة', 6, 2, 'you', 'fetch'), S('عودة الأغراض', 6, 2, 'you', 'refill', { fly: 5 }), S('ضوء اليراعات', 7, 2, 'you', 'fetch', { fly: 6 }), S('ضيف في البيت', 6, 2, 'house', 'fetch', { fly: 4 }), S('زائر الليل', 8, 2, 'you', 'thief', { fly: 6 }),
  S('باب المطبخ', 9, 3, 'you', 'fetch', { fly: 6, pair: 1 }), S('كل شيء مكانه', 9, 3, 'you', 'refill', { fly: 6, pair: 1, jump: 1 }), S('يد خفية', 8, 3, 'house', 'refill', { fly: 5 }), S('توأمان', 10, 3, 'you', 'fetch', { fly: 7, pair: 3 }), S('أثر اللص', 10, 3, 'you', 'thief', { fly: 7, pair: 2, swap: 2 }),
  S('رائحة الورق', 11, 4, 'you', 'fetch', { fly: 7, pair: 2 }), S('همس المكتبة', 9, 4, 'house', 'fetch', { fly: 6, pair: 1 }), S('المكان الصحيح', 11, 4, 'you', 'refill', { fly: 8, pair: 3, jump: 1 }), S('من بدّل هذا؟', 12, 4, 'you', 'thief', { fly: 8, pair: 3, swap: 2 }), S('أربعة أبواب', 12, 4, 'you', 'fetch', { fly: 8, pair: 4 }),
  S('قبل النوم', 12, 5, 'you', 'fetch', { fly: 9, pair: 3 }), S('الضيف المستعجل', 10, 5, 'house', 'refill', { fly: 7, pair: 2, quick: 1 }), S('ألوان متشابهة', 13, 5, 'you', 'refill', { fly: 9, pair: 5, jump: 1 }), S('بلا ترتيب', 11, 5, 'house', 'fetch', { fly: 7, pair: 2, jump: 1 }), S('ثلاث سرقات', 14, 5, 'you', 'thief', { fly: 9, pair: 4, swap: 3 }),
  S('بيت ممتلئ', 15, 5, 'you', 'fetch', { fly: 10, pair: 4 }), S('عين الضيف', 12, 5, 'house', 'thief', { fly: 8, pair: 3, swap: 2, jump: 1 }), S('الخزائن كلها', 15, 5, 'you', 'refill', { fly: 10, pair: 5, jump: 1 }), S('خطوات سريعة', 13, 5, 'house', 'fetch', { fly: 9, pair: 3, jump: 1, quick: 1 }), S('ليلة طويلة', 16, 5, 'you', 'fetch', { fly: 14, pair: 5 }),
  S('مرآة الألوان', 16, 5, 'you', 'refill', { fly: 11, pair: 7, jump: 1 }), S('لص محترف', 16, 5, 'you', 'thief', { fly: 11, pair: 7, swap: 4 }), S('الضيف الغامض', 14, 5, 'house', 'refill', { fly: 10, pair: 5, jump: 1, quick: 1 }), S('عشرون بابًا', 18, 5, 'you', 'fetch', { fly: 12, pair: 7 }), S('سيد القصر', 20, 5, 'you', 'refill', { fly: 14, pair: 8, jump: 1 })
];
export const CHAPTERS = ['المفاتيح الأولى', 'البيت يكبر', 'سادة الذاكرة'];
/** a fresh handful for every try: `pair` kinds come in two colours, the rest are all different; then some strangers for the wrong answers */
export function deal(st, extra = 8, R = Math.random) {
  const C = shuffle(COLOURED, R), out = []; for (const k of C.slice(0, st.pair)) for (const c of shuffle(hues(k), R).slice(0, 2)) out.push({ k, c });
  const rest = shuffle([...PLAIN, ...C.slice(st.pair)], R).map(k => hues(k) ? { k, c: shuffle(hues(k), R)[0] } : { k }); while (out.length > st.n) out.pop(); while (out.length < st.n) out.push(rest.pop());
  return { items: shuffle(out, R), others: rest.slice(0, extra) };
}
