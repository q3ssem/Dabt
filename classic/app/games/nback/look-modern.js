// Dual N-back: a thing shows in one of nine windows; was the place, or the thing, the same N steps ago?
// The painted look. It reads the rules and changes nothing in them.
import { ease, clamp } from '../../engines/math/1.js';
import { button, place } from '../../engines/paint/1/play.js';
import { glow, rr, line, shade, wood, hollow } from '../../engines/paint/1/kit.js';
import { wall, SADU, desk } from '../../engines/paint/1/scene.js';
import { pot } from '../../engines/paint/1/clutter.js';
import { thing } from '../../engines/paint/1/things.js';
import { SET } from './rules.js';
const C = 112, OX = 215 - C, OY = 398 - C;
export default (api, W) => {
  const { bits } = api;
  const P = place((g, X) => { wall(g, X, 690, '#4f7f8a', { pat: 1 }); SADU(g, X.L, 124, X.R - X.L, 22, '#7e3a5a'); desk(g, X, 672, '#7d4c2e'); shade(g, 215, 596, 200, 20, .4); wood(g, 36, 218, 358, 360, '#8a5432', { r: 8, n: 160 }); wood(g, 26, 208, 378, 16, '#9a6238', { r: 4, up: false }); for (let i = 0; i < 9; i++) { const x = OX + (i % 3) * C, y = OY + (i / 3 | 0) * C; rr(g, x - 49, y - 49, 98, 98, 8); g.fillStyle = '#c98f52'; g.fill(); line(g, 2); hollow(g, x - 43, y - 43, 86, 86, 6, '#4a2c20'); } }, { lamps: () => [[215, 398, 280, .9], [215, 780, 250, .6]],
    dress(g, X) { pot(g, 28, 692, .9, '#f0a030', 5); pot(g, 404, 692, .9, '#d8447f', 8, '#2f7f80'); }
  });
  return {
    back: g => P.back(g),
    draw(g, _, now, dt) { if (W.i >= 0 && W.i < W.total) { const s = W.seq[W.i], x = OX + (s.p % 3) * C, y = OY + (s.p / 3 | 0) * C, on = W.t < W.beat * .56 ? 1 : Math.max(0, 1 - (W.t - W.beat * .56) * 5), e = api.calm ? 1 : ease(W.t * 6); if (on > 0) { g.globalCompositeOperation = 'lighter'; glow(g, x, y, 74, '#ffcf7a', .5 * on); g.globalCompositeOperation = 'source-over'; thing(g, SET[s.v], x, y + (1 - e) * 22, 76 * (.7 + .3 * e), 0, on * e); } } P.light(g, now); const q = (Math.max(0, W.i) + clamp(W.t / W.beat, 0, 1)) / W.total; rr(g, 40, 620, 350, 14, 7); g.fillStyle = 'rgba(18,38,48,.7)'; g.fill(); if (q > 0) { rr(g, 43 + 344 * (1 - Math.min(1, q)), 623, 344 * Math.min(1, q), 8, 4); g.fillStyle = '#ffcf5c'; g.fill(); } W.B.forEach((b, k) => { const f = W.fl[k]; const c0 = k ? '#a8553a' : '#2f6f9a'; button(g, { ...b, c: f > .05 ? '#3f9a55' : f < -.65 ? '#c4402c' : c0 }); if (f < 0 && f > -.65) { rr(g, b.x - b.w / 2 - 5, b.y - b.h / 2 - 5, b.w + 10, b.h + 14, 36); line(g, 5, `rgba(255,207,92,${Math.min(1, -f * 2.4)})`); } }); bits.draw(g, dt); }
  };
};
