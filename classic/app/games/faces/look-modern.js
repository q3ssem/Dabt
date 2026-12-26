// Names and faces: guests come in one by one; later you give each of them his name again.
// The hand-painted look (R23). It reads the rules and changes nothing in them.
import { ease } from '../../engines/math/1.js';
import { PEOPLE } from '../../engines/things/1.js';
import { put, pic, text, lifted, place } from '../../engines/paint/1/play.js';
import { rr, line, shade } from '../../engines/paint/1/kit.js';
import { art, ground, button } from '../../engines/hand/1.js';
import { props, thing, piece } from '../../engines/props/1.js';
/* person_NNa is the guest as he came, person_NNb the same one after the rules changed his clothes; NN is his place in PEOPLE */
const who = (i, k) => `person_${String(i + 1).padStart(2, '0')}${k}`;
const A = await art('bg', 'frame', ...PEOPLE.flatMap((_, i) => [who(i, 'a'), who(i, 'b')])); await props('thing_cup', 'paper');
export default (api, W) => {
  const { bits } = api;
  const P = place((g, X) => ground(g, A.bg, X), { lamps: () => [[215, 330, 300, .9], [70, 740, 170, .7], [360, 740, 170, .7], [34, 208, 90, .8], [396, 208, 90, .8]] });
  /* 124 points wide at the shoulders, the middle of the face at 0,0 as before */
  const guest = (q, k) => { const n = who(PEOPLE.indexOf(q.f), k && q.g !== q.f ? 'b' : 'a'), z = 124 / 398; return pic('fc' + n, 136, 180, g => { g.imageSmoothingQuality = 'high'; g.drawImage(A[n], -204 * z, 88 - 498 * z, 408 * z, 499 * z); }, 1); };
  /* w and h are the opening; the painted border keeps its corners */
  const frame = (g, x, y, w, h, d) => { const e = 30, k = e / d; shade(g, x + 3, y + h / 2 + k, w * .56, 9, .5); put(g, pic(`ff${w | 0},${h | 0}`, w + k * 2 + 2, h + k * 2 + 2, g => { g.imageSmoothingQuality = 'high'; const xs = [[5, e, -w / 2 - k, k], [5 + e, 614 - 2 * e, -w / 2, w], [619 - e, e, w / 2, k]], ys = [[5, e, -h / 2 - k, k], [5 + e, 735 - 2 * e, -h / 2, h], [740 - e, e, h / 2, k]]; for (const [sy, sh, dy, dh] of ys) for (const [sx, sw, dx, dw] of xs) g.drawImage(A.frame, sx, sy, sw, sh, dx, dy, dw + .3, dh + .3); }, 1), x, y); };
  return {
    on: {
      e5({ X, Y }) { bits.add(X, Y, 10, { v: 90, r: 2.6, star: 1, life: .7, col: ['#ffe28a', '#fff'] }); }
    },
    back: g => P.back(g),
    draw(g, _, now, dt) {
      if (W.phase === 'meet') {
        const e = api.calm ? 1 : ease(W.slide), q = W.G[W.i], x = 215 + (1 - e) * 330; frame(g, 215, 356, 230, 280, 2.5); g.save(); g.beginPath(); g.rect(101, 217, 228, 278); g.clip(); put(g, guest(q, 0), x, 372, 1.62); g.restore();
        piece(g, 'paper', 215, 562, 240, 78); if (W.slide > .5) { g.globalAlpha = ease(W.slide * 2 - 1); text(g, q.n, 215, 561, 40, '#3a281e'); g.globalAlpha = 1; }
      } else if (W.phase === 'coffee') {
        for (const c of W.cups) { shade(g, c.x, c.y + 26, 40, 8, .4); thing(g, { k: 'cup', c: 'red' }, c.x, c.y, 84 + Math.sin(c.v * Math.PI) * 10, 0, 1 - c.v * .25); if (c.v > .1) for (let k = 0; k < 3; k++) { const q = (now / 1300 + k / 3 + c.x) % 1; g.fillStyle = `rgba(255,255,255,${.4 * Math.sin(q * Math.PI) * c.v})`; g.beginPath(); g.arc(c.x - 6 + Math.sin(q * 6 + k) * 6, c.y - 34 - q * 44, 5 + q * 7, 0, 7); g.fill(); } }
      } else W.G.forEach((q, k) => {
        const [x, y, h] = W.seat(k), s = Math.min(.86, (h - 24) / 176), w = 124 * s + 8, H = h - 22; frame(g, x, y, w, H, 3.6); g.save(); g.beginPath(); g.rect(x - w / 2, y - H / 2, w, H); g.clip(); put(g, guest(q, 1), x, y + 4, s); g.restore();
        if (W.over === q || q.bad) { rr(g, x - w / 2 - 9, y - H / 2 - 9, w + 18, H + 18, 5); line(g, 5, q.bad ? '#e2583c' : '#ffe28a'); }
        if (q.ok || W.phase === 'end') { rr(g, x - w / 2 + 2, y + H / 2 - 32, w - 4, 30, 4); g.fillStyle = q.ok ? 'rgba(38,98,60,.94)' : 'rgba(140,52,36,.94)'; g.fill(); text(g, q.n, x, y + H / 2 - 17, 19); }
      });
      P.light(g, now); if (W.phase === 'meet') button(g, W.btn);
      if (W.phase === 'ask') for (const c of W.cards.filter(c => !c.done).sort((a, b) => (a === W.hand) - (b === W.hand))) { const cd = () => piece(g, 'paper', c.x, c.y, W.G.length <= 4 ? 150 : 122, 50, c.r * .4); c === W.hand ? lifted(g, c, cd) : cd(); text(g, c.q.n, c.x, c.y, 24, '#3a281e'); }
      bits.draw(g, dt);
    }
  };
};
