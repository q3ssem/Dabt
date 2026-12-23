// The harbour's rhythm: listen to the drum, the bell and the hammer, then play it back in time.
// The painted look. It reads the rules and changes nothing in them.
import { clamp } from '../../engines/math/1.js';
import { pic, card, text, tick, place, BRASS } from '../../engines/paint/1/play.js';
import { shade, line, fade, disc, wash, poly, wood, box } from '../../engines/paint/1/kit.js';
import { sky, hills, sea, lighthouse, boat, quay } from '../../engines/paint/1/scene.js';
import { flags, barrel, coil } from '../../engines/paint/1/clutter.js';
import { PAD } from './rules.js';
const COL = ['#c8553a', '#e0a63c', '#4f8fa0'];
const drum = g => { g.beginPath(); g.moveTo(-58, -18); g.lineTo(-44, 48); g.quadraticCurveTo(0, 66, 44, 48); g.lineTo(58, -18); g.closePath(); g.fillStyle = wash(g, '#b5493a', -58, -18, 116, 80); g.fill(); line(g, 2.8); g.beginPath(); for (let i = -4; i < 4; i++) { g.moveTo(i * 14.500, -8 + Math.abs(i) * -1); g.lineTo(i * 11 + 5, 52 - Math.abs(i)); g.lineTo(i * 14.500 + 14.500, -8); } line(g, 2.2, '#f1dfb4'); g.beginPath(); g.ellipse(0, -20, 60, 27, 0, 0, 7); g.fillStyle = wash(g, '#8a5432', -60, -47, 120, 54); g.fill(); line(g, 2.8); g.beginPath(); g.ellipse(0, -23, 51, 21, 0, 0, 7); g.fillStyle = wash(g, '#f3e2bd', -51, -44, 102, 42, .5); g.fill(); line(g, 2.2); poly(g, [[0, -34], [16, -23], [0, -12], [-16, -23]], '#c4472f', 1.6); };
const post = g => { wood(g, -44, 52, 88, 14, '#6d4429', { r: 3 }); wood(g, -42, -52, 10, 108, '#8a5432', { r: 2 }); wood(g, 32, -52, 10, 108, '#8a5432', { r: 2 }); wood(g, -50, -62, 100, 14, '#9a6238', { r: 4 }); };
const bell = g => { disc(g, 0, 28, 8, 9, '#4a3a34', 2); g.beginPath(); g.moveTo(-6, -38); g.quadraticCurveTo(0, -46, 6, -38); g.lineTo(6, -30); g.bezierCurveTo(26, -26, 22, 4, 34, 18); g.lineTo(34, 26); g.lineTo(-34, 26); g.lineTo(-34, 18); g.bezierCurveTo(-22, 4, -26, -26, -6, -30); g.closePath(); g.fillStyle = wash(g, BRASS, -34, -40, 68, 66); g.fill(); line(g, 2.6); g.beginPath(); g.moveTo(-31, 16); g.lineTo(31, 16); line(g, 1.8); g.beginPath(); g.moveTo(-14, 6); g.quadraticCurveTo(-12, -14, -6, -20); line(g, 4, 'rgba(255,255,240,.7)'); };
const anvil = g => { wood(g, -30, 20, 60, 36, '#8a5432', { r: 4 }); poly(g, [[-22, 22], [-12, 4], [-14, -6], [14, -6], [12, 4], [22, 22]], '#6f7f88', 2.6); g.beginPath(); g.moveTo(-34, -26); g.lineTo(34, -26); g.quadraticCurveTo(52, -24, 58, -20); g.quadraticCurveTo(40, -8, 26, -6); g.lineTo(-34, -6); g.closePath(); g.fillStyle = wash(g, '#8fa2ab', -34, -26, 92, 20); g.fill(); line(g, 2.6); };
const hammer = g => { wood(g, -30, -4, 66, 8, '#a87443', { r: 3, up: false }); box(g, -42, -15, 20, 30, 3, '#5f6d75', 2.4); };
export default (api, W) => {
  const { bits, run } = api;
  const P = place((g, X) => { sky(g, X, 420, { sun: [96, 190, 28] }); hills(g, X, 424, 60, '#b08c6a', 8); sea(g, X, 420, 640, '#358c98'); lighthouse(g, 384, 440, 92, X.n); for (const [x, y, s, h] of [[70, 470, .8, '#3f6f9a'], [190, 500, 1, '#a4472f']]) { g.save(); g.translate(x, y); boat(g, s, { hull: h }); g.restore(); } quay(g, X, 598); }, { lamps: () => [[384, 358, 90, 1], [215, 700, 230, .85], [215, 300, 240, .7]],
    dress(g, X) { flags(g, X.L, 356, 215, 352, 30, 10); flags(g, 215, 352, X.R, 356, 30, 10); barrel(g, 34, 858, .9); coil(g, 396, 854, .74); }
  });
  return {
    on: {
      spark() { bits.add(215, 250, 20, { v: 150, r: 3, star: 1, life: 1, col: ['#ffe28a', '#fff'] }); }
    },
    back: g => P.back(g),
    draw(g, _, now, dt) { const n = W.nI(); for (let k = 0; k < n; k++) { const [x, y] = PAD[k], q = api.calm ? 0 : W.kick[k].v; g.save(); g.translate(x, y); shade(g, 0, 52, 62, 13, .55); if (k === 0) { g.scale(1 + q * .05, 1 - q * .05); g.drawImage(pic('rd', 150, 150, drum), -75, -75, 150, 150); } else if (k === 1) { g.drawImage(pic('rs', 130, 150, post), -65, -75, 130, 150); g.translate(0, -40); g.rotate(Math.sin(now / 45) * q * .22); g.drawImage(pic('rbell', 90, 90, bell), -45, -6, 90, 90); } else { g.drawImage(pic('ra', 130, 130, anvil), -65, -65, 130, 130); g.translate(38, -34); g.rotate(-.5 - (1 - q) * .5); g.drawImage(pic('rh', 90, 60, hammer), -66, -30, 90, 60); } g.restore(); if (q > .02) { g.beginPath(); g.arc(x, y, 60 + (1 - q) * 26, 0, 7); line(g, 4 * q, fade(COL[k], q)); } } card(g, 215, 246, 372, 172); const X = t => 382 - (t / ((W.len - 1) * W.beat)) * 322; g.strokeStyle = fade('#8a5a30', .45); g.lineWidth = 1.6; for (const y of [212, 280]) { g.beginPath(); g.moveTo(46, y); g.lineTo(390, y); g.stroke(); } for (let i = 0; i < W.len; i++) { g.beginPath(); const h = i % 4 ? 4 : 9; for (const y of [212, 280]) { g.moveTo(X(i * W.beat), y - h); g.lineTo(X(i * W.beat), y + h); } g.stroke(); } text(g, api.word('rhythm'), 390, 182, 15, '#7a5a3a', { al: 'right' }); text(g, api.word('you'), 390, 312, 15, '#7a5a3a', { al: 'right' }); const show = W.phase === 'end' || W.phase === 'hear' && run.lv < 3; if (show) W.seq.forEach((s, i) => { if (W.phase === 'hear' && i >= W.shown) return; disc(g, X(s.t), 212, 9.5, 9.5, COL[s.k], 2); }); else if (W.phase === 'hear') text(g, api.word('listenWell'), 215, 228, 19, '#5a4030'); W.taps.forEach(q => { const x = clamp(X(q.t), 40, 392); disc(g, x, 280, 9.5, 9.5, COL[q.k], 2); if (W.phase === 'end' && !q.ok) tick(g, x, 300, 7, false); }); P.light(g, now); bits.draw(g, dt); }
  };
};
