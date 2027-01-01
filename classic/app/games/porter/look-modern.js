// The porter's book: loads come down on the carts one after another, and each new one takes the place of the old. Give every cart back its last.
// Gebti's R72: the front of a shop in the old market, four carts, a linen cloth, and the porter himself. It reads the rules and changes nothing in them.
import { clamp, ease, mix } from '../../engines/math/1.js';
import { pic, put, text, place, line, disc, shade, tick, lifted, arrow } from '../../engines/paint/1/play.js';
import { art, ground } from '../../engines/hand/1.js';
import { props, thing } from '../../engines/props/1.js';
import { SLOT, ROPE, PULL, CART_Y } from './rules.js';
const [A] = await Promise.all([art('bg', 'bg-n', 'cover', 'cover-n', 'carts', 'cloth', 'tray', 'man', 'rope'), props('things')]);
/** a part of a picture, made once at the size the screen shows, so that a frame only lays it down */
const part = (key, i, sx, sy, sw, sh, w, h) => pic(`r72 ${key} ${w.toFixed(1)}`, w, h, g => { g.imageSmoothingQuality = 'high'; g.drawImage(i, sx, sy, sw, sh, -w / 2, -h / 2, w, h); }, 1);
/** one cell of a sheet, its middle at x, y, w points wide */
const cell = (g, n, c, r, cols, rows, x, y, w) => { const i = A[n], a = i.width / cols, b = i.height / rows; put(g, part(`${n}${c},${r}`, i, c * a, r * b, a, b, w, w * b / a), x, y); };
/** the head of the first page */
export const cover = (c, night) => { const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(A[night ? 'cover-n' : 'cover'], 0, 0, c.width, c.height); };
export default (api, W) => {
  const { bits } = api;
  const P = place((g, X) => { g.imageSmoothingQuality = 'high'; ground(g, api.night ? A['bg-n'] : A.bg, X); }, { dusk: '#a59b9a', glowUp: false, rays: false, windows: false, dress() {}, lamps: () => [[40, 300, 190, .4, '#f6e2c4'], [390, 300, 190, .4, '#f6e2c4'], [215, 400, 230, .34, '#f6e2c4'], [200, 665, 230, .36, '#f6e2c4']] });
  // a cart is 430 wide in a cell of 512; its wheels end at 470 and the edge of its opening lies at 251
  const k = () => W.d.carts === 4 ? .84 : 1.06, S = () => W.d.carts === 4 ? 64 : 78, z = () => 110 * k() / 430, floor = CART_Y + 62, rim = () => floor - 219 * z(), rest = () => rim() - S() * .33;
  const cart = (g, c, front) => cell(g, 'carts', c, front, 4, 2, W.X(c), floor - 214 * z(), 512 * z());
  /** the cloth over a cart. q: 1 lies, 0 gone; down: it is coming */
  const cloth = (g, c, q, down) => { if (q <= .01) return; const w = 512 / 420 * 118 * k(), up = (1 - q) * 74, f = q > .86 ? 0 : down ? 3 : q > .45 ? 1 : 2; g.save(); g.globalAlpha *= Math.min(1, q * 2.4); cell(g, 'cloth', f, 0, 4, 1, W.X(c), rim() + 17 * k() - w * (421 - 256) / 512 - up, w); g.restore(); };
  const item = (g, n, x, y, s, r = 0, a = 1) => thing(g, { k: n }, x, y, s, r, a);
  /** the porter. f: watches, writes, glad, in doubt; a: how much of him is there */
  const man = (g, f, a) => { if (a <= 0) return; const e = ease(clamp(a, 0, 1)), h = 262; g.save(); g.globalAlpha *= e; g.translate(-(1 - e) * 46, 0); shade(g, 205, 796, 48, 8, .42); cell(g, 'man', f, 0, 4, 1, 205, 796 - h * (970 / 1024 - .5), h / 2); g.restore(); };
  return {
    on: { set({ c }) { bits.add(W.X(c), rim(), 6, { v: 50, r: 3, grow: 1.4, life: .5, o: .35, col: ['#e8dcc0', '#cdb48a'] }); } },
    back: g => P.back(g),
    draw(g, _, now, dt) {
      const { d, phase, t } = W, u = phase === 'show' ? t / (d.ms / 1000) : 0, live = phase === 'show' ? d.to[W.i] : -1, hot = W.over, open = phase === 'end' ? ease(clamp(t / .5, 0, 1)) : 0;
      for (let c = 0; c < d.carts; c++) shade(g, W.X(c), floor, 54 * k(), 8, .45);
      for (let c = 0; c < d.carts; c++) {
        const x = W.X(c), had = phase === 'show' ? d.to.indexOf(c) < W.i && d.to.includes(c) : phase !== 'wait'; cart(g, c, 0);
        /* what lies in the cart is between its two halves */
        if (c === live) { const f = api.calm ? 1 : clamp((u - .08) / .26, 0, 1), y = mix(226, rest(), f * f) - (f >= 1 && u < .44 && !api.calm ? Math.sin((u - .34) / .1 * Math.PI) * 5 : 0); if (u > .04 || !had) item(g, d.things[W.i], x, y, S(), 0, clamp(u / .1, 0, 1)); }
        if (phase === 'end') item(g, d.answer[c], x, rest(), S());
        cart(g, c, 1);
        if (phase === 'end') cloth(g, c, 1 - open); else if (c !== live) cloth(g, c, had ? 1 : 0); else if (u < .1) cloth(g, c, had ? 1 - u / .1 : 0); else if (u > .72) cloth(g, c, ease(clamp((u - .72) / .2, 0, 1)), true);
        if (c === hot) { g.save(); g.setLineDash([7, 6]); g.beginPath(); g.ellipse(x, rest() - 6, 58 * k(), 60, 0, 0, 7); line(g, 3, '#fff3c8'); g.restore(); }
        if (phase === 'ask' && W.put[c]) item(g, W.put[c], x, rest() - S() * .62, S());
      }
      // he stands before the shop while loads come, leaves the floor to the shelf, and comes back when all is open
      man(g, phase === 'wait' ? 0 : 1, phase === 'wait' || phase === 'show' ? clamp(phase === 'wait' ? t / .35 : 1, 0, 1) : phase === 'rest' ? 1 - t / .5 : 0); if (phase === 'end' && W.ok) man(g, W.ok.every(Boolean) ? 2 : 3, (t - .6) / .25);
      const a = phase === 'ask' ? clamp(t / .25, 0, 1) : phase === 'end' ? clamp((.55 - t) / .25, 0, 1) : 0;
      if (a > 0) {
        g.save(); g.globalAlpha = a; shade(g, 180, 776, 160, 9, .4); put(g, part('tray', A.tray, 0, 0, A.tray.width, A.tray.height, 330, 222), 180, 662);
        d.tray.forEach((n, i) => { const [x, y] = SLOT(i), out = W.put.includes(n) || W.hand?.k === n || W.back?.k === n; item(g, n, x, y, 78, 0, out ? .16 : 1); });
        /* the rope of delivery: its ring stays, the cord grows, the bell comes down. In the picture: ring to 165, cord to 560, bell from there */
        const on = W.ready || phase === 'end', q = A.rope, s = q.width / 1024, m = 120 / 512, x0 = ROPE[0] - 60, y0 = ROPE[1] - 720 * m, pull = W.rope * PULL, sx = on ? 512 * s : 0, bit = (p0, p1, dy, more = 0) => g.drawImage(part(`rope${p0}${on}`, q, sx, p0 * s, 512 * s, (p1 - p0) * s, 120, (p1 - p0) * m), x0, y0 + p0 * m + dy, 120, (p1 - p0) * m + more); g.globalAlpha = a * (on ? 1 : .72);
        bit(70, 165, 46); bit(361, 560, 0, pull); bit(560, 840, pull); text(g, api.word('pull'), ROPE[0], ROPE[1] + pull + 1, 16, '#fff8e4', { edge: 3 }); if (on && phase === 'ask') arrow(g, ROPE[0], ROPE[1] + pull + 48 + (api.calm ? 0 : Math.sin(now / 260) * 4), Math.PI / 2, 12); g.restore();
      }
      P.light(g, now);
      if (phase === 'end' && t > .6) W.ok.forEach((v, c) => { const x = W.X(c); if (v) { tick(g, x, 258, 14, true); return; } item(g, W.put[c], x, 254, 50, 0, .9); tick(g, x + 22, 276, 9, false); });
      const b = W.back; if (b) { const q = ease(clamp(b.t, 0, 1)); item(g, b.k, mix(b.x, b.tx, q), mix(b.y, b.ty, q), 76); }
      if (W.lesson) { /* a finger goes from the shelf to a cart that waits, or down the rope when all are full. It carries nothing, so it tells nothing */
        const c = W.put.indexOf(null), [a, e] = c >= 0 ? [[180, 640], [W.X(c), rest()]] : [[ROPE[0], ROPE[1]], [ROPE[0], ROPE[1] + PULL + 14]], q = api.calm ? .5 : (now / 1900) % 1, m = ease(clamp((q - .15) / .6, 0, 1)), o = api.calm ? 1 : Math.min(1, q * 8, (1 - q) * 6), X = mix(a[0], e[0], m), Y = mix(a[1], e[1], m); g.save(); g.globalAlpha = o; g.beginPath(); g.moveTo(...a); g.lineTo(X, Y); g.setLineDash([3, 11]); line(g, 5, '#fff3c8'); g.setLineDash([]); disc(g, X, Y, 19, 19, '#fff3c8', 3); g.restore(); }
      const h = W.hand; if (h) lifted(g, h, () => item(g, h.k, h.x, h.y, 86)); bits.draw(g, dt);
    }
  };
};
