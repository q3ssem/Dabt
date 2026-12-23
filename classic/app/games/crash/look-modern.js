// The intruder: the stall is covered for a moment, and one thing more is standing on it.
// The painted look. It reads the rules and changes nothing in them.
import { clamp } from '../../engines/math/1.js';
import { pic, put, place } from '../../engines/paint/1/play.js';
import { wood, shade, rr, line, tone } from '../../engines/paint/1/kit.js';
import { sky, row, cobbles, awning, bush } from '../../engines/paint/1/scene.js';
import { coil, barrel } from '../../engines/paint/1/clutter.js';
import { thing } from '../../engines/paint/1/things.js';
import { Y0, Y1 } from './rules.js';
export default (api, W) => {
  const { bits } = api;
  const P = place((g, X) => { sky(g, X, 330, { sun: [330, 170, 26] }); row(g, X, 400, 170, { seed: 9 }); cobbles(g, X, 398, X.B, '#c2a27c', 30); shade(g, 215, 806, 240, 24, .5); wood(g, 10, 236, 18, 570, '#7a4a2e', { r: 3 }); wood(g, 402, 236, 18, 570, '#7a4a2e', { r: 3 }); wood(g, 24, 240, 382, 512, '#8f5c38', { r: 3, up: true, n: 160 }); wood(g, 14, 748, 402, 46, '#a8693c', { r: 5, up: false }); awning(g, 0, 176, 430, 58, '#c8452e', 10); }, { lamps: () => [[70, 330, 160, .8], [360, 330, 160, .8], [215, 560, 280, .85]],
    dress(g, X) { for (const [x, y, s, c, d] of [[6, 828, .8, '#d8447f', 2], [424, 828, .8, '#f0a030', 6]]) bush(g, x, y, s, c, d); coil(g, 392, 872, .0001); barrel(g, 36, 884, .7); }
  });
  return {
    on: {
      e3({ X, Y, size }) { bits.add(X, Y - size() / 2, 14, { v: 110, r: 3, star: 1, life: .8, col: ['#ffe28a', '#fff'] }); }
    },
    back: g => P.back(g),
    draw(g, _, now, dt) { const z = W.size(); for (let j = 0; j < W.rows; j++) { const y = Y0 + (j + 1) * (Y1 - Y0) / W.rows - 12; g.fillStyle = 'rgba(20,10,6,.3)'; g.fillRect(28, y + 11, 374, 7); g.drawImage(pic('csh', 374, 16, g => wood(g, -187, -7, 374, 13, '#b57a45', { r: 1, up: false })), 28, y - 1, 374, 16); } for (const s of W.S) { const [x, y] = W.at(s); s.pop = Math.max(0, (s.pop || 0) - dt * 2); shade(g, x, y, z * .4, 6, .5); thing(g, s.v, x, y - z / 2 + 3 - Math.sin(s.pop * Math.PI) * 14, z); if (W.phase === 'end' && (s === W.extra || s === W.fail)) { rr(g, x - z / 2 - 3, y - z - 3, z + 6, z + 8, 10); line(g, 5, s === W.fail ? '#e2583c' : '#7fd08a'); } } if (W.cov.v > .004) { const h = 520 * clamp(W.cov.v, 0, 1.02); g.save(); g.beginPath(); g.rect(20, 232, 390, h); g.clip(); put(g, pic('ccl', 390, 524, g => { const w = 390, H = 524; for (let i = 0; i < 10; i++) { const x = -w / 2 + i * w / 10, l = g.createLinearGradient(x, 0, x + w / 10, 0), c = i % 2 ? '#f1dfb8' : '#2f7f80'; l.addColorStop(0, tone(c, -.3)); l.addColorStop(.5, tone(c, .1)); l.addColorStop(1, tone(c, -.28)); g.fillStyle = l; g.fillRect(x, -H / 2, w / 10 + 1, H); } g.beginPath(); g.rect(-w / 2, -H / 2, w, H); line(g, 3); wood(g, -w / 2, H / 2 - 14, w, 13, '#8a5432', { r: 2, up: false }); }), 215, 232 + h - 262); g.restore(); } P.light(g, now); bits.draw(g, dt); }
  };
};
