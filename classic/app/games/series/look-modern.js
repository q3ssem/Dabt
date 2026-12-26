// Strings of beads: find the rule that runs along the thread and thread the next beads yourself.
// The hand-painted look (R23). It reads the rules and changes nothing in them.
import { ease, clamp } from '../../engines/math/1.js';
import { put, pic, lifted, place, PAINTS, line, shade } from '../../engines/paint/1/play.js';
import { art, ground, sprite } from '../../engines/hand/1.js';
import { props, piece } from '../../engines/props/1.js';
const A = await art('bg', 'bowl', 'bead_1', 'bead_2', 'bead_3', 'bead_4', 'band'); await props('brass');
const bowlPic = g => { g.imageSmoothingQuality = 'high'; const k = .275; shade(g, 2, 36, 40, 9, .6); g.drawImage(A.bowl, -200 * k, -10 - 125 * k, 400 * k, 350 * k); };
export default (api, W) => {
  const { bits } = api, P = place((g, X) => { g.imageSmoothingQuality = 'high'; ground(g, A.bg, X); }, { lamps: () => [[215, 300, 290, .95], [215, 700, 270, .8]] });
  /* the outline of a bead, a little larger than it, so that green and teal ones stand clear of the felt */
  const EDGE = {}, dark = (f, c) => EDGE[f + c] ||= (() => { const q = document.createElement('canvas'), g = q.getContext('2d'); q.width = q.height = 200; g.drawImage(A['bead_' + (f + 1)], 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = c; g.fillRect(0, 0, 200, 200); return q; })();
  /* a bead: one of the four painted ones in its colour, a soft dark edge under it, and the cream band where the rule has one */
  const bpic = b => pic(`be${b.c}${b.f}${b.b || 0}`, 54, 54, g => { g.imageSmoothingQuality = 'high'; shade(g, 1, 4, 20, [18, 18, 12, 17][b.f], .75); const i = A['bead_' + (b.f + 1)]; for (const [c, q] of [['rgba(255,240,205,.5)', 50], ['#1c110b', 46.5]]) g.drawImage(dark(b.f, c), -q / 2, -q / 2, q, q); put(g, sprite('bead' + b.f, i, 43, 43, PAINTS[b.c]), 0, 0); if (b.b) { g.drawImage(A.band, 6, 80, 188, 40, -19, -5.5, 38, 11); } }, 1);
  return {
    on: {
      spark({ at, n, miss, i }) { bits.add(...at(n - miss + i), 7, { v: 100, r: 2.8, star: 1, life: .9, col: ['#ffe28a', '#fff'] }); }
    },
    back: g => P.back(g),
    draw(g, _, now, dt) { g.beginPath(); for (let i = 0; i < W.n; i++) { const [x, y] = W.at(i); if (!i) g.moveTo(x + 40, y - 6); const [px, py] = i ? W.at(i - 1) : [x + 40, y]; if (i % 8 === 0 && i) { const s = (i / 8) % 2 ? -1 : 1; g.bezierCurveTo(px + s * 34, py + 16, x + s * 34, y - 16, x, y); } else g.quadraticCurveTo((x + px) / 2, (y + py) / 2 + 4, x, y); } line(g, 5); line(g, 2.6, '#e4cf9c'); { const [x, y] = W.at(0); piece(g, 'brass', x + 36, y - 5, 13); } for (let i = 0; i < W.n; i++) { const [x, y] = W.at(i), k = i - (W.n - W.miss), e = api.calm ? 1 : ease(clamp(W.t * 9 - i * .3, 0, 1)); if (k < 0) { put(g, bpic(W.S[i]), x, y, e, (1 - e) * 2); continue; } const b = W.put2[k], bad = W.phase === 'end' && !W.eq(b, W.S[i]); if (b) { const q = bad && (now / 800 | 0) % 2 ? W.S[i] : b; put(g, bpic(q), x, y, 1.04); if (W.phase === 'end') { g.beginPath(); g.arc(x, y, 24, 0, 7); line(g, 4, bad ? (q === b ? '#e2583c' : '#7fd08a') : '#7fd08a'); } } else { g.beginPath(); g.arc(x, y, 19, 0, 7); g.fillStyle = W.over === k ? 'rgba(255,226,130,.6)' : 'rgba(16,34,42,.65)'; g.fill(); g.setLineDash([5, 5]); line(g, 2.4, '#ffe28a'); g.setLineDash([]); } } W.bowls.forEach((b, i) => { const [x, y] = W.bp(i); put(g, pic('bowl', 124, 104, bowlPic, 1), x, y); g.save(); g.beginPath(); g.ellipse(x, y - 9, 42, 15.5, 0, 0, 7); g.clip(); for (const [a, c, r] of [[-20, 2, .4], [20, 3, -.3], [0, 7, 0], [-9, -10, .2], [12, -9, -.5]]) put(g, bpic(b), x + a, y - 8 + c, .92, r); g.restore(); put(g, bpic(b), x, y - 12, 1.05); }); P.light(g, now); if (W.hand) { lifted(g, W.hand, () => put(g, bpic(W.hand.b), W.hand.x, W.hand.y, 1.4, W.hand.r), .8); } bits.draw(g, dt); }
  };
};
