// أسطوانة السر: القواعد. s = { o: دوران كل حلقة, y: حلقة كل مسمار }. الحلقة 0 فوق. y = عدد الحلقات: على القاعدة، و-1: خرج من فوق.
// المرحلة: K أعمدة حول الأسطوانة، ring[حلقة][عمود] فتحات الأخدود (1 فوق، 2 يمين، 4 تحت، 8 يسار)، pin عمود كل مسمار الثابت.
export const fresh = st => ({ o: st.at.slice(), y: st.pin.map(() => st.ring.length) });
export const cell = (st, s, i, x) => st.ring[i][((x - s.o[i]) % st.K + st.K) % st.K];
/** تدور الحلقة خطوة إن سمح أخدودها لكل مسمار فيها. d = 1 يمينًا */
export const spin = (st, s, i, d) => { for (let j = 0; j < s.y.length; j++) if (s.y[j] === i && !(cell(st, s, i, st.pin[j]) & (d > 0 ? 8 : 2))) return null; const o = s.o.slice(); o[i] = (o[i] + d + st.K) % st.K; return { o, y: s.y }; };
/** ينزلق المسمار خطوة رأسية إن تقابلت الفتحتان. d = -1 إلى فوق */
export const lift = (st, s, j, d) => { const a = s.y[j], b = a + d, n = st.ring.length, x = st.pin[j]; if (b < -1 || b > n || a < 0) return null; if (a < n && !(cell(st, s, a, x) & (d < 0 ? 1 : 4)) || b >= 0 && b < n && !(cell(st, s, b, x) & (d < 0 ? 4 : 1))) return null; const y = s.y.slice(); y[j] = b; return { o: s.o, y }; };
const one = (st, s, [k, a, n]) => k ? lift(st, s, a, Math.sign(n)) : spin(st, s, a, Math.sign(n));
/** m = [0 حلقة أو 1 مسمار, رقمه, عدد الخطوات بإشارتها] */
export const apply = (st, s, m) => { for (let i = Math.abs(m[2]); i-- && s;) s = one(st, s, m); return s; };
export const moves = (st, s) => { const o = []; const go = (k, a, lim) => { for (const d of [1, -1]) { let z = s; for (let n = 1; n <= lim; n++) { z = one(st, z, [k, a, d]); if (!z) break; o.push({ m: [k, a, n * d], s: z }); } } }; for (let i = 0; i < st.ring.length; i++) go(0, i, st.K - 1); for (let j = 0; j < st.pin.length; j++) go(1, j, st.ring.length + 1); return o; };
export const won = (st, s) => s.y.every(y => y < 0);
export const key = s => s.o.join('') + '|' + s.y.join();
