// Land cut into orchards, each a rectangle with one well whose number is its squares. A high orchard sends its water down; a low one drinks only if it lies side by side with a high one.
// st: { w, h, wells: place → number, high: places of the high wells }
export const cells = (st, [a, b]) => { const n = st.w, x0 = Math.min(a % n, b % n), x1 = Math.max(a % n, b % n), y0 = Math.min((a / n) | 0, (b / n) | 0), y1 = Math.max((a / n) | 0, (b / n) | 0), o = []; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) o.push(y * n + x); return o; };
export const tidy = (st, q) => { const c = cells(st, q); return [c[0], c[c.length - 1]]; };
export const well = (st, q) => cells(st, q).find(p => st.wells[p]);
export const isHigh = (st, q) => st.high.includes(well(st, q));
export const beside = (st, p, q) => { const n = st.w, f = ([a, b]) => [a % n, (a / n) | 0, b % n, (b / n) | 0], [a, b, c, d] = f(p), [e, g, h, i] = f(q), over = (a, b, c, d) => Math.min(b, d) >= Math.max(a, c); return ((c + 1 === e || h + 1 === a) && over(b, d, g, i)) || ((d + 1 === g || i + 1 === b) && over(a, c, e, h)); };
/** the high orchards that water this low one */
export const from = (st, s, q) => s.filter(z => isHigh(st, z) && beside(st, z, q));
export const full = (st, s) => new Set(s.flatMap(q => cells(st, q)));
export function why(st, s, q) { const c = cells(st, q), f = full(st, s); if (c.some(p => f.has(p))) return 'met'; const w = c.filter(p => st.wells[p]); return !w.length ? 'none' : w.length > 1 ? 'two' : c.length > st.wells[w[0]] ? 'more' : c.length < st.wells[w[0]] ? 'less' : ''; }
export const fresh = () => [];
export const apply = (st, s, q) => { const k = q.join(); return s.some(z => z.join() === k) ? s.filter(z => z.join() !== k) : [...s, q]; };
export const moves = () => [];
export const won = (st, s) => full(st, s).size === st.w * st.h && s.every(q => isHigh(st, q) || from(st, s, q).length > 0);
export const key = s => s.map(q => q.join()).sort().join(';');
export const hint = (st, s) => { const has = (l, q) => l.some(z => z.join() === q.join()), bad = s.find(q => !has(st.sol, q)); return bad ? { bad } : { next: st.sol.filter(q => !has(s, q)).sort((a, b) => cells(st, b).length - cells(st, a).length)[0] }; };
