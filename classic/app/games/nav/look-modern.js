// The navigator: cards say right, left, straight on, as the driver sees it; the town is seen from above.
// The hand-painted look (R20). It reads the rules and changes nothing in them.
import { rng } from '../../engines/math/1.js';
import { put, pic, place } from '../../engines/paint/1/play.js';
import { line, shade } from '../../engines/paint/1/kit.js';
import { art, ground, sprite } from '../../engines/hand/1.js';
import { GS, X, Y } from './rules.js';
const A = await art('bg', 'block_1', 'block_2', 'block_3', 'block_4', 'block_5', 'block_6', 'car', 'flag', 'card', 'card_back', 'arrow_up', 'arrow_right');
export default (api, W) => {
  const { bits } = api;
  const P = place((g, E) => { ground(g, A.bg, E); const R = rng(21); let last = 0; g.save(); g.beginPath(); g.rect(E.L, 265.5, E.R - E.L, 430); g.clip(); for (let j = -1; j <= 4; j++) for (let i = -5; i <= 10; i++) { const x = X(i) + GS / 2, y = Y(j) + GS / 2; let k; do k = 1 + (R() * 6 | 0); while (k === last); last = k; if (x < E.L - 60 || x > E.R + 60) continue; g.drawImage(A['block_' + k], x - 31, y - 31, 62, 62); } g.strokeStyle = 'rgba(120,84,50,.4)'; g.lineWidth = 2; g.setLineDash([7, 9]); for (let i = -5; i <= 10; i++) { g.beginPath(); g.moveTo(X(i), 262); g.lineTo(X(i), 700); if (i >= 0 && i < 5) { g.moveTo(E.L, Y(i)); g.lineTo(E.R, Y(i)); } g.stroke(); } g.restore(); }, { lamps: () => [[95, 346, 110, .7], [335, 420, 120, .7], [175, 586, 120, .7], [335, 660, 100, .6], [215, 180, 200, .5]] });
  const card = (back, bad, w, h) => pic(`hand nk${back}${bad}${w | 0}`, w, h + 8, g => { g.fillStyle = 'rgba(28,14,10,.4)'; g.beginPath(); g.roundRect(-w / 2 + 3, -h / 2 + 3, w - 6, h, 6); g.fill(); g.drawImage(back ? A.card_back : A.card, -w / 2 + 1, -h / 2 - 3, w - 2, h + 2); if (bad) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(226,88,60,.4)'; g.fillRect(-w / 2, -h / 2 - 4, w, h + 8); } }, 1);
  return {
    on: {
      arrive({ car }) { bits.add(car.tx, car.ty, 18, { v: 120, r: 3, star: 1, life: .9, col: ['#ffe28a', '#fff'] }); }
    },
    back: g => P.back(g),
    draw(g, _, now, dt) { const road = (p, c, w) => { g.beginPath(); p.forEach((o, i) => i ? g.lineTo(...o) : g.moveTo(...o)); line(g, w, c); }; if (W.trailP.length > 1) road(W.trailP, 'rgba(70,44,30,.4)', 7); if (W.phase === 'show') { g.setLineDash([2, 12]); road(W.path.map(([a, b]) => [X(a), Y(b)]), '#3f9a55', 8); g.setLineDash([]); const [a, b] = W.path.at(-1); put(g, sprite('nflag', A.flag, 45, 54), X(a) + 14, Y(b) - 22); } if (W.phase === 'win') put(g, sprite('nflag', A.flag, 45, 54), W.car.tx + 32, W.car.ty - 26); g.save(); g.translate(W.car.x + (W.shake && !api.calm ? Math.sin(now / 22) * 4 * W.shake : 0), W.car.y); g.rotate(W.car.a); shade(g, 3, 5, 22, 34, .45); put(g, sprite('ncar', A.car, 50, 66.7), 0, 0); g.restore(); if (W.phase === 'go' && W.leg === 0 && W.t < 4) { const k = 1 + Math.sin(now / 180) * .1; g.beginPath(); g.arc(W.car.x, W.car.y, 40 * k, 0, 7); line(g, 3, 'rgba(255,240,190,.75)'); } P.light(g, now); const n = W.moves.length; const w = Math.min(56, 398 / n); const h = Math.min(74, w * 1.36); for (let i = 0; i < n; i++) { const x = 215 + ((n - 1) / 2 - i) * w, sx = Math.max(.03, Math.abs(Math.cos((1 - W.open) * Math.PI))), back = W.open < .5, done = i < W.leg && W.phase !== 'show', bad = W.phase === 'show' && i === W.leg - 1; g.save(); g.translate(x, 194); g.scale(sx, 1); put(g, card(back, bad, w, h), 0, 0); if (!back) { g.globalAlpha = done ? .35 : 1; const c = W.moves[i], q = w * .68; if (c === 'l') g.scale(-1, 1); g.drawImage(c === 'u' ? A.arrow_up : A.arrow_right, -q / 2, -q / 2 - 2, q, q); } g.restore(); } bits.draw(g, dt); }
  };
};
