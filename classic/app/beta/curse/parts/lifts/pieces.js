// The pieces of this kind, drawn by code. Each is a function of its own, so that a painted one can take its place. x, y is the middle of a piece.
import { box, mid, disc, path, line, lock, num, word, mate, tideKey, sea, LIT, INK } from './hand.js';
export const guide = (g, x, y0, y1, c) => { box(g, x - 5, y0 - 30, 10, y1 - y0 + 44, 5, c.stone, c.ink, 2); };
/** the degrees of the water at which a free platform stands here */
export const degrees = (g, x, y, list, c, on) => { const t = list.join(' '), w = 11 + list.length * 12; mid(g, x - 20, y, w, 20, 6, on ? LIT : c.board2, c.edge, 1.4); word(g, t, x - 20, y, 14, on ? INK : c.text); };
export const hook = (g, x, y, c) => { path(g, [[x + 6, y + 5], [x + 20, y + 5], [x + 24, y], [x + 22, y - 7]], null, c.ink, 6.4, false); path(g, [[x + 6, y + 5], [x + 20, y + 5], [x + 24, y], [x + 22, y - 7]], null, c.metal, 3.4, false); };
export const goal = (g, x, y, locked, c, done) => { g.save(); mid(g, x, y - 13, 56, 52, 10, done ? c.gold + '55' : null, c.gold, 3.4); g.restore(); if (locked) lock(g, x + 20, y - 38, 9, c); else { disc(g, x + 20, y - 38, 10, c.sea2, c.ink, 1.6); line(g, [[x + 14, y - 38], [x + 17, y - 41], [x + 20, y - 38], [x + 23, y - 41], [x + 26, y - 38]], c.pale, 2); } };
export const platform = (g, x, y, n, locked, c) => { mate(g, x, y - 5, n, c, { k: .62 }); mid(g, x, y, 48, 12, 4, c.wood, c.ink, 2.2); if (locked) lock(g, x, y + 2, 11, c); };
export const arm = (g, x0, x1, y, c) => { box(g, x0 + 20, y - 4, x1 - x0 - 4, 8, 3, c.coral, c.ink, 2); disc(g, x1 + 12, y, 6, c.coral, c.ink, 2); };
export const bolt = (g, x0, x1, y, c) => { line(g, [[x0, y], [x1, y]], c.ink, 8); line(g, [[x0, y], [x1, y]], c.gold, 4); for (const x of [x0, x1]) { line(g, [[x, y], [x, y - 16]], c.ink, 8); line(g, [[x, y], [x, y - 16]], c.gold, 4); lock(g, x, y - 1, 9, c); } };
export const gauge = (g, x, y, w, c) => { for (let i = 0; i < 4; i++) num(g, i, x, y - i * 32, 13, c, i === w); };
export const key = (g, x, y, up, c, off) => tideKey(g, x, y, up, c, off);
export const water = (g, y, c, now, B) => sea(g, 11, y, 408, B - y, c, now, .45);
export const rope = (g, x, y0, y1, c) => { line(g, [[x, y0], [x, y1]], c.ink, 4.6); line(g, [[x, y0], [x, y1]], c.pale, 2); };
export const friend = (g, x, y, c, up) => mate(g, x, y, 4, c, { k: .9, arm: up ? -Math.PI / 2 : undefined });
