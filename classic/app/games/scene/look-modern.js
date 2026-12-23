// Fine details: a cabinet of things, a curtain, and something is no longer as it was.
// The painted look. It reads the rules and changes nothing in them.
import { clamp } from '../../engines/math/1.js';
import { same } from '../../engines/things/1.js';
import { pic, put, button, place } from '../../engines/paint/1/play.js';
import { wood, shade, rr, line, disc, hollow, knob } from '../../engines/paint/1/kit.js';
import { wall, desk } from '../../engines/paint/1/scene.js';
import { thing } from '../../engines/paint/1/things.js';
import { X0, X1, Y0, Y1 } from './rules.js';
const curtain = g => { const w = X1 - X0 + 6, h = Y1 - Y0 + 8; for (let i = 0; i < 14; i++) { const x = -w / 2 + i * w / 14, l = g.createLinearGradient(x, 0, x + w / 14, 0); l.addColorStop(0, '#7e2a28'); l.addColorStop(.45, '#c04a3c'); l.addColorStop(1, '#74231f'); g.fillStyle = l; g.fillRect(x, -h / 2, w / 14 + 1, h); } g.fillStyle = '#e0a63c'; g.fillRect(-w / 2, h / 2 - 26, w, 10); g.beginPath(); g.rect(-w / 2, h / 2 - 26, w, 10); line(g, 1.8); g.strokeStyle = '#e0a63c'; g.lineWidth = 2; g.beginPath(); for (let x = -w / 2; x < w / 2; x += 6) { g.moveTo(x, h / 2 - 16); g.lineTo(x, h / 2 - 2); } g.stroke(); g.beginPath(); g.rect(-w / 2, -h / 2, w, h); line(g, 2.4); };
export default (api, W) => {
  const { bits } = api;
  const P = place((g, X) => { wall(g, X, 740, '#5f7f6a', { pat: 1 }); desk(g, X, 728, '#7d4c2e'); shade(g, 215, 724, 230, 24, .6); wood(g, 8, 132, 414, 596, '#8a5432', { r: 6, up: true, n: 200 }); wood(g, 0, 122, 430, 18, '#9a6238', { r: 5, up: false }); hollow(g, X0 - 4, Y0 - 4, X1 - X0 + 8, Y1 - Y0 + 8, 4, '#5a3826'); for (const x of [14, 416]) for (const y of [160, 420, 690]) knob(g, x, y, 4); }, { lamps: () => [[215, 250, 250, .85], [215, 560, 260, .7]] });
  return {
    on: {
      e3({ X, Y, size }) { bits.add(X, Y - size() / 2, 12, { v: 100, r: 2.8, star: 1, life: .8, col: ['#ffe28a', '#fff'] }); }
    },
    back: g => P.back(g),
    draw(g, _, now, dt) { const z = W.size(); const after = W.phase === 'find' || W.phase === 'end'; for (let j = 0; j < W.rows; j++) { const y = Y0 + (j + 1) * (Y1 - Y0) / W.rows - 14; g.fillStyle = 'rgba(20,10,6,.35)'; g.fillRect(X0, y + 12, X1 - X0, 8); if (j < W.rows - 1 || 1) g.drawImage(pic('shl', X1 - X0, 16, g => wood(g, -(X1 - X0) / 2, -7, X1 - X0, 13, '#a8693c', { r: 1, up: false })), X0, y - 1, X1 - X0, 16); } for (const s of W.S) { const v = after ? s.b : s.a, f = after ? s.g : s.f, [x, y] = W.at(s); if (v) { shade(g, x, y, z * .4, 6, .5); g.save(); g.translate(x, y - z / 2 + 3); g.scale(f || 1, 1); thing(g, v, 0, 0, z); g.restore(); } if (after && (s.ok || W.phase === 'end' && s.ch || s.bad)) { rr(g, x - z / 2 - 3, y - z - 3, z + 6, z + 8, 10); line(g, 5, s.bad ? '#e2583c' : s.ok ? '#7fd08a' : '#ffcf5c'); if (W.phase === 'end' && s.ch && !s.ok && s.a && (!v || !same(v, s.a))) { g.globalAlpha = .9; disc(g, x + z * .34, y - z * .86, z * .27, z * .27, '#fbf0d6', 2); thing(g, s.a, x + z * .34, y - z * .86, z * .4); g.globalAlpha = 1; } } } if (W.cur.v > .004) { const h = (Y1 - Y0 + 6) * clamp(W.cur.v, 0, 1.02); g.save(); g.beginPath(); g.rect(X0 - 3, Y0 - 3, X1 - X0 + 6, h); g.clip(); put(g, pic('crt', X1 - X0 + 6, Y1 - Y0 + 8, curtain), 215, Y0 - 3 + h - (Y1 - Y0 + 8) / 2); g.restore(); } P.light(g, now); if (W.phase === 'look') { button(g, W.btn); } bits.draw(g, dt); }
  };
};
