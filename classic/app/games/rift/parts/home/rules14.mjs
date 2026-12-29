// الفصل 14، من أيّ الطرفين؟ ليان وفادي يحملان مائدة، كل واحد عند طرف وبينهما خانة. القاعدة هي carry في before/rules.mjs كما هي: ينتقلان معًا، أو يدور أحدهما حول الآخر إن اتّسع المكان.
// ثلاثة أماكن: باب البيت، والممرّ، ومكان المائدة. الشبكة 7×9. mass كتل الجدار [س0، ص0، س1، ص1]، وset الأثاث [القطعة، الخانات]
import { K, W, H, go, sweep } from '../before/rules.mjs';
export { W, H, go }; export const C = K.carry;
export const STAGES = [
  {"kind":"carry","at":[45,47],"goal":[3,5],"walls":[21,22,23,25,26,27,28,29,30,32,33,34,35,36,37,39,40,41,51,56],"items":[[0,54,"key"],[1,15,"screw"]],"mass":[[0,3,2,5],[4,3,6,5]],"set":[["home_3",51],["street_4",56]]},
  {"kind":"carry","at":[60,46],"goal":[13,11],"walls":[0,1,7,8,14,15,18,19,20,21,22,26,27,33,34,35,40,41,42,43,47,48,49,50,54,55,56,57,61,62],"items":[[0,3,"cup_plain"],[1,5,"cup_blue"]],"mass":[[0,0,1,3],[5,2,6,8],[0,6,1,8]],"set":[["home_3",18],["home_2",35]]},
  {"kind":"carry","at":[58,56],"goal":[17,19],"walls":[2,6,11,20,36,43,46,54,61],"items":[[0,15,"cloth"],[1,22,"candle"]],"max":7,"rest":[57,34,58],"mass":[],"set":[["home_5",2],["home_1",6],["home_3",11],["home_2",20],["street_2",36],["home_3",43],["home_2",46],["home_4",54],["home_3",61]]}
];
export const all = st => (1 << st.items.length) - 1, flat = s => (s.w[0] / W | 0) === (s.w[1] / W | 0), mid = s => (s.w[0] + s.w[1]) / 2;
export const fresh = () => ({ room: { L: 'h', F: 'h' }, hand: { L: null, F: null }, i: 0, ...open(0), n: 0, done: 0 });
/** بداية المكان i */
export const open = i => { const st = STAGES[i], q = C.fresh(st); return { i, w: q.w, k: 0, e: q.e ?? 0, rs: st.max ? { w: q.w, k: 0 } : null }; };
const bare = (st, s) => ({ w: s.w, k: s.k, ...(st.max ? { e: s.e } : {}) });
/** خطوة: t صفر ليان تدور، 1 فادي يدور، 2 ينتقلان. يعيد { s } أو { why } */
export function step(s, t, d) { const st = STAGES[s.i], q = C.step(st, bare(st, s), [t, d]); if (q.why) return q; return { s: { ...s, w: q.w, k: q.k, e: q.e ?? 0, n: s.n + 1, ...(st.max && q.w.some(c => st.rest.includes(c)) ? { rs: { w: q.w, k: q.k } } : {}) } }; }
export const won = s => C.won(STAGES[s.i], s), tired = s => !!STAGES[s.i].max && s.e === 0 && !won(s);
/** يرجعان إلى آخر مكان استراحا فيه */
export const again = s => ({ ...s, w: s.rs.w, k: s.rs.k, e: STAGES[s.i].max });
/** جهتا الدوران لمن t: [الاتجاه، الخانة التي يصل إليها، أيتّسع المكان] */
export const swings = (s, t) => (flat(s) ? [0, 2] : [1, 3]).map(d => { const p = s.w[1 - t], a = go(p, d), b = a < 0 ? -1 : go(a, d); return [d, b, b >= 0 && !step(s, t, d).why]; });
/** أقصر طريق إلى النهاية: قائمة [من، الاتجاه]. walk يجعل أقصر طريق انتقال فقط إلى أقرب موضع للمائدة من خانة */
export function solve(s0) { const st = STAGES[s0.i], key = s => `${s.w}|${s.k}|${s.e}`, Q = [[s0, null, null]], seen = new Set([key(s0)]); for (const q of Q) { if (won(q[0])) { const L = []; for (let j = q; j[1]; j = j[2]) L.unshift(j[1]); return L; } for (const m of C.acts(q[0])) { const r = step(q[0], ...m); if (r.why) continue; const k = key(r.s); if (!seen.has(k)) { seen.add(k); Q.push([r.s, m, q]); } } } return null; }
/** أبعد خانة تصلها المائدة نقلًا على الطريق الأقصر L، قبل دوران أو شيء يُؤخذ أو استراحة */
export const lead = (s0, L) => { let s = s0; for (const [t, d] of L) { if (t !== 2) break; const q = step(s, t, d).s, stop = q.k !== s.k || q.e > s.e; s = q; if (stop) break; } return mid(s); };
export function walk(s0, x, y) { const Q = [[{ ...s0 }, null, null]], seen = new Set([mid(s0)]); let best = Q[0], bd = 1e9; for (const q of Q) { const m = mid(q[0]), e = Math.hypot(m % W + .5 - x, (m / W | 0) + .5 - y); if (e < bd - .01) { bd = e; best = q; } for (let d = 0; d < 4; d++) { const r = step(q[0], 2, d); if (!r.why && !seen.has(mid(r.s))) { seen.add(mid(r.s)); Q.push([r.s, d, q]); } } } const L = []; for (let j = best; j[1] !== null; j = j[2]) L.unshift(j[1]); return L; }
