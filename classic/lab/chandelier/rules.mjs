// ثريا القصر: القواعد. s[خطاف] = رقم السلسلة أو -1. وزن السلسلة عدد بلوراتها، وكل بلورة بالوزن نفسه.
// المرحلة: arms أذرع: [طول اليسار, الطرف الأيسر, طول اليمين, الطرف الأيمن]، والطرف رقم خطاف، أو -رقم الذراع. الذراع 0 معلقة بالسقف. w أوزان السلاسل، ans الحل.
export const fresh = st => st.at ? st.at.slice() : Array(st.hooks).fill(-1);
export const load = (st, s, e) => e < 0 ? load(st, s, st.arms[-e][1]) + load(st, s, st.arms[-e][3]) : s[e] < 0 ? 0 : st.w[s[e]];
/** عزم كل ذراع: موجب يميل يمينًا */
export const lean = (st, s) => st.arms.map(([a, l, b, r]) => b * load(st, s, r) - a * load(st, s, l));
export const won = (st, s) => s.every(c => c >= 0) && lean(st, s).every(t => !t);
/** m = [سلسلة, خطاف أو -1 للطاولة]. الخطاف المشغول تعود سلسلته إلى الطاولة أو إلى خطاف القادمة */
export const apply = (st, s, [c, h]) => { const o = s.slice(), a = o.indexOf(c); if (h >= 0 && o[h] === c) return null; const was = h >= 0 ? o[h] : -1; if (a >= 0) o[a] = was; if (h >= 0) o[h] = c; return o; };
export const key = s => s.join();
export const hint = (st, s) => { const h = s.findIndex((c, i) => c < 0 || st.w[c] !== st.w[st.ans[i]]); if (h < 0) return null; const w = st.w[st.ans[h]], bad = c => { const a = s.indexOf(c); return a < 0 || st.w[st.ans[a]] !== w; }, c = st.w.findIndex((v, i) => v === w && bad(i)); return c < 0 ? null : [c, h]; };
/** مواضع الثريا وهي مستوية: محور كل ذراع [x, y] وموضع كل خطاف */
export const SPAN = [212, 98, 46], ROW = [208, 288, 362];
export function layout(st) { const pv = [], hk = [], go = (k, x, l) => { const [a, L, b, r] = st.arms[k], u = SPAN[l] / (a + b); pv[k] = { x, l, a: a * u, b: b * u, L, r }; for (const [e, q] of [[L, x - a * u], [r, x + b * u]]) e < 0 ? go(-e, q, l + 1) : hk[e] = q; }; go(0, 0, 0); const m = 215 - (Math.min(...hk) + Math.max(...hk)) / 2; pv.forEach(p => { p.x += m; }); return { pv, hk: hk.map(x => x + m) }; }
