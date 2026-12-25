// The compass: stand in one place, face another, and point at a third.
// The hand-painted look (R20). It reads the rules and changes nothing in them.
import { ease, clamp } from '../../engines/math/1.js';
import { put, text, place } from '../../engines/paint/1/play.js';
import { line, shade } from '../../engines/paint/1/kit.js';
import { art, ground, sprite, board, button } from '../../engines/hand/1.js';
import { C, M } from './rules.js';
const LANDS = ['tower', 'palm', 'dome', 'tent', 'well', 'boat', 'mill', 'home'], A = await art('bg', 'map', 'cloth', 'dial', 'needle', ...LANDS.map(k => 'land_' + k));
export default (api, W) => {
  const { bits } = api;
  const P = place((g, X) => ground(g, A.bg, X), { lamps: () => [[60, 480, 150, .8], [215, 300, 260, .75], [330, 640, 170, .6]] }), lp = k => sprite('land' + k, A['land_' + k], 78, 78);
  return {
    on: {
      spark({ want }) { bits.add(C[0] + Math.cos(want - Math.PI / 2) * 96, C[1] + Math.sin(want - Math.PI / 2) * 96, 16, { v: 110, r: 3, star: 1, life: .9, col: ['#ffe28a', '#fff'] }); }
    },
    back: g => P.back(g),
    draw(g, _, now, dt) { g.fillStyle = 'rgba(28,14,10,.32)'; g.beginPath(); g.roundRect(M[0] - M[2] / 2 - 2, M[1] - M[3] / 2 + 6, M[2] + 4, M[3], 6); g.fill(); put(g, sprite('map', A.map, M[2] + 20, M[3] + 20), M[0], M[1]); if (W.phase === 'show') { g.save(); g.setLineDash([9, 7]); g.beginPath(); g.moveTo(W.A.x, W.A.y); g.lineTo(W.A.x + (W.B.x - W.A.x) * ease(W.showT), W.A.y + (W.B.y - W.A.y) * ease(W.showT)); line(g, 4, '#7a5a34'); g.setLineDash([]); g.beginPath(); g.moveTo(W.A.x, W.A.y); g.lineTo(W.A.x + (W.D.x - W.A.x) * ease(W.showT), W.A.y + (W.D.y - W.A.y) * ease(W.showT)); line(g, 5, W.ok ? '#3f8f4d' : '#c4472f'); g.restore(); } for (const q of W.L) put(g, lp(q.k), q.x, q.y, .92); if (W.shut.v > .01) { const h = (M[3] + 8) * clamp(W.shut.v, 0, 1), y = M[1] - M[3] / 2 - 4; g.save(); g.beginPath(); g.rect(M[0] - M[2] / 2 - 6, y, M[2] + 12, h); g.clip(); put(g, sprite('cloth', A.cloth, M[2] + 14, M[3] + 10), M[0], y + h - (M[3] + 8) / 2); g.restore(); } board(g, 215, 498, 400, 78, '#8a5230'); [[W.A, api.word('youAre'), 342], [W.B, api.word('facing'), 210], [W.D, api.word('pointTo'), 78]].forEach(([q, t, x], i) => { text(g, t, x + 28, 498, 16.5, i === 2 ? '#ffd98a' : '#fff6dc', { al: 'center', hold: 1, edge: 3 }); put(g, lp(q.k), x - 38, 496, .72); }); shade(g, C[0], C[1] + 14, 124, 118, .5); put(g, sprite('dial', A.dial, 240, 240), C[0], C[1]); if (W.phase === 'show') { const a = W.want - Math.PI / 2; g.beginPath(); g.moveTo(...C); g.arc(C[0], C[1], 100, a - W.tol(), a + W.tol()); g.closePath(); g.fillStyle = W.ok ? 'rgba(80,170,90,.4)' : 'rgba(80,170,90,.55)'; g.fill(); } const n = sprite('needle', A.needle, 37.6, 137.9), r = W.nd.v + Math.PI / 2; for (const [d, o] of [[4, .3], [0, 1]]) { g.save(); g.translate(C[0] + d, C[1] + d); g.rotate(r); if (d) { g.globalAlpha = o; g.filter = 'brightness(0)'; } put(g, n, 0, -27.2); g.restore(); } put(g, lp(W.B.k), 215, C[1] - 122, .62); P.light(g, now); button(g, W.btn); bits.draw(g, dt); return W.drag || W.showT < 1; }
  };
};
