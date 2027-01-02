// The pieces of this kind, drawn by code. Each is a function of its own, so that a painted one can take its place. x, y is the middle of a piece, S the side of one place.
import { disc, path, line, badge, mate, mid, INK, LIT, head } from './hand.js';
export const ground = (g, x, y, S, c) => disc(g, x, y, 2.4, c.edge);
export const post = (g, x, y, c) => { disc(g, x + 1, y + 3, 12, 'rgba(0,0,0,.2)'); disc(g, x, y, 11, c.wood2, c.ink, 2.4); disc(g, x, y, 5, c.wood, c.ink, 1.4); };
/** a post that holds only while a mate holds it */
export const soft = (g, x, y, n, on, c) => { g.setLineDash(on ? [] : [4, 4]); disc(g, x, y, 15, on ? c.gold : c.board2, c.ink, 2.4); g.setLineDash([]); badge(g, n + 1, x, y, 10, c, on); };
export const stone = (g, x, y, S, c) => { const r = S * .43; path(g, [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i * Math.PI / 4 + .3, k = r * [1, .92, 1, .9, .97, 1, .9, .96][i]; return [x + Math.cos(a) * k, y + Math.sin(a) * k]; }), c.stone2, c.ink, 2.4); path(g, [[x - r * .5, y - r * .2], [x - r * .1, y - r * .55], [x + r * .35, y - r * .4]], null, c.stone, 3, false); };
/** the body in its own frame: its first cell on zero, S points to a place */
export const body = (g, cells, S, c, main, ghost) => { const P = cells.map(([x, y]) => [x * S, y * S]); g.lineCap = g.lineJoin = 'round'; if (ghost) { g.save(); g.setLineDash([2, 11]); line(g, P, c.edge, S * .8); g.setLineDash([]); line(g, P, c.board, S * .8 - 9); g.restore(); return; } line(g, P, c.ink, S * .8); line(g, P, main ? c.gold : c.wood, S * .8 - 5); line(g, P, 'rgba(255,255,255,.22)', 5); };
/** on: it turns about this one; post: one stands under it; arrow: it is latched, and the arrow tells when it is free */
export const socket = (g, x, y, on, c, under, arrow) => { disc(g, x, y, 13, on ? LIT : c.hole, c.ink, 2.6); if (under) disc(g, x, y, 7, on ? INK : c.wood, c.ink, 2); if (arrow !== undefined) { g.save(); g.translate(x, y); g.rotate(arrow); path(g, [[0, -25], [-7, -13], [7, -13]], c.coral, c.ink, 2); g.restore(); } };
/** the quarter a pulled end would pass, about the socket it turns on: to an arrow, or red up to what stops it */
export const quarter = (g, x, y, r, a, z, stop, c) => { const b = a + z * Math.PI / 2; for (const [s, w] of [[c.ink, 7], [stop ? c.coral : LIT, 3.6]]) { g.strokeStyle = s; g.lineWidth = w; g.lineCap = 'round'; g.setLineDash([2, 9]); g.beginPath(); g.arc(x, y, r, Math.min(a, b), Math.max(a, b)); g.stroke(); g.setLineDash([]); } if (!stop) head(g, x + Math.cos(b) * r, y + Math.sin(b) * r, b + z * Math.PI / 2, 9, LIT, c.ink); else for (const [s, w] of [[c.ink, 7], [c.coral, 3.6]]) for (const q of [-1, 1]) line(g, [[stop[0] - 7, stop[1] - 7 * q], [stop[0] + 7, stop[1] + 7 * q]], s, w); };
/** a post that is hidden by a body */
export const hint = (g, x, y) => disc(g, x, y, 8, null, 'rgba(30,15,5,.4)', 2.4);
export const face = (g, x, y, c, ghost) => { g.save(); if (ghost) g.globalAlpha *= .6; g.lineJoin = 'round'; path(g, Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8, k = i % 2 ? 15 : 24; return [x + Math.sin(a) * k, y - Math.cos(a) * k]; }), c.coral, c.ink, 2); g.restore(); };
export const place = (g, x, y, n, c, on) => { mid(g, x, y + 3, 64, 12, 6, c.board2, c.edge, 2); badge(g, n + 1, x + 34, y - 24, 12, c, on); };
export const friend = (g, x, y, c) => mate(g, x, y, 4, c);
