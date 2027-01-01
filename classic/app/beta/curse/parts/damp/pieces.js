// The pieces of this kind, drawn by code. Each is a function of its own, so that a painted one can take its place. x, y is the middle of a piece.
import { box, mid, disc, line, badge, mate, tideKey, sea, INK, LIT } from './hand.js';
/** wet: 0 dry to 1 wet; ask: 'o' or '-'; done: it is as it is asked to be */
export const panel = (g, x, y, w, h, wet, ask, done, c) => {
  mid(g, x, y, w, h, 9, c.stone, c.ink, 2.2); if (wet > .02) { g.save(); g.globalAlpha *= wet; mid(g, x, y, w - 5, h - 5, 7, c.sea2); for (let i = 0; i < 3; i++) { const v = y - h * .28 + i * h * .2; g.strokeStyle = c.pale; g.lineWidth = 2; g.beginPath(); for (let k = 0; k <= 8; k++) { const u = x - w * .34 + k * w * .085, z = v + (k % 2 ? 3 : -3); k ? g.lineTo(u, z) : g.moveTo(u, z); } g.stroke(); } g.restore(); }
  badge(g, ask === 'o' ? 6 : 4, x + w / 2 - 17, y + h / 2 - 17, 12, c, done);
};
export const ledge = (g, x0, x1, y, c) => { box(g, x0, y + 18, x1 - x0, 12, 4, c.wood, c.ink, 2.2); };
export const sponge = (g, x, y, c, up) => { if (up) mid(g, x + 4, y + 7, 46, 30, 7, 'rgba(0,0,0,.25)'); mid(g, x, y - 14, 12, 20, 4, c.wood2, c.ink, 2); mid(g, x, y + 2, 48, 24, 8, c.gold, c.ink, 2.4); for (const k of [-14, -4, 7, 16]) disc(g, x + k, y + 3 + (k % 3), 2, c.wood2); };
export const cover = (g, x, y, w, h, c) => { mid(g, x, y, w, h, 9, null, c.metal2, 7); mid(g, x, y, w, h, 9, null, c.shine, 2); for (let k = -1; k <= 1; k++) line(g, [[x + k * w * .25, y - h / 2 + 4], [x + k * w * .25, y + h / 2 - 4]], c.metal2, 6); disc(g, x, y, 9, c.metal, c.ink, 2.2); };
export const stop = (g, x, y, w, h, c) => { g.setLineDash([5, 5]); mid(g, x, y, w + 4, h + 4, 11, null, c.metal2, 2.6); g.setLineDash([]); };
export const water = (g, x, y, w, h, c, now) => sea(g, x, y, w, h, c, now, .55);
export const key = (g, x, y, up, c, off) => tideKey(g, x, y, up, c, off);
/** the small drawing of a whole print */
export const tablet = (g, x, y, wall, c, on, done) => { mid(g, x, y, 92, 66, 9, c.board2, on ? LIT : c.edge, on ? 4 : 2); for (let i = 4; i < 16; i++) { if (wall[i] === '#') continue; const u = x - 30 + (i & 3) * 20, v = y - 19 + ((i >> 2) - 1) * 19; mid(g, u, v, 17, 16, 3, wall[i] === 'o' ? c.sea2 : c.stone, c.ink, 1.4); if (wall[i] === 'o') disc(g, u, v, 3, c.pale); } if (done) badge(g, 7, x + 42, y - 30, 11, c, true); };
export const friend = (g, x, y, c) => mate(g, x, y, 1, c, { k: 1.15 });
