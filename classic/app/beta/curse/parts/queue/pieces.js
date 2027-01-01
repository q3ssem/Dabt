// The pieces of this kind, drawn by code. Each is a function of its own, so that a painted one can take its place. x, y is the middle of a piece.
import { box, mid, disc, line, head, arrow, sign, badge, word, mate, LIT, INK } from './hand.js';
const tone = (n, c) => [c.coral, c.gold, c.leaf, c.sea][n];
/** a piece: its number, and the sign by which a pocket knows it. want: it is the one asked for now */
export const piece = (g, x, y, n, s, c, { front, want, up } = {}) => { g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(x - 43, y - 14 + (up ? 6 : 2), 90, 38); mid(g, x, y, 92, 40, 11, c.wood, front ? c.ink : c.wood2, 2.6); mid(g, x, y - 13, 74, 4, 2, 'rgba(255,255,255,.28)'); disc(g, x - 24, y, 14, tone(s, c), c.ink, 2); sign(g, s, x - 24, y, 7.6, INK); mid(g, x + 20, y, 34, 30, 7, want ? LIT : c.pale, c.ink, want ? 2.6 : 1.6); word(g, String(n), x + 20, y, 22, INK); if (!front) { g.fillStyle = 'rgba(20,14,8,.26)'; g.fillRect(x - 46, y - 20, 92, 40); } };
export const lane = (g, x, y0, y1, c) => { box(g, x - 53, y0, 106, y1 - y0, 14, c.board2, c.edge, 2.4); head(g, x, y0 - 2, -Math.PI / 2, 10, c.gold, c.ink); };
export const exit = (g, x, y, c) => { mid(g, x, y, 116, 56, 12, c.stone2, c.ink, 2.6); mid(g, x, y + 2, 100, 46, 8, c.hole, c.ink, 2); arrow(g, x, y + 16, x, y - 15, c.gold, 5, 11); };
/** the order that is asked for: what went out is ticked, the next is lit */
export const list = (g, x, y, out, signs, n, c) => { const k = 62; mid(g, x, y, out.length * k + 10, 48, 12, c.board2, c.edge, 2); out.forEach((q, i) => { const a = x + (i - (out.length - 1) / 2) * k; mid(g, a, y, 54, 36, 8, i === n ? LIT : c.pale, c.ink, i === n ? 3 : 1.6); word(g, String(q + 1), a + 11, y, 20, INK); disc(g, a - 12, y, 11, tone(signs[q], c), INK, 1.4); sign(g, signs[q], a - 12, y, 6, INK); if (i < n) { g.fillStyle = 'rgba(30,20,10,.5)'; g.fillRect(a - 27, y - 18, 54, 36); line(g, [[a - 9, y + 1], [a - 2, y + 8], [a + 11, y - 8]], LIT, 4.4); } if (i) head(g, a - 27, y, 0, 5, c.text); }); };
/** a pocket for one piece, with the signs it takes. turn: it gives to the other row; slim, open: behind an opening, and whether the mate is there */
export const pocket = (g, x, y, signs, c, { turn, slim, open, to }) => {
  mid(g, x, y, 108, 52, 12, c.stone, c.ink, 2.6); mid(g, x, y, 97, 44, 9, c.hole, c.ink, 1.8); if (slim >= 0) { if (!open) for (const z of [-30, -10, 10, 30]) mid(g, x + z, y, 5, 50, 2.5, c.metal, c.ink, 1.4); badge(g, slim ? 7 : 6, x - 50, y - 24, 10, c, open); }
  signs.forEach((n, i) => { const a = x + (i - (signs.length - 1) / 2) * 27; disc(g, a, y + 38, 11.5, tone(n, c), c.ink, 1.6); sign(g, n, a, y + 38, 6, INK); });
  if (turn) { const u = x + 46, v = y + 38; for (const z of [-1, 1]) { line(g, [[u - z * 10, v - 5], [u + z * 10, v + 5]], c.ink, 5); line(g, [[u - z * 10, v - 5], [u + z * 10, v + 5]], LIT, 2.6); } head(g, u + 13, v + 7, .45, 5, LIT, INK); head(g, u - 13, v + 7, Math.PI - .45, 5, LIT, INK); }
  if (to >= 0) head(g, to ? x + 69 : x - 69, y, to ? 0 : Math.PI, 9, LIT, INK);
};
export const tag = (g, x, y, n, on, c) => badge(g, n ? 7 : 6, x, y, 11, c, on);
export const friend = (g, x, y, c) => mate(g, x, y, 4, c, { k: .95 });
