// Names and faces: guests come in one by one; later you give each of them his name again.
// The painted look. It reads the rules and changes nothing in them.
import { ease, trail } from '../../engines/math/1.js';
import { put, pic, card, text, button, lifted, place } from '../../engines/paint/1/play.js';
import { rr, wood, wash, line } from '../../engines/paint/1/kit.js';
import { wall, SADU, desk } from '../../engines/paint/1/scene.js';
import { lantern, pot } from '../../engines/paint/1/clutter.js';
import { thing } from '../../engines/paint/1/things.js';
import { face } from '../../engines/paint/1/faces.js';
export default (api, W) => {
  const { bits } = api;
  const P = place((g, X) => { wall(g, X, 640, '#a65a45', { pat: 1 }); SADU(g, X.L, 118, X.R - X.L, 24); desk(g, X, 624, '#7d4c2e'); }, { lamps: () => [[215, 330, 300, .9], [70, 740, 170, .7], [360, 740, 170, .7]],
    dress(g, X) { for (const x of [36, 394]) lantern(g, x, 142, 60, 1, X.n); pot(g, 30, 640, 1, '#d8447f', 4); pot(g, 400, 640, 1, '#f0a030', 7, '#2f7f80'); }
  });
  const pf = (f, k) => pic('fc' + k + JSON.stringify(f), 136, 180, g => { g.translate(0, -8); face(g, f); });
  return {
    on: {
      e5({ X, Y }) { bits.add(X, Y, 10, { v: 90, r: 2.6, star: 1, life: .7, col: ['#ffe28a', '#fff'] }); }
    },
    back: g => P.back(g),
    draw(g, _, now, dt) { const frame = (x, y, w, h) => put(g, pic(`ff${w | 0},${h | 0}`, w + 26, h + 26, g => { rr(g, -w / 2 - 5, -h / 2 - 1, w + 14, h + 14, 5); g.fillStyle = 'rgba(28,14,10,.4)'; g.fill(); wood(g, -w / 2 - 9, -h / 2 - 9, w + 18, h + 18, '#b57a45', { r: 5 }); rr(g, -w / 2, -h / 2, w, h, 3); g.fillStyle = wash(g, '#d8c49a', -w / 2, -h / 2, w, h, .6); g.fill(); line(g, 2); }), x, y); if (W.phase === 'meet') { const e = api.calm ? 1 : ease(W.slide); const q = W.G[W.i]; const x = 215 + (1 - e) * 330; frame(215, 356, 230, 280); g.save(); g.beginPath(); g.rect(102, 218, 226, 276); g.clip(); put(g, pf(q.f, 0), x, 372, 1.62); g.restore(); card(g, 215, 560, 236, 78); if (W.slide > .5) { g.globalAlpha = ease(W.slide * 2 - 1); text(g, q.n, 215, 560, 40, '#3a281e'); g.globalAlpha = 1; } } else { if (W.phase === 'coffee') { for (const c of W.cups) { c.v += (c.k - c.v) * Math.min(1, dt * 6); thing(g, { k: 'cup', c: 'red' }, c.x, c.y, 84 + Math.sin(c.v * Math.PI) * 10, 0, 1 - c.v * .25); if (c.v > .1) for (let k = 0; k < 3; k++) { const q = (now / 1300 + k / 3 + c.x) % 1; g.fillStyle = `rgba(255,255,255,${.4 * Math.sin(q * Math.PI) * c.v})`; g.beginPath(); g.arc(c.x - 6 + Math.sin(q * 6 + k) * 6, c.y - 34 - q * 44, 5 + q * 7, 0, 7); g.fill(); } } }
        else { W.G.forEach((q, k) => { const [x, y, h] = W.seat(k), s = Math.min(.86, (h - 24) / 176), w = 124 * s + 8, H = h - 22; frame(x, y, w, H); g.save(); g.beginPath(); g.rect(x - w / 2 + 1, y - H / 2 + 1, w - 2, H - 2); g.clip(); put(g, pf(q.g, 1), x, y + 4, s); g.restore(); q.bad = Math.max(0, (q.bad || 0) - dt); if (W.over === q || q.bad) { rr(g, x - w / 2 - 9, y - H / 2 - 9, w + 18, H + 18, 5); line(g, 5, q.bad ? '#e2583c' : '#ffe28a'); } if (q.ok || W.phase === 'end') { rr(g, x - w / 2 + 2, y + H / 2 - 32, w - 4, 30, 4); g.fillStyle = q.ok ? 'rgba(38,98,60,.92)' : 'rgba(140,52,36,.92)'; g.fill(); text(g, q.n, x, y + H / 2 - 17, 19); } }); } } P.light(g, now); if (W.phase === 'meet') button(g, W.btn); if (W.phase === 'ask') for (const c of W.cards.filter(c => !c.done).sort((a, b) => (a === W.hand) - (b === W.hand))) { trail(c, dt, c === W.hand ? 18 : 10); const cd = () => card(g, c.x, c.y, W.G.length <= 4 ? 150 : 122, 48, c.r * .4); c === W.hand ? lifted(g, c, cd) : cd(); text(g, c.q.n, c.x, c.y, 24, '#3a281e'); } bits.draw(g, dt); }
  };
};
