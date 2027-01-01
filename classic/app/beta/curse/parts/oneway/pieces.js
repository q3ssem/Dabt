// The pieces of this kind, drawn by code. Each is a function of its own, so that a painted one can take its place. x, y is the middle of a piece.
import { mid, disc, path, badge, mate, LIT, INK } from './hand.js';
const WHO = [0, 2];
export const ground = (g, x, y, k, odd, c) => mid(g, x, y, k - 2, k - 2, 7, odd ? c.board2 : c.board, c.edge + '66', 1.2);
export const wall = (g, x, y, k, c) => { mid(g, x, y, k - 6, k - 6, 8, c.stone2, c.ink, 2.6); for (const [a, b, w] of [[-14, -18, 32], [18, -18, 24], [-20, 1, 20], [8, 1, 32], [-14, 20, 32], [18, 20, 24]]) mid(g, x + a, y + b, w, 16, 4, c.stone, c.ink, 1.4); };
export const home = (g, x, y, k, n, c, on) => { g.setLineDash([7, 5]); mid(g, x, y, k - 22, k - 22, 12, on ? c.gold + '66' : null, c.gold, 3.4); g.setLineDash([]); badge(g, WHO[n], x, y, 11, c, on); };
/** a door between two cells. r: how it stands; a: where its arrow points now; still: it never turns; want: where it has to point at last, or null */
export const door = (g, x, y, r, k, a, c, { still, want, right }) => {
  g.save(); g.translate(x, y); g.rotate(r); mid(g, 0, 0, 15, k - 4, 5, still ? c.stone2 : c.wood, c.ink, 2.4); for (const z of [-1, 1]) mid(g, 0, z * (k / 2 - 6), 21, 11, 4, c.metal2, c.ink, 2); g.restore();
  if (want !== null) { g.save(); g.translate(x, y); g.rotate(want); path(g, [[26, 0], [8, -16], [8, -8], [-20, -8], [-20, 8], [8, 8], [8, 16]], right ? LIT : null, c.ink, 7); path(g, [[26, 0], [8, -16], [8, -8], [-20, -8], [-20, 8], [8, 8], [8, 16]], right ? LIT : null, c.gold, 3.6); g.restore(); }
  g.save(); g.translate(x, y); g.rotate(a); path(g, [[17, 0], [4, -10.5], [4, -4.5], [-13, -4.5], [-13, 4.5], [4, 4.5], [4, 10.5]], still ? c.metal : c.coral, c.ink, 2.2); g.restore(); if (still) for (const z of [-1, 1]) { const q = [Math.cos(r + Math.PI / 2) * z * (k / 2 - 6), Math.sin(r + Math.PI / 2) * z * (k / 2 - 6)]; disc(g, x + q[0], y + q[1], 3, c.pale, c.ink, 1.2); }
};
/** two doors that turn together carry two rings of one chain */
export const chain = (g, x, y, c) => { disc(g, x, y, 11, INK, '#f3dca6', 1.6); for (const z of [-1, 1]) { g.save(); g.translate(x + z * 3, y); mid(g, 0, 0, 9, 6.4, 3.2, null, LIT, 2); g.restore(); } };
export const walker = (g, x, y, n, c) => mate(g, x, y, WHO[n], c, { k: n ? .84 : 1.06 });
export const tag = (g, x, y, n, on, c, r) => badge(g, n ? 7 : 6, x, y, r, c, on);
export const friend = (g, x, y, c) => mate(g, x, y, 4, c, { k: 1, arm: -.6 });
