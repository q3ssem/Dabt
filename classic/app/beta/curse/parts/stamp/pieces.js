// The pieces of this kind, drawn by code. Each is a function of its own, so that a painted one can take its place. x, y is the middle of a piece.
import { box, mid, disc, path, line, badge, mate, INK } from './hand.js';
const tone = (n, c) => [c.sea, c.coral, c.leaf][n];
/** three stuffs, told apart by their weave: dots, stripes, a net */
export const weave = (g, n, x, y, w, c, edge = 2) => {
  mid(g, x, y, w, w, Math.min(5, w / 5), tone(n, c), c.ink, edge); const k = w / 2 - (w < 30 ? 2 : 4); g.save(); g.beginPath(); g.rect(x - k - 1, y - k - 1, k * 2 + 2, k * 2 + 2); g.clip(); g.fillStyle = g.strokeStyle = c.pale; g.lineWidth = 2;
  if (n === 0) { const d = w < 30 ? w / 3.4 : Math.max(6.5, w / 5); for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { if (Math.abs(a * d) > k || Math.abs(b * d) > k) continue; g.beginPath(); g.arc(x + a * d, y + b * d, 1.8, 0, 7); g.fill(); } } else { g.beginPath(); for (let a = -k * 2; a <= k * 2; a += 8) { g.moveTo(x + a - k, y + k); g.lineTo(x + a + k, y - k); if (n === 2) { g.moveTo(x + a - k, y - k); g.lineTo(x + a + k, y + k); } } g.stroke(); } g.restore();
};
export const plate = (g, x, y, k, c) => { box(g, x - 9, y - 9, k * 4 + 18, k * 4 + 18, 12, c.wood2, c.ink, 2.6); box(g, x, y, k * 4, k * 4, 4, c.board2, c.ink, 1.6); for (let i = 1; i < 4; i++) { line(g, [[x + i * k, y], [x + i * k, y + k * 4]], c.edge, 1); line(g, [[x, y + i * k], [x + k * 4, y + i * k]], c.edge, 1); } };
/** the layers of a place: each higher one a little smaller, so that the edge of those under it is seen. The old drawing has a gold frame and a flower */
export const pile = (g, x, y, k, list, old, c) => { [...list].forEach((n, h) => { const w = k - 3 - h * 13; if (h === 0 && old) { mid(g, x, y, w, w, 5, c.gold, c.ink, 2); weave(g, +n, x, y, w - 9, c, 1.4); if (list.length === 1) flower(g, x, y, c); } else weave(g, +n, x, y, w - (old && h === 1 ? 5 : 0), c); }); };
export const flower = (g, x, y, c) => { disc(g, x, y, 12, c.gold, c.ink, 1.6); for (let i = 0; i < 5; i++) { const q = i * Math.PI * .4 - Math.PI / 2; disc(g, x + Math.cos(q) * 6, y + Math.sin(q) * 6, 3.2, c.pale, c.ink, 1); } disc(g, x, y, 2.6, c.ink); };
/** a foil: clear, with a grip; what it took hangs on it */
export const foil = (g, x, y, f, k, got, c) => {
  const w = Math.max(...f.cells.map(q => q[0])) + 1, h = Math.max(...f.cells.map(q => q[1])) + 1, at = ([a, b]) => [x + (a + .5 - w / 2) * k, y + (b + .5 - h / 2) * k];
  f.cells.forEach((q, i) => { const [a, b] = at(q); if (got[i]) weave(g, f.stuff, a, b, k - 1, c); else { mid(g, a, b, k, k, 4, c.shine, c.ink, 2); weave(g, f.stuff, a, b, k * .76, c, 1); } });
};
/** the plate in little, with the mark of a foil on it */
export const map = (g, x, y, cells, [a, b], on, c) => { const k = 7; mid(g, x, y, k * 4 + 2, k * 4 + 2, 2, c.pale, c.edge, 1.2); for (const [u, v] of cells) { g.fillStyle = on ? '#f0a800' : '#56707c'; g.strokeStyle = INK; g.lineWidth = 1; g.beginPath(); g.rect(x - 14 + (a + u) * k, y - 14 + (b + v) * k, k, k); g.fill(); g.stroke(); } };
export const card = (g, x, y, full, c) => mid(g, x, y, 97, 136, 12, full ? c.ground : c.board2, c.edge, full ? 3 : 2);
export const cover = (g, x, y, k, c) => { g.save(); g.globalAlpha *= .45; mid(g, x, y, k - 1, k - 1, 4, c.metal, c.ink, 2.4); g.restore(); mid(g, x, y, k - 2, k - 2, 4, null, c.ink, 3); for (const z of [-16, 0, 16]) { mid(g, x + z, y, 6, k - 4, 2, c.metal, c.ink, 1.4); } for (const d of [-1, 1]) for (const e of [-1, 1]) disc(g, x + d * (k / 2 - 8), y + e * (k / 2 - 8), 3, c.metal2, c.ink, 1); };
/** the cover in little: where it lies on this side */
export const key = (g, x, y, list, on, c) => { mid(g, x, y, 60, 64, 10, on ? c.gold : c.board2, c.ink, on ? 3 : 2); const k = 12; for (let i = 0; i < 16; i++) { const hid = list.includes(i); g.fillStyle = hid ? '#3f5660' : c.pale; g.strokeStyle = c.ink; g.lineWidth = 1; g.beginPath(); g.rect(x - 24 + i % 4 * k, y - 24 + (i >> 2) * k, k, k); g.fill(); g.stroke(); } };
export const eye = (g, x, y, n, on, c) => badge(g, n ? 7 : 1, x, y, 10, c, on);
export const friend = (g, x, y, c) => mate(g, x, y, 4, c, { k: .95 });
