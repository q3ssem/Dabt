// Bridge planks: close the gap in the bridge with every plank. Tap turns a plank, drag lays it.
// The hand-painted look (R23). It reads the rules and changes nothing in them.
import { put, lifted, place, pic } from '../../engines/paint/1/play.js';
import { knob, shade, line, INK } from '../../engines/paint/1/kit.js';
import { art, ground } from '../../engines/hand/1.js';
const A = await art('bg', 'deck', 'stone', 'water', 'wood');
/* the stone without its haze, in pixels of its picture */
const SX = [37, 34, 170, 175];
const TINT = ['#c98f52', '#b3693a', '#d9ab66', '#9c5a34', '#c27a45', '#e0b678', '#a8733f', '#cf8f5e', '#8d5a38', '#d39a50', '#b88552', '#c86f42'];
/** a stage's small picture in the list */
export function mini(g, s, i, n) { const c = Math.min(100 / s.w, 74 / s.h), x = 70 - s.w * c / 2, y = 52 - s.h * c / 2; [...s.g].forEach((v, k) => { g.fillStyle = v === '.' ? (n ? '#5c6a70' : '#a39c8c') : TINT[(v.charCodeAt(0) - 65) % 12]; g.fillRect(x + k % s.w * c, y + (k / s.w | 0) * c, c, c); }); g.strokeStyle = n ? '#d8c193' : INK; g.lineWidth = 2; g.lineJoin = 'round'; g.beginPath(); for (let k = 0; k < s.g.length; k++) { const a = k % s.w, b = k / s.w | 0; if (a && s.g[k - 1] !== s.g[k]) { g.moveTo(x + a * c, y + b * c); g.lineTo(x + a * c, y + b * c + c); } if (b && s.g[k - s.w] !== s.g[k]) { g.moveTo(x + a * c, y + b * c); g.lineTo(x + a * c + c, y + b * c); } } g.rect(x, y, s.w * c, s.h * c); g.stroke(); }
/* the painted wood is the same in its four quarters, so a plank is always cut out of one of them; its light gold is brought to the colour of the plank */
const GOLD = [229, 170, 97], dye = c => `rgb(${[1, 3, 5].map((i, k) => Math.min(255, Math.round((parseInt(c.slice(i, i + 2), 16) * .8 + 56) / GOLD[k] * 255))).join()})`;
export default (api, W) => {
  const { bits } = api;
  const P = place((g, X) => {
    g.imageSmoothingQuality = 'high'; ground(g, A.bg, X); const { OX, OY, C, st } = W, w = st.w * C, h = st.h * C, x0 = OX - 7, y0 = OY - 7, x1 = OX + w + 7, y1 = OY + h + 7;
    /* the bridge: the painted deck, three boards to 84 points, all around the gap */
    shade(g, 215, 532, 420, 16, .6); g.save(); g.beginPath(); g.rect(X.L, 118, X.R - X.L, 412); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip('evenodd'); for (let i = Math.floor((X.L + 24) / 239); i * 239 - 24 < X.R; i++) for (let y = 132; y < 520; y += 84) g.drawImage(A.deck, i * 239 - 24, y, 239.3, 84.3); g.restore();
    for (const y of [118, 510]) { g.save(); g.beginPath(); g.rect(X.L, y, X.R - X.L, 20); g.clip(); for (let i = Math.floor(X.L / 200); i * 200 < X.R; i++) g.drawImage(A.deck, 412, 0, 406, 95, i * 200, y, 200.4, 20); g.fillStyle = 'rgba(38,18,8,.28)'; g.fillRect(X.L, y, X.R - X.L, 20); g.restore(); g.beginPath(); g.moveTo(X.L, y); g.lineTo(X.R, y); g.moveTo(X.L, y + 20); g.lineTo(X.R, y + 20); line(g, 2.2); for (let x = Math.floor(X.L / 86) * 86 + 43; x < X.R; x += 86) knob(g, x, y + 10, 4.6); }
    /* the gap, one quarter of the painted water, darker under the edge of the bridge */
    g.save(); g.beginPath(); g.roundRect(x0, y0, x1 - x0, y1 - y0, 4); g.clip(); g.drawImage(A.water, 0, 0, 400, 400 * h / w > 409 ? 409 : 400 * h / w, x0, y0, x1 - x0, y1 - y0); g.fillStyle = 'rgba(6,58,74,.2)'; g.fillRect(x0, y0, x1 - x0, y1 - y0); let l = g.createLinearGradient(0, y0, 0, y0 + 24); l.addColorStop(0, 'rgba(6,20,28,.62)'); l.addColorStop(1, 'rgba(6,20,28,0)'); g.fillStyle = l; g.fillRect(x0, y0, x1 - x0, 24); l = g.createLinearGradient(x0, 0, x0 + 14, 0); l.addColorStop(0, 'rgba(6,20,28,.45)'); l.addColorStop(1, 'rgba(6,20,28,0)'); g.fillStyle = l; g.fillRect(x0, y0, 14, y1 - y0); g.restore(); g.beginPath(); g.roundRect(x0, y0, x1 - x0, y1 - y0, 4); line(g, 3.4);
    [...st.g].forEach((v, k) => { const x = OX + k % st.w * C, y = OY + (k / st.w | 0) * C; if (v === '.') { shade(g, x + C / 2 + 3, y + C / 2 + 6, C * .64, C * .62, .55); g.drawImage(A.stone, SX[0], SX[1], SX[2] - SX[0], SX[3] - SX[1], x + .5, y + .5, C - 1, C - 1); } else { g.beginPath(); g.rect(x, y, C, C); line(g, 1.3, 'rgba(255,255,240,.42)'); } });
  }, { lamps: () => [[215, 318, 300, .8], [60, 660, 180, .7], [370, 660, 180, .7]] });
  const img = q => pic(`pk${q.i}${JSON.stringify(q.c)}`, W.dim(q)[0] * W.C + 16, W.dim(q)[1] * W.C + 18, g => {
    const [w, h] = W.dim(q), C = W.C, has = (x, y) => q.c.some(a => a[0] === x && a[1] === y), body = () => { g.beginPath(); for (const [x, y] of q.c) g.rect(x * C, y * C, C, C); }; g.imageSmoothingQuality = 'high'; g.translate(-w * C / 2, -h * C / 2);
    g.save(); g.translate(2, 6); body(); g.fillStyle = 'rgba(20,10,6,.55)'; g.fill(); g.restore();
    g.save(); body(); g.clip(); const up = h > w, L = Math.max(w, h) * C, M = Math.min(w, h) * C, z = Math.min(1.5, 405 / L), dx = (405 - L * z) * (q.i * 37 % 10) / 10, dy = (405 - M * z) * (q.i * 53 % 10) / 10; g.save(); if (up) { g.translate(w * C, 0); g.rotate(Math.PI / 2); } g.drawImage(A.wood, dx, dy, L * z, M * z, 0, 0, L, M); g.restore();
    g.globalCompositeOperation = 'multiply'; g.fillStyle = dye(TINT[q.i % 12]); g.fillRect(0, 0, w * C, h * C); g.globalCompositeOperation = 'source-over'; for (const [x, y] of q.c) { g.strokeStyle = 'rgba(58,34,20,.28)'; g.lineWidth = 1.2; g.strokeRect(x * C, y * C, C, C); } g.restore();
    /* lit from above and from the left, dark below and on the right, then the ink */
    for (const [k, c] of [[0, 'rgba(255,240,200,.65)'], [1, 'rgba(50,22,8,.4)'], [2, INK]]) { const d = k === 2 ? 0 : 2.6; g.beginPath(); for (const [x, y] of q.c) { const X = x * C, Y = y * C; if (k !== 1 && !has(x, y - 1)) { g.moveTo(X, Y + d); g.lineTo(X + C, Y + d); } if (k !== 0 && !has(x, y + 1)) { g.moveTo(X, Y + C - d); g.lineTo(X + C, Y + C - d); } if (k !== 1 && !has(x - 1, y)) { g.moveTo(X + d, Y); g.lineTo(X + d, Y + C); } if (k !== 0 && !has(x + 1, y)) { g.moveTo(X + C - d, Y); g.lineTo(X + C - d, Y + C); } } line(g, k === 2 ? 3.2 : 2.2, c); }
    for (const [x, y] of [q.c[0], q.c.at(-1)]) knob(g, x * C + C / 2, y * C + C / 2, 3.6);
  }, 1);
  return {
    on: {
      done({ OX, st, C, OY }) { bits.add(OX + Math.random() * st.w * C, OY + Math.random() * st.h * C, 9, { v: 120, r: 3, star: 1, life: 1, col: ['#ffe28a', '#fff'] }); },
      dust({ q }) { bits.add(q.tx, q.ty, 6, { v: 60, r: 3, grow: 1.4, life: .5, o: .4, col: '#e8cfa0' }); }
    },
    back: g => P.back(g),
    draw(g, _, now, dt) { if (W.spot && W.hand) { g.fillStyle = 'rgba(255,232,150,.55)'; for (const [a, b] of W.hand.c) g.fillRect(W.OX + (W.spot[0] + a) * W.C + 2, W.OY + (W.spot[1] + b) * W.C + 2, W.C - 4, W.C - 4); } for (const q of W.Q.filter(q => q.at && q !== W.hand).concat(W.Q.filter(q => !q.at && q !== W.hand), W.hand ? [W.hand] : [])) { const pt = () => put(g, img(q), q.x, q.y, q.s, q.spin + (q === W.hand ? q.r * .3 : 0)); q === W.hand ? lifted(g, q, pt, 1.3) : pt(); } P.light(g, now); const more = bits.draw(g, dt); return more || W.busy; }
  };
};
