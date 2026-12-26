// Do not forget: sort the basket things without end, and still remember what you promised to do, and when.
// The hand-painted look (R23). It reads the rules and changes nothing in them.
import { clamp, ease, TAU } from '../../engines/math/1.js';
import { hues } from '../../engines/things/1.js';
import { put, pic, lifted, text, place } from '../../engines/paint/1/play.js';
import { shade } from '../../engines/paint/1/kit.js';
import { HUES } from '../../engines/paint/1/things.js';
import { art, sprite, button } from '../../engines/hand/1.js';
import { props, thing, piece } from '../../engines/props/1.js';
import { SPOTS, KET, CLK, BK, SEAT } from './rules.js';
const A = await art('room_3_shut', 'room_3_open', 'table', 'basket', 'clock', 'cover', 'hand', 'mat', 'wood'); await props('things', 'paper');
/* the kitchen of the palace, shut and open. r: where the open one shows [x, y, w, h]; leaf: the shut parts that swing towards a side */
const OPEN = { cupboard: { r: [33, 189, 153, 133], leaf: [[42, 198, 67, 115, 'l'], [110, 198, 67, 115, 'r']] }, oven: { r: [30, 477, 126, 140], leaf: [[38, 479, 110, 103, 'd']] }, bread: { r: [180, 371, 96, 58], leaf: [[184, 380, 88, 46, 'u']] }, fridge: { r: [299, 231, 112, 268], leaf: [[303, 244, 98, 243, 'r']] } };
/** the table seen from a little above: its top is a sheet of wood from y0 to y1 at its own size, its edge and front follow */
function table(g, L, R, y0, y1, B) {
  const [b, d, ends] = [112, 590, 170], w = 1400 - 2 * ends, k = 430 / w; g.fillStyle = '#7a4a2a'; g.fillRect(L, y0, R - L, B - y0);
  for (let i = Math.floor(L / 430); i * 430 < R; i++) { g.save(); g.translate((i + (i & 1)) * 430, 0); g.scale(i & 1 ? -1 : 1, 1); g.drawImage(A.table, ends, b, w, d - b, 0, y1 - .3, 430.4, (d - b) * k); g.restore(); }
  const v = y1 - y0 + .6, u = 1400 / 350 * v; for (let i = Math.floor((L - 215 + u / 2) / u); i * u - u / 2 + 215 < R; i++) { g.save(); g.translate(215 + i * u, y0); g.scale(i & 1 ? -1 : 1, 1); g.drawImage(A.wood, -u / 2 - .3, 0, u + .6, v); g.restore(); }
  const l = g.createLinearGradient(0, y0, 0, y0 + 26); l.addColorStop(0, 'rgba(26,10,6,.5)'); l.addColorStop(1, 'rgba(26,10,6,0)'); g.fillStyle = l; g.fillRect(L, y0, R - L, 26);
}
export default (api, W) => {
  const { bits } = api, lamps = () => [[242, 150, 260, .8], [94, 420, 190, .7], [215, 790, 260, .8]];
  const paint = room => (g, X) => { g.imageSmoothingQuality = 'high'; g.fillStyle = '#2a1a13'; g.fillRect(X.L, X.T, X.R - X.L, X.B - X.T); g.fillStyle = 'rgba(120,76,48,.35)'; for (let x = Math.floor(X.L / 43) * 43; x < X.R; x += 43) g.fillRect(x, X.T, 2, X.B - X.T); g.drawImage(room, 0, -100, 430, 826); if (X.T < -99) { g.save(); g.scale(1, -1); g.drawImage(room, 0, 100, 430, 826); g.restore(); } table(g, X.L - 4, X.R + 4, 714, 846, X.B); };
  const P = place(paint(A.room_3_shut), { lamps }), P2 = place(paint(A.room_3_open));
  /* an open place is a window onto the open kitchen; the shut leaf narrows over it towards its hinge, and is gone when the open one stands there */
  const opened = (g, id, o) => {
    if (o < .02) return; const { r, leaf } = OPEN[id], e = Math.min(1, o), a = Math.min(1, (1 - e) * 3.2), f = 1 - e * .84; g.save(); g.beginPath(); g.roundRect(...r, 6); g.clip(); P2.back(g); g.restore();
    if (a > .01) for (const [x, y, w, h, s] of leaf) { g.save(); g.globalAlpha *= a; const X = s === 'r' ? x + w : x, Y = s === 'd' ? y + h : y; g.translate(X, Y); g.scale(s === 'l' || s === 'r' ? f : 1, s === 'u' || s === 'd' ? f : 1); g.translate(-X, -Y); g.beginPath(); g.rect(x, y, w, h); g.clip(); P.back(g); g.fillStyle = `rgba(28,14,10,${.35 * e})`; g.fillRect(x, y, w, h); g.restore(); }
  };
  const clock = (g, x, y, s, turn) => { put(g, pic('pm clock' + s, s * 1.2, s * 1.2, g => { g.imageSmoothingQuality = 'high'; const k = s / 256; g.drawImage(A.clock, -150 * k, -166 * k, 300 * k, 300 * k); }, 1), x, y); const k = s * .39 / 150; g.save(); g.translate(x, y); g.rotate(turn); g.drawImage(A.hand, -50 * k, -157 * k, 100 * k, 170 * k); g.restore(); };
  return {
    on: {
      kettleOff() { bits.add(...KET, 12, { v: 100, r: 3, star: 1, life: .8, col: ['#ffe28a', '#fff'] }); },
      birdOff() { bits.add(240, 220, 12, { v: 100, r: 3, star: 1, life: .8, col: ['#ffe28a', '#fff'] }); },
      spark({ s }) { bits.add(s.x, s.y, 12, { v: 100, r: 3, star: 1, life: .8, col: ['#ffe28a', '#fff'] }); }
    },
    back: g => P.back(g),
    draw(g, _, now, dt) {
      for (const { id } of SPOTS) opened(g, id, clamp(id === 'oven' ? W.ovenOpen.v : W.lift['o' + id].v, 0, 1.1));
      for (let k = 0; k < 9; k++) { const q = (now / 1000 * (.3 + W.steam * .5) + k / 9) % 1; g.fillStyle = `rgba(255,255,255,${(.1 + W.steam * .6) * Math.sin(q * Math.PI)})`; g.beginPath(); g.arc(138 + Math.sin(q * 5 + k) * 9 + q * 14, 388 - q * (50 + W.steam * 70), 3 + q * (6 + W.steam * 15), 0, 7); g.fill(); }
      if (W.bird > 0) { const e = ease(clamp((W.life() - W.bird) * 3.4, 0, 1)); thing(g, { k: 'bird', c: 'blue' }, 460 - 220 * e, 120 + 106 * e + (api.calm ? 0 : Math.sin(now / 130) * 2), 62); }
      shade(g, CLK[0] + 4, CLK[1] + 8, 42, 40, .4); clock(g, ...CLK, 70, W.t / 60 * TAU); if (W.peek <= 0) put(g, sprite('pm cover', A.cover, 62, 62), CLK[0], CLK[1]);
      for (const i of [0, 1]) { const [x, y] = BK[i], p = W.lift['b' + i]; shade(g, x, y + 42, 60, 11, .6); put(g, sprite('pm bk', A.basket, 127, 110.4, HUES[W.pair[i]]), x, y + 7, 1 + Math.sin(p * Math.PI) * .08 + (W.over === i ? .07 : 0)); }
      shade(g, SEAT[0], SEAT[1] + 44, 86, 10, .5); put(g, sprite('pm mat', A.mat, 172, 89.3), SEAT[0], SEAT[1] + 26); if (W.cur) thing(g, W.cur, SEAT[0], SEAT[1] - 4 - (1 - ease(W.enter)) * 50, 86, 0, W.enter);
      P.light(g, now); if (W.hand) lifted(g, W.hand, () => thing(g, W.hand, W.hand.x, W.hand.y, 92, W.hand.r));
      if (W.phase === 'read') {
        g.fillStyle = 'rgba(20,12,10,.62)'; g.fillRect(-400, -200, 1300, 1400); const N = W.tasks.length, row = N > 5 ? 67 : 78, H = N * row + 96, y0 = 612 - H; piece(g, 'paper', 215, 612 - H / 2, 380, H); text(g, api.word('tasks'), 215, y0 + 42, 23, '#3a281e');
        W.tasks.forEach((k, i) => {
          const y = y0 + 100 + i * row, m = { kettle: [api.word('ifKettle'), api.word('touchIt')], bird: [api.word('ifBird'), api.word('touchIt')], oven: [api.word('every20'), api.word('touchOven')] }[k] || [api.word('ifComes') + W.SEND[k][1], api.word('putIt') + W.SEND[k][2]]; if (k === 'cup') { m[0] = api.word('ifCup'); m[1] = api.word('putCup'); }
          if (k === 'kettle') put(g, pic('pm kettle', 62, 62, g => { g.imageSmoothingQuality = 'high'; g.beginPath(); g.arc(0, 0, 29, 0, 7); g.clip(); g.drawImage(A.room_3_shut, 184, 1364, 240, 240, -30, -30, 60, 60); }, 1), 344, y); else if (k === 'oven') clock(g, 344, y, 54, TAU / 3); else thing(g, { k, c: k === 'bird' ? 'blue' : hues(k).includes(W.pair[0]) ? W.pair[0] : hues(k)[0] }, 344, y, 58);
          text(g, m[0], 304, y - 13, 19, '#3a281e', { al: 'right' }); text(g, m[1], 304, y + 15, 19, '#9a3420', { al: 'right' });
        }); button(g, W.btn);
      }
      bits.draw(g, dt);
    }
  };
};
