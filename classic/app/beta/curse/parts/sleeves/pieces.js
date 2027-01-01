// The pieces of this kind, drawn by code. Each is a function of its own, so that a painted one can take its place. x, y is the middle of a piece.
import { mid, disc, line, path, pips, mate, tideKey, sea, INK } from './hand.js';
const wide = w => 22 + w * 9;
export const rest = (g, x, y, c) => { mid(g, x, y + 20, 64, 8, 4, c.stone2, c.ink, 2); };
export const way = (g, x0, y0, x1, y1, c) => line(g, [[x0, y0], [x1, y1]], c.edge, 7);
/** a ring that stands across a way; up: the way goes up and down */
export const hoop = (g, x, y, n, up, c) => { const r = 8 + n * 4; g.save(); g.translate(x, y); if (up) g.rotate(Math.PI / 2); g.beginPath(); g.ellipse(0, 0, 7, r + 3, 0, 0, 7); g.strokeStyle = c.ink; g.lineWidth = 7.5; g.stroke(); g.strokeStyle = c.coral; g.lineWidth = 4; g.stroke(); g.restore(); if (up) pips(g, n, x + r + 20, y, c); else pips(g, n, x, y - r - 12, c); };
export const sleeve = (g, x, y, w, c, up) => { const W = wide(w), n = Math.round(w); if (up) mid(g, x + 3, y + 7, W, 34, 8, 'rgba(0,0,0,.25)'); mid(g, x, y, W, 34, 8, c.wood, c.ink, 2.6); for (let i = 0; i < n; i++) line(g, [[x + (i - (n - 1) / 2) * 8, y - 9], [x + (i - (n - 1) / 2) * 8, y + 9]], INK, 3); };
export const clamp = (g, x, y, w, ok, c) => { const W = wide(w) / 2 + 5; for (const z of [-1, 1]) path(g, [[x + z * (W - 7), y - 24], [x + z * W, y - 24], [x + z * W, y + 24], [x + z * (W - 7), y + 24]], null, c.ink, 8, false); for (const z of [-1, 1]) path(g, [[x + z * (W - 7), y - 24], [x + z * W, y - 24], [x + z * W, y + 24], [x + z * (W - 7), y + 24]], null, ok ? c.gold : c.metal, 4.4, false); mid(g, x, y + 36, 14 + w * 8, 17, 5, ok ? c.gold : c.board2, c.ink, 1.6); for (let i = 0; i < w; i++) line(g, [[x + (i - (w - 1) / 2) * 8, y + 31], [x + (i - (w - 1) / 2) * 8, y + 41]], ok ? INK : c.text, 3); };
export const cover = (g, x, y, c) => { mid(g, x, y, 72, 58, 10, c.metal + '66', c.ink, 2.6); mid(g, x, y, 66, 52, 8, null, c.shine, 2); disc(g, x, y - 29, 7, c.metal, c.ink, 2); };
export const stop = (g, x, y, c) => { g.setLineDash([5, 5]); mid(g, x, y, 74, 60, 11, null, c.metal2, 2.4); g.setLineDash([]); };
/** the slit before a clamp: shut it crosses it with two bars */
export const slit = (g, x, y, open, c) => { for (const z of [-1, 1]) { const k = z * (12 + open * 16); line(g, [[x + k, y - 27], [x + k, y + 27]], c.ink, 9); line(g, [[x + k, y - 27], [x + k, y + 27]], c.stone, 5); } };
export const key = (g, x, y, up, c, off) => tideKey(g, x, y, up, c, off);
export const water = (g, x, y, w, h, c, now) => sea(g, x, y, w, h, c, now, .5);
export const friend = (g, x, y, c) => mate(g, x, y, 1, c, { k: .85 });
