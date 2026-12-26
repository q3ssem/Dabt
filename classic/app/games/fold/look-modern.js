// Paper folding: the sheet is folded, a hole is punched through; where are the holes when it opens?
// The hand-painted look (R23). It reads the rules and changes nothing in them.
import { ease, clamp } from '../../engines/math/1.js';
import { put, pic, tick, place, line, disc, shade } from '../../engines/paint/1/play.js';
import { art, ground, button } from '../../engines/hand/1.js';
import { B, mir } from './rules.js';
const A = [215, 282, 54], ART = await art('bg', 'paper', 'back', 'punch');
export default (api, W) => {
  const { bits } = api, P = place((g, X) => { g.imageSmoothingQuality = 'high'; ground(g, ART.bg, X); }, { lamps: () => [[215, 282, 250, .85], [215, 600, 270, .8]] });
  /* a folded sheet, layer by layer: its face is cut out of the cream paper, its back out of the red one, each layer from another place of it */
  const sheetP = (g, L, U, X, Y) => { const way = l => { g.beginPath(); l.p.forEach(([x, y], k) => k ? g.lineTo(X + x * U, Y + y * U) : g.moveTo(X + x * U, Y + y * U)); g.closePath(); }; L.forEach((l, i) => { g.save(); g.translate(1, 4.5); way(l); g.fillStyle = 'rgba(16,10,6,.32)'; g.fill(); g.restore(); way(l); g.save(); g.clip(); const o = i * 7 % 5 * U * .1; g.drawImage(l.up ? ART.paper : ART.back, 16, 16, 688, 688, X - U * 3.2 + o, Y - U * 3.2 + o * .6, U * 6.4, U * 6.4); g.restore(); line(g, 2.2); }); };
  const hole = (g, x, y, r = 10, c = '#123c30') => { disc(g, x, y, r, r, c, 2.2); g.beginPath(); g.arc(x, y, r - 2, Math.PI * 1.1, Math.PI * 1.9); line(g, 2, 'rgba(0,0,0,.5)'); };
  function draw1(g, T) { // the folding, as a story over time T
      const k = Math.floor(T / 1.05), u = clamp((T - k * 1.05) / .75, 0, 1); if (T < 0) return sheetP(g, W.layersAt[0], A[2], A[0], A[1]); if (k < W.F.length) { const f = W.F[k], r = W.fold(W.layersAt[k], f), e = ease(u); sheetP(g, r.stay, A[2], A[0], A[1]); const L = (e < .5 ? r.mv : r.mv.slice().reverse()).map(l => ({ p: l.p.map(q => { const m = mir(q, f.n, f.c, 2 * e), h = Math.sin(e * Math.PI) * .34; return [m[0], m[1] - h * Math.min(1, Math.abs(q[0] * f.n[0] + q[1] * f.n[1] - f.c) / 2)]; }), up: e < .5 ? l.up : 1 - l.up })); sheetP(g, L, A[2], A[0], A[1]); return; } sheetP(g, W.layersAt[W.F.length], A[2], A[0], A[1]); W.holes.forEach(([x, y], j) => { const q = (T - W.F.length * 1.05 - .35 - j * .3) / .22, X = A[0] + x * A[2], Y = A[1] + y * A[2]; if (q >= 1) hole(g, X, Y); if (q > -1 && q < 2.4) { const d = q < 1 ? (1 - q) * 46 : (q - 1) * 60; g.globalAlpha = clamp(q < 1 ? q + 1 : 2.4 - q, 0, 1); g.drawImage(ART.punch, X - 44 * .34, Y - 298 * .34 - d, 88 * .34, 336 * .34); g.globalAlpha = 1; } });
    }
  return {
    on: {
      spark({ at, k }) { bits.add(...at(k), 5, { v: 90, r: 2.6, star: 1, life: .8, col: ['#ffe28a', '#fff'] }); }
    },
    back: g => P.back(g),
    draw(g, _, now, dt) { const T = W.phase === 'show' || W.play ? W.t : W.phase === 'open' || W.phase === 'end' ? 99 : 99; draw1(g, T); const U = B[2]; put(g, pic('fa', U * 4 + 24, U * 4 + 28, g => { g.imageSmoothingQuality = 'high'; g.fillStyle = 'rgba(16,8,4,.42)'; g.fillRect(-U * 2 + 3, -U * 2 + 6, U * 4 - 4, U * 4 - 2); const k = U * 4 / 704; g.drawImage(ART.paper, -360 * k, -360 * k, 720 * k, 720 * k); g.setLineDash([4, 6]); g.beginPath(); for (let k = -1; k < 2; k++) { g.moveTo(k * U, -U * 2); g.lineTo(k * U, U * 2); g.moveTo(-U * 2, k * U); g.lineTo(U * 2, k * U); } line(g, 1.5, 'rgba(110,72,40,.55)'); g.setLineDash([]); }, 1), B[0], B[1], 1, 0, W.phase === 'show' ? .55 : 1); if (W.phase === 'open') { const T2 = W.t / .42, k = W.F.length - 1 - Math.floor(T2); g.save(); if (k >= 0) { const f = W.F[k], r = W.fold(W.layersAt[k], f), e = 1 - ease(T2 % 1); const M = r.mv.map(l => ({ p: l.p.map(q => mir(q, f.n, f.c, 2 * e)), up: e < .5 ? l.up : 1 - l.up })); sheetP(g, r.stay, U, B[0], B[1]); sheetP(g, M, U, B[0], B[1]); } g.restore(); } if (W.phase === 'ask' || W.phase === 'end') for (const k of new Set([...W.pk, ...(W.phase === 'end' ? W.want : [])])) { const [x, y] = W.at(k), w = W.want.has(k), p = W.pk.has(k); if (W.phase === 'end') { if (w) hole(g, x, y, 13, '#3a1e10'); if (p !== w) { g.beginPath(); g.arc(x, y, 21, 0, 7); line(g, 4, w ? '#ffb02e' : '#e2583c'); if (!w) tick(g, x, y, 9, false); } else { g.beginPath(); g.arc(x, y, 21, 0, 7); line(g, 4, '#5fb86a'); } } else hole(g, x, y, 13, '#3a1e10'); } P.light(g, now); if (W.phase !== 'show') button(g, W.btn); bits.draw(g, dt); }
  };
};
