// The player: hear a melody, then play it from memory on an old upright piano.
// The hand-painted look (R20). It reads the rules and changes nothing in them.
import { clamp } from '../../engines/math/1.js';
import { place, pic, put } from '../../engines/paint/1/play.js';
import { rr, tone, disc, glow } from '../../engines/paint/1/kit.js';
import { art, ground, sprite } from '../../engines/hand/1.js';
import { KW, K0, KY, KH } from './rules.js';
const A = await art('bg', 'key', 'key_black', 'felt');
const C8 = ['#c8452e', '#e0803c', '#e0a63c', '#4c8f5a', '#2f9a94', '#3a73ad', '#6a5a9a', '#a84f7a'];
export default (api, W) => {
  const { bits, run } = api;
  const P = place((g, X) => ground(g, A.bg, X), { lamps: () => [[52, 398, 190, 1], [378, 398, 190, 1], [215, 680, 260, .75]] });
  const key = c => pic('hand key' + c, KW, KH + 2, g => { g.drawImage(A.key, -KW / 2 + .5, -KH / 2, KW - 1, KH); if (c) { g.globalCompositeOperation = 'source-atop'; g.globalAlpha = .72; g.fillStyle = c; g.fillRect(-KW / 2, -KH / 2, KW, KH); } }, 1);
  return {
    on: {
      spark() { bits.add(215, 470, 20, { v: 160, r: 3, star: 1, life: 1, col: ['#ffe28a', '#fff'] }); }
    },
    back: g => P.back(g),
    draw(g, _, now, dt) { g.fillStyle = '#1d1412'; g.fillRect(21, KY - 14, 388, KH + 14); for (let k = 0; k < 8; k++) { const p = clamp(W.dn[k] * 1.6, 0, 1); const x = K0 + k * KW; const y = KY + p * 7; const bad = W.phase === 'end' && k === W.wrong; const good = W.phase === 'end' && W.wrong >= 0 && k === W.seq[W.i]; g.save(); put(g, key(bad ? '#f0a48c' : good ? '#a9dba0' : p > .1 ? tone(C8[k], .5) : ''), x + KW / 2, y - 10 + KH / 2); disc(g, x + KW / 2, y + KH - 44, 11, 11, C8[k], 2); if (p > .1 && !bad) { g.globalCompositeOperation = 'lighter'; glow(g, x + KW / 2, y + 120, 60, C8[k], .5 * p); g.globalCompositeOperation = 'source-over'; } g.restore(); } for (const k of [0, 1, 3, 4, 5]) { const x = K0 + (k + 1) * KW; put(g, sprite('bkey', A.key_black, 28, 127), x, KY - 14 + 63.5); } g.drawImage(A.felt, 20, KY - 26, 390, 22); const n = W.seq.length; const w = Math.min(26, 330 / n); rr(g, 215 - n * w / 2 - 12, 452, n * w + 24, 34, 17); g.fillStyle = 'rgba(18,30,36,.72)'; g.fill(); for (let j = 0; j < n; j++) { const x = 215 + ((n - 1) / 2 - j) * w, y = 469, h = W.phase === 'hear' ? j < W.i : W.phase === 'play' ? j < W.i : 1; if (h) disc(g, x, y, w * .34, w * .34, W.phase === 'hear' && run.lv >= 6 && j ? '#d8c9a4' : C8[W.seq[j]], 1.8); else disc(g, x, y, 3.4, 3.4, '#ffffff', 0); } P.light(g, now); bits.draw(g, dt); }
  };
};
