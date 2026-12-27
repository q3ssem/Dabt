// The lighthouse code: four lamps light one after the other, each in its own place; touch the same lamps in the same order.
// The hand-painted look (R20). It reads the rules and changes nothing in them.
import { place, put, pic } from '../../engines/paint/1/play.js';
import { shade, line, tone, fade, glow } from '../../engines/paint/1/kit.js';
import { sky } from '../../engines/paint/1/scene.js';
import { art, ground, tint } from '../../engines/hand/1.js';
const A = await art('bg', 'ring', 'glass');
const COL = ['#ffd045', '#f2543f', '#3fb56a', '#3f8fe0'], TOP = [215, 215];
export default (api, W) => {
  const { bits } = api;
  const P = place((g, X) => { sky(g, X, 452, { sun: [80, 176, 26] }); ground(g, A.bg, X); }, { lamps: () => [[215, 800, 260, .8], [215, 230, 150, .7]] });
  const lamp = k => pic('hand sl' + k, 100, 114, g => { g.translate(0, -9); g.drawImage(tint(A.glass, COL[k]), -32, -32, 64, 64); g.drawImage(A.ring, -48, -48, 96, 110.4); }, 1);
  const hoop = (g, k, c, w) => { g.beginPath(); g.arc(...W.pos[k], 47, 0, 7); line(g, w, c); };
  return {
    on: {
      spark() { bits.add(TOP[0], TOP[1], 18, { v: 140, r: 3, star: 1, life: 1, col: ['#ffe28a', '#fff'] }); }
    },
    back: g => P.back(g),
    draw(g, _, now, dt) {
      /* the glass sleeps while the lamps are being shown and wakes when it is the player's turn, so the lit one stands out */
      const sleep = W.phase === 'show' ? .42 : .12;
      for (let k = 0; k < 4; k++) { const [x, y] = W.pos[k], v = W.lit[k], d = W.press?.c === k ? 2 : 0; shade(g, x, y + 56, 44, 9, .5); put(g, lamp(k), x, y + 9 + d); g.beginPath(); g.arc(x, y + d, 28, 0, 7); g.fillStyle = v > .02 ? fade(tone(COL[k], .35), .85 * v) : `rgba(30,14,20,${sleep})`; g.fill(); }
      P.light(g, now);
      g.globalCompositeOperation = 'lighter'; for (let k = 0; k < 4; k++) if (W.lit[k] > .02) { glow(g, ...W.pos[k], 105, COL[k], .5 * W.lit[k]); glow(g, W.pos[k][0], W.pos[k][1], 19, '#fffbe0', .8 * W.lit[k]); } g.globalCompositeOperation = 'source-over';
      const m = W.miss; if (m) { hoop(g, m.c, '#d8321f', 5); if (m.shown) { hoop(g, m.want, '#3a281e', 8); hoop(g, m.want, '#fffbe0', 4.5); } }
      bits.draw(g, dt);
    }
  };
};
