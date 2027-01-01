// The pieces of this kind, drawn by code. Each is a function of its own, so that a painted one can take its place. x, y is the middle of a piece.
import { box, mid, disc, line, beam, sign, badge, mate, INK, CREAM } from './hand.js';
/** one line or two, which tell one hollow from the other */
export const stripes = (g, n, x, y, h, c) => { for (let i = 0; i <= n; i++) line(g, [[x + i * 7 - n * 3.5, y - h / 2], [x + i * 7 - n * 3.5, y + h / 2]], c, 3.4); };
export const tool = (g, x, y, n, home, star, c, { w = 104, up } = {}) => { if (up) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x - w / 2 + 4, y - 14, w, 38); } mid(g, x, y, w, 40, 12, star ? c.gold : c.wood, c.ink, 2.4); mid(g, x, y - 12, w - 18, 4, 2, 'rgba(255,255,255,.28)'); badge(g, n, x - 26, y, 14, c); if (star) sign(g, 7, x + 27, y, 11, INK); else stripes(g, home, x + 29, y, 22, INK); };
export const well = (g, x, y0, y1, n, c, open) => { const w = 124; box(g, x - w / 2 - 10, y0 - 6, w + 20, y1 - y0 + 12, 14, c.stone, c.ink, 2.6); box(g, x - w / 2, y0 - (open[0] ? 8 : 0), w, y1 - y0 + (open[0] ? 8 : 0) + (open[1] ? 8 : 0), 8, c.hole, c.ink, 2); stripes(g, n, x - w / 2 - 22, (y0 + y1) / 2, 34, c.text); };
export const shelf = (g, x, y, c) => line(g, [[x - 56, y], [x + 56, y]], 'rgba(255,255,255,.13)', 2, [3, 6]);
export const peg = (g, x, y, signs, c) => { mid(g, x, y, 112, 48, 14, c.board2, c.edge, 2.4); line(g, [[x - 34, y + 10], [x + 34, y + 10]], c.edge, 4); signs.forEach((n, i) => badge(g, n, x + (i - (signs.length - 1) / 2) * 32, y + 42, 13, c)); };
export const lid = (g, x, y, c) => { mid(g, x, y, 142, 18, 7, c.metal, c.ink, 2.4); mid(g, x, y - 3, 122, 3, 1.5, c.shine); disc(g, x, y, 5, c.metal2, c.ink, 1.4); };
export const tray = (g, x, y, c) => { mid(g, x, y + 20, 114, 8, 4, c.wood2, c.ink, 2); line(g, [[x - 57, y + 20], [x - 57, y + 8]], c.ink, 3); line(g, [[x + 57, y + 20], [x + 57, y + 8]], c.ink, 3); };
export const friend = (g, x, y, c) => mate(g, x, y, 4, c, { k: 1.05 });
