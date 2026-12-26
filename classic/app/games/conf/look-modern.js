// Are you sure? Two jars open for a moment; say which holds more, and say how far you trust yourself.
// The hand-painted look (R23). It reads the rules and changes nothing in them.
import { clamp } from '../../engines/math/1.js';
import { put, pic, PAINTS, text, arrow, place, shade, rr, line } from '../../engines/paint/1/play.js';
import { art, ground, board, button, sprite, tint } from '../../engines/hand/1.js';
import { J, BAR } from './rules.js';
const A = await art('bg', 'jar', 'ball', 'cloth', 'bar', 'knob');
/* the painted jar at .403 of its picture, its middle at 216, 299: from the lid at -112 to the foot at 108, as wide as the sweets need */
const K = .403, jar = g => { g.imageSmoothingQuality = 'high'; g.drawImage(A.jar, -216 * K, 108 - 577 * K, 432 * K, 608 * K); };
/* its glass is nearly solid along the edges, where sweets lie as well. So the whole jar stands behind them, darker inside, and in front of them goes only a breath of the glass, with the lid */
const jarBack = g => { jar(g); g.beginPath(); g.moveTo(-54, -58); g.lineTo(54, -58); g.bezierCurveTo(60, -42, 71, -40, 72, -20); g.lineTo(72, 72); g.quadraticCurveTo(68, 93, 0, 96); g.quadraticCurveTo(-68, 93, -72, 72); g.lineTo(-72, -20); g.bezierCurveTo(-71, -40, -60, -42, -54, -58); g.closePath(); g.fillStyle = 'rgba(28,42,52,.72)'; g.fill(); };
const jarFront = g => { g.save(); g.globalAlpha = .2; jar(g); g.restore(); g.save(); g.beginPath(); g.rect(-90, -120, 180, 56); g.clip(); jar(g); g.restore(); g.beginPath(); g.moveTo(-64, -22); g.bezierCurveTo(-68, 0, -67, 40, -62, 70); line(g, 5, 'rgba(255,255,255,.4)'); g.beginPath(); g.moveTo(64, -18); g.quadraticCurveTo(67, 6, 65, 30); line(g, 3, 'rgba(255,255,255,.3)'); };
/* the cloth hides the jar with its lid: its cap is drawn wider than its picture has it, its skirt as it is */
const WIDE = [[84, 0.545], [120, 0.482], [160, 0.454], [210, 0.437], [270, 0.428], [340, 0.42], [420, 0.413], [500, 0.413], [540, 0.413], [560, 0.413]];
const cloth = c => pic('jc' + c, 196, 244, g => { const img = tint(A.cloth, c), H = 234 / 560; g.imageSmoothingQuality = 'high'; for (let y = 0; y < 560; y += 4) { const i = Math.max(1, WIDE.findIndex(q => q[0] >= y)), [a, p] = WIDE[i - 1], [b, q] = WIDE[i], f = y < a ? p : p + (q - p) * (y - a) / (b - a); g.drawImage(img, 0, y, 448, Math.min(5, 560 - y), -224 * f, -122 + y * H, 448 * f, 5 * H); } }, 1);
const bar = () => pic('bar', 400, 104, g => { g.imageSmoothingQuality = 'high'; g.fillStyle = 'rgba(20,10,6,.4)'; rr(g, -190, -20, 384, 50, 24); g.fill(); g.drawImage(A.bar, -194, -26.8, 388, 53.5); for (const [i, n] of [[-5, 100], [-2.5, 75], [0, 50], [2.5, 75], [5, 100]]) text(g, String(n), i * BAR[2] / 10, 40, 15, '#fff2d0', { edge: 4 }); }, 1);
export default (api, W) => {
  const { bits } = api, P = place((g, X) => { g.imageSmoothingQuality = 'high'; ground(g, A.bg, X); }, { lamps: () => [[112, 300, 200, .9], [318, 300, 200, .9], [215, 700, 270, .8]] });
  return {
    on: {
      coin() { bits.add(215, 600, 1, { v: 160, r: 4, g: 260, life: 1.1, col: '#f0b23a' }); }
    },
    back: g => P.back(g),
    draw(g, _, now, dt) { J.forEach(([x, y], j) => { shade(g, x, 470, 82, 12, .5); put(g, pic('jb', 176, 240, jarBack, 1), x, y); if (W.lid.v < .97) { g.save(); g.globalAlpha = clamp(1.1 - W.lid.v, 0, 1); put(g, pic(`jd${j}${W.dots.id}`, 176, 240, g => { for (const [a, b, s, c] of W.dots[j]) { g.beginPath(); g.arc(a, b + 22, s + .9, 0, 7); g.fillStyle = '#1c110c'; g.fill(); const q = s * 2 * 112 / 104; put(g, sprite('ball', A.ball, 40, 40, PAINTS[c]), a, b + 22, q / 40); } }, 1), x, y); g.restore(); } put(g, pic('jf', 176, 240, jarFront, 1), x, y); const c = clamp(W.lid.v, 0, 1.05); if (c > .02) { g.save(); g.beginPath(); g.rect(x - 100, y - 130, 200, 40 + 206 * c); g.clip(); put(g, cloth(j ? '#3f78a8' : '#c4472f'), x, y); g.restore(); } if (W.phase === 'end') { board(g, x, y - 138, 100, 46, j === W.big ? '#2f7a4c' : '#6d4429'); text(g, String(W.n[j]), x, y - 138, 26, '#fff8e4', { edge: 3 }); } }); put(g, bar(), ...BAR.slice(0, 2)); if (Math.abs(W.vis.v) > .01) { const a = Math.min(BAR[0], BAR[0] + W.vis.v * BAR[2] / 2), w = Math.abs(W.vis.v) * BAR[2] / 2; rr(g, a, BAR[1] - 4.5, w, 9, 4); g.fillStyle = '#f0b23a'; g.fill(); } for (let i = -5; i <= 5; i++) { g.beginPath(); g.moveTo(BAR[0] + i * BAR[2] / 10, BAR[1] + 12); g.lineTo(BAR[0] + i * BAR[2] / 10, BAR[1] + (i % 5 ? 17 : 21)); line(g, 2, '#4a2412'); } const X = BAR[0] + W.vis.v * BAR[2] / 2; shade(g, X + 2, BAR[1] + 12, 26, 10, .5); put(g, sprite('cknob', A.knob, 56, 56), X, BAR[1]); const m = Math.abs(W.v); if (m > .04) arrow(g, X + (W.v > 0 ? 40 : -40), BAR[1], W.v > 0 ? 0 : Math.PI, 11, '#ffe28a', 4); text(g, m < .04 ? api.word('drag') : api.word('sure', Math.round(50 + m * 50)), 215, 606, 21, '#fff2d0', { edge: 5 }); P.light(g, now); if (W.show > 0) { g.globalAlpha = Math.min(1, W.show * 2); text(g, (W.last > 0 ? '+' : '') + W.last, 215, 560 - (1 - W.show) * 60, 44, W.last > 0 ? '#ffd257' : '#ff8a6a', { edge: 8 }); g.globalAlpha = 1; } button(g, W.btn); bits.draw(g, dt); }
  };
};
