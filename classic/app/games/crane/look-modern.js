// The container crane: one box at a time, from the top only, until the yard matches the picture.
// The painted look. It reads the rules and changes nothing in them.
import { card, put, place, pic } from '../../engines/paint/1/play.js';
import { line, box, rr, disc, wood, fade, INK, knob, wash, tone } from '../../engines/paint/1/kit.js';
import { sky, hills, sea, lighthouse, quay, crate } from '../../engines/paint/1/scene.js';
import { rock, barrel, coil } from '../../engines/paint/1/clutter.js';
import { RAIL, FLOOR, BH } from './rules.js';
const COL = ['#c8452e', '#3a73ad', '#e0a63c', '#4c8f5a', '#8a4f92', '#2f9a94'];
/** a stage's small picture in the list */
export function mini(g, s, i, n) { const S = s.b.length, w = Math.min(30, 116 / S); g.strokeStyle = n ? '#d8c193' : INK; g.lineWidth = 1.8; s.b.forEach((t, k) => { const x = 70 + (k - (S - 1) / 2) * (w + 3); t.forEach((c, j) => { g.fillStyle = COL[c]; g.beginPath(); g.roundRect(x - w / 2, 80 - (j + 1) * 15, w, 14, 2); g.fill(); g.stroke(); }); g.beginPath(); g.moveTo(x - w / 2, 82); g.lineTo(x + w / 2, 82); g.stroke(); }); }
export default (api, W) => {
  const { bits } = api;
  const P = place((g, E) => { sky(g, E, 560, { sun: [60, 210, 24] }); hills(g, E, 566, 60, '#b08c6a', 8); sea(g, E, 562, 720, '#358c98'); lighthouse(g, 396, 586, 100, E.n); quay(g, E, FLOOR - 16, { posts: 0 }); for (const x of [14, 416]) { wood(g, x - 11, RAIL - 10, 22, FLOOR - RAIL + 14, '#6f7f88', { r: 2 }); for (let y = RAIL + 20; y < FLOOR - 40; y += 56) { g.beginPath(); g.moveTo(x - 8, y); g.lineTo(x + 8, y + 40); g.moveTo(x + 8, y); g.lineTo(x - 8, y + 40); line(g, 2.4, fade(INK, .5)); } } wood(g, E.L - 6, RAIL - 16, E.R - E.L + 12, 20, '#7f929b', { r: 2, up: false }); for (let x = Math.floor(E.L / 40) * 40; x < E.R; x += 40) knob(g, x, RAIL - 6, 2.8); for (let i = 0; i < W.N; i++) { rr(g, W.X(i) - W.BW / 2 - 4, FLOOR - 3, W.BW + 8, 13, 3); g.fillStyle = wash(g, '#c9b48e', W.X(i) - 50, FLOOR, 100, 13); g.fill(); line(g, 2.2); } }, { lamps: () => [[396, 500, 100, 1], [14, 300, 120, .8], [416, 300, 120, .8], [215, 640, 300, .8], [215, 200, 230, .4]],
    dress(g, X) { for (const [x, y, r, s] of [[372, 588, 9, 3], [424, 590, 10, 4]]) rock(g, x, y, r, s); barrel(g, 40, 866, .84); coil(g, 388, 862, .78); }
  });
  const cont = c => pic(`ct${c}${W.N}`, W.BW + 10, BH + 10, g => { crate(g, -W.BW / 2, -BH / 2, W.BW, BH, COL[c], 1); for (const a of [-1, 1]) for (const b of [-1, 1]) box(g, a * (W.BW / 2 - 5) - 4, b * (BH / 2 - 5) - 4, 8, 8, 1, tone(COL[c], -.3), 1.4); });
  return {
    on: {
      dust({ X, i, S }) { bits.add(X(i), FLOOR - (S[i].length - 1) * BH, 7, { v: 60, r: 4, grow: 1.4, life: .5, o: .4, col: '#e8dcc0' }); },
      spark({ X, k }) { bits.add(X(k), 560, 9, { v: 140, r: 3, star: 1, life: 1, col: ['#ffe28a', '#fff'] }); }
    },
    back: g => P.back(g),
    draw(g, _, now, dt) { card(g, 215, 206, W.N * 74 + 40, 132); W.S.forEach((_, i) => { const x = 215 + (i - (W.N - 1) / 2) * 74; g.beginPath(); g.moveTo(x - 32, 258); g.lineTo(x + 32, 258); line(g, 3); W.st.b[i].forEach((c, j) => box(g, x - 30, 256 - (j + 1) * 24, 60, 23, 3, COL[c], 2)); }); W.S.forEach((t, i) => t.forEach((c, j) => put(g, cont(c), W.X(i), FLOOR - j * BH - BH / 2 - 4))); if (W.held && !W.busy) for (let i = 0; i < W.N; i++) if (W.S[i].length < W.st.cap) { const y = W.topY(i); rr(g, W.X(i) - W.BW / 2, y - BH / 2, W.BW, BH, 4); g.setLineDash([8, 7]); line(g, 2.4, 'rgba(255,244,205,.8)'); g.setLineDash([]); } if (W.plan && W.plan.t > 0 && !W.busy) { const [a, b] = W.plan.m; const y = Math.min(W.topY(a), W.topY(b)) - 30; g.beginPath(); g.moveTo(W.X(a), W.topY(a) + 16); g.quadraticCurveTo((W.X(a) + W.X(b)) / 2, y - 60, W.X(b), W.topY(b)); line(g, 9); line(g, 5, '#ffd257'); disc(g, W.X(b), W.topY(b), 9, 9, '#ffd257', 2.4); } const hx = W.tr.x + Math.sin(W.tr.sw) * W.rope.v; const hy = RAIL + Math.cos(W.tr.sw) * W.rope.v; for (const s of [-9, 9]) { g.beginPath(); g.moveTo(W.tr.x + s, RAIL); g.lineTo(hx + s * .8, hy); line(g, 3.6); line(g, 1.6, '#d8d2c2'); } wood(g, W.tr.x - 34, RAIL - 24, 68, 28, '#e0a63c', { r: 6, up: false }); for (const s of [-20, 20]) disc(g, W.tr.x + s, RAIL - 6, 8, 8, '#4a4a4a', 2.2); g.save(); g.translate(hx, hy); g.rotate(-W.tr.sw * .8); box(g, -W.BW * .4, -2, W.BW * .8, 11, 3, '#5f6d75', 2.2); for (const s of [-1, 1]) box(g, s * W.BW * .38 - 4, 5, 8, 11, 2, '#5f6d75', 1.8); if (W.held) put(g, cont(W.held.c), 0, BH / 2 + 8); g.restore(); P.light(g, now); bits.draw(g, dt); }
  };
};
