// The turned map: a small chart lies at an angle; the same quarter lies before you. Put the pin on the marked house.
// The hand-painted look (R20). It reads the rules and changes nothing in them.
import { clamp, ease } from '../../engines/math/1.js';
import { put, pic, place } from '../../engines/paint/1/play.js';
import { rr, line, shade } from '../../engines/paint/1/kit.js';
import { art, ground, sprite, tint } from '../../engines/hand/1.js';
import { N, S, OY } from './rules.js';
const A = await art('bg', 'ground', 'roof', 'palm', 'paper', 'pin', 'north');
const MS = 31, PW = 900 * MS / 144, ROOF = ['#c0593c', '#3f8f8a', '#d3a04e', '#8a5a9a'], T = {}, roof = c => T[c] ||= tint(A.roof, ROOF[c]);
export default (api, W) => {
  const { bits } = api;
  const P = place((g, E) => ground(g, A.bg, E), { lamps: () => [[215, 260, 240, .85], [70, 520, 120, .6], [360, 700, 130, .6]] });
  const at = (g, i, o, s, z) => g.drawImage(i, (o.i + .5) * s - N * s / 2 - z / 2, (o.j + .5) * s - N * s / 2 - z / 2, z, z);
  const ground0 = () => pic('hand gr' + W.seed, 372, 372, g => { g.drawImage(A.ground, -184, -184, 368, 368); for (const o of W.H.trees) at(g, A.palm, o, S, 46); for (const o of W.H) at(g, roof(o.c), o, S, 54); }, 1);
  const chart = () => pic('hand mp' + W.seed, PW + 14, PW + 16, g => { g.fillStyle = 'rgba(28,14,10,.35)'; g.beginPath(); g.roundRect(-PW / 2 + 4, -PW / 2 + 6, PW - 4, PW - 4, 5); g.fill(); g.drawImage(A.paper, -PW / 2, -PW / 2, PW, PW); for (const o of W.H.trees) at(g, A.palm, o, MS, 23); for (const o of W.H) at(g, roof(o.c), o, MS, 28); const x = (W.X0.i + .5) * MS - N * MS / 2, y = (W.X0.j + .5) * MS - N * MS / 2; for (const [c, k] of [['#fffaf0', 8.4], ['#a5201a', 4.6]]) { g.beginPath(); g.moveTo(x - 10, y - 10); g.lineTo(x + 10, y + 10); g.moveTo(x + 10, y - 10); g.lineTo(x - 10, y + 10); line(g, k, c); } }, 1);
  const north = (g, x, y, r) => put(g, sprite('north', A.north, 27, 38.6), x, y, 1, r);
  return {
    on: {
      spark({ x, y }) { bits.add(x, y, 16, { v: 110, r: 3, star: 1, life: .9, col: ['#ffe28a', '#fff'] }); }
    },
    back: g => P.back(g),
    draw(g, _, now, dt) { put(g, ground0(), 215, OY + N * S / 2); north(g, 395, 455, 0); const [hx, hy] = W.hover ? W.at(W.hover) : [0, 0]; if (W.hover && W.drag) { rr(g, hx - 28, hy - 28, 56, 56, 7); line(g, 4, '#ffe28a'); } if (W.phase === 'show') { const [x, y] = W.at(W.X0); rr(g, x - 28, y - 28, 56, 56, 7); line(g, 5, W.ok ? '#7fd08a' : '#58b86a'); if (!W.ok && W.hit) { const [a, b] = W.at(W.hit); rr(g, a - 28, b - 28, 56, 56, 7); line(g, 5, '#e2583c'); } } const k = 1 - clamp(W.fold.v, 0, 1) * .86; const nr = W.rot * (1 - ease(Math.min(1, W.back))); g.save(); g.translate(205, 262); g.scale(1, k); put(g, chart(), 0, 0, 1, nr); g.restore(); if (k > .5) north(g, 368, 210, nr); const py = W.pin.y; shade(g, W.pin.x + 5, py + 6, 14, 6, .4); put(g, sprite('pin', A.pin, 40, 64), W.pin.x, py - 28, W.pin.on ? 1.12 : 1 + Math.sin(now / 260) * .04, W.pin.r); P.light(g, now); bits.draw(g, dt); }
  };
};
