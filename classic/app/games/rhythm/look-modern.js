// The harbour's rhythm: listen to the drum, the bell and the hammer, then play it back in time.
// The hand-painted look (R23). It reads the rules and changes nothing in them.
import { clamp } from '../../engines/math/1.js';
import { put, pic, text, tick, place, shade, line, disc, fade } from '../../engines/paint/1/play.js';
import { sky } from '../../engines/paint/1/scene.js';
import { art, ground } from '../../engines/hand/1.js';
import { props, piece } from '../../engines/props/1.js';
import { PAD } from './rules.js';
const A = await art('bg', 'drum', 'stand', 'bell', 'anvil', 'hammer'); await props('paper');
const COL = ['#c8553a', '#e0a63c', '#4f8fa0'];
/* each instrument around the middle of its pad; the bell hangs from its ring at 120, 20 of its picture, the hammer turns at the end of its handle, 240, 80 */
const of = (key, w, h, n, x, y, W, H) => pic('rh' + key, w, h, g => { g.imageSmoothingQuality = 'high'; g.drawImage(A[n], x, y, W, H); }, 1);
const drum = () => of('d', 146, 146, 'drum', -70, -72, 140, 140), stand = () => of('s', 150, 150, 'stand', -70, -138, 140.8, 200), bell = () => of('b', 84, 88, 'bell', -40.5, -42.7, 81, 81), anvil = () => of('a', 134, 134, 'anvil', -63.4, -63, 126.7, 126.7), hammer = () => of('h', 100, 64, 'hammer', -55.4 + 0, -28.8, 92, 57.6);
export default (api, W) => {
  const { bits, run } = api, P = place((g, X) => { sky(g, X, 424, { sun: [96, 190, 28] }); g.imageSmoothingQuality = 'high'; ground(g, A.bg, X); }, { lamps: () => [[384, 358, 90, 1], [215, 700, 230, .85], [215, 300, 240, .7]] });
  return {
    on: {
      spark() { bits.add(215, 250, 20, { v: 150, r: 3, star: 1, life: 1, col: ['#ffe28a', '#fff'] }); }
    },
    back: g => P.back(g),
    draw(g, _, now, dt) { const n = W.nI(); for (let k = 0; k < n; k++) { const [x, y] = PAD[k], q = api.calm ? 0 : W.kick[k].v; g.save(); g.translate(x, y); shade(g, 0, 60, 62, 12, .6); if (k === 0) { g.scale(1 + q * .05, 1 - q * .05); put(g, drum(), 0, 0); } else if (k === 1) { put(g, stand(), 0, 0); g.translate(0, -47); g.rotate(Math.sin(now / 45) * q * .22); put(g, bell(), 0, 36); } else { put(g, anvil(), 0, 0); g.translate(56, -62); g.rotate((1 - q) * .72); put(g, hammer(), -31, 0); } g.restore(); if (q > .02) { g.beginPath(); g.arc(x, y, 60 + (1 - q) * 26, 0, 7); line(g, 4 * q, fade(COL[k], q)); } } piece(g, 'paper', 215, 246, 392, 184); const X = t => 382 - (t / ((W.len - 1) * W.beat)) * 322; g.strokeStyle = fade('#8a5a30', .45); g.lineWidth = 1.6; for (const y of [212, 280]) { g.beginPath(); g.moveTo(46, y); g.lineTo(390, y); g.stroke(); } for (let i = 0; i < W.len; i++) { g.beginPath(); const h = i % 4 ? 4 : 9; for (const y of [212, 280]) { g.moveTo(X(i * W.beat), y - h); g.lineTo(X(i * W.beat), y + h); } g.stroke(); } text(g, api.word('rhythm'), 390, 182, 15, '#7a5a3a', { al: 'right' }); text(g, api.word('you'), 390, 312, 15, '#7a5a3a', { al: 'right' }); const show = W.phase === 'end' || W.phase === 'hear' && run.lv < 3; if (show) W.seq.forEach((s, i) => { if (W.phase === 'hear' && i >= W.shown) return; disc(g, X(s.t), 212, 9.5, 9.5, COL[s.k], 2); }); else if (W.phase === 'hear') text(g, api.word('listenWell'), 215, 228, 19, '#5a4030'); W.taps.forEach(q => { const x = clamp(X(q.t), 40, 392); disc(g, x, 280, 9.5, 9.5, COL[q.k], 2); if (W.phase === 'end' && !q.ok) tick(g, x, 300, 7, false); }); P.light(g, now); bits.draw(g, dt); }
  };
};
