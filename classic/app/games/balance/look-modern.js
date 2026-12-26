// The harbour balance as painted by hand (R23): a heavy post, a wooden beam, ropes, hooks and crates. It reads the rules and changes nothing in them.
import { place, pic, put, text, line, shade, arrow, lifted } from '../../engines/paint/1/play.js';
import { sky } from '../../engines/paint/1/scene.js';
import { art, ground, board } from '../../engines/hand/1.js';
import { props, piece, raw } from '../../engines/props/1.js';
import { PIVOT, SMALL } from './rules.js';
const A = await art('bg', 'post', 'beam', 'beam_2', 'arc', 'needle', 'hook', 'crate', 'iron'); await props('brass', 'paper');
const FLOOR = 716, WOODS = ['#c08a4e', '#b5703e', '#cf9d58', '#a9683a', '#c47f45', '#b98a56'];
/** a stage's small picture in the list */
export function mini(g, s, i, n) { const c = n ? '#d8c193' : '#6b4a30'; g.lineWidth = 4; g.lineCap = 'round'; g.strokeStyle = c; g.beginPath(); g.moveTo(70, 26); g.lineTo(70, 88); g.moveTo(50, 90); g.lineTo(90, 90); const q = (i % 3 - 1) * 5; g.moveTo(14, 30 - q); g.lineTo(126, 30 + q); g.stroke(); s.box.forEach((w, k) => { const x = 20 + k * 100 / Math.max(1, s.box.length - 1); g.fillStyle = WOODS[k % 6]; g.beginPath(); g.roundRect(x - 8, 48 + (k % 2) * 8, 16, 16, 2); g.fill(); g.lineWidth = 2; g.stroke(); g.beginPath(); g.moveTo(x, 30); g.lineTo(x, 48 + (k % 2) * 8); g.stroke(); }); }
/* the pivot of each picture, measured in it: the hub of the post, the middle of the arc's foot, the rivet of the needle */
const HUB = [230, 209], FOOT = [184, 191], NAIL = [32, 160];
export default (api, W) => {
  const { bits } = api, { st, hooks, a, b, S, size, pos, rope } = W, P = place((g, X) => { sky(g, X, 560, { sun: [350, 176, 28] }); ground(g, A.bg, X); }, { lamps: () => [[406, 490, 110, 1], [215, 300, 260, .7], [215, 790, 260, .8]] });
  const fine = g => { g.imageSmoothingQuality = 'high'; return g; };
  /* the post stands from its hub at the pivot to the quay; the dome above the hub is left out, the arc and its needle stand there */
  const K = (FLOOR + 6 - PIVOT[1]) / (1161 - HUB[1]), post = () => pic('bpost', 230, 520, g => fine(g).drawImage(A.post, 0, 150, 456, 1050, -HUB[0] * K, -260 + 30, 456 * K, 1050 * K), 1), arc = () => pic('barc', 130, 78, g => fine(g).drawImage(A.arc, -FOOT[0] * .36, 32 - FOOT[1] * .36, 368 * .36, 208 * .36), 1);
  const bar = (n, w, h) => { const i = A[n], e = n === 'beam' ? 96 : 40, z = h / i.height, k = e * z, W2 = w * 2 + 24; return pic(`${n}${w | 0}`, W2 + 2, h + 4, g => { fine(g); g.drawImage(i, 0, 0, e, i.height, -W2 / 2, -h / 2, k, h); g.drawImage(i, e, 0, i.width - 2 * e, i.height, -W2 / 2 + k - .3, -h / 2, W2 - 2 * k + .6, h); g.drawImage(i, i.width - e, 0, e, i.height, W2 / 2 - k, -h / 2, k, h); }, 1); };
  const cord = (g, x, y, X, Y, w = 2.4) => { g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); line(g, w + 2.4, 'rgba(58,34,20,.95)'); g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); line(g, w, '#e4cf9c'); };
  const load = (g, x, y, w, r = 0, o = {}) => { const s = size(w); put(g, pic(`bx${w}${o.iron ? 'i' : ''}${o.q ? 'q' : ''}${o.lock ? 'l' : ''}`, 84, 104, g => { fine(g); const d = o.iron ? 0 : Math.max(11.5, s * .29); if (o.iron) { const k = s * 1.06 / 165; g.drawImage(A.iron, -123 * k, -153 * k, 272 * k, 272 * k); } else { const k = s * 1.04 / 253; g.fillStyle = 'rgba(24,12,6,.75)'; g.beginPath(); g.roundRect(-s / 2 - 1.8, -s / 2 - 1.4, s + 3.6, s + 4.4, 4); g.fill(); g.drawImage(A.crate, -135.5 * k, -135.5 * k, 272 * k, 272 * k); g.fillStyle = 'rgba(255,222,160,.2)'; g.fillRect(-s / 2 + 1, -s / 2 + 1, s - 2, s - 2); if (o.lock) { g.fillStyle = 'rgba(40,46,52,.88)'; g.fillRect(-s / 2, -4.5, s, 9); g.beginPath(); g.rect(-s / 2, -4.5, s, 9); line(g, 1.4); } }
      const cy = o.iron ? s * .08 : 0, R = o.iron ? Math.max(11.5, s * .3) : d; g.save(); g.beginPath(); g.arc(0, cy, R, 0, 7); g.save(); g.clip(); g.drawImage(raw('paper'), 330, 180, 240, 240, -R, cy - R, R * 2, R * 2); g.restore(); line(g, 1.8); g.restore(); text(g, o.q ? api.word('unknown') : String(w), 0, cy, 18, '#3a281e', { hold: 1 }); }, 1), x, y, 1, r); };
  return {
    on: { level() { for (const x of [80, 215, 350]) bits.add(x, 250, 12, { v: 140, r: 3, star: 1, life: 1, col: ['#ffe28a', '#fff'] }); } },
    back: g => P.back(g),
    draw(g, W, now, dt) {
      const { box: B, hand, over, won, off: T0, offSmall: T1 } = W;
      shade(g, 215, FLOOR + 6, 84, 12, .55); put(g, post(), PIVOT[0], PIVOT[1] - 30 - 209 * K + 150 * K + 260); put(g, arc(), PIVOT[0], PIVOT[1] - 32 + 4);
      /* a rope swings a little behind its beam; an empty one ends in a hook */
      const hang = h => { const [x, y] = pos(h), l = rope(h), sw = api.calm ? 0 : Math.sin(now / 520 + h.d) * .012 - (h.m ? b.s || 0 : a.s || 0) * .05, X = x + Math.sin(sw) * l, Y = y + Math.cos(sw) * l; cord(g, x, y, X, Y - (h.fix === undefined ? 8 : 0)); return [X, Y]; };
      const end = (h, z) => { if (h.fix !== undefined) { const [X, Y] = hang(h); load(g, X, Y + size(h.fix) / 2 + 5, h.fix, 0, { iron: 1 }); return; } const [X, Y] = hang(h); if (over === h) { g.beginPath(); g.arc(X, Y + 18, z, 0, 7); g.fillStyle = 'rgba(255,226,130,.4)'; g.fill(); line(g, 5, 'rgba(58,34,20,.5)'); line(g, 2.6, '#ffe28a'); } put(g, pic('bhook', 24, 36, g => fine(g).drawImage(A.hook, -50 * .21, -17, 96 * .21, 160 * .21), 1), X, Y + 5); };
      for (const h of hooks.filter(h => !h.m)) { if (h.sub) { const [x, y] = pos(h); cord(g, x, y, x, y + 98, 3.2); } else end(h, 25); }
      put(g, bar('beam', st.arm * S, 36), ...PIVOT, 1, a.v); for (const h of hooks.filter(h => !h.m)) { const X = PIVOT[0] + Math.cos(a.v) * h.d * S, Y = PIVOT[1] + Math.sin(a.v) * h.d * S; piece(g, 'brass', X, Y, 27); text(g, String(Math.abs(h.d)), X, Y, 15, '#3a281e', { hold: 1 }); }
      put(g, pic('bneedle', 30, 124, g => fine(g).drawImage(A.needle, -NAIL[0] * .39, -NAIL[1] * .39, 64 * .39, 176 * .39), 1), ...PIVOT, 1, a.v);
      if (st.sub) { const [x, y0] = pos(hooks.find(q => q.sub)), y = y0 + 104; for (const h of hooks.filter(h => h.m)) end(h, 23); put(g, bar('beam_2', st.sub.arm * SMALL, 22), x, y - 9, 1, b.v); for (const h of [...hooks.filter(h => h.m).map(h => pos(h)), [x, y]]) piece(g, 'brass', h[0], h[1] - 9, h[0] === x && h[1] === y ? 17 : 10); }
      for (const q of B) { if (q === hand) continue; if (!q.h) shade(g, q.tx, 806, size(q.w) * .7, 6, .5); load(g, q.x, q.y, q.w, q.r, { q: q.i === st.q && !won ? 1 : 0, lock: q.lock }); }
      P.light(g, now); const d = T0 || T1; board(g, 215, 160, 268, 48, d ? '#8a4f2c' : '#2f7a4c'); if (!d) text(g, api.word('level', B.some(q => !q.h)), 215, 159, 19, '#fff6dc', { edge: 3 }); else { text(g, api.word('off', !T0, Math.abs(d)), 232, 159, 20, '#fff6dc', { edge: 3 }); arrow(g, d > 0 ? 318 : 112, 160, d > 0 ? 0 : Math.PI, 12, '#ffd98a'); }
      if (hand) lifted(g, hand, () => load(g, hand.x, hand.y, hand.w, hand.r, { q: hand.i === st.q ? 1 : 0 }), 1.1); bits.draw(g, dt);
    }
  };
};
