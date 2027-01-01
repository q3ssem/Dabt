// The pieces of this kind, drawn by code. Each is a function of its own, so that a painted one can take its place.
import { box, mid, path, line, badge, mate, INK, LIT } from './hand.js';
/** a tooth from its foot up. h: 0 to 3; ok: it is as long as the next print asks */
export const tooth = (g, x, foot, h, U, ok, c) => { const H = 12 + h * U; path(g, [[x - 15, foot], [x - 15, foot - H + 7], [x - 7, foot - H], [x + 7, foot - H], [x + 15, foot - H + 7], [x + 15, foot]], ok ? c.gold : c.metal, c.ink, 2.4); for (let i = 1; i <= 3; i++) if (h >= i - .5) line(g, [[x - 9, foot - i * U + 1], [x + 9, foot - i * U + 1]], c.ink, 2); };
export const bar = (g, x0, x1, y, c) => { box(g, x0, y, x1 - x0, 28, 8, c.wood, c.ink, 2.6); for (const k of [.34, .68]) line(g, [[x0 + 10, y + 28 * k], [x1 - 10, y + 28 * k]], c.wood2, 1.4); };
/** a print: a block with a hollow for every tooth. on: it is the next one; done: it has been pressed */
export const print = (g, X, y, want, U, on, done, c) => { const a = X[0] - 30, b = X[X.length - 1] + 30, h = 74; box(g, a, y - h / 2, b - a, h, 10, c.stone, on ? LIT : c.ink, on ? 4 : 2.2); want.forEach((v, i) => { const H = 12 + v * U, f = y + h / 2; path(g, [[X[i] - 16, f], [X[i] - 16, f - H + 7], [X[i] - 7, f - H], [X[i] + 7, f - H], [X[i] + 16, f - H + 7], [X[i] + 16, f]], done ? c.gold : c.hole, c.ink, 2); for (let k = 1; k <= v; k++) line(g, [[X[i] - 9, f - k * U + 1], [X[i] + 9, f - k * U + 1]], done ? INK : c.pale, 1.6); }); };
/** a jaw with an arrow under each of its teeth */
export const jaw = (g, X, y, teeth, held, c) => { const on = X.filter((_, i) => teeth[i]), a = Math.min(...on) - 20, b = Math.max(...on) + 20; g.save(); if (held) g.globalAlpha *= .45; box(g, a, y - 17, b - a, 34, 10, c.coral, c.ink, 2.4); line(g, [[a + 8, y + 11], [b - 8, y + 11]], 'rgba(0,0,0,.25)', 3); teeth.forEach((t, i) => { if (!t) return; const u = X[i]; mid(g, u, y - 1, 24, 22, 6, t > 0 ? c.pale : INK, c.ink, 1.6); path(g, [[u, y - 1 - t * 7], [u - 7, y - 1 + t * 5], [u + 7, y - 1 + t * 5]], t > 0 ? INK : c.pale); }); g.restore(); };
export const guide = (g, x, y0, y1, c) => line(g, [[x, y0], [x, y1]], c.edge, 1.4, [2, 6]);
export const mark = (g, n, x, y, c, on) => badge(g, n + 1, x, y, 13, c, on);
export const friend = (g, x, y, c) => mate(g, x, y, 0, c);
