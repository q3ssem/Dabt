// The print of the lifting: the plate above, the foils on their cards below. A foil is dragged from its card to one of its marks, and dragged there again to lay back what it took.
// Where things stand, so that they can be moved to the place later:
const CELL = 54, GX = 30, GY = 24, CARD = i => [64.5 + (i % 4) * 100.3, 326 + Math.floor(i / 4) * 146], KEYS = [[316, 72], [382, 72]], STAND = [[304, 218], [374, 218]], H = 566;
import * as R from './rules.js'; import SAY from './text.js'; import { frame } from './hand.js'; import * as A from './pieces.js';
const size = f => [0, 1].map(j => Math.max(...f.cells.map(c => c[j])) + 1), mark = (f, k) => { const [w, h] = size(f); return [GX + (f.marks[k][0] + w / 2) * CELL, GY + (f.marks[k][1] + h / 2) * CELL, w * CELL, h * CELL]; }, cell = c => [GX + (c % 4 + .5) * CELL, GY + ((c >> 2) + .5) * CELL], rest = i => { const [x, y] = CARD(i); return [x, y - 22]; }, F = st => st.foils.length;
const pose = (st, s) => { const p = {}; st.foils.forEach((_, i) => { [p[i + '.x'], p[i + '.y']] = rest(i); }); if (st.eye) p.m = STAND[s[F(st) + 1]][0]; return p; };
const handles = (st, s) => [...st.foils.map((f, i) => { const [x, y] = rest(i); return { id: String(i), x, y, w: 96, h: 84, free: true, r: -Math.PI / 2, d: 38, say: s[i][0] < 0 ? 'foil' : 'laden', to: f.marks.map((_, k) => { const [a, b, w, h] = mark(f, k), q = R.press(st, s, i, k), [bx, by] = q.c >= 0 ? cell(q.c) : [a, b]; return { m: [i, k], x: a, y: b, bx, by, r: 70, w, h }; }) }; }),
  ...(st.mask ? [{ id: 'mask', x: KEYS[1 - s[F(st)]][0], y: KEYS[0][1], w: 60, h: 64, tap: ['mask'] }] : []), ...(st.eye ? [{ id: 'm', x: STAND[s[F(st) + 1]][0], y: STAND[0][1] - 26, w: 44, h: 62, d: 20, say: 'mate', to: [0, 1].filter(k => k !== s[F(st) + 1]).map(k => ({ m: ['by', k], x: STAND[k][0], y: STAND[k][1] - 26 })) }] : [])];
const tells = (st, s) => [...Array(16).keys()].map(c => [...cell(c), CELL, CELL, R.covered(st, s, c) ? 'masked' : R.top(st, s, c).old ? 'old' : 'cell']).concat(st.foils.map((_, i) => { const [x, y] = CARD(i); return [x, y + 46, 96, 40, 'maps']; }), st.mask ? [[...KEYS[s[F(st)]], 60, 64, 'mask']] : []);
function draw(g, { st, s, p, c, hold }) {
  const h = hold !== null && /^\d/.test(hold) ? +hold : -1; A.plate(g, GX, GY, CELL, c);
  for (let i = 0; i < 16; i++) { const [x, y] = cell(i), t = R.top(st, s, i); A.pile(g, x, y, CELL, st.pile[i].slice(0, t.h), !!st.old[i] && st.pile[i].length > 0, c); }
  if (st.mask) { const k = s[F(st)]; for (const i of st.mask[k]) A.cover(g, ...cell(i), CELL, c); st.mask.forEach((l, j) => A.key(g, ...KEYS[j], l, j === k, c)); }
  if (st.eye) { st.eye.forEach((q, n) => { const on = s[F(st) + 1] === n, [x, y] = cell(q); A.eye(g, x + CELL / 2 - 11, y + CELL / 2 - 11, n, on, c); A.eye(g, STAND[n][0], STAND[n][1] + 16, n, on, c); }); A.friend(g, p.m, STAND[0][1], c); }
  st.foils.forEach((f, i) => { const [x, y] = CARD(i); A.card(g, x, y, s[i][0] >= 0, c); f.marks.forEach((m, k) => A.map(g, x + (k - (f.marks.length - 1) / 2) * 31, y + 46, f.cells, m, s[i][0] === k, c)); const got = s[i][0] < 0 ? [] : R.under(st, i, s[i][0]).map(q => s[i][1] >> q & 1); if (i !== h) A.foil(g, ...rest(i), f, 25, got, c); });
  if (h >= 0) { const f = st.foils[h], got = s[h][0] < 0 ? [] : R.under(st, h, s[h][0]).map(q => s[h][1] >> q & 1); g.globalAlpha = .84; A.foil(g, p[h + '.x'], p[h + '.y'], f, CELL - 6, got, c); g.globalAlpha = 1; }
}
export default frame({ R, SAY, H, pose, handles, tells, draw, hear: ([a]) => a === 'mask' || a === 'by' ? 'hit' : 'creak' });
