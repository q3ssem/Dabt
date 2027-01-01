// The pieces of this kind, drawn by code. Each is a function of its own, so that a painted one can take its place. x, y is the middle of a piece.
import { box, mid, disc, path, line, sign, badge, lock, mate, INK } from './hand.js';
export const rail = (g, y, x0, x1, c) => { box(g, x0 - 22, y - 11, x1 - x0 + 44, 22, 11, c.stone, c.ink, 2.2); box(g, x0 - 14, y - 5, x1 - x0 + 28, 10, 5, c.hole); };
export const cam = (g, x, y, c, on) => { path(g, [[x - 17, y + 14], [x - 19, y - 4], [x - 8, y - 19], [x + 10, y - 18], [x + 19, y - 2], [x + 16, y + 14]], on ? c.gold : c.wood, c.ink, 2.6); disc(g, x, y, 6.5, c.metal2, c.ink, 2); };
export const carrier = (g, x, y, left, c, up) => { const z = left ? 1 : -1; if (up) disc(g, x + 2, y + 4, 22, 'rgba(0,0,0,.25)'); path(g, [[x + z * 20, y - 22], [x - z * 12, y - 22], [x - z * 16, y], [x - z * 12, y + 22], [x + z * 20, y + 22], [x + z * 20, y + 13], [x - z * 1, y + 11], [x - z * 1, y - 11], [x + z * 20, y - 13]], c.metal, c.ink, 2.6); disc(g, x - z * 8, y, 4, c.shine, c.ink, 1.6); };
/** dir 1: it rises to the right */
export const nub = (g, x, y, n, dir, c) => { path(g, [[x - dir * 20, y - 8], [x + dir * 20, y - 8], [x + dir * 20, y - 25]], c.coral, c.ink, 2); badge(g, n, x, y + 17, 11, c); };
/** up: 0 when it blocks the rail, 1 when it is lifted */
export const bar = (g, x, y, n, up, c) => { mid(g, x, y - 4 - up * 20, 12, 30, 4, c.metal, c.ink, 2.2); badge(g, n, x, y + 17, 11, c); };
export const lip = (g, x, y, n, up, c) => { box(g, x - 24, y - 34, 48, 62, 8, c.hole, c.ink, 2); box(g, x - 19, y - 6 - up * 24, 38, 44 - 12 + up * 2, 7, up > .5 ? c.gold : c.wood, c.ink, 2.2); badge(g, n, x, y + 9 - up * 24, 12, c, up > .9); };
export const star = (g, x, y, c) => { disc(g, x, y, 21, c.board2, c.edge, 2); sign(g, 7, x, y, 12, c.gold); };
export const shut = (g, x, y, c) => lock(g, x, y, 13, c, c.coral);
export const friend = (g, x, y, c) => mate(g, x, y, 1, c);
