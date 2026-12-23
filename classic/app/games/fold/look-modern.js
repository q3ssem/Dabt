// Paper folding: the sheet is folded, a hole is punched through; where are the holes when it opens?
// The painted look. It reads the rules and changes nothing in them.
import { ease, clamp } from '../../engines/math/1.js';
import { put, pic, tick, button, place } from '../../engines/paint/1/play.js';
import { shade, rr, wash, paper, line, disc, wood, box, poly, knob } from '../../engines/paint/1/kit.js';
import { top as table } from '../../engines/paint/1/scene.js';
import { pencil, at } from '../../engines/paint/1/clutter.js';
import { B, mir } from './rules.js';
const A = [215, 282, 54];
export default (api, W) => {
  const { bits } = api;
  const P = place((g, X) => { table(g, X, '#7e4b30'); rr(g, 22, 126, 386, 316, 10); g.fillStyle = wash(g, '#2f6a66', 22, 126, 386, 316, .6); g.fill(); line(g, 2.6); g.strokeStyle = 'rgba(235,250,235,.22)'; g.lineWidth = 1.2; g.beginPath(); for (let x = 44; x < 400; x += 22) { g.moveTo(x, 136); g.lineTo(x, 432); } for (let y = 148; y < 432; y += 22) { g.moveTo(32, y); g.lineTo(398, y); } g.stroke(); }, { lamps: () => [[215, 282, 250, .85], [215, 600, 270, .8]],
    dress(g, X) { for (const [x, y, a, c] of [[70, 842, .12, '#c8452e'], [92, 862, -.06, '#2f7f80']]) pencil(g, x, y, 92, a, c); at(g, 372, 846, 1, g => { shade(g, 4, 8, 30, 16, .4); for (const s of [-1, 1]) { g.beginPath(); g.ellipse(18, s * 11, 11, 8, s * .5, 0, 7); line(g, 7); line(g, 4.4, '#c8452e'); poly(g, [[8, s * 5], [-36, -s * 9], [-34, -s * 5], [4, s * 9]], '#b8c2c4', 1.6); } knob(g, 0, 0, 3); }, -.3); }
  });
  const sheetP = (g, L, U, X, Y, o = {}) => { for (const l of L) { g.beginPath(); l.p.forEach(([x, y], k) => k ? g.lineTo(X + x * U, Y + y * U) : g.moveTo(X + x * U, Y + y * U)); g.closePath(); g.save(); g.shadowColor = 'rgba(20,12,8,.35)'; g.shadowBlur = 6; g.shadowOffsetY = 3; g.fillStyle = l.up ? '#f7ecd2' : '#d98a5a'; g.fill(); g.restore(); line(g, 2.2); } };
  const hole = (g, x, y, r = 10) => { disc(g, x, y, r, r, '#1f4a48', 2.2); g.beginPath(); g.arc(x, y, r - 2, Math.PI * 1.1, Math.PI * 1.9); line(g, 2, 'rgba(0,0,0,.5)'); };
  function draw1(g, T) { // the folding, as a story over time T
      const k = Math.floor(T / 1.05), u = clamp((T - k * 1.05) / .75, 0, 1); if (T < 0) return sheetP(g, W.layersAt[0], A[2], A[0], A[1]); if (k < W.F.length) { const f = W.F[k], r = W.fold(W.layersAt[k], f), e = ease(u); sheetP(g, r.stay, A[2], A[0], A[1]); const L = (e < .5 ? r.mv : r.mv.slice().reverse()).map(l => ({ p: l.p.map(q => { const m = mir(q, f.n, f.c, 2 * e), h = Math.sin(e * Math.PI) * .34; return [m[0], m[1] - h * Math.min(1, Math.abs(q[0] * f.n[0] + q[1] * f.n[1] - f.c) / 2)]; }), up: e < .5 ? l.up : 1 - l.up })); sheetP(g, L, A[2], A[0], A[1]); return; } sheetP(g, W.layersAt[W.F.length], A[2], A[0], A[1]); W.holes.forEach(([x, y], j) => { const q = (T - W.F.length * 1.05 - .35 - j * .3) / .22, X = A[0] + x * A[2], Y = A[1] + y * A[2]; if (q >= 1) hole(g, X, Y); if (q > -1 && q < 2.4) { const d = q < 1 ? (1 - q) * 46 : (q - 1) * 60; g.globalAlpha = clamp(q < 1 ? q + 1 : 2.4 - q, 0, 1); wood(g, X - 5, Y - 64 - d, 10, 44, '#a87443', { r: 4 }); box(g, X - 4, Y - 24 - d, 8, 24, 1, '#c9d2d4', 1.8); g.globalAlpha = 1; } });
    }
  return {
    on: {
      spark({ at, k }) { bits.add(...at(k), 5, { v: 90, r: 2.6, star: 1, life: .8, col: ['#ffe28a', '#fff'] }); }
    },
    back: g => P.back(g),
    draw(g, _, now, dt) { shade(g, A[0], A[1] + 96, 130, 20, .2); const T = W.phase === 'show' || W.play ? W.t : W.phase === 'open' || W.phase === 'end' ? 99 : 99; draw1(g, T); const U = B[2]; put(g, pic('fa', U * 4 + 20, U * 4 + 22, g => { rr(g, -U * 2 + 3, -U * 2 + 6, U * 4, U * 4, 3); g.fillStyle = 'rgba(20,12,8,.4)'; g.fill(); g.beginPath(); g.rect(-U * 2, -U * 2, U * 4, U * 4); g.fillStyle = wash(g, '#f7ecd2', -U * 2, -U * 2, U * 4, U * 4, .4); g.fill(); paper(g, -U * 2, -U * 2, U * 4, U * 4, .5); line(g, 2.4); g.setLineDash([4, 6]); g.beginPath(); for (let k = -1; k < 2; k++) { g.moveTo(k * U, -U * 2); g.lineTo(k * U, U * 2); g.moveTo(-U * 2, k * U); g.lineTo(U * 2, k * U); } line(g, 1.2, 'rgba(120,90,60,.4)'); g.setLineDash([]); }), B[0], B[1], 1, 0, W.phase === 'show' ? .55 : 1); if (W.phase === 'open') { const T2 = W.t / .42, k = W.F.length - 1 - Math.floor(T2); g.save(); if (k >= 0) { const f = W.F[k], r = W.fold(W.layersAt[k], f), e = 1 - ease(T2 % 1); const M = r.mv.map(l => ({ p: l.p.map(q => mir(q, f.n, f.c, 2 * e)), up: e < .5 ? l.up : 1 - l.up })); sheetP(g, r.stay, U, B[0], B[1]); sheetP(g, M, U, B[0], B[1]); } g.restore(); } if (W.phase === 'ask' || W.phase === 'end') for (const k of new Set([...W.pk, ...(W.phase === 'end' ? W.want : [])])) { const [x, y] = W.at(k), w = W.want.has(k), p = W.pk.has(k); if (W.phase === 'end') { if (w) hole(g, x, y, 13); if (p !== w) { g.beginPath(); g.arc(x, y, 21, 0, 7); line(g, 4, w ? '#ffb02e' : '#e2583c'); if (!w) tick(g, x, y, 9, false); } else { g.beginPath(); g.arc(x, y, 21, 0, 7); line(g, 4, '#5fb86a'); } } else hole(g, x, y, 13); } P.light(g, now); if (W.phase !== 'show') button(g, W.btn); bits.draw(g, dt); }
  };
};
