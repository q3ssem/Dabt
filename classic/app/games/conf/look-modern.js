// Are you sure? Two jars open for a moment; say which holds more, and say how far you trust yourself.
// The painted look. It reads the rules and changes nothing in them.
import { clamp } from '../../engines/math/1.js';
import { put, pic, PAINTS, sign, text, BRASS, arrow, button, place } from '../../engines/paint/1/play.js';
import { shade, disc, wood, rr, line, wash, fade, INK } from '../../engines/paint/1/kit.js';
import { wall, columns, shelf, desk } from '../../engines/paint/1/scene.js';
import { lantern, stack } from '../../engines/paint/1/clutter.js';
import { J, BAR } from './rules.js';
const jp = g => { g.beginPath(); g.moveTo(-40, -92); g.lineTo(-40, -76); g.bezierCurveTo(-70, -62, -74, -40, -74, 0); g.bezierCurveTo(-74, 70, -66, 104, -44, 108); g.lineTo(44, 108); g.bezierCurveTo(66, 104, 74, 70, 74, 0); g.bezierCurveTo(74, -40, 70, -62, 40, -76); g.lineTo(40, -92); g.closePath(); };
const jarBack = g => { jp(g); g.fillStyle = 'rgba(38,58,66,.62)'; g.fill(); line(g, 2.8); };
const jarFront = g => { jp(g); g.fillStyle = 'rgba(200,235,235,.12)'; g.fill(); g.beginPath(); g.moveTo(-60, -34); g.bezierCurveTo(-66, 0, -64, 50, -56, 82); line(g, 7, 'rgba(255,255,255,.4)'); g.beginPath(); g.moveTo(56, -40); g.quadraticCurveTo(63, -10, 60, 24); line(g, 4, 'rgba(255,255,255,.25)'); wood(g, -48, -112, 96, 22, '#a87443', { r: 6, up: false }); };
const cloth = (g, c) => { g.beginPath(); g.moveTo(-50, -100); g.lineTo(50, -100); g.bezierCurveTo(84, -60, 86, 20, 80, 92); g.quadraticCurveTo(62, 78, 46, 94); g.quadraticCurveTo(24, 80, 0, 96); g.quadraticCurveTo(-24, 80, -46, 94); g.quadraticCurveTo(-62, 78, -80, 92); g.bezierCurveTo(-86, 20, -84, -60, -50, -100); g.fillStyle = wash(g, c, -80, -100, 160, 196); g.fill(); line(g, 2.6); g.beginPath(); for (const x of [-46, -16, 18, 48]) { g.moveTo(x * .6, -96); g.quadraticCurveTo(x * 1.2, -10, x * 1.25, 80); } line(g, 1.7, fade(INK, .4)); };
export default (api, W) => {
  const { bits } = api;
  const P = place((g, X) => { wall(g, X, 560, '#8a7a94', { pat: 1 }); columns(g, X, 108, 520); shelf(g, X.L - 10, 470, X.R - X.L + 20, 18); desk(g, X, 546, '#7d4c2e'); }, { lamps: () => [[112, 300, 200, .9], [318, 300, 200, .9], [215, 700, 270, .8]],
    dress(g, X) { lantern(g, 215, 108, 34, .9, X.n); stack(g, 38, 872, .7); }
  });
  return {
    on: {
      coin() { bits.add(215, 600, 1, { v: 160, r: 4, g: 260, life: 1.1, col: '#f0b23a' }); }
    },
    back: g => P.back(g),
    draw(g, _, now, dt) { J.forEach(([x, y], j) => { shade(g, x, 470, 82, 12, .5); put(g, pic('jb', 170, 240, jarBack), x, y); if (W.lid.v < .97) { g.save(); g.globalAlpha = clamp(1.1 - W.lid.v, 0, 1); put(g, pic(`jd${j}${W.dots.id}`, 170, 240, g => { for (const [a, b, s, c] of W.dots[j]) { disc(g, a, b + 22, s, s, PAINTS[c], 1.3); g.beginPath(); g.arc(a - s * .3, b + 22 - s * .35, s * .24, 0, 7); g.fillStyle = 'rgba(255,255,245,.8)'; g.fill(); } }), x, y); g.restore(); } put(g, pic('jf', 170, 240, jarFront), x, y); const c = clamp(W.lid.v, 0, 1.05); if (c > .02) { g.save(); g.beginPath(); g.rect(x - 90, y - 130, 180, 40 + 200 * c); g.clip(); put(g, pic('jc' + j, 180, 220, g => cloth(g, j ? '#3f78a8' : '#b5493a')), x, y + 2); g.restore(); } if (W.phase === 'end') { sign(g, x, y - 138, 96, 42, j === W.big ? '#2f7a4c' : '#6d4429'); text(g, String(W.n[j]), x, y - 138, 25); } }); wood(g, BAR[0] - BAR[2] / 2 - 22, BAR[1] - 24, BAR[2] + 44, 48, '#9a6238', { r: 24, up: false }); rr(g, BAR[0] - BAR[2] / 2 - 4, BAR[1] - 8, BAR[2] + 8, 16, 8); g.fillStyle = '#3a241a'; g.fill(); line(g, 2); if (Math.abs(W.vis.v) > .01) { const a = Math.min(BAR[0], BAR[0] + W.vis.v * BAR[2] / 2), w = Math.abs(W.vis.v) * BAR[2] / 2; rr(g, a, BAR[1] - 6, w, 12, 5); g.fillStyle = '#f0b23a'; g.fill(); } for (let i = -5; i <= 5; i++) { g.beginPath(); g.moveTo(BAR[0] + i * BAR[2] / 10, BAR[1] + 12); g.lineTo(BAR[0] + i * BAR[2] / 10, BAR[1] + (i % 5 ? 17 : 21)); line(g, 2, '#f3e2bd'); } const X = BAR[0] + W.vis.v * BAR[2] / 2; shade(g, X + 2, BAR[1] + 12, 26, 10, .5); disc(g, X, BAR[1], 24, 24, BRASS, 2.8); disc(g, X, BAR[1], 16, 16, '#f0cd7e', 1.8); const m = Math.abs(W.v); if (m > .04) arrow(g, X, BAR[1], W.v > 0 ? 0 : Math.PI, 9, '#7a4a1e', 3.6); text(g, m < .04 ? api.word('drag') : api.word('sure', Math.round(50 + m * 50)), 215, 606, 21, '#fff2d0', { edge: 5 }); P.light(g, now); if (W.show > 0) { g.globalAlpha = Math.min(1, W.show * 2); text(g, (W.last > 0 ? '+' : '') + W.last, 215, 560 - (1 - W.show) * 60, 44, W.last > 0 ? '#ffd257' : '#ff8a6a', { edge: 8 }); g.globalAlpha = 1; } button(g, W.btn); bits.draw(g, dt); }
  };
};
