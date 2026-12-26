// Fine details: a cabinet of things, a curtain, and something is no longer as it was.
// The hand-painted look (R23). It reads the rules and changes nothing in them.
import { clamp } from '../../engines/math/1.js';
import { same } from '../../engines/things/1.js';
import { pic, put, place } from '../../engines/paint/1/play.js';
import { shade, rr, line } from '../../engines/paint/1/kit.js';
import { art, ground, button } from '../../engines/hand/1.js';
import { props, thing, piece } from '../../engines/props/1.js';
import { Y0, Y1 } from './rules.js';
const A = await art('bg', 'curtain'); await props('things', 'shelf', 'paper');
/* the hollow of the painted cabinet, in points */
const H = [20, 144, 389, 549];
export default (api, W) => {
  const { bits } = api;
  const P = place((g, X) => ground(g, A.bg, X), { lamps: () => [[215, 250, 250, .85], [215, 560, 260, .7]] });
  const curtain = () => pic('curtain', 420, 566, g => { g.imageSmoothingQuality = 'high'; g.drawImage(A.curtain, 5, 1, 919, 1326, -210, -283, 420, 566); }, 1); // its cloth, narrower than its rail, hides the whole hollow
  const frame = (g, x, y, z, c) => { for (const [w, k] of [[8, 'rgba(24,12,6,.6)'], [5, c]]) { rr(g, x - z / 2 - 3, y - z - 3, z + 6, z + 8, 10); line(g, w, k); } };
  return {
    on: {
      e3({ X, Y, size }) { bits.add(X, Y - size() / 2, 12, { v: 100, r: 2.8, star: 1, life: .8, col: ['#ffe28a', '#fff'] }); }
    },
    back: g => P.back(g),
    draw(g, _, now, dt) {
      const z = W.size(), after = W.phase === 'find' || W.phase === 'end';
      for (let j = 0; j < W.rows; j++) { const y = Y0 + (j + 1) * (Y1 - Y0) / W.rows - 14; g.fillStyle = 'rgba(14,7,4,.4)'; g.fillRect(H[0] + 1, y + 12, H[2] - 2, 8); piece(g, 'shelf', 214.5, y + 6, H[2], 15); }
      for (const s of W.S) {
        const v = after ? s.b : s.a, f = after ? s.g : s.f, [x, y] = W.at(s); if (v) { shade(g, x, y, z * .4, 6, .6); g.save(); g.translate(x, y - z / 2 + 3); g.scale(f || 1, 1); thing(g, v, 0, 0, z); g.restore(); }
        if (after && (s.ok || W.phase === 'end' && s.ch || s.bad)) { frame(g, x, y, z, s.bad ? '#e2583c' : s.ok ? '#7fd08a' : '#ffcf5c'); if (W.phase === 'end' && s.ch && !s.ok && s.a && (!v || !same(v, s.a))) { piece(g, 'paper', x + z * .32, y - z * .84, z * .56, z * .56); thing(g, s.a, x + z * .32, y - z * .84, z * .42); } }
      }
      if (W.cur.v > .004) { const h = H[3] * clamp(W.cur.v, 0, 1.02); g.save(); g.beginPath(); g.rect(H[0], H[1], H[2], Math.min(H[3], h)); g.clip(); put(g, curtain(), 214.5, H[1] + h - H[3] + 281); g.restore(); }
      P.light(g, now); if (W.phase === 'look') button(g, W.btn); bits.draw(g, dt);
    }
  };
};
