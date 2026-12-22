// خزنة التروس: القواعد. s = حجم الترس على كل محور (−1 فارغ). التروس الثابتة: المقبض ثم الأقفال.
export const R = [26, 38, 50], T = [13, 19, 25], RF = 32, TF = 16, TOL = .8;
export const fresh = st => st.start.slice();
export const all = (st, s) => [...st.fixed.map(([x, y], i) => ({ x, y, r: RF, t: TF, fix: i })), ...st.pegs.flatMap(([x, y], i) => s[i] < 0 ? [] : [{ x, y, r: R[s[i]], t: T[s[i]], peg: i }])];
/** هل يتسع المحور لهذا الحجم دون ركوب على ترس آخر */
export const fits = (st, s, i, k) => { const [x, y] = st.pegs[i]; return !all(st, s).some(g => g.peg !== i && Math.hypot(g.x - x, g.y - y) < g.r + R[k] - TOL) && s[i] < 0; };
/** اتجاه كل ترس: 1 مع الساعة، −1 عكسها، 0 واقف. jam تعارض اتجاهين */
export function run(st, s) { const g = all(st, s); let jam = false; g.forEach(a => { a.dir = 0; a.from = null; }); g[0].dir = 1; const q = [g[0]]; for (const a of q) for (const b of g) if (b !== a && Math.abs(Math.hypot(a.x - b.x, a.y - b.y) - a.r - b.r) < TOL) { if (!b.dir) { b.dir = -a.dir; b.from = a; q.push(b); } else if (b.dir === a.dir) jam = true; } return { g, jam }; }
export const won = (st, s) => { const { g, jam } = run(st, s); return !jam && st.want.every((d, i) => g[i + 1].dir === d); };
export const left = (st, s) => st.stock.map((n, k) => n - s.filter(v => v === k).length);
/** m = [محور, حجم] ويُعاد الترس إلى الرف بـ −1 */
export const apply = (st, s, [i, k]) => { const z = s.slice(); if (k >= 0 && (!fits(st, s, i, k) || left(st, s)[k] < 1)) return null; z[i] = k; return z; };
/** كل التركيبات الفائزة التي لا ترس زائدًا فيها */
export function solutions(st, cap = 9) { const o = [], s = st.pegs.map(() => -1), n = st.pegs.length, C = st.stock.slice(); let seen = 0;
  (function go(i) { if (o.length >= cap || ++seen > 4e6) return; if (i === n) { if (won(st, s)) { const { g } = run(st, s); if (s.every((k, j) => k < 0 || (() => { s[j] = -1; const w = won(st, s); s[j] = k; return !w; })())) o.push(s.slice()); void g; } return; } go(i + 1); for (let k = 0; k < 3; k++) if (C[k] && fits(st, s, i, k)) { s[i] = k; C[k]--; go(i + 1); C[k]++; s[i] = -1; } })(0); return seen > 4e6 ? null : o; }
