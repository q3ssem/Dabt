// A glance: keep your eyes in the middle; shapes flash around the ring; two of them were the same.
// The hand-painted look (R23). It reads the rules and changes nothing in them.
import { PAINTS, put, pic, place } from '../../engines/paint/1/play.js';
import { line, glow } from '../../engines/paint/1/kit.js';
import { sky } from '../../engines/paint/1/scene.js';
import { art } from '../../engines/hand/1.js';
import { props, shape, raw } from '../../engines/props/1.js';
import { C, W8 } from './rules.js';
const A = await art('bg', 'star'); await props('shapes', 'paper');
/* the painted wheel is a little small for the ring of the rules: it is laid 1.8% wider, and the last points are taken window by window */
const FIT = [1.01846, -3.15, -4.62], OFF = [1, 0, 0, -1.8, 3.5, -1.8, 0, 0], WIN = W8.map(([x, y], i) => [x, y + OFF[i]]);
/* the outer 190 pixels of the picture are smeared, so only its sound middle is laid. Beyond it: the sea as in a mirror, the oasis from between the legs, and the palm once more as its own twin */
const K = 2.625, X0 = 190, X1 = 1210, Y = 2446, at = x => (x - 135.63) / K;
const oasis = (g, a, b) => {
  g.imageSmoothingQuality = 'high'; const part = (x, y, w, h, X, f) => { g.save(); g.translate(X, y / K); g.scale(f ? -1 : 1, 1); g.drawImage(A.bg, x, y, w, h, f ? -w / K : 0, 0, w / K + .4, h / K + .4); g.restore(); };
  const row = (x, y, w, h, X, from, to) => { for (let i = Math.floor((from - X) / (w / K)); X + i * w / K < to; i++) part(x, y, w, h, X + i * w / K, (i & 1) ^ (X > 215)); };
  for (const [from, to, X, s] of [[a, at(X0), at(X0), -1], [at(X1), b, at(X1), 1]]) {
    if (from >= to) continue; const x0 = s < 0 ? X0 : X1 - 116; g.save(); g.beginPath(); g.rect(from, 0, to - from + .3, Y / K); g.clip();
    row(555, 1738, 290, 314, X, from, to); row(x0, 2050, 116, 68, X, from, to); row(X0, 2116, X1 - X0, Y - 2116, X, from, to);
    g.beginPath(); for (const [u, v] of [[0, 1500], [110, 1500], [140, 1590], [180, 1602], [180, 2050], [116, 2052], [116, 2117], [0, 2117]]) g.lineTo(X + s * u / K, v / K); g.clip(); part(s < 0 ? X0 : X1 - 190, 1490, 190, 630, s < 0 ? X - 190 / K : X, 1); g.restore();
  }
  part(0, 0, 1400, 1500, at(0), 0); part(X0, 1500, X1 - X0, Y - 1500, at(X0), 0);
};
export default (api, W) => {
  const { bits } = api;
  const P = place((g, X) => { sky(g, X, 760, { sun: [60, 186, 22], top: X.n ? undefined : '#86a9c4', low: '#f2c79a' }); g.save(); g.translate(FIT[1], FIT[2]); g.scale(FIT[0], FIT[0]); oasis(g, (X.L - FIT[1]) / FIT[0], (X.R - FIT[1]) / FIT[0]); g.restore(); }, { lamps: () => [[215, 456, 240, .85]] });
  const face = () => pic('gl face', 76, 76, g => { g.save(); g.beginPath(); g.arc(0, 0, 36, 0, 7); g.clip(); g.imageSmoothingQuality = 'high'; g.drawImage(raw('paper'), 330, 180, 240, 240, -38, -38, 76, 76); g.restore(); g.beginPath(); g.arc(0, 0, 36, 0, 7); line(g, 2.4); }, 1);
  const mask = () => pic('gm', 76, 76, g => { g.beginPath(); g.arc(0, 0, 36, 0, 7); g.save(); g.clip(); for (let j = 0; j < 60; j++) { g.fillStyle = PAINTS[j * 7 % 6]; g.fillRect(-38 + (j * 37 % 76), -38 + (j * 53 % 76), 12, 9); } g.restore(); g.beginPath(); g.arc(0, 0, 36, 0, 7); line(g, 2.4); });
  const star = () => pic('gl star', 80, 82, g => { g.imageSmoothingQuality = 'high'; g.drawImage(A.star, 11, 7, 188, 194, -39, -40.2, 78, 80.4); }, 1);
  return {
    on: {
      spark({ p }) { bits.add(...W8[p], 10, { v: 100, r: 3, star: 1, life: .8, col: ['#ffe28a', '#fff'] }); }
    },
    back: g => P.back(g),
    draw(g, _, now, dt) {
      WIN.forEach(([x, y], p) => {
        const f = W.cur >= 0 && W.fl[W.cur].p === p ? W.fl[W.cur] : W.phase === 'end' ? W.fl.find(f => f.p === p) : null;
        if (f) { put(g, face(), x, y); shape(g, f.k, x, y, 21, PAINTS[f.c]); } else if (W.mask >= 0 && W.fl[W.mask].p === p) put(g, mask(), x, y);
        const on = W.pick.includes(p), end = W.phase === 'end' && W.pair.includes(p); if (on || end) { g.beginPath(); g.arc(x, y, 49, 0, 7); line(g, 9, 'rgba(40,22,12,.55)'); g.beginPath(); g.arc(x, y, 49, 0, 7); line(g, 6, W.phase === 'end' ? end ? '#7fd08a' : '#e2583c' : '#ffe28a'); }
      });
      put(g, star(), ...C, 1 + (W.phase === 'fix' ? Math.sin(W.t * 8) * .1 : 0)); P.light(g, now);
      if (W.phase === 'flash' || W.phase === 'fix') { g.globalCompositeOperation = 'lighter'; glow(g, ...C, 60, '#ffd98a', .35); g.globalCompositeOperation = 'source-over'; } bits.draw(g, dt);
    }
  };
};
