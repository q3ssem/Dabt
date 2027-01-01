// The pieces of this kind, drawn by code. Each is a function of its own, so that a painted one can take its place. x, y is the middle of a piece.
import { mid, disc, line, path, badge, mate, LIT, INK } from './hand.js';
/** a hold: a ring for a hand, a wedge for a foot, a ring on a wedge for either. goal: which limb ends here, or -1 */
export const hold = (g, x, y, kind, c, { fold, goal = -1 } = {}) => {
  const a = fold ? c.metal : goal >= 0 ? c.gold : c.stone; if (kind & 1) disc(g, x + 2, y + 3, 15, 'rgba(0,0,0,.18)'); if (kind & 2) path(g, [[x - 17, y + 3], [x + 17, y + 3], [x + 12, y + 15], [x - 12, y + 15]], a, c.ink, 2.2);
  if (kind & 1) { const q = kind === 3 ? y - 4 : y; disc(g, x, q, 11, null, c.ink, 9); disc(g, x, q, 11, null, a, 5); disc(g, x, q, 6, c.hole); } if (kind === 2) line(g, [[x - 11, y + 7], [x + 11, y + 7]], c.stone2, 2);
};
export const gone = (g, x, y, kind, c) => { g.save(); g.globalAlpha *= .8; g.setLineDash([4, 4]); mid(g, x, y, 30, 30, 9, null, c.line, 2.2); g.setLineDash([]); g.restore(); if (kind) line(g, [[x - 5, y], [x + 5, y]], c.line, 2); };
/** the hinge between the two places of a hold that turns */
export const hinge = (g, x0, y0, x1, y1, k, c) => { line(g, [[x0, y0], [x1, y1]], c.ink, 7); line(g, [[x0, y0], [x1, y1]], c.metal, 3.4); const x = (x0 + x1) / 2, y = (y0 + y1) / 2, r = Math.atan2(y1 - y0, x1 - x0) + (k > .5 ? 0 : Math.PI); disc(g, x, y, 10, c.metal2, c.ink, 2); path(g, [[x + Math.cos(r) * 7, y + Math.sin(r) * 7], [x + Math.cos(r + 2.4) * 6, y + Math.sin(r + 2.4) * 6], [x + Math.cos(r - 2.4) * 6, y + Math.sin(r - 2.4) * 6]], c.pale); };
export const crack = (g, x, y, n, on, c) => { if (!on) path(g, [[x - 13, y - 13], [x - 3, y - 2], [x - 7, y + 3], [x + 6, y + 14]], null, c.coral, 3.4, false); badge(g, n ? 7 : 1, x + 15, y - 14, 9, c, on); };
export const ledge = (g, x, y0, y1, w, c) => { mid(g, x, (y0 + y1) / 2, w, y1 - y0 + 52, 16, c.gold + '33', c.gold, 3); };
/** where the limb in the hand may go */
export const open = (g, x, y, c) => { disc(g, x, y, 20, null, c.ink, 5.4); disc(g, x, y, 20, null, LIT, 2.8); };
const limb = (g, a, b, w, col, c) => { const x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2, d = Math.hypot(a[0] - b[0], a[1] - b[1]), k = Math.max(0, 1 - d / 190) * 22, z = a[0] < b[0] ? -1 : 1, q = [x + z * k * .5, y + k * .35]; for (const [s, l] of [[c.ink, w + 4], [col, w]]) line(g, [a, q, b], s, l); };
/** the climber: the trunk hangs between the hands and the feet */
export const climber = (g, L, up, c) => {
  const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], h = m(L[0], L[1]), f = m(L[2], L[3]), at = t => [h[0] + (f[0] - h[0]) * t, h[1] + (f[1] - h[1]) * t], s = at(.34), p = at(.6), skin = '#d9a679', cloth = c.line === '#7f8fae' ? '#4a5876' : '#6a5138';
  g.save(); g.globalAlpha *= .9; limb(g, [p[0] - 6, p[1]], L[2], 9, cloth, c); limb(g, [p[0] + 6, p[1]], L[3], 9, cloth, c); limb(g, [s[0] - 10, s[1]], L[0], 8, c.coral, c); limb(g, [s[0] + 10, s[1]], L[1], 8, c.coral, c); path(g, [[s[0] - 14, s[1] - 5], [s[0] + 14, s[1] - 5], [p[0] + 11, p[1] + 5], [p[0] - 11, p[1] + 5]], c.coral, c.ink, 2.2); disc(g, s[0], s[1] - 17, 11, '#4a3021', c.ink, 2.2); g.restore();
  L.forEach(([x, y], i) => { const on = i === up; if (i < 2) { disc(g, x, y, 8.5, skin, on ? LIT : INK, on ? 3.4 : 2.4); mid(g, x + (i ? -8 : 8), y + 2, 6, 9, 3, skin, INK, 1.6); } else { mid(g, x + (i === 2 ? -3 : 3), y, 23, 12, 5.5, '#7a4a28', on ? LIT : INK, on ? 3.4 : 2.4); line(g, [[x - 9, y + 5], [x + 9, y + 5]], c.pale, 1.6); } });
};
export const tag = (g, x, y, n, on, c) => badge(g, n ? 7 : 1, x, y, 11, c, on);
export const friend = (g, x, y, c) => mate(g, x, y, 4, c, { k: 1, arm: -.9 });
