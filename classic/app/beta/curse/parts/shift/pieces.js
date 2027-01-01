// The pieces of this kind, drawn by code. Each is a function of its own, so that a painted one can take its place. x, y is the middle of a piece.
import { box, mid, disc, line, sign, badge, num, mate, LIT, INK } from './hand.js';
const SIGNS = [0, 1, 2, 7], tone = (n, c) => [c.coral, c.sea, c.leaf, c.gold][n];
export const rail = (g, x0, x1, y, c) => { box(g, x0, y + 20, x1 - x0, 10, 4, c.metal2, c.ink, 2); for (let x = x0 + 14; x < x1; x += 23) mid(g, x, y + 33, 6, 10, 2, c.wood2, c.ink, 1.2); };
export const guide = (g, x, y0, y1, c) => line(g, [[x, y0], [x, y1]], c.edge + '77', 1.4, [3, 6]);
export const cart = (g, x, y, n, c) => { mid(g, x + 2, y + 3, 40, 36, 7, 'rgba(0,0,0,.22)'); mid(g, x, y, 40, 34, 7, tone(n, c), c.ink, 2.6); mid(g, x, y - 11, 28, 4, 2, 'rgba(255,255,255,.3)'); sign(g, SIGNS[n], x, y + 1, 9.5, INK); for (const z of [-11, 11]) disc(g, x + z, y + 19, 5.5, c.metal2, c.ink, 2); };
/** the lock of a cart: a frame on the rail with its sign above */
export const lock = (g, x, y, n, done, c, z = 0) => { mid(g, x, y, 46, 48, 9, done ? LIT + '66' : null, done ? LIT : tone(n, c), 4); badge(g, SIGNS[n], x + z, y - 31, 9.5, c, done); };
/** the stop between two places; k: how far down it is, 1: free to pass. The sign is that of the cart that opens it */
export const stop = (g, x, y, n, k, c) => { const h = 46 - 32 * k; mid(g, x, y + 27 - h / 2, 9, h, 3, k > .5 ? c.leaf : c.coral, c.ink, 2.2); badge(g, SIGNS[n], x, y - 27, 9, c, k > .5); };
/** the stretch in which a cart keeps the stop open */
export const zone = (g, x0, x1, y, n, k, c) => { mid(g, (x0 + x1) / 2, y, x1 - x0, 8, 4, k > .5 ? LIT : c.coral, c.ink, 1.8); };
export const lane = (g, x, y, c) => mid(g, x + 14, y, 380, 48, 12, c.board2, c.edge, 1.6);
/** a rod, read from left to right: it begins under its first cart, and the second has to stand within the slot. Off, it is only an outline */
export const rod = (g, x0, x1, lo, hi, y, a, b, c, { on, fit, k }) => {
  g.save(); g.beginPath(); g.rect(40, y - 24, 380, 48); g.clip(); if (!on) g.globalAlpha *= .75; if (lo > 0) { if (on) { line(g, [[x0, y], [x0 + lo - 20, y]], c.ink, 11); line(g, [[x0, y], [x0 + lo - 20, y]], c.metal, 6); } else line(g, [[x0, y], [x0 + lo - 20, y]], c.line, 3, [7, 6]); } const A = x0 + lo - 20, W = hi - lo + 40; if (!on) g.setLineDash([7, 6]); box(g, A, y - 17, W, 34, 10, on ? c.metal : null, on ? c.ink : fit ? c.leaf : c.line, on ? 2.4 : 3); g.setLineDash([]); if (on) box(g, A + 5, y - 11, W - 10, 22, 8, c.hole, c.ink, 1.6); g.restore();
  const near = Math.abs(x0 - x1) < 20; for (let [x, n, r, y_] of [[x0, a, 9, near ? y + 11 : y], [x1, b, 10.5, near ? y - 7 : y]]) { const y = y_; disc(g, x, y, r + 3, tone(n, c), c.ink, 2); sign(g, SIGNS[n], x, y, r * .72, INK); } line(g, [[x0 - 5, y + 20], [x0 + 5, y + 20]], c.ink, 3);
};
export const toggle = (g, x, y, n, on, c) => { mid(g, x, y, 30, 42, 8, on ? c.gold : c.board2, c.ink, 2.4); num(g, n, x, y, 11, c, false); };
export const rest = (g, x, y, n, list, c) => { mid(g, x, y, 20 + 130 * n, 46, 12, c.wood2, c.ink, 2.6); for (let i = 0; i < n; i++) { const a = x + (i - (n - 1) / 2) * 130; mid(g, a, y, 118, 30, 8, c.hole, c.ink, 1.8); if (list[i]) { mid(g, a, y, 104, 18, 6, c.metal, c.ink, 2.2); num(g, list[i], a, y, 12, c, true); } } };
export const tag = (g, x, y, n, on, c) => num(g, n, x, y, 11, c, on);
export const friend = (g, x, y, c, rod) => { mate(g, x, y, 4, c, { k: .95, arm: rod ? -.3 : undefined }); if (rod) { mid(g, x + 20, y - 34, 40, 11, 5, c.metal, c.ink, 2); num(g, rod, x + 20, y - 34, 9, c, true); } };
