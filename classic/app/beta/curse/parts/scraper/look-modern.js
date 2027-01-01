// The edge of the scraper: the stone with its crust, and the moulds in a tray under it.
// Where things stand, so that they can be moved to the place later:
const S = 82, X0 = 32, Y0 = 20, T = 27, TY = 470, MX = 396, H = 566;
import * as R from './rules.js'; import SAY from './text.js'; import { frame } from './hand.js'; import * as A from './pieces.js';
const X = c => X0 + (c % 4 + .5) * S, Y = c => Y0 + ((c / 4 | 0) + .5) * S, CORNER = [[-.32, -.32], [.32, -.32], [0, -.32], [-.32, .02], [.32, .02]], TX = (st, i) => 215 + (i - (st.moulds.length - 1) / 2) * 84, half = (m, j) => (Math.max(...m.cells.map(k => k[j])) + 1) / 2, pair = ([a, b]) => [(X(a) + X(b)) / 2, (Y(a) + Y(b)) / 2, Math.abs(X(a) - X(b)) + S, Math.abs(Y(a) - Y(b)) + S];
const pose = (st, s) => ({ ...Object.fromEntries([...s.slice(0, 16).map((v, i) => ['c' + i, v]), ...st.moulds.flatMap((_, i) => [[i + '.x', TX(st, i)], [i + '.y', TY], ['z' + i, T]])]), ...(st.rule ? (([x, y, w, h]) => ({ rx: x, ry: y, rw: w, rh: h }))(pair(st.rule[s[16]])) : {}) });
const handles = (st, s) => [...st.moulds.map((m, i) => ({ id: String(i), x: TX(st, i), y: TY, w: 74, h: 84, free: true, r: Math.PI / 2, d: 44, say: m.clay ? 'clay' : 'mould', to: m.marks.map(([a, b], k) => { const z = R.meets(st, s, i, k); return { m: [i, k], x: X0 + (a + half(m, 0)) * S, y: Y0 + (b + half(m, 1)) * S, r: 62, w: half(m, 0) * 2 * S - 8, h: half(m, 1) * 2 * S - 8, ...(z === undefined ? {} : { bx: X(z), by: Y(z) }) }; }) })),
  ...(st.rule ? [{ id: 'r', x: pair(st.rule[s[16]])[0], y: pair(st.rule[s[16]])[1], w: 60, h: 60, say: 'ruler', d: 16, to: [{ m: ['by', 1 - s[16]], x: pair(st.rule[1 - s[16]])[0], y: pair(st.rule[1 - s[16]])[1] }] }] : [])];
const tells = st => [...[...Array(16).keys()].map(c => [X(c), Y(c), S - 4, S - 4, c === st.guard ? 'guard' : 'crust']), ...(st.rule ? [[MX, 200, 50, 360, 'mate']] : [])];
function draw(g, { st, s, p, c, hold }) {
  for (let i = 0; i < 16; i++) { A.crust(g, X(i), Y(i), S, p['c' + i], c); if (st.trace.includes(i)) A.trace(g, X(i), Y(i), S, !s[i], c); } if (st.guard !== undefined) A.guard(g, X(st.guard), Y(st.guard), S, c);
  if (st.rule) { A.ruler(g, ...pair(st.rule[1 - s[16]]), c, true); A.ruler(g, p.rx, p.ry, p.rw, p.rh, c); A.friend(g, MX, p.ry + 28, c); }
  st.moulds.forEach((m, i) => m.marks.forEach(([a, b]) => { const q = (b + m.cells[0][1]) * 4 + a + m.cells[0][0]; A.mark(g, X(q) + CORNER[i][0] * S, Y(q) + CORNER[i][1] * S, i, c); })); A.tray(g, 16, 414, TY - 62, 124, c);
  const L = st.moulds.map((_, i) => i).sort((a, b) => (String(a) === hold) - (String(b) === hold)); for (const i of L) { const up = String(i) === hold; A.mould(g, p[i + '.x'], p[i + '.y'], up ? S : T, st.moulds[i].cells, i, CORNER[i], st.moulds[i].clay, c, up); }
}
export default frame({ R, SAY, H, pose, handles, tells, draw, hear: ([a]) => a === 'by' ? 'hit' : 'dull' });
