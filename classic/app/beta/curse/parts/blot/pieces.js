// The pieces of this kind, drawn by code. Each is a function of its own, so that a painted one can take its place. x, y is the middle of a piece.
import { box, mid, disc, line, badge, mate, LIT, INK, TAU } from './hand.js';
const tone = (n, c) => n === 1 ? c.coral : c.sea, SIGNS = [0, 1, 2];
const shape = (g, x, y, n, r) => { g.beginPath(); if (n === 1) for (let i = 0; i <= 24; i++) { const q = i / 24 * TAU, k = r * (1 + .12 * Math.sin(q * 5)); g.lineTo(x + Math.cos(q) * k, y + Math.sin(q) * k); } else { g.moveTo(x, y - r * 1.15); g.lineTo(x + r * 1.15, y); g.lineTo(x, y + r * 1.15); g.lineTo(x - r * 1.15, y); } g.closePath(); };
/** two stuffs, told apart by their outline and their weave: a round one with dots, a diamond with stripes */
export const drop = (g, x, y, n, r, c, ghost) => {
  shape(g, x, y, n, r); g.lineJoin = 'round'; if (ghost) { g.setLineDash([4, 4]); g.strokeStyle = c.gold; g.lineWidth = 2.6; g.stroke(); g.setLineDash([]); return; } g.fillStyle = tone(n, c); g.fill(); g.strokeStyle = c.ink; g.lineWidth = r > 12 ? 2.4 : 1.6; g.stroke(); g.save(); shape(g, x, y, n, r - 1); g.clip(); g.fillStyle = g.strokeStyle = c.pale;
  if (n === 1) for (const [a, b] of [[0, 0], [-.5, -.35], [.5, -.35], [-.5, .4], [.5, .4]]) { g.beginPath(); g.arc(x + a * r, y + b * r, Math.max(1.3, r * .12), 0, TAU); g.fill(); } else { g.lineWidth = Math.max(1.4, r * .13); g.beginPath(); for (const k of [-.6, 0, .6]) { g.moveTo(x + k * r - r, y + r); g.lineTo(x + k * r + r, y - r); } g.stroke(); } g.restore();
};
/** a plate. Above: the signs of the stamps that fit it; below: the stuffs it can carry; a gold frame: what has to lie here at last */
export const plate = (g, x, y, c, { mid: m, want, right, fits, takes }) => {
  mid(g, x + 2, y + 4, 94, 134, 14, 'rgba(0,0,0,.18)'); mid(g, x, y, 94, 134, 14, c.stone, c.ink, 2.4); if (m) { disc(g, x, y, 30, c.metal2, c.ink, 2.4); disc(g, x, y, 24, c.board, c.ink, 1.6); } else mid(g, x, y, 76, 60, 10, c.board, c.ink, 1.8);
  if (want) { mid(g, x, y, 72, 56, 9, right ? LIT + '55' : null, right ? LIT : c.gold, 4); drop(g, x, y, want, 19, c, true); } fits.forEach((f, i) => badge(g, SIGNS[f], x + (i - (fits.length - 1) / 2) * 27, y - 48, 11, c)); takes.forEach((t, i) => drop(g, x + (i - (takes.length - 1) / 2) * 26, y + 49, t + 1, 8, c));
};
export const damp = (g, x, y, n, c) => { g.save(); g.globalAlpha *= .45; drop(g, x, y, n, 13, c); g.restore(); };
/** the face of a stamp: f 0 dry, 1 or 2 full, 3 or 4 damp */
export const stamp = (g, x, y, n, soaks, f, c) => {
  mid(g, x + 3, y + 5, 74, 84, 14, 'rgba(0,0,0,.2)'); mid(g, x, y - 32, 26, 36, 9, c.wood2, c.ink, 2.2); mid(g, x, y + 2, 74, 62, 12, c.wood, c.ink, 2.4); badge(g, SIGNS[n], x, y - 38, 13, c, true); mid(g, x, y + 9, 58, 40, 9, f && f < 3 ? c.pale : '#f6ead0', c.ink, 1.8); if (f && f < 3) drop(g, x, y + 9, f, 15, c); else if (f) { g.save(); g.globalAlpha *= .4; drop(g, x, y + 9, f - 2, 12, c); g.restore(); line(g, [[x - 20, y + 23], [x - 10, y + 19], [x, y + 23], [x + 10, y + 19], [x + 20, y + 23]], c.sea2, 2.4); }
  soaks.forEach((t, i) => drop(g, x + (i - (soaks.length - 1) / 2) * 24, y + 46, t + 1, 8, c));
};
export const place = (g, x, y, c) => mid(g, x, y + 2, 86, 122, 14, c.board2, c.edge, 1.8);
export const stand = (g, x, y, c) => { mid(g, x, y + 2, 92, 122, 14, c.board2, c.gold, 3); for (const z of [-24, 0, 24]) line(g, [[x + z - 5, y + 20], [x + z + 5, y + 8], [x + z - 5, y - 4], [x + z + 5, y - 16], [x + z - 3, y - 28]], c.coral, 4); mid(g, x, y + 38, 72, 12, 4, c.metal2, c.ink, 2); };
export const glass = (g, x, y, n, open, c) => { if (!open) { box(g, x - 41, y - 33, 82, 66, 10, 'rgba(170,215,225,.5)', c.ink, 2.6); line(g, [[x - 28, y + 18], [x - 4, y - 24]], '#ffffff99', 4); line(g, [[x - 12, y + 22], [x + 8, y - 12]], '#ffffff77', 3); } else box(g, x - 41, y - 42, 82, 9, 4, 'rgba(170,215,225,.8)', c.ink, 2); badge(g, n ? 7 : 6, x + 40, y - 30, 10, c, open); };
export const tag = (g, x, y, n, on, c) => badge(g, n ? 7 : 6, x, y, 11, c, on);
export const friend = (g, x, y, c) => mate(g, x, y, 4, c, { k: 1 });
