// The player: hear a melody, then play it from memory on an old upright piano.
// The painted look. It reads the rules and changes nothing in them.
import { clamp, TAU } from '../../engines/math/1.js';
import { place, BRASS } from '../../engines/paint/1/play.js';
import { rr, tone, line, disc, glow, wash, wood, shade, fade, INK, box } from '../../engines/paint/1/kit.js';
import { wall, desk } from '../../engines/paint/1/scene.js';
import { stack, sheets } from '../../engines/paint/1/clutter.js';
import { KW, K0, KY, KH } from './rules.js';
const C8 = ['#c8452e', '#e0803c', '#e0a63c', '#4c8f5a', '#2f9a94', '#3a73ad', '#6a5a9a', '#a84f7a'];
export default (api, W) => {
  const { bits, run } = api;
  const P = place((g, X) => { wall(g, X, 780, '#6f8f8a', { pat: 1 }); desk(g, X, 812, '#6d4429'); shade(g, 215, 836, 260, 24, .5); wood(g, 2, 170, 426, 20, '#9a5a38', { r: 5, up: false }); wood(g, 10, 188, 410, 330, '#7a3f28', { r: 4, up: true, n: 200 }); for (const x of [30, 230]) { rr(g, x, 210, 170, 200, 8); g.fillStyle = wash(g, '#8a4a30', x, 210, 170, 200); g.fill(); line(g, 2.2, fade(INK, .7)); g.save(); g.translate(x + 85, 310); for (let i = 0; i < 8; i++) { g.rotate(TAU / 8); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(16, -30, 0, -56); g.quadraticCurveTo(-16, -30, 0, 0); g.fillStyle = i % 2 ? '#d9a441' : '#c8703c'; g.fill(); line(g, 1.6); } disc(g, 0, 0, 10, 10, '#f3e2bd', 1.8); g.restore(); } wood(g, 0, 500, 430, 34, '#8a4a30', { r: 4, up: false }); wood(g, 0, 530, 20, 290, '#7a3f28', { r: 3 }); wood(g, 410, 530, 20, 290, '#7a3f28', { r: 3 }); wood(g, 4, KY + KH, 422, 24, '#8a4a30', { r: 4, up: false }); for (const x of [52, 378]) { box(g, x - 4, 440, 8, 56, 2, BRASS, 1.8); wood(g, x - 7, 396, 14, 46, '#f3e6c6', { r: 3, n: 3 }); g.beginPath(); g.moveTo(x, 376); g.quadraticCurveTo(x + 8, 390, x, 397); g.quadraticCurveTo(x - 8, 390, x, 376); g.fillStyle = '#ffb63a'; g.fill(); line(g, 1.6); } }, { lamps: () => [[52, 384, 190, 1], [378, 384, 190, 1], [215, 680, 260, .75]],
    dress(g, X) { stack(g, 386, 862, .84); sheets(g, 50, 862, .12, g => { for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-32, -14 + i * 7); g.lineTo(32, -14 + i * 7); line(g, .9, 'rgba(60,40,30,.6)'); } for (const [x, y] of [[-20, 4], [-6, -3], [8, 8], [22, -6]]) { g.beginPath(); g.ellipse(x, y, 4, 3, -.4, 0, 7); g.fillStyle = INK; g.fill(); g.beginPath(); g.moveTo(x + 4, y); g.lineTo(x + 4, y - 14); line(g, 1.3); } }); }
  });
  return {
    on: {
      spark() { bits.add(215, 470, 20, { v: 160, r: 3, star: 1, life: 1, col: ['#ffe28a', '#fff'] }); }
    },
    back: g => P.back(g),
    draw(g, _, now, dt) { g.fillStyle = '#1d1412'; g.fillRect(20, KY - 14, 390, KH + 14); for (let k = 0; k < 8; k++) { const p = clamp(W.dn[k] * 1.6, 0, 1); const x = K0 + k * KW; const y = KY + p * 7; const bad = W.phase === 'end' && k === W.wrong; const good = W.phase === 'end' && W.wrong >= 0 && k === W.seq[W.i]; g.save(); rr(g, x + 1, y - 10, KW - 2, KH, 6); const c = bad ? '#f0a48c' : good ? '#a9dba0' : p > .1 ? tone(C8[k], .62) : '#fbf4e2'; const l = g.createLinearGradient(0, y, 0, y + KH); l.addColorStop(0, tone(c, -.2)); l.addColorStop(.2, c); l.addColorStop(1, tone(c, .2)); g.fillStyle = l; g.fill(); line(g, 2.4); g.fillStyle = 'rgba(60,40,30,.18)'; g.fillRect(x + 3, y + KH - 20, KW - 6, 7); disc(g, x + KW / 2, y + KH - 44, 11, 11, C8[k], 2); if (p > .1 && !bad) { g.globalCompositeOperation = 'lighter'; glow(g, x + KW / 2, y + 120, 60, C8[k], .5 * p); g.globalCompositeOperation = 'source-over'; } g.restore(); } for (const k of [0, 1, 3, 4, 5]) { const x = K0 + (k + 1) * KW; rr(g, x - 13, KY - 12, 26, 124, 4); g.fillStyle = wash(g, '#3a2c28', x - 13, KY, 26, 124); g.fill(); line(g, 2.4); rr(g, x - 8, KY - 8, 16, 104, 3); g.fillStyle = 'rgba(255,255,255,.12)'; g.fill(); } wood(g, 14, KY - 28, 402, 18, '#a8362f', { r: 3, up: false, n: 20 }); const n = W.seq.length; const w = Math.min(26, 330 / n); rr(g, 215 - n * w / 2 - 12, 452, n * w + 24, 34, 17); g.fillStyle = 'rgba(18,30,36,.72)'; g.fill(); for (let j = 0; j < n; j++) { const x = 215 + ((n - 1) / 2 - j) * w, y = 469, h = W.phase === 'hear' ? j < W.i : W.phase === 'play' ? j < W.i : 1; if (h) disc(g, x, y, w * .34, w * .34, W.phase === 'hear' && run.lv >= 6 && j ? '#d8c9a4' : C8[W.seq[j]], 1.8); else disc(g, x, y, 3.4, 3.4, '#ffffff', 0); } P.light(g, now); bits.draw(g, dt); }
  };
};
