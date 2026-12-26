// The container crane: one box at a time, from the top only, until the yard matches the picture.
// The hand-painted look (R23). It reads the rules and changes nothing in them.
import { put, place, pic, line, rr, disc, shade, INK } from '../../engines/paint/1/play.js';
import { sky } from '../../engines/paint/1/scene.js';
import { art, ground, tint } from '../../engines/hand/1.js';
import { props, piece } from '../../engines/props/1.js';
import { RAIL, FLOOR, BH } from './rules.js';
const A = await art('bg', 'box', 'cart', 'grab', 'pad'); await props('paper');
const COL = ['#c8452e', '#3a73ad', '#e0a63c', '#4c8f5a', '#8a4f92', '#2f9a94'];
/** a stage's small picture in the list */
export function mini(g, s, i, n) { const S = s.b.length, w = Math.min(30, 116 / S); g.strokeStyle = n ? '#d8c193' : INK; g.lineWidth = 1.8; s.b.forEach((t, k) => { const x = 70 + (k - (S - 1) / 2) * (w + 3); t.forEach((c, j) => { g.fillStyle = COL[c]; g.beginPath(); g.roundRect(x - w / 2, 80 - (j + 1) * 15, w, 14, 2); g.fill(); g.stroke(); }); g.beginPath(); g.moveTo(x - w / 2, 82); g.lineTo(x + w / 2, 82); g.stroke(); }); }
export default (api, W) => {
  const { bits } = api, fine = g => { g.imageSmoothingQuality = 'high'; return g; };
  const P = place((g, X) => { sky(g, X, 566, { sun: [60, 210, 24] }); fine(g); ground(g, A.bg, X); for (let i = 0; i < W.N; i++) { shade(g, W.X(i), FLOOR + 10, W.BW / 2 + 8, 6, .6); g.drawImage(A.pad, 2, 2, 356, 45, W.X(i) - W.BW / 2 - 6, FLOOR - 5, W.BW + 12, 16); } }, { lamps: () => [[396, 500, 100, 1], [14, 300, 120, .8], [416, 300, 120, .8], [215, 640, 300, .8], [215, 200, 230, .4]] });
  /* a container in its colour, cut to its own edges so that the stack has no gap */
  const cont = (c, w, h) => pic(`ct${c}${w}`, w + 4, h + 4, g => { fine(g).drawImage(tint(A.box, COL[c]), 9, 2, 323, 145, -w / 2, -h / 2, w, h); rr(g, -w / 2 + .6, -h / 2 + .6, w - 1.2, h - 1.2, 2); line(g, w < 70 ? 1.6 : 2); }, 1);
  const cart = () => pic('cart', 84, 34, g => fine(g).drawImage(A.cart, 48, 58, 162, 62, -41, -16, 82, 31.4), 1), grab = () => pic('grab', W.BW + 16, 44, g => fine(g).drawImage(A.grab, 7, 3, 305, 104, -W.BW / 2 - 6, -17, W.BW + 12, 35), 1);
  return {
    on: {
      dust({ X, i, S }) { bits.add(X(i), FLOOR - (S[i].length - 1) * BH, 7, { v: 60, r: 4, grow: 1.4, life: .5, o: .4, col: '#e8dcc0' }); },
      spark({ X, k }) { bits.add(X(k), 560, 9, { v: 140, r: 3, star: 1, life: 1, col: ['#ffe28a', '#fff'] }); }
    },
    back: g => P.back(g),
    draw(g, _, now, dt) { piece(g, 'paper', 215, 206, W.N * 74 + 48, 140); W.S.forEach((_, i) => { const x = 215 + (i - (W.N - 1) / 2) * 74; g.beginPath(); g.moveTo(x - 32, 258); g.lineTo(x + 32, 258); line(g, 3); W.st.b[i].forEach((c, j) => put(g, cont(c, 60, 24), x, 256 - j * 24 - 12)); }); W.S.forEach((t, i) => t.forEach((c, j) => put(g, cont(c, W.BW, BH), W.X(i), FLOOR - j * BH - BH / 2 - 4))); if (W.held && !W.busy) for (let i = 0; i < W.N; i++) if (W.S[i].length < W.st.cap) { const y = W.topY(i); rr(g, W.X(i) - W.BW / 2, y - BH / 2, W.BW, BH, 4); g.setLineDash([8, 7]); line(g, 2.4, 'rgba(255,244,205,.8)'); g.setLineDash([]); } if (W.plan && W.plan.t > 0 && !W.busy) { const [a, b] = W.plan.m; const y = Math.min(W.topY(a), W.topY(b)) - 30; g.beginPath(); g.moveTo(W.X(a), W.topY(a) + 16); g.quadraticCurveTo((W.X(a) + W.X(b)) / 2, y - 60, W.X(b), W.topY(b)); line(g, 9); line(g, 5, '#ffd257'); disc(g, W.X(b), W.topY(b), 9, 9, '#ffd257', 2.4); } const hx = W.tr.x + Math.sin(W.tr.sw) * W.rope.v; const hy = RAIL + Math.cos(W.tr.sw) * W.rope.v; for (const s of [-9, 9]) { g.beginPath(); g.moveTo(W.tr.x + s, RAIL); g.lineTo(hx + s * .8, hy); line(g, 3.6); line(g, 1.6, '#d8d2c2'); } put(g, cart(), W.tr.x, RAIL - 15); g.save(); g.translate(hx, hy); g.rotate(-W.tr.sw * .8); if (W.held) put(g, cont(W.held.c, W.BW, BH), 0, BH / 2 + 8); put(g, grab(), 0, 14); g.restore(); P.light(g, now); bits.draw(g, dt); }
  };
};
