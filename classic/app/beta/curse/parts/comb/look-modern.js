// The comb of pairs: the two prints above, the comb under them, and below it the jaws, each pulled up or down.
// Where things stand, so that they can be moved to the place later:
const X = [0, 1, 2, 3, 4, 5].map(i => 52 + i * 58), PY = [142, 56], FOOT = 264, U = 14, JY = 332, JD = 47, SIDE = 394, H = 566;
import * as R from './rules.js'; import SAY from './text.js'; import { frame } from './hand.js'; import * as A from './pieces.js';
const N = 6, Y = j => JY + JD * j, MID = (X[0] + X[5]) / 2, span = t => { const L = X.filter((_, i) => t[i]); return [Math.min(...L), Math.max(...L)]; };
const pose = (st, s) => ({ ...Object.fromEntries(st.at.map((_, i) => ['t' + i, s[i]])), 'c.x': MID, 'c.y': FOOT, ...(st.by ? { m: PY[s[N + 1]] + 30 } : {}) });
const handles = (st, s) => [{ id: 'c', x: MID, y: FOOT + 14, w: 340, h: 30, free: true, r: Math.PI / 2, d: 16, say: 'comb', under: .1, to: st.want.map((_, k) => ({ m: ['press', k], x: MID, y: PY[k] + 70, r: 44, w: 340, h: 24, bx: X[Math.max(0, st.want[k].findIndex((h, i) => h !== s[i]))], by: PY[k] + 34 })) },
  ...st.jaws.map((t, j) => { const [a, b] = span(t); return { id: 'j' + j, x: (a + b) / 2, y: Y(j), w: b - a + 40, h: 36, say: 'jaw', d: 17, to: [1, -1].map(z => { const i = R.shift(st, s, j, z).findIndex(h => h < 0 || h > 3); return { m: [j, z], x: (a + b) / 2, y: Y(j) - z * 32, bx: i < 0 ? (a + b) / 2 : X[i], by: i < 0 ? Y(j) : FOOT - 12 - s[i] * U }; }) }; }),
  ...(st.by ? [{ id: 'm', x: SIDE, y: PY[s[N + 1]], w: 44, h: 62, say: 'mate', d: 20, to: [0, 1].filter(k => k !== s[N + 1]).map(k => ({ m: ['by', k], x: SIDE, y: PY[k] })) }] : [])];
const tells = () => [...PY.map(y => [MID, y, 350, 74, 'print']), ...X.map(x => [x, FOOT - 32, 32, 62, 'tooth'])];
function draw(g, { st, s, p, c, pull }) {
  const k = s[N]; st.want.forEach((w, i) => A.print(g, X, PY[i], w, U, i === k, i < k, c)); for (const x of X) A.guide(g, x, FOOT + 28, Y(st.jaws.length - 1), c);
  const dx = p['c.x'] - MID, y = p['c.y']; const next = (i, front) => k < st.want.length && A.shade(g, X[i] + dx, y, st.want[k][i], U, st.want[k][i] === s[i], front, c); X.forEach((x, i) => { next(i); A.tooth(g, x + dx, y, p['t' + i], U, k < st.want.length && st.want[k][i] === s[i], c); if (k < st.want.length && st.want[k][i] < s[i]) next(i, true); }); A.bar(g, X[0] - 30 + dx, X[5] + 30 + dx, y, c);
  st.jaws.forEach((t, j) => { const held = st.by && st.by[s[N + 1]] === j, off = pull?.m[0] === j ? -pull.m[1] * pull.f * 13 : 0; A.jaw(g, X, Y(j) + off, t, held, c); if (st.by) st.by.forEach((q, n) => { if (q === j) A.mark(g, n, SIDE, Y(j), c, s[N + 1] === n); }); });
  if (st.by) { PY.forEach((y, n) => A.mark(g, n, 366, y - 32, c, s[N + 1] === n)); A.friend(g, SIDE, p.m, c); }
}
export default frame({ R, SAY, H, pose, handles, tells, draw, hear: ([a]) => a === 'press' ? 'dull' : a === 'by' ? 'hit' : 'creak' });
