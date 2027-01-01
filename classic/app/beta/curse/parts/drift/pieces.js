// The pieces of this kind, drawn by code. Each is a function of its own, so that a painted one can take its place. x, y is the middle of a piece.
import { mid, disc, line, head, sign, badge, num, mate, tideKey } from './hand.js';
const SIGNS = [0, 2, 7], tone = (n, c) => [c.coral, c.gold, c.leaf][n];
export const pool = (g, x, y, k, c, now) => { mid(g, x, y, k - 3, k - 3, 9, c.stone, c.ink, 2); mid(g, x, y, k - 15, k - 15, 16, c.sea, c.ink, 1.6); g.save(); g.globalAlpha *= .4; g.strokeStyle = c.pale; g.lineWidth = 1.6; const q = Math.sin(now / 900 + x) * 2; for (const d of [-9, 9]) { g.beginPath(); g.moveTo(x - 12 + q, y + d); g.quadraticCurveTo(x - 6 + q, y + d - 4, x + q, y + d); g.quadraticCurveTo(x + 6 + q, y + d + 4, x + 12 + q, y + d); g.stroke(); } g.restore(); };
/** the pocket of a float: its outline and its sign */
export const home = (g, x, y, k, n, c, done) => { mid(g, x, y, 54, 54, 14, done ? tone(n, c) : c.sea2, tone(n, c), 5); mid(g, x, y, 60, 60, 16, null, c.ink, 1.6); g.globalAlpha *= .75; sign(g, SIGNS[n], x, y, 14, c.pale); g.globalAlpha /= .75; };
/** the arrow of a pool: a rise leaves by the full light head, a fall by the dark one with a bar behind. d: 0 when it is still */
export const flow = (g, x, y, d, up, c) => {
  const z = up ? -1 : 1; if (!d) { const a = x + z * 30, b = y + z * 30; disc(g, a, b, 6.5, up ? c.pale : c.sea2, c.ink, 1.8); line(g, [[a - 3, b], [a + 3, b]], up ? c.ink : c.pale, 2); return; }
  const r = { 1: 0, 4: Math.PI / 2, '-1': Math.PI, '-4': -Math.PI / 2 }[d], a = z * (Math.abs(d) === 1 ? 17 : -17); g.save(); g.translate(x, y); if (Math.abs(d) === 1) g.translate(0, a); else g.translate(a, 0); g.rotate(r); head(g, 38, 0, 0, 9, up ? c.pale : c.sea2, c.ink); line(g, [[15, 0], [26, 0]], c.ink, 6); line(g, [[15, 0], [26, 0]], up ? c.pale : c.sea2, 3); if (!up) line(g, [[12, -6], [12, 6]], c.ink, 3); g.restore();
};
export const post = (g, x, y, up, k, c, slit) => { const d = up ? [0, 1] : [1, 0]; for (const z of [-1, 1]) { disc(g, x + d[0] * z * 23, y + d[1] * z * 23, 6, c.wood2, c.ink, 2); if (slit) { mid(g, x + d[0] * z * 12, y + d[1] * z * 12, up ? 15 : 10, up ? 10 : 15, 2, c.stone2, c.ink, 1.8); } } };
export const float = (g, x, y, n, c) => { disc(g, x + 2, y + 3, 19, 'rgba(0,0,0,.28)'); disc(g, x, y, 18.5, tone(n, c), c.ink, 2.6); disc(g, x, y, 14, null, c.pale, 1.6); sign(g, SIGNS[n], x, y, 8.5, c.ink); };
/** a bar between two posts. loose: how far it floats up, mark: the degree at which it floats */
export const bar = (g, x, y, r, k, c, loose, mark) => { g.save(); g.translate(x, y - loose * 3); g.rotate(r); if (loose) g.globalAlpha *= 1 - loose * .45; if (mark < 0) { mid(g, 0, 0, 58, 15, 5, c.metal, c.ink, 2.6); line(g, [[-22, -3], [22, -3]], c.shine, 2); } else { mid(g, 0, 0, 58, 17, 8, c.wood, c.ink, 2.6); for (const z of [-20, 20]) disc(g, z, 0, 6, c.pale, c.ink, 1.6); } for (const z of [-1, 1]) line(g, [[z * 27, -8], [z * 27, 8]], c.ink, 3.4); g.restore(); if (mark >= 0) num(g, mark, x, y - loose * 3, 10, c, loose > .5); };
export const gauge = (g, x, y, w, c) => { mid(g, x, y, 150, 36, 18, c.board2, c.edge, 2); for (let i = 0; i < 4; i++) num(g, i, x + (i - 1.5) * 34, y, 13, c, i === w); };
export const key = (g, x, y, up, c, off) => { tideKey(g, x, y, up, c, off); head(g, x, y + (up ? -34 : 47), -Math.PI / 2 * (up ? 1 : -1), 9, up ? c.pale : c.sea2, c.ink); if (!up) line(g, [[x - 7, y + 32], [x + 7, y + 32]], c.ink, 3); };
export const tag = (g, x, y, n, on, c) => badge(g, n ? 3 : 1, x, y, 10, c, on);
export const friend = (g, x, y, c) => mate(g, x, y, 4, c, { k: 1 });
