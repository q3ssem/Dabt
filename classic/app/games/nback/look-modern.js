// Dual N-back: a thing shows in one of nine windows; was the place, or the thing, the same N steps ago?
// The hand-painted look (R23). It reads the rules and changes nothing in them.
import { ease, clamp } from '../../engines/math/1.js';
import { place } from '../../engines/paint/1/play.js';
import { glow, rr, line, shade } from '../../engines/paint/1/kit.js';
import { art, ground, button } from '../../engines/hand/1.js';
import { props, thing } from '../../engines/props/1.js';
import { SET } from './rules.js';
const A = await art('bg'); await props(...SET.map(v => 'thing_' + v.k));
const C = 112, OX = 215 - C, OY = 398 - C;
export default (api, W) => {
  const { bits } = api;
  const P = place((g, X) => ground(g, A.bg, X), { lamps: () => [[215, 398, 280, .9], [215, 780, 250, .6]] });
  return {
    back: g => P.back(g),
    draw(g, _, now, dt) {
      if (W.i >= 0 && W.i < W.total) { const s = W.seq[W.i], x = OX + (s.p % 3) * C, y = OY + (s.p / 3 | 0) * C, on = W.t < W.beat * .56 ? 1 : Math.max(0, 1 - (W.t - W.beat * .56) * 5), e = api.calm ? 1 : ease(W.t * 6); if (on > 0) { g.save(); rr(g, x - 44, y - 43, 88, 86, 7); g.clip(); g.fillStyle = `rgba(255,214,140,${.2 * on})`; g.fillRect(x - 44, y - 43, 88, 86); g.globalCompositeOperation = 'lighter'; glow(g, x, y, 74, '#ffcf7a', .62 * on); g.restore(); if (e > .9) shade(g, x, y + 36, 28, 5, .5 * on); thing(g, SET[s.v], x, y + (1 - e) * 22, 78 * (.7 + .3 * e), 0, on * e); } }
      P.light(g, now); const q = (Math.max(0, W.i) + clamp(W.t / W.beat, 0, 1)) / W.total; rr(g, 40, 620, 350, 14, 7); g.fillStyle = 'rgba(48,26,14,.82)'; g.fill(); line(g, 2, '#c99a48'); if (q > 0) { rr(g, 43 + 344 * (1 - Math.min(1, q)), 623, 344 * Math.min(1, q), 8, 4); g.fillStyle = '#ffcf5c'; g.fill(); }
      W.B.forEach((b, k) => { const f = W.fl[k], c = f > .05 ? '#3f9a55' : f < -.65 ? '#c4402c' : k ? '#a8553a' : '#2f6f9a'; if (f < 0 && f > -.65) { rr(g, b.x - b.w / 2 - 5, b.y - b.h / 2 - 5, b.w + 10, b.h + 14, 42); line(g, 5, `rgba(255,207,92,${Math.min(1, -f * 2.4)})`); } button(g, { ...b, c }); });
      bits.draw(g, dt);
    }
  };
};
