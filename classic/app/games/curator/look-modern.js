// The museum keeper: set every piece in its place as the picture cards say. One arrangement only is right.
// The hand-painted look (R23). It reads the rules and changes nothing in them.
import { put, pic, tick, lifted, place, arrow, rr, line, shade, disc, INK } from '../../engines/paint/1/play.js';
import { thing as flat } from '../../engines/paint/1/things.js';
import { art, ground } from '../../engines/hand/1.js';
import { props, piece, thing } from '../../engines/props/1.js';
const A = await art('bg', 'cell', 'top', 'desk'); await props('things', 'paper', 'brass');
function clue(g, c, st, w, h) { const [t, a, b] = c, T = k => st.it[k]; piece(g, 'paper', 0, 0, w + 4, h + 4); const s = Math.min((w - 14) / 2, h - 16, 48), cel = (x, y, k, q = s) => { rr(g, x - q / 2, y - q / 2, q, q, 3); g.fillStyle = '#e6cf9f'; g.fill(); line(g, 2); thing(g, T(k), x, y, q - 7); };
  if (t === 'left') { cel(-s / 2, 0, a); cel(s / 2, 0, b); } else if (t === 'up') { const q = Math.min(s, (h - 14) / 2); cel(0, -q / 2, a, q); cel(0, q / 2, b, q); }
  else if (t === 'same') { const q = Math.min(s - 6, 40); rr(g, -w / 2 + 6, -q / 2 - 4, w - 12, q + 8, 4); g.fillStyle = '#e6cf9f'; g.fill(); line(g, 1.8); thing(g, T(a), w / 2 - q / 2 - 8, 0, q - 2); thing(g, T(b), -w / 2 + q / 2 + 8, 0, q - 2); g.setLineDash([3, 5]); g.beginPath(); g.moveTo(-w / 2 + q + 10, 0); g.lineTo(w / 2 - q - 10, 0); line(g, 3, '#8a5a30'); g.setLineDash([]); }
  else if (t === 'line') { const q = Math.min(38, (h - 26) / 2); rr(g, -q / 2 - 5, -h / 2 + 6, q + 10, h - 12, 4); g.fillStyle = '#e6cf9f'; g.fill(); line(g, 1.8); thing(g, T(a), 0, -h / 2 + q / 2 + 8, q); thing(g, T(b), 0, h / 2 - q / 2 - 8, q); g.setLineDash([2, 4]); g.beginPath(); g.moveTo(0, -h / 2 + q + 8); g.lineTo(0, h / 2 - q - 8); line(g, 3, '#8a5a30'); g.setLineDash([]); }
  else if (t === 'beside' || t === 'apart') { const q = s - 2; thing(g, T(a), q * .52, 0, q); thing(g, T(b), -q * .52, 0, q); if (t === 'beside') { disc(g, 0, h / 2 - 15, 9, 9, '#4c8f5a', 1.8); g.beginPath(); g.moveTo(-4, h / 2 - 15); g.lineTo(4, h / 2 - 15); g.moveTo(0, h / 2 - 19); g.lineTo(0, h / 2 - 11); line(g, 2.6, '#fff'); } else { g.beginPath(); g.moveTo(-10, h / 2 - 14); g.lineTo(10, -h / 2 + 14); line(g, 8, '#fbf2dc'); line(g, 4.5, '#c4472f'); } }
  else if (t === 'over') { const q = Math.min(40, (h - 22) / 2); g.beginPath(); g.moveTo(-w / 2 + 8, 0); g.lineTo(w / 2 - 8, 0); g.setLineDash([5, 4]); line(g, 2, '#8a5a30'); g.setLineDash([]); thing(g, T(a), 12, -q / 2 - 3, q); thing(g, T(b), 12, q / 2 + 3, q); arrow(g, -w / 2 + 19, 0, -Math.PI / 2, 12, '#e0a63c', 4); }
  else { const q = Math.min(s, 44), k = Math.min(19, (w - q - 18) / st.w, (h - 16) / st.h), ox = -w / 2 + 8, oy = -k * st.h / 2; thing(g, T(a), w / 2 - q / 2 - 5, 0, q); for (let j = 0; j < st.h; j++) for (let i = 0; i < st.w; i++) { const on = t === 'row' ? j === b : t === 'col' ? i === b : (i === 0 || i === st.w - 1) && (j === 0 || j === st.h - 1); g.beginPath(); g.rect(ox + i * k, oy + j * k, k, k); g.fillStyle = on ? '#e0803c' : '#f3e6c6'; g.fill(); line(g, 1.5); } } }
/** a stage's small picture in the list */
export function mini(g, s, i, n) { const c = Math.min(30, 84 / s.h), x = 70 - s.w * c / 2, y = 52 - s.h * c / 2; g.lineWidth = 2; g.strokeStyle = n ? '#d8c193' : INK; g.fillStyle = n ? '#6d4a35' : '#b98a5a'; g.beginPath(); g.roundRect(x - 5, y - 5, s.w * c + 10, s.h * c + 10, 4); g.fill(); g.stroke(); s.at.forEach((p, k) => { const X = x + p % s.w * c, Y = y + (p / s.w | 0) * c; g.fillStyle = n ? '#2c1d17' : '#5a3a28'; g.fillRect(X + 1.5, Y + 1.5, c - 3, c - 3); if ((k * 7 + i) % 3) flat(g, s.it[k], X + c / 2, Y + c / 2, c - 5); }); }
export default (api, W) => {
  const { bits } = api;
  const P = place((g, X) => {
    g.imageSmoothingQuality = 'high'; ground(g, A.bg, X); const w = W.st.w * W.C, top = W.OY + W.H + 20;
    /* the case: its crown, its body, and a painted cell for every place */
    shade(g, 215, W.OY + W.H + 14, w / 2 + 26, 12, .5); g.fillStyle = 'rgba(30,14,8,.35)'; rr(g, W.OX - 4, W.OY - 6, w + 16, W.H + 22, 4); g.fill(); rr(g, W.OX - 8, W.OY - 10, w + 16, W.H + 20, 4); g.fillStyle = '#6b3d22'; g.fill(); line(g, 2.4);
    for (let k = 0; k < W.n; k++) g.drawImage(A.cell, 1, 2, 302, 301, W.OX + k % W.st.w * W.C, W.OY + (k / W.st.w | 0) * W.C, W.C + .4, W.C + .4);
    const tw = w + 56; g.drawImage(A.top, 2, 1, 1038, 78, 215 - tw / 2, W.OY - 30, tw, 26);
    /* the table goes on to both sides: the middle of the picture, where its edges are straight, and its mirror; a little darker, so that the cards stand out */
    g.save(); g.beginPath(); g.rect(X.L, top, X.R - X.L, X.B - top); g.clip(); const w2 = 342, h2 = 344; for (let i = Math.floor((X.L + 64) / w2); i * w2 - 64 < X.R; i++) for (let j = 0; top + j * h2 < X.B; j++) { g.save(); g.translate(i * w2 - 64 + (i & 1 ? w2 : 0), top + j * h2 + (j & 1 ? h2 : 0)); g.scale(i & 1 ? -1 : 1, j & 1 ? -1 : 1); g.drawImage(A.desk, 145, 24, 830, 836, 0, 0, w2 + .5, h2 + .5); g.restore(); } g.globalCompositeOperation = 'multiply'; g.fillStyle = '#b98462'; g.fillRect(X.L, top, X.R - X.L, X.B - top); g.globalCompositeOperation = 'source-over'; const l = g.createLinearGradient(0, top, 0, top + 26); l.addColorStop(0, 'rgba(24,10,6,.5)'); l.addColorStop(1, 'rgba(24,10,6,0)'); g.fillStyle = l; g.fillRect(X.L, top, X.R - X.L, 26); g.restore(); g.beginPath(); g.moveTo(X.L, top); g.lineTo(X.R, top); line(g, 2.4);
  }, { lamps: () => [[215, W.OY + W.H / 2, 240, .95], [110, 660, 220, .7], [330, 700, 220, .7]] });
  return {
    on: {
      spark({ cell, k }) { bits.add(...cell(k), 8, { v: 110, r: 3, star: 1, life: 1, col: ['#ffe28a', '#fff'] }); }
    },
    back: g => P.back(g),
    draw(g, _, now, dt) { if (W.over >= 0 && W.hand) { const [x, y] = W.cell(W.over); rr(g, x - W.C / 2 + 5, y - W.C / 2 + 6, W.C - 10, W.C - 10, 6); g.fillStyle = 'rgba(255,226,130,.35)'; g.fill(); line(g, 3, '#ffe28a'); } for (const q of W.Q) { if (q === W.hand) continue; shade(g, q.x, q.y + q.s * .46, q.s * .4, 5, .5); thing(g, q.v, q.x, q.y, q.s, q.r); if (q.lock) piece(g, 'brass', q.x + q.s * .4, q.y - q.s * .4, 15); } W.st.c.forEach((c, i) => { const [x, y] = W.cpos(i); put(g, pic(`cl${i}`, W.CW, W.CH, g => { shade(g, 2, W.CH / 2 - 5, W.CW / 2 - 10, 6, .5); clue(g, c, W.st, W.CW - 8, W.CH - 8); }, 1), x, y); if (W.bad) { const b = W.bad[i]; if (b) { rr(g, x - W.CW / 2 + 4, y - W.CH / 2 + 4, W.CW - 8, W.CH - 8, 7); line(g, 4, '#e2583c'); } tick(g, x + W.CW / 2 - 16, y - W.CH / 2 + 15, 7, !b); } }); P.light(g, now); if (W.hand) { lifted(g, W.hand, () => thing(g, W.hand.v, W.hand.x, W.hand.y, Math.max(64, W.C - 20), W.hand.r)); } const more = bits.draw(g, dt); return more || W.busy || api.night && !api.calm; }
  };
};
