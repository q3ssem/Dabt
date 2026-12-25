// The quarter remembered: look at the street, then the wind takes pieces of it; put every piece back on its own house.
// The hand-painted look (R20). It reads the rules and changes nothing in them.
import { clamp } from '../../engines/math/1.js';
import { put, pic, text, lifted, place } from '../../engines/paint/1/play.js';
import { shade, fade, line, rr, INK } from '../../engines/paint/1/kit.js';
import { sky } from '../../engines/paint/1/scene.js';
import { art, ground, tint } from '../../engines/hand/1.js';
import { FOOT } from './rules.js';
const A = await art('bg', 'wall', 'roof_1', 'roof_2', 'roof_3', 'window_1', 'window_2', 'window_3', 'awning_1', 'awning_2', 'awning_3', 'door_1', 'door_2', 'door_3', 'pot_1', 'pot_2', 'pot_3');
/* each piece: its share of the house's width, its height, its picture, and the size it is drawn in; the feet of a piece stay at its lower edge */
const PART = {
  roof: { w: 1.14, h: 52, n: 'roof', size: w => [w, clamp(w / 2.46, 44, 58)], foot: 27 }, win: { w: .5, h: 50, n: 'window', size: w => { const s = clamp(w * 1.12, 44, 54); return [s, s]; }, foot: 26 },
  awn: { w: .86, h: 34, n: 'awning', size: w => [w + 4, clamp(w / 3.25, 27, 34)], foot: 16 }, door: { w: .5, h: 66, n: 'door', size: w => { const s = Math.min(47, w * 1.1); return [s, Math.min(65, s * 1.5)]; }, foot: 33 }, pot: { w: .36, h: 48, n: 'pot', size: w => { const s = clamp(w, 30, 37); return [s, s * 1.35]; }, foot: 24 } };
export default (api, W) => {
  const { bits } = api;
  const P = place((g, X) => { sky(g, X, 470, { sun: [352, 196, 26] }); ground(g, A.bg, X); }, { windows: false, lamps: () => [[60, 480, 130, .75], [215, 470, 150, .8], [372, 480, 130, .75], [215, 780, 260, .7]] });
  const sp = (k, w, v, c) => { const p = PART[k], [a, b] = p.size(w * p.w); return pic(`hand h${k}${w | 0}${v}${c}`, Math.max(a, w * p.w) + 8, 84, g => g.drawImage(tint(A[`${p.n}_${v + 1}`], c), -a / 2, p.foot - b, a, b), 1); };
  const wall = h => pic(`hand hw${h.w | 0}${h.c}`, h.w + 4, 184, g => { g.drawImage(A.wall, -h.w / 2, -90, h.w, 180); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = .42; g.fillStyle = h.c; g.fillRect(-h.w / 2, -90, h.w, 180); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }, 1);
  return {
    on: {
      settle({ x, y }) { bits.add(x, y, 10, { v: 90, r: 2.6, star: 1, life: .7, col: ['#ffe28a', '#fff'] }); }
    },
    back: g => P.back(g),
    draw(g, _, now, dt) { for (const h of W.homes) { shade(g, h.x, FOOT + 2, h.w * .56, 9, .5); put(g, wall(h), h.x, FOOT - 86); } for (const s of W.slots) { const [x, y] = W.at(s); if (s.full) put(g, sp(s.k, s.h.w, s.v, s.c), x, y, 1 + Math.sin(s.pop * Math.PI) * .16, W.wind && !api.calm ? Math.sin(now / 60 + x) * .05 * W.wind : 0); else if (W.phase !== 'wind') { const on = W.over === s, w = s.h.w * PART[s.k].w - 4, h = PART[s.k].h - 8; rr(g, x - w / 2, y - h / 2, w, h, 7); g.fillStyle = on ? 'rgba(255,232,150,.6)' : W.hand && W.hand.k === s.k ? 'rgba(255,240,200,.4)' : 'rgba(60,34,20,.2)'; g.fill(); g.setLineDash([6, 5]); line(g, on ? 3 : 2, on ? '#c98a1c' : fade(INK, .55)); g.setLineDash([]); } } if (W.wind && !api.calm) { g.strokeStyle = `rgba(255,250,232,${.55 * W.wind})`; g.lineWidth = 3; g.lineCap = 'round'; for (let i = 0; i < 7; i++) { const x = ((now * (.5 + i * .07) + i * 170) % 640) - 110, y = 300 + i * 48; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 40, y - 16, x + 70, y + 14, x + 110, y - 4); g.stroke(); } } P.light(g, now); if (W.phase === 'look') { const q = clamp(1 - W.t / W.look, 0, 1); rr(g, 95, 770, 240, 46, 23); g.fillStyle = 'rgba(28,14,10,.45)'; g.fill(); g.save(); g.clip(); g.fillStyle = '#e0a63c'; g.fillRect(335 - 240 * q, 770, 240, 46); g.restore(); rr(g, 95, 770, 240, 46, 23); line(g, 2.4); text(g, api.word('learnt'), 215, 793, 20, '#fff6dc', { edge: 4 }); } if (W.phase !== 'look') { for (const p of W.tray) { if (p.done) continue; if (p === W.hand) continue; const s = p.home ? 1 : Math.min(1, 64 / (p.s.h.w * PART[p.k].w)); shade(g, p.x, p.y + 28, 28, 6, .4); put(g, sp(p.k, p.s.h.w, p.v, p.c), p.x, p.y, s, p.r); } } if (W.hand) { lifted(g, W.hand, () => put(g, sp(W.hand.k, W.hand.s.h.w, W.hand.v, W.hand.c), W.hand.x, W.hand.y, 1.08, W.hand.r)); } bits.draw(g, dt); }
  };
};
