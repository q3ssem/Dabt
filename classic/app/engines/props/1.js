// props/1: what the hand-painted games of the mind share (R23): the things that get hidden and sorted, the eight shapes, and a few plain pieces.
// thing() and shape() are called as those of paint/1 are, so a look changes its import and nothing else:
//   import { props, thing, shape, piece } from '../../engines/props/1.js';
//   await props('things')            before the first drawing: 'things' (all 32), 'shapes' (all 8), or a piece by its name: 'tile' 'paper' 'shelf' 'brass' 'pot_1' 'pot_2'
// Each picture is coloured once and kept in two sizes; a frame only lays it down.
import { HUES } from '../paint/1/things.js'; import { KINDS } from '../things/1.js'; import { put, pic } from '../paint/1/play.js'; import { tint } from '../hand/1.js';
const I = {}, KEPT = new Map(), SHAPES = { circle: [-1, -1, 1, 1], square: [-.86, -.86, .86, .86], tri: [-1.02, -1.08, 1.02, .74], star: [-1.06, -1.12, 1.06, .9], moon: [-1, -1, .76, 1], drop: [-.85, -1.14, .85, 1.01], cross: [-1.02, -1.02, 1.02, 1.02], hex: [-1, -.86, 1, .86] };
const INNER = { circle: [11, 9, 139, 141], cross: [9, 10, 141, 140], drop: [29, 9, 120, 141], hex: [9, 16, 141, 133], moon: [16, 9, 133, 141], square: [9, 9, 141, 141], star: [9, 12, 141, 139], tri: [9, 17, 141, 132] };
const bring = async n => { if (I[n]) return; const i = new Image(); i.src = self.door.url(new URL(`./1/${n}.webp`, import.meta.url).href); await i.decode(); I[n] = i; };
/** brings the pictures the game will draw. The app shows its sign if they are slow */
export const props = (...what) => self.door.after(Promise.all(what.flatMap(w => w === 'things' ? KINDS.map(k => 'thing_' + k) : w === 'shapes' ? Object.keys(SHAPES).map(k => 'shape_' + k) : [w]).map(bring)));
const small = c => { const q = document.createElement('canvas'); q.width = c.width / 2; q.height = c.height / 2; const g = q.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, q.width, q.height); return q; };
const kept = (n, c) => { const id = n + (c || ''); let v = KEPT.get(id); if (!v) { const big = c ? tint(I[n], c) : I[n], half = small(big); KEPT.set(id, v = [big, half, small(half)]); } return v; };
/* the size nearest above what the screen shows */
const lay = (g, v, x, y, w, h) => { const m = g.getTransform(), need = Math.hypot(m.a, m.b) * w; g.drawImage(need > v[1].width * 1.15 ? v[0] : need > v[2].width * 1.15 ? v[1] : v[2], x, y, w, h); };
/** v = { k, c }: a thing and its hue, in a box of s points */
export function thing(g, v, x, y, s, r = 0, a = 1) { const n = 'thing_' + v.k, w = s * 1.02; g.save(); g.translate(x, y); if (r) g.rotate(r); if (a < 1) g.globalAlpha *= a; lay(g, kept(n, v.c ? HUES[v.c] : null), -w / 2, -w / 2, w, w); g.restore(); }
/** a shape as wide as that of paint/1 with the same s; c is its colour. The line is painted in it, so lw is not needed */
export function shape(g, k, x, y, s, c, lw, r = 0) { const [a, b, e, f] = SHAPES[k], [p, q, u, t] = INNER[k], z = Math.min((e - a) / (u - p), (f - b) / (t - q)) * s, X = (a + e) / 2 * s, Y = (b + f) / 2 * s; g.save(); g.translate(x, y); if (r) g.rotate(r); lay(g, kept('shape_' + k, c), X - (p + u) / 2 * z, Y - (q + t) / 2 * z, 150 * z, 150 * z); g.restore(); }
/** the picture of a piece, as it came, for those who cut and stretch it themselves */
export const raw = n => I[n];
/* a piece that keeps its corners while its middle stretches: box = where it is painted, e = its corner, in pixels of the picture */
const NINE = { paper: [[11, 13, 888, 588], 60, 3.2], tile: [[7, 6, 233, 234], 52, 3.4], shelf: [[4, 1, 867, 41], 18, 2.6] };
/** 'paper', 'tile' or 'shelf' in any size, its middle at x, y; 'brass', 'pot_1' and 'pot_2' keep their own proportion and take w alone */
export function piece(g, n, x, y, w, h, r = 0) {
  const i = I[n]; if (!NINE[n]) { h = w * i.height / i.width; put(g, pic('prop ' + n + (w | 0), w, h, g => { g.imageSmoothingQuality = 'high'; g.drawImage(i, -w / 2, -h / 2, w, h); }, 1), x, y, 1, r); return; }
  put(g, pic(`prop ${n}${w | 0},${h | 0}`, w + 4, h + 4, g => { g.imageSmoothingQuality = 'high'; const [[x0, y0, x1, y1], e, d] = NINE[n], k = Math.min(e / d, w / 2, h / 2), xs = [[x0, e, -w / 2, k], [x0 + e, x1 - x0 - 2 * e, -w / 2 + k, w - 2 * k], [x1 - e, e, w / 2 - k, k]], ys = [[y0, e, -h / 2, k], [y0 + e, y1 - y0 - 2 * e, -h / 2 + k, h - 2 * k], [y1 - e, e, h / 2 - k, k]]; for (const [sy, sh, dy, dh] of ys) for (const [sx, sw, dx, dw] of xs) if (dw > 0 && dh > 0 && sh > 0) g.drawImage(i, sx, sy, sw, sh, dx, dy, dw + .3, dh + .3); }, 1), x, y, 1, r);
}
