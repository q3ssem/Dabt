// The signal window: brass rings turn, each with one gap; let the light out the moment all the gaps meet.
// The hand-painted look (R23). It reads the rules and changes nothing in them.
import { TAU, clamp } from '../../engines/math/1.js';
import { put, pic, place, glow, line, knob, shade, INK } from '../../engines/paint/1/play.js';
import { sky } from '../../engines/paint/1/scene.js';
import { art, ground, button } from '../../engines/hand/1.js';
import { UP } from './rules.js';
const A = await art('bg', 'frame', 'metal', 'core', 'ship');
const C = [215, 520], R0 = 62, Wd = 27;
/* the middle and the size of each round thing, measured in its picture: the hollow of the frame, the brass disc, the lamp */
const HOLE = [495, 476, 256], DISC = [440, 427, 322], LAMP = [143.5, 143.5, 137];
/* the window of the picture shows the day. At night a night sky with its moon is laid over it down to the hills, and the hills and the sea go dark */
const WIN = [27, 148.5, 378, 125.5], night = g => { const [x, y, w, h] = WIN, q = document.createElement('canvas'), c = q.getContext('2d'); q.width = w * 3; q.height = 74 * 3; c.scale(3, 3); c.translate(-x, -y); sky(c, { L: x, R: x + w, T: y - 26, B: y + h, n: 1 }, y + 76, { sun: [348, 178, 13], clouds: 0 }); c.globalCompositeOperation = 'destination-in'; const l = c.createLinearGradient(0, y + 54, 0, y + 72); l.addColorStop(0, '#000'); l.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = l; c.fillRect(x, y, w, 74);
  g.save(); g.beginPath(); g.roundRect(x, y, w, h, 7); g.clip(); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#4c5c9c'; g.fillRect(x, y + 50, w, h); g.globalCompositeOperation = 'source-over'; g.drawImage(q, x, y, w, 74); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(348 + Math.sin(i * 2.3) * 5, 232 + i * 4.6, 7 + i * 1.7, 1, 0, 0, 7); g.fillStyle = 'rgba(255,236,190,.34)'; g.fill(); } g.restore(); };
const COL = ['#ffe6a8', '#d8935c', '#fff0c4', '#c98a58'];
export default (api, W) => {
  const { bits } = api, P = place((g, X) => { g.imageSmoothingQuality = 'high'; ground(g, A.bg, X); if (X.n) night(g); shade(g, 215, 806, 130, 24, .5); }, { lamps: () => [[215, 520, 230, .9], [215, 210, 190, .5, '#a9c6ff'], [215, 800, 160, .6]] });
  /* the frame around so many rings: as wide as the picture gives it, and cut to a round rim where the screen has no more room */
  const frame = (n, out) => pic('rf' + n, 440, 440, g => { const k = (out - 2) / HOLE[2], cut = n > 2; g.imageSmoothingQuality = 'high'; shade(g, 4, 12, Math.min(213, out * 1.36), Math.min(213, out * 1.36), .55); g.save(); if (cut) { g.beginPath(); g.arc(0, 0, 212, 0, 7); g.clip(); } g.drawImage(A.frame, -HOLE[0] * k, -HOLE[1] * k, 992 * k, 992 * k); g.restore(); if (cut) { g.beginPath(); g.arc(0, 0, 212, 0, 7); line(g, 3); } const s = g.createRadialGradient(0, 0, out - 26, 0, 0, out - 1); s.addColorStop(0, 'rgba(12,5,4,.35)'); s.addColorStop(1, 'rgba(12,5,4,.75)'); g.fillStyle = s; g.beginPath(); g.arc(0, 0, out - 1, 0, 7); g.fill(); g.beginPath(); g.moveTo(-15, -out - 19); g.lineTo(15, -out - 19); g.lineTo(0, -out - 1); g.closePath(); g.fillStyle = '#d2452c'; g.fill(); line(g, 2.8); }, 1);
  /* a ring is the painted disc, brought to its size and cut to its width; the gap is cut as it turns */
  const ring = (i, c) => { const r = R0 + i * (Wd + 5) + Wd; return pic('rr' + i + c, r * 2 + 4, r * 2 + 4, g => { const k = r / DISC[2]; g.imageSmoothingQuality = 'high'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.arc(0, 0, r - Wd, 0, 7, true); g.clip('evenodd'); g.drawImage(A.metal, -DISC[0] * k, -DISC[1] * k, 880 * k, 880 * k); g.globalCompositeOperation = 'multiply'; g.fillStyle = c; g.fillRect(-r, -r, r * 2, r * 2); g.globalCompositeOperation = 'source-over'; for (const [d, w, q] of [[r - 2.6, 2, 'rgba(255,246,214,.55)'], [r - Wd + 2.6, 2.4, 'rgba(60,30,12,.45)']]) { g.beginPath(); g.arc(0, 0, d, 0, 7); line(g, w, q); } }, 1); };
  return {
    on: {
      spark() { bits.add(215, 220, 16, { v: 120, r: 3, star: 1, life: .9, col: ['#ffe28a', '#fff'] }); }
    },
    back: g => P.back(g),
    draw(g, _, now, dt) {
      const T = W.t, n = W.Q.length, out = R0 + n * (Wd + 5) + 6;
      put(g, pic('rb', 120, 112, g => { g.imageSmoothingQuality = 'high'; g.drawImage(A.ship, -56, -58, 110, 120); }, 1), 215, 213 + (api.calm ? 0 : Math.sin(now / 500) * 2), 1, api.calm ? 0 : Math.sin(now / 700) * .04);
      if (W.ship) { g.globalCompositeOperation = 'lighter'; glow(g, 215, 190, 70, '#ffe28a', .5 + Math.sin(now / 90) * .3); g.globalCompositeOperation = 'source-over'; }
      put(g, frame(n, out), ...C);
      if (W.beam > 0 && (W.ok || W.beam > .55)) { g.globalCompositeOperation = 'lighter'; const len = W.ok ? 330 : R0 + Wd * .4, a = W.ok ? Math.min(1, W.beam * 1.6) : W.beam, l = g.createLinearGradient(0, C[1], 0, C[1] - len); l.addColorStop(0, `rgba(255,236,170,${a})`); l.addColorStop(1, `rgba(255,226,140,${a * .35})`); g.fillStyle = l; g.beginPath(); g.moveTo(C[0] - 12, C[1]); g.lineTo(C[0] - (W.ok ? 34 : 14), C[1] - len); g.lineTo(C[0] + (W.ok ? 34 : 14), C[1] - len); g.lineTo(C[0] + 12, C[1]); g.fill(); g.globalCompositeOperation = 'source-over'; }
      W.Q.forEach((r, i) => {
        const rad = R0 + i * (Wd + 5) + Wd / 2, a = r.a + r.w * T, good = W.phase === 'end' && Math.abs(W.gap(r, T)) < r.h, band = (d, p) => { g.beginPath(); g.arc(...C, rad + d, a + r.h + p, a - r.h - p + TAU); g.arc(...C, rad - d, a - r.h - p + TAU, a + r.h + p, true); g.closePath(); };
        band(Wd / 2 + 2, 0); g.fillStyle = INK; g.fill();
        g.save(); band(Wd / 2, .02); g.clip(); put(g, ring(i, W.phase === 'end' ? good ? '#a8e27c' : '#ff7a58' : COL[i]), ...C, 1, a);
        const w = g.createLinearGradient(C[0] - rad, C[1] - rad, C[0] + rad, C[1] + rad); w.addColorStop(0, 'rgba(255,246,214,.38)'); w.addColorStop(.45, 'rgba(255,246,214,0)'); w.addColorStop(1, 'rgba(46,18,8,.42)'); g.beginPath(); g.arc(...C, rad, 0, TAU); g.lineWidth = Wd; g.strokeStyle = w; g.stroke(); g.restore();
        if (r.fake) { const f = a + r.fake; g.lineCap = 'butt'; for (const [w, c, d] of [[Wd - 4, INK, 0], [Wd - 9, '#8f5fb0', .025], [Wd - 17, '#b48ad0', .06]]) { g.beginPath(); g.arc(...C, rad, f - r.h + d, f + r.h - d); g.lineWidth = w; g.strokeStyle = c; g.stroke(); } for (const s of [-1, 1]) knob(g, C[0] + Math.cos(f + s * (r.h + .09)) * rad, C[1] + Math.sin(f + s * (r.h + .09)) * rad, 2.6); }
      });
      g.lineCap = 'round'; put(g, pic('rl', 116, 116, g => { const k = (R0 - 8) / LAMP[2]; g.imageSmoothingQuality = 'high'; g.drawImage(A.core, -LAMP[0] * k, -LAMP[1] * k, 288 * k, 288 * k); }, 1), ...C);
      P.light(g, now); g.globalCompositeOperation = 'lighter'; glow(g, ...C, 78 + (api.calm ? 0 : Math.sin(now / 130) * 3), '#ffcf5e', .5); g.globalCompositeOperation = 'source-over';
      { const q = clamp(1 - W.t / W.limit, 0, 1); g.beginPath(); g.arc(...C, R0 - 11, 0, TAU); line(g, 8, 'rgba(40,18,10,.75)'); g.beginPath(); g.arc(...C, R0 - 11, UP, UP + TAU * q); line(g, 5, q < .25 ? '#ff7a4a' : '#fff0c0'); }
      button(g, W.btn); bits.draw(g, dt);
    }
  };
};
