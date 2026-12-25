// The watchful driver: one thumb steers along a winding road, the eyes hunt for one sign among many.
// The hand-painted look (R20). It reads the rules and changes nothing in them.
import { put, text, place, pic, shape, PAINTS } from '../../engines/paint/1/play.js';
import { line, fade, INK, shade } from '../../engines/paint/1/kit.js';
import { sky } from '../../engines/paint/1/scene.js';
import { art, ground, sprite, board } from '../../engines/hand/1.js';
import { H, CAR, t2y } from './rules.js';
const A = await art('bg', 'road', 'car', 'plate', 'post', 'palm', 'rock', 'bush');
export default (api, W) => {
  const { bits, run } = api;
  const P = place((g, X) => { sky(g, X, H + 4, { sun: [330, 215, 28] }); ground(g, A.bg, X); }, { lamps: () => [[215, 640, 200, .7], [215, 520, 90, .5]],
    dress(g) { for (const [x, y, k] of [[14, 476, .2], [408, 452, .17], [0, 712, .34], [428, 640, .3], [-6, 872, .44]]) { shade(g, x, y + 66 * k, 104 * k, 12 * k, .4); g.drawImage(A.rock, x - 120 * k, y - 85 * k, 240 * k, 170 * k); } for (const [x, y, k] of [[44, 440, .12], [384, 512, .15], [8, 596, .22], [424, 742, .28]]) g.drawImage(A.bush, x - 110 * k, y - 150 * k, 220 * k, 190 * k); }
  });
  const plate = q => pic(`dp${q.k}${q.c}`, 74, 74, g => { g.drawImage(A.plate, -36, -36, 72, 72); shape(g, q.k, 0, 0, 17.5, PAINTS[q.c], 2.4); }, 1), tree = () => sprite('palm', A.palm, 110, 170), post = () => sprite('post', A.post, 14.5, 92), car = () => sprite('car', A.car, 118, 103.25);
  let tile = null;
  return {
    on: {
      dust({ car }) { bits.add(car + (Math.random() - .5) * 70, CAR + 4, 1, { dir: -1.57, arc: 1.4, v: 70, r: 6, grow: 1.6, life: .5, o: .45, col: '#e8cfa0' }); },
      spark({ X, Y, k }) { bits.add(X, Y - 82 * k, 14, { v: 110, r: 3, star: 1, life: .8, col: ['#ffe28a', '#fff'] }); }
    },
    back: g => P.back(g),
    draw(g, _, now, dt) { const stop = api.paused; const N = 44; const L = []; const Rr = []; for (let i = 0; i <= N; i++) { const t = i / N * 1.19, [x, w] = W.road(t), y = t2y(t); L.push([x - w, y]); Rr.push([x + w, y]); } const path = (e = 0) => { g.beginPath(); L.forEach((p, i) => g.lineTo(p[0] - e * (i / N) ** 1.75, p[1])); for (let i = N; i >= 0; i--) g.lineTo(Rr[i][0] + e * (i / N) ** 1.75, Rr[i][1]); g.closePath(); }; path(16); g.fillStyle = '#ecd09a'; g.fill(); line(g, 1.6, fade(INK, .4)); path(); tile ||= g.createPattern(A.road, 'repeat'); tile.setTransform(new DOMMatrix([.5, 0, 0, .5, 0, W.s * 190 % 192])); g.fillStyle = tile; g.fill(); const l = g.createLinearGradient(0, H, 0, 940); l.addColorStop(0, 'rgba(255,232,196,.42)'); l.addColorStop(.5, 'rgba(255,232,196,.12)'); l.addColorStop(1, 'rgba(255,232,196,0)'); g.fillStyle = l; g.fill(); g.save(); g.clip(); for (const k of [-.52, .5]) { g.beginPath(); for (let i = 0; i <= N; i += 2) { const [x, w] = W.road(i / N * 1.19), y = t2y(i / N * 1.19); g.lineTo(x + w * (k - .1), y); } for (let i = N; i >= 0; i -= 2) { const [x, w] = W.road(i / N * 1.19), y = t2y(i / N * 1.19); g.lineTo(x + w * (k + .1), y); } g.closePath(); g.fillStyle = 'rgba(28,18,16,.2)'; g.fill(); } g.restore(); path(); line(g, 2.6); for (let i = 0; i < 13; i++) { const u = ((i / 13 + W.s * .62) % 1) * 1.16, a = u ** 1.15, b = a + .035 + a * .035, [x1, w1] = W.road(a), [x2, w2] = W.road(b); g.beginPath(); g.moveTo(x1 - w1 * .028, t2y(a)); g.lineTo(x1 + w1 * .028, t2y(a)); g.lineTo(x2 + w2 * .028, t2y(b)); g.lineTo(x2 - w2 * .028, t2y(b)); g.fillStyle = 'rgba(255,244,214,.75)'; g.fill(); } const all = [...W.trees.map(q => ({ ...q, tree: 1, o: q })), ...W.signs]; all.sort((a, b) => a.t - b.t); for (const q of all) { if (q.t > 1.12) continue; const [x, y, k] = W.where(q); if (q.tree) { shade(g, x, y, 34 * k, 7 * k, .4); put(g, tree(), x, y - 83 * k, k); continue; } const a = Math.min(1, (q.t - .1) * 9); put(g, post(), x, y - 40 * k, k, 0, a); if (!q.hit) put(g, plate(q), x, y - 82 * k, k, 0, a); } const [cx, w] = W.road(W.tc); const out = Math.abs(W.car - cx) > w - 26 && !run.over && !stop; g.save(); g.translate(W.car, CAR + (api.calm ? 0 : Math.sin(now / 60) * .7)); shade(g, 0, 8, 62, 12, .55); g.rotate(W.lean + (out && !api.calm ? Math.sin(now / 28) * .02 : 0)); put(g, car(), 0, -42); g.restore(); P.light(g, now); if (api.night) for (const q of W.signs) if (!q.hit && q.t < 1.1) { const [x, y, k] = W.where(q); put(g, plate(q), x, y - 82 * k, k, 0, Math.min(1, (q.t - .1) * 9)); } bits.draw(g, dt); board(g, 215, 172, 256, 76, '#2f6f7a'); text(g, api.word('find'), 318, 172, 21, '#fff6dc', { al: 'right', edge: 3 }); put(g, plate(W.goal), 135, 172, .92 + W.target * .25); }
  };
};
