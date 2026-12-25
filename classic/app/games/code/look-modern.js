// The lighthouse code: it flashes in four colours; give the same colours back, forward or backward.
// The hand-painted look (R20). It reads the rules and changes nothing in them.
import { text, arrow, place, put, pic } from '../../engines/paint/1/play.js';
import { shade, line, tone, fade, glow, rr, disc } from '../../engines/paint/1/kit.js';
import { sky } from '../../engines/paint/1/scene.js';
import { art, ground, tint, board } from '../../engines/hand/1.js';
const A = await art('bg', 'ring', 'glass');
const COL = ['#ffd045', '#f2543f', '#3fb56a', '#3f8fe0'], TOP = [215, 215];
export default (api, W) => {
  const { bits } = api;
  const P = place((g, X) => { sky(g, X, 452, { sun: [80, 176, 26] }); ground(g, A.bg, X); }, { lamps: () => [[215, 800, 260, .8], [215, 230, 150, .7]] });
  const lamp = k => pic('hand sl' + k, 100, 114, g => { g.translate(0, -9); g.drawImage(tint(A.glass, COL[k]), -32, -32, 64, 64); g.drawImage(A.ring, -48, -48, 96, 110.4); }, 1);
  return {
    on: {
      spark() { bits.add(TOP[0], TOP[1], 18, { v: 140, r: 3, star: 1, life: 1, col: ['#ffe28a', '#fff'] }); }
    },
    back: g => P.back(g),
    draw(g, _, now, dt) { for (let k = 0; k < 4; k++) { const [x, y] = W.pos[k]; const on = W.press?.c === k; shade(g, x, y + 56, 44, 9, .5); put(g, lamp(k), x, y + 9 + (on ? 2 : 0)); g.beginPath(); g.arc(x, y + (on ? 2 : 0), 28, 0, 7); g.fillStyle = W.lit[k] > .02 ? fade('#fffbe0', .6 * W.lit[k]) : 'rgba(30,14,20,.16)'; g.fill(); } P.light(g, now); if (W.shine === 1) { const c = COL[W.col];  for (const s of [-1, 1]) { const l = g.createLinearGradient(TOP[0], 0, TOP[0] + s * 330, 0); l.addColorStop(0, fade(c, .9)); l.addColorStop(1, fade(c, 0)); g.fillStyle = l; g.beginPath(); g.moveTo(TOP[0], TOP[1] - 10); g.lineTo(TOP[0] + s * 340, TOP[1] - 74); g.lineTo(TOP[0] + s * 340, TOP[1] + 62); g.lineTo(TOP[0], TOP[1] + 10); g.fill(); } glow(g, ...TOP, 150, c, .95); glow(g, ...TOP, 34, c, 1); glow(g, ...TOP, 26, tone(c, .6), 1); glow(g, 215, 580, 170, c, .3); } g.globalCompositeOperation = 'lighter'; for (let k = 0; k < 4; k++) if (W.lit[k] > .02) glow(g, ...W.pos[k], 105, COL[k], .75 * W.lit[k]); g.globalCompositeOperation = 'source-over'; if (W.back && W.phase === 'say') { board(g, 215, 612, 190, 56, '#8a3d6a'); text(g, api.word('reverse'), 232, 612, 22); arrow(g, 156, 612, Math.PI, 13); } const N = W.phase === 'say' || W.phase === 'end' ? W.seq.length : 0; const w = N * 24; if (N) { rr(g, 215 - w / 2 - 14, 652, w + 28, 32, 16); g.fillStyle = 'rgba(18,38,48,.78)'; g.fill(); for (let j = 0; j < N; j++) { const x = 215 + ((N - 1) / 2 - j) * 24, d = W.dots[j]; if (!d) { disc(g, x, 668, 3.5, 3.5, '#ffffff', 0); continue; } g.globalAlpha = d.ghost ? .6 : 1; disc(g, x, 668, 7.5, 7.5, COL[d.want], 1.6); if (!d.ok) { g.beginPath(); g.arc(x, 668, 11, 0, 7); line(g, 2.6, '#ff6a4a'); } g.globalAlpha = 1; } } bits.draw(g, dt); }
  };
};
