// The street guard: lift the bar for what may pass, hold still for what may not, and for the red lamp.
// The hand-painted look (R20). It reads the rules and changes nothing in them.
import { ease } from '../../engines/math/1.js';
import { put, pic, text, place, PAINTS } from '../../engines/paint/1/play.js';
import { shade, glow } from '../../engines/paint/1/kit.js';
import { sky } from '../../engines/paint/1/scene.js';
import { art, ground, sprite, tint, board, button } from '../../engines/hand/1.js';
const A = await art('bg', 'booth', 'bar', 'stand', 'car', 'van', 'bus', 'cart', 'color');
const COL = [PAINTS[0], PAINTS[1], PAINTS[2], PAINTS[3]], H = 356, at = p => { const s = .13 + .87 * p ** 1.9; return [215, H + (646 - H) * ((s - .13) / .87), s]; };
const face = d => d.k ? sprite('g' + d.k, A[d.k], 150, 161.5, d.c === undefined ? '#cbbfa8' : COL[d.c]) : pic('hand gcol' + d.c, 74, 66, g => { g.fillStyle = '#fbf2dc'; g.strokeStyle = '#4a2a18'; g.lineWidth = 2; g.beginPath(); g.roundRect(-35, -30, 70, 60, 12); g.fill(); g.stroke(); g.drawImage(tint(A.color, COL[d.c]), -31, -26.5, 62, 53); }, 1); // the wheels stand 72 under the middle
export default (api, W) => {
  const { bits } = api;
  const P = place((g, X) => { sky(g, X, H, { sun: [215, 262, 24] }); ground(g, A.bg, X); }, { lamps: () => [[52, 610, 120, .9], [40, 330, 90, .5], [392, 330, 90, .5], [215, 420, 120, .4]] });
  return {
    on: {
      spark() { bits.add(215, 610, 10, { v: 90, r: 2.6, star: 1, life: .7, col: ['#ffe28a', '#fff'] }); }
    },
    back: g => P.back(g),
    draw(g, _, now, dt) { const paint = c => { let [x, y, s] = at(Math.min(c.p, 1)); if (c.p > 1) { const q = c.p - 1; y += q * 330; s += q * .7; x -= q * q * 640; } if (c.off) { x += ease(c.off) * 330; } g.save(); g.translate(x, y + (c.p < 1 && !api.calm ? Math.sin(now / 45) * s * .8 : 0)); if (c.off) g.globalAlpha = 1 - c.off * .7; if (!c.off) shade(g, 0, 0, 62 * s, 9 * s, .4); put(g, face(c), 0, -66 * s * .92, s * .92); g.restore(); }; for (const c of W.cars) if (c.p <= 1.04) paint(c); g.save(); g.translate(52, 0); shade(g, 0, 676, 62, 13, .5); g.drawImage(A.booth, -60, 468, 120, 215); if (W.red) { g.globalCompositeOperation = 'lighter'; glow(g, 0, 545, 90, '#ff5a30', .9); g.globalCompositeOperation = 'source-over'; } g.restore(); g.save(); g.translate(92, 640); g.rotate(-W.open.v * 1.15); g.drawImage(A.bar, -8, -11.5, 320, 23); g.restore(); g.drawImage(A.stand, 77, 626, 32, 62); g.drawImage(A.stand, 388, 630, 27, 54); for (const c of W.cars) if (c.p > 1.04) paint(c); P.light(g, now); if (W.red) { g.globalCompositeOperation = 'lighter'; glow(g, 52, 545, 60, '#ff5a30', .8); g.globalCompositeOperation = 'source-over'; } g.save(); g.translate(215, 182); g.scale(1, Math.abs(Math.cos((1 - ease(W.flip)) * Math.PI / 2)) || .02); const w = W.rule.same ? 300 : 196 + W.rule.d.length * 80; board(g, 0, 0, w, 78, W.rule.ok ? '#2f7a4c' : '#a13a2c'); if (W.rule.same) text(g, W.rule.t, 0, 0, 23); else { text(g, W.rule.t, w / 2 - 22, 0, 22, '#fff6dc', { al: 'right', hold: 1 }); W.rule.d.forEach((d, i) => { const x = -w / 2 + 48 + (W.rule.d.length - 1 - i) * 90; put(g, face(d), x, 0, d.k ? .4 : .82); if (i) text(g, api.word('or'), x + 45, 0, 16, '#fff6dc', { hold: 1 }); }); } g.restore(); button(g, W.btn); bits.draw(g, dt); }
  };
};
