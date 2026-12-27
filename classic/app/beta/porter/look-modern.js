// The porter's book: loads come down on the carts one after another, and each new one takes the place of the old. Give every cart back its last.
// A stand-in look for the trial: plain carts drawn by code, things and boards from the shared tools. It reads the rules and changes nothing in them.
import { clamp, ease, mix } from '../../engines/math/1.js';
import { put, pic, text, place, line, rr, wash, disc, shade, tick, lifted, arrow, INK } from '../../engines/paint/1/play.js';
import { art, board } from '../../engines/hand/1.js';
import { props, thing, piece } from '../../engines/props/1.js';
import { SLOT, ROPE, PULL, CART_Y } from './rules.js';
await art(); await props('things', 'paper', 'shelf');
const WOOD = '#a06a3c', BRASS = '#d0963c', STRAW = '#d9b45e', TEAL = '#4f8a86', wheel = (g, x, y, r) => { disc(g, x, y, r, r, '#7a4a2a', 2.6); disc(g, x, y, r * .68, r * .68, '#c89a62', 2); g.beginPath(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4 + .2; g.moveTo(x - Math.cos(a) * r * .66, y - Math.sin(a) * r * .66); g.lineTo(x + Math.cos(a) * r * .66, y + Math.sin(a) * r * .66); } line(g, 2.4, '#5a3420'); disc(g, x, y, r * .2, r * .2, BRASS, 1.6); };
const shapeOf = (g, f, c, x, y, w, h) => { g.beginPath(); f(); g.fillStyle = wash(g, c, x, y, w, h); g.fill(); line(g, 2.6); };
/* four carts, each known by its outline: a slatted box on two wheels, a round tub on one, a deep woven basket on runners, a low bed under two posts */
const CARTS = [
  g => { g.beginPath(); g.moveTo(48, 14); g.quadraticCurveTo(62, 6, 63, -16); line(g, 8, INK); line(g, 4, WOOD); shapeOf(g, () => { g.moveTo(-54, -8); g.lineTo(52, -8); g.lineTo(48, 34); g.lineTo(-49, 34); g.closePath(); }, WOOD, -54, -8, 106, 42); for (const y of [6, 20]) { g.beginPath(); g.moveTo(-52 + y * .12, y); g.lineTo(51 - y * .1, y + 1); line(g, 2, 'rgba(58,36,24,.6)'); } wheel(g, -30, 44, 17); wheel(g, 30, 44, 17); },
  g => { for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 40, 6); g.lineTo(s * 60, -14); line(g, 8, INK); line(g, 4, BRASS); } shapeOf(g, () => { g.moveTo(-52, -8); g.bezierCurveTo(-50, 48, 50, 48, 52, -8); g.closePath(); }, BRASS, -52, -8, 104, 44); g.beginPath(); g.moveTo(-47, 8); g.quadraticCurveTo(0, 18, 47, 8); line(g, 2.2, 'rgba(90,50,20,.6)'); wheel(g, 0, 43, 19); },
  g => { g.beginPath(); g.arc(0, -8, 55, Math.PI, 0); line(g, 9, INK); line(g, 5, STRAW); shapeOf(g, () => { g.moveTo(-54, -8); g.lineTo(54, -8); g.lineTo(40, 50); g.lineTo(-40, 50); g.closePath(); }, STRAW, -54, -8, 108, 58); for (let j = 0; j < 4; j++) for (let i = 0; i < 7 - (j & 1); i++) { const x = (i - 3 + (j & 1) / 2) * 13, y = j * 13 + 1; g.beginPath(); g.moveTo(x - 5, y); g.quadraticCurveTo(x, y + 5, x + 5, y); line(g, 2, 'rgba(96,64,24,.6)'); } shapeOf(g, () => g.roundRect(-52, 50, 104, 9, 5), WOOD, -52, 50, 104, 9); },
  g => { for (const s of [-1, 1]) { shapeOf(g, () => g.roundRect(s * 50 - 4, -74, 8, 88, 4), TEAL, s * 50 - 4, -74, 8, 88); disc(g, s * 50, -78, 6, 6, BRASS, 2); } shapeOf(g, () => g.roundRect(-58, 0, 116, 20, 6), TEAL, -58, 0, 116, 20); for (const x of [-38, 0, 38]) wheel(g, x, 36, 13); }
];
const BED = [-8, -8, -8, 0];
export default (api, W) => {
  const { bits } = api;
  const P = place((g, X) => {
    g.fillStyle = wash(g, '#e2c48e', X.L, X.T, X.R - X.L, 440 - X.T, .5); g.fillRect(X.L, X.T, X.R - X.L, 440 - X.T); g.fillStyle = wash(g, '#b98c5a', X.L, 430, X.R - X.L, X.B - 430, .6); g.fillRect(X.L, 430, X.R - X.L, X.B - 430); g.beginPath(); g.moveTo(X.L, 430); g.quadraticCurveTo(215, 426, X.R, 431); line(g, 3);
    /* a striped awning over the stall */ for (let i = Math.floor(X.L / 48); i * 48 < X.R; i++) { g.beginPath(); g.moveTo(i * 48, X.T); g.lineTo(i * 48 + 48, X.T); g.lineTo(i * 48 + 48, 196); g.quadraticCurveTo(i * 48 + 24, 222, i * 48, 196); g.closePath(); g.fillStyle = i & 1 ? '#efe0bd' : '#a9553c'; g.fill(); line(g, 2.2); }
  }, { lamps: () => [[70, 250, 170, .95], [360, 250, 170, .95], [215, 380, 240, .8], [215, 670, 250, .85]] });
  const k = () => W.d.carts === 4 ? .84 : 1.06, S = () => W.d.carts === 4 ? 66 : 78, floor = CART_Y + 62, bed = c => floor - (64 - BED[c]) * k(), rest = c => bed(c) - S() * .4;
  const cart = c => pic(`porter cart${c}`, 150, 160, CARTS[c], 1);
  const cloth = (g, c, q) => { if (q <= .01) return; const w = 50 * k(), h = S() * .92, y = bed(c), up = (1 - q) * 70; g.save(); g.translate(W.X(c), y - up); g.globalAlpha *= Math.min(1, q * 2); g.beginPath(); g.moveTo(-w, 13); g.quadraticCurveTo(-w * .92, -h * .62, -w * .42, -h); g.quadraticCurveTo(0, -h * 1.13, w * .42, -h); g.quadraticCurveTo(w * .92, -h * .62, w, 13); for (let i = 0; i < 4; i++) { const x = w - i * w / 2; g.quadraticCurveTo(x - w / 4, i & 1 ? 5 : 22, x - w / 2, 13); } g.closePath(); g.fillStyle = wash(g, '#d8c7a2', -w, -h, w * 2, h + 16, .8); g.fill(); line(g, 2.4); for (const [a, b] of [[-.4, -.58], [.05, .1], [.45, .62]]) { g.beginPath(); g.moveTo(a * w * .8, -h * .8); g.quadraticCurveTo(b * w, -h * .3, b * w * 1.08, 6); line(g, 1.8, 'rgba(90,66,40,.5)'); } g.restore(); };
  const item = (g, n, x, y, s, r = 0, a = 1) => thing(g, { k: n }, x, y, s, r, a);
  return {
    on: { set({ c }) { bits.add(W.X(c), bed(c), 6, { v: 50, r: 3, grow: 1.4, life: .5, o: .35, col: ['#e8dcc0', '#cdb48a'] }); } },
    back: g => P.back(g),
    draw(g, _, now, dt) {
      const { d, phase, t } = W, u = phase === 'show' ? t / (d.ms / 1000) : 0, live = phase === 'show' ? d.to[W.i] : -1, hot = W.over;
      for (let c = 0; c < d.carts; c++) shade(g, W.X(c), floor, 54 * k(), 9, .5);
      for (let c = 0; c < d.carts; c++) {
        const x = W.X(c), had = phase === 'show' ? d.to.indexOf(c) < W.i && d.to.includes(c) : phase !== 'wait';
        /* what lies in the cart, then the cart before it */
        if (c === live) { const f = api.calm ? 1 : clamp((u - .08) / .26, 0, 1), y = mix(214, rest(c), f * f) - (f >= 1 && u < .44 && !api.calm ? Math.sin((u - .34) / .1 * Math.PI) * 5 : 0); if (u > .04 || !had) item(g, d.things[W.i], x, y, S(), 0, clamp(u / .1, 0, 1)); }
        const e = phase === 'end' ? ease(clamp(t / .5, 0, 1)) : 0; if (phase === 'end') item(g, d.answer[c], x, rest(c), S());
        put(g, cart(c), x, floor - 64 * k(), k());
        cloth(g, c, phase === 'end' ? 1 - e : c !== live ? had ? 1 : 0 : u < .1 ? had ? 1 - u / .1 : 0 : u > .72 ? ease(clamp((u - .72) / .2, 0, 1)) : 0);
        if (c === hot) { g.save(); g.setLineDash([7, 6]); g.beginPath(); g.ellipse(x, rest(c) - 14, 56 * k(), 58, 0, 0, 7); line(g, 3, '#fff3c8'); g.restore(); }
        if (phase === 'ask' && W.put[c]) item(g, W.put[c], x, rest(c) - S() * .5, S());
      }
      if (phase === 'ask' || phase === 'end') {
        const a = phase === 'ask' ? clamp(t / .25, 0, 1) : 1; g.save(); g.globalAlpha = a; piece(g, 'paper', 180, 662, 330, 222); for (const y of [656, 756]) piece(g, 'shelf', 180, y, 304, 15);
        d.tray.forEach((n, i) => { const [x, y] = SLOT(i), out = W.put.includes(n) || W.hand?.k === n || W.back?.k === n; item(g, n, x, y, 78, 0, out ? .16 : 1); });
        /* the rope of delivery: a bell-pull that waits for every cart */
        const y = ROPE[1] + W.rope * PULL, on = W.ready || phase === 'end'; g.globalAlpha = a * (on ? 1 : .5); g.beginPath(); g.moveTo(ROPE[0], 500); g.lineTo(ROPE[0], y - 26); line(g, 9, INK); line(g, 5, '#d8b276'); disc(g, ROPE[0], 500, 11, 9, BRASS, 2.4); g.beginPath(); g.moveTo(ROPE[0] - 9, y - 28); g.lineTo(ROPE[0] + 9, y - 28); g.lineTo(ROPE[0] + 21, y + 26); g.quadraticCurveTo(ROPE[0], y + 36, ROPE[0] - 21, y + 26); g.closePath(); g.fillStyle = wash(g, '#b5472f', ROPE[0] - 21, y - 28, 42, 60); g.fill(); line(g, 2.6); if (phase === 'ask') { text(g, api.word('pull'), ROPE[0], y + 8, 16, '#fff8e4', { edge: 3 }); if (on) arrow(g, ROPE[0], y + 56 + (api.calm ? 0 : Math.sin(now / 260) * 4), Math.PI / 2, 12); } g.restore();
      }
      P.light(g, now);
      if (phase === 'end' && t > .6) W.ok.forEach((v, c) => { const x = W.X(c); if (v) { tick(g, x, 258, 14, true); return; } item(g, W.put[c], x, 254, 50, 0, .9); tick(g, x + 22, 276, 9, false); if (W.trial) { board(g, x, 496, d.carts === 4 ? 100 : 124, 40, '#8a3d2c'); text(g, api.word('age', W.age(c)), x, 496, 16, '#fff8e4', { hold: 1 }); } });
      const b = W.back; if (b) { const q = ease(clamp(b.t, 0, 1)); item(g, b.k, mix(b.x, b.tx, q), mix(b.y, b.ty, q), 76); }
      if (W.lesson) { /* a finger goes from the shelf to a cart that waits, or down the rope when all are full. It carries nothing, so it tells nothing */
        const c = W.put.indexOf(null), [a, e] = c >= 0 ? [[180, 640], [W.X(c), rest(c)]] : [[ROPE[0], ROPE[1]], [ROPE[0], ROPE[1] + PULL + 14]], q = api.calm ? .5 : (now / 1900) % 1, m = ease(clamp((q - .15) / .6, 0, 1)), o = api.calm ? 1 : Math.min(1, q * 8, (1 - q) * 6), X = mix(a[0], e[0], m), Y = mix(a[1], e[1], m); g.save(); g.globalAlpha = o; g.beginPath(); g.moveTo(...a); g.lineTo(X, Y); g.setLineDash([3, 11]); line(g, 5, '#fff3c8'); g.setLineDash([]); disc(g, X, Y, 19, 19, '#fff3c8', 3); g.restore(); }
      const h = W.hand; if (h) lifted(g, h, () => item(g, h.k, h.x, h.y, 86)); bits.draw(g, dt);
    }
  };
};
