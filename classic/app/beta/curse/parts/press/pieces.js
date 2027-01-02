// The pieces of this kind, drawn by code. Each is a function of its own, so that a painted one can take its place. x, y is the middle of a piece.
import { box, mid, disc, line, path, sign, badge, pips, mate, LIT, INK, CREAM } from './hand.js';
export const wall = (g, x, y0, y1, c) => box(g, x - 4, y0, 12, y1 - y0, 4, c.stone2, c.ink, 2);
export const rest = (g, x, y, c) => { for (const z of [-1, 1]) line(g, [[x + z * 30, y - 14], [x + z * 30, y + 14]], c.edge, 4); mid(g, x, y, 54, 36, 8, c.board2, c.edge, 1.4); };
/** a prop: a short post that touches the plunger above and the one below */
export const prop = (g, x, y, c) => { mid(g, x, y, 46, 50, 5, c.wood, c.ink, 2.6); line(g, [[x - 16, y - 18], [x + 16, y + 18]], c.wood2, 4); line(g, [[x + 16, y - 18], [x - 16, y + 18]], c.wood2, 4); for (const z of [-1, 1]) mid(g, x, y + z * 23, 54, 7, 3, c.wood2, c.ink, 1.8); };
/** where a plunger is borne: a shoe that is lit, with a thread to the end of a plunger that has gone far. up: what bears it stands under it */
export const shoe = (g, x, y, end, up, c) => { const z = up ? -1 : 1; if (end > x + 30) { line(g, [[x + 28, y], [end, y]], c.ink, 5); line(g, [[x + 28, y], [end, y]], LIT, 2.4); } g.save(); g.globalAlpha *= .4; mid(g, x, y, 74, 17, 8, LIT); g.restore(); mid(g, x, y, 60, 9, 4, LIT, c.ink, 2); path(g, [[x, y + z * 3], [x - 7, y - z * 7], [x + 7, y - z * 7]], LIT, c.ink, 1.8); };
export const spring = (g, x0, x1, y, c) => { if (x1 - x0 < 3) return; const L = [[x0, y]], n = 9; for (let i = 1; i < n; i++) L.push([x0 + (x1 - x0) * i / n, y + (i % 2 ? -11 : 11)]); L.push([x1, y]); line(g, L, c.ink, 5); line(g, L, c.metal, 2.6); };
/** a plunger: a cell for each degree, with the tongues it loads there; the cell of degree 0 is the last on the right. x: where the cell of degree 0 stands */
export const plunger = (g, x, y, w, load, now, c, held) => {
  box(g, x - w * 3.5, y - 20, w * 4, 40, 7, c.metal, held ? c.ink : c.coral, held ? 2.6 : 3.4); load.forEach((l, d) => { const a = x - d * w, on = d === now; mid(g, a, y, w - 10, 31, 5, on ? c.gold : c.board, c.ink, 1.6); l.forEach((t, i) => sign(g, SIGNS[t], a + (i - (l.length - 1) / 2) * 20, y, 7.6, on ? INK : c.text)); });
};
const SIGNS = [0, 1, 2, 7];
/** a bar between two cells, shut while the tongue on it is loaded */
export const bolt = (g, x, y, t, shut, c) => { mid(g, x, y, 9, 46, 3, shut ? c.coral : c.stone, c.ink, 2); badge(g, SIGNS[t], x, y - 24, 10, c, !shut); if (shut) line(g, [[x - 7, y + 24], [x + 7, y + 24]], c.coral, 5); };
export const window = (g, x, y, w, c) => { mid(g, x, y, w - 1, 52, 7, null, c.ink, 7); mid(g, x, y, w - 1, 52, 7, null, LIT, 3.4); };
/** a tongue: pressed down while anything loads it, the dots tell how many */
export const tongue = (g, x, y, t, loads, c) => { mid(g, x, 506, 70, 26, 6, c.wood2, c.ink, 2.4); path(g, [[x - 21, 496], [x - 21, y - 20], [x - 14, y - 30], [x + 14, y - 30], [x + 21, y - 20], [x + 21, 496]], loads ? c.metal : c.gold, c.ink, 2.6); sign(g, SIGNS[t], x, y - 11, 9.5, INK); if (loads) pips(g, loads, x, 508, c); else line(g, [[x - 8, 507], [x - 2, 513], [x + 9, 501]], CREAM, 4); };
/** the clip: it holds this plunger from going back until a prop stands on the rest it points to */
export const clip = (g, x, y, r, c, shut) => { line(g, [[x, y], [x, r], [x + 18, r]], c.ink, 7); line(g, [[x, y], [x, r], [x + 18, r]], shut ? c.coral : c.leaf, 3.6); for (const q of [-8, 8]) line(g, [[x + 18, r], [x + 10, r + q]], shut ? c.coral : c.leaf, 3.6); disc(g, x, y, 12, shut ? c.coral : c.leaf, c.ink, 2.4); if (shut) path(g, [[x - 5, y], [x + 4, y - 6], [x + 4, y + 6]], c.pale, c.ink, 1); else disc(g, x, y, 4.4, c.pale, c.ink, 1); };
export const tag = (g, x, y, n, on, c) => badge(g, n ? 3 : 4, x, y, 10, c, on);
export const friend = (g, x, y, c) => mate(g, x, y, 4, c, { k: .88 });
