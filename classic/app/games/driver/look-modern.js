// The watchful driver from above: one road without an end, laid piece after piece, and the car on it.
// It reads the rules and changes nothing in them. A frame lays down the two or three kept pieces that show, the signs and the car.
import { put, text, pic, shape, PAINTS } from '../../engines/paint/1/play.js';
import { view } from '../../engines/paint/1/core.js';
import { line, fade, INK, shade, glow, sheet, rng } from '../../engines/paint/1/kit.js';
import { art, board } from '../../engines/hand/1.js';
import { HALF, LEG, JOIN, bend } from './rules.js';
const BUSH = ['bush_1', 'bush_2', 'bush_3'], ROCK = ['rock_1', 'rock_2', 'rock_3'], EDGE = ['edge_1', 'edge_2', 'edge_3', 'edge_4'], HOME = [1, 2, 3, 4, 5, 6].map(n => 'block_' + n), DUST = ['dust_1', 'dust_2', 'dust_3'];
const A = await art('sand', 'road', 'line', 'car', 'plate', 'post', 'palm', ...BUSH, ...ROCK, ...EDGE, ...HOME, ...DUST);
/* what grows and stands in each kind of place: [pictures, how many, size from, to, room it needs] */
const PLACES = [
  { wash: null, set: [[['palm'], 11, 54, 78, .42], [BUSH, 7, 36, 50, .5], [ROCK, 3, 34, 46, .5]] },
  { wash: 'rgba(222,196,160,.4)', set: [[HOME, 9, 78, 92, .56], [['palm'], 5, 46, 60, .42], [BUSH, 3, 32, 40, .5]] },
  { wash: 'rgba(150,170,84,.3)', set: [[['block_6', 'block_5'], 4, 84, 96, .56], [['palm'], 6, 50, 66, .42], [BUSH, 10, 36, 52, .5]] },
  { wash: 'rgba(196,138,92,.24)', set: [[ROCK, 11, 38, 66, .5], [BUSH, 5, 34, 46, .5], [['palm'], 3, 48, 60, .42]] }
];
const TAU = Math.PI * 2;
/** one piece of the road with its land. It goes JOIN beyond both ends, and its foot fades out over the piece before it, so that no seam shows */
function scene(l, X) {
  const top = -JOIN, h = LEG + 2 * JOIN, foot = LEG + JOIN, w = X.R - X.L + 4, k = Math.min(2.6, view.k * view.s), px = y => bend(l.kind, l.turn, LEG - y);
  return sheet(w, h, k, g => {
    g.translate(-X.L + 2, -top); g.imageSmoothingQuality = 'high'; const R = rng(l.n * 97 + 13), kind = PLACES[(l.n >> 1) % PLACES.length], sw = 630 / 2.625, sh = 725 / 2.625;
    for (let i = Math.floor(X.L / sw) - 1; i * sw < X.R; i++) for (let j = -1; j * sh < foot; j++) { g.save(); g.translate(i * sw + (i & 1 ? sw : 0), j * sh + (j & 1 ? sh : 0)); g.scale(i & 1 ? -1 : 1, j & 1 ? -1 : 1); g.drawImage(A.sand, 0, 0, sw + .4, sh + .4); g.restore(); }
    if (kind.wash) { g.fillStyle = kind.wash; g.fillRect(X.L - 2, top, w, h); }
    /* the road: one ribbon, laid with the painted cloth */
    const L = []; for (let y = foot + 40; y > top - 40; y -= 8) L.push([px(y), y]); const way = () => { g.beginPath(); L.forEach(p => g.lineTo(...p)); }, lay = (n, c) => { way(); g.lineWidth = n; g.strokeStyle = c; g.stroke(); }; g.lineJoin = 'round'; g.lineCap = 'butt';
    lay(HALF * 2 + 26, 'rgba(120,78,44,.16)'); lay(HALF * 2 + 15, '#dcb27a'); lay(HALF * 2 + 4.4, fade(INK, .85));
    const cloth = g.createPattern(A.road, 'repeat'); cloth.setTransform(new DOMMatrix().scale(.3)); lay(HALF * 2, cloth); lay(HALF * 2, 'rgba(206,168,124,.2)');
    for (const s of [-1, 1]) { g.save(); way(); g.restore(); for (const [d, n, c] of [[.5, 15, 'rgba(40,26,20,.13)'], [.9, 3, 'rgba(250,232,196,.5)']]) { g.beginPath(); L.forEach(([x, y], i) => { const [a, b] = [L[Math.max(0, i - 1)], L[Math.min(L.length - 1, i + 1)]], r = Math.hypot(b[0] - a[0], b[1] - a[1]); g.lineTo(x - (b[1] - a[1]) / r * HALF * d * s, y + (b[0] - a[0]) / r * HALF * d * s); }); g.lineWidth = n; g.strokeStyle = c; g.stroke(); } }
    for (let n = -1, step = LEG / 14, y; (y = (n + .5) * step) < foot + 20; n++) { g.save(); g.translate(px(y), y); g.rotate(-Math.atan((px(y + 14) - px(y - 14)) / 28)); g.drawImage(A.line, 8, 4, 57, 303, -3.6, -17, 7.2, 34); g.restore(); }
    /* grass on both edges */
    const paint = (n, x, y, s, turn = 0) => { const i = A[n], r = i.height / i.width; g.save(); g.translate(x, y); if (turn) g.rotate(turn); g.drawImage(i, -s / 2, -s * r / 2, s, s * r); g.restore(); };
    for (let y = top; y < foot; y += 26 + R() * 40) for (const s of [-1, 1]) if (R() < .62) paint(EDGE[R() * 4 | 0], px(y) + s * (HALF + 13 + R() * 9), y, 30 + R() * 20);
    /* the rest finds its own room: off the road, clear of each other. The wide sides of a tablet get their share */
    const kept = [], more = Math.max(1, (X.R - X.L) / 430);
    for (const [names, n, a, b, room] of kind.set) for (let i = 0, tries = 0; i < n * more && tries < 400; tries++) { const s = a + R() * (b - a), r = s * room, x = X.L + 6 + R() * (X.R - X.L - 12), y = JOIN + r + R() * (LEG - 2 * JOIN - 2 * r); if ([-r, -r / 2, 0, r / 2, r].some(d => Math.abs(x - px(y + d)) < HALF + 14 + r) || kept.some(q => Math.hypot(q[0] - x, q[1] - y) < q[2] + r + 5)) continue; kept.push([x, y, r, names[R() * names.length | 0], s]); i++; }
    kept.sort((p, q) => p[1] - q[1]); for (const [x, y, r, n, s] of kept) { const flat = n.startsWith('block'); shade(g, x + (flat ? 5 : 6), y + (n === 'palm' ? 9 : flat ? 7 : s * .3), flat ? s * .56 : s * .46, flat ? s * .56 : n === 'palm' ? s * .42 : s * .16, .34); paint(n, x, y, s, n === 'palm' ? R() * TAU : 0); }
    g.globalCompositeOperation = 'destination-out'; const f = g.createLinearGradient(0, foot - 2 * JOIN, 0, foot); f.addColorStop(0, 'rgba(0,0,0,0)'); f.addColorStop(1, '#000'); g.fillStyle = f; g.fillRect(X.L - 2, foot - 2 * JOIN, w, 2 * JOIN + 1); g.globalCompositeOperation = 'source-over';
  });
}
const plate = q => pic(`dp${q.k}${q.c}`, 74, 74, g => { g.imageSmoothingQuality = 'high'; g.drawImage(A.plate, 10, 6, 300, 309, -36, -37, 72, 74); shape(g, q.k, 0, 0, 17.5, PAINTS[q.c], 2.4); }, 1);
const body = () => pic('car top', 60, 118, g => { g.imageSmoothingQuality = 'high'; g.drawImage(A.car, -28.5, -57, 57, 114); }, 1);
export default (api, W) => {
  const { bits } = api, made = new Map(); let puffs = [], puffed = 0, size = '';
  const X = () => ({ L: view.L, R: view.R, T: view.T, B: view.B });
  const get = i => { let c = made.get(i); if (!c) { c = scene(W.leg(i), X()); made.set(i, c); } return c; };
  /** where the piece's head stands on the screen */
  const head = i => W.d + W.y - (i + 1) * LEG;
  function land(g) { const a = Math.max(0, Math.floor((W.d + W.y - view.B) / LEG)), b = Math.floor((W.d + W.y - view.T + JOIN) / LEG); for (let i = a; i <= b; i++) g.drawImage(get(i), view.L - 2, head(i) - JOIN, view.R - view.L + 4, LEG + 2 * JOIN); if (head(b) > view.T - 500) get(b + 1); for (const i of made.keys()) if (i < a) made.delete(i); }
  function car(g, now, a) {
    const calm = api.calm; g.save(); if (a < 1) g.globalAlpha = a; g.translate(W.car, W.y); g.rotate(W.lean + (W.out && !calm ? Math.sin(now / 28) * .025 : 0)); shade(g, 4, 6, 31, 55, .42); put(g, body(), 0, 0); g.restore();
  }
  function lamps(g) { g.save(); g.globalCompositeOperation = 'lighter'; g.translate(W.car, W.y); g.rotate(W.lean); for (const s of [-1, 1]) { for (let i = 0; i < 9; i++) glow(g, s * (17 + i * 2.6), -62 - i * 17, 19 + i * 5, '#ffdc9c', .3 * (1 - i / 9.5)); glow(g, s * 20, 42, 12, '#ff5a36', .55); } g.restore(); }
  return {
    fit() { const at = [view.w, view.h, view.k].join(); if (at !== size) { size = at; made.clear(); } body(); },
    on: {
      dust({ car, y, d }) { const now = performance.now(); if (api.calm || now - puffed < 65) return; puffed = now; const r = Math.random; puffs.push({ n: DUST[r() * 3 | 0], x: car + (r() < .5 ? -1 : 1) * (18 + r() * 8), y: y + 44, d, vx: (r() - .5) * 40, vy: 6 + r() * 14, k: 20 + r() * 12, t: 0 }); },
      spark({ X, Y }) { bits.add(X, Y, 14, { v: 110, r: 3, star: 1, life: .8, col: ['#ffe28a', '#fff'] }); }
    },
    back() {},
    draw(g, _, now, dt) {
      land(g);
      const signs = W.signs, up = q => Math.min(1, (q.t - .12) * 14, (1.02 - q.t) * 12);
      for (const q of signs) if (!q.hit) { const a = Math.max(0, up(q)); g.globalAlpha = a; shade(g, q.x + 4, W.yOf(q) + 36, 15, 5, .5); g.drawImage(A.post, 5, 6, 57, 361, q.x - 3.4, W.yOf(q) + 4, 6.8, 34); g.globalAlpha = 1; }
      car(g, now, 1); puffs = puffs.filter(p => (p.t += (api.paused ? 0 : dt) / .62) < 1); for (const p of puffs) { const i = A[p.n], s = p.k * (.7 + p.t); g.globalAlpha = Math.min(1, (1 - p.t) * 1.5); g.drawImage(i, p.x + p.vx * p.t - s / 2, p.y + W.d - p.d + p.vy * p.t - s * i.height / i.width / 2, s, s * i.height / i.width); } g.globalAlpha = 1;
      if (api.night) { g.globalCompositeOperation = 'multiply'; g.fillStyle = '#6870b4'; g.fillRect(view.L - 2, view.T - 2, view.R - view.L + 4, view.B - view.T + 4); g.globalCompositeOperation = 'source-over'; lamps(g); } bits.draw(g, dt);
      /* the signs come last, by day and by night: nothing ever stands before one of them */
      for (const q of signs) if (!q.hit) { const a = Math.max(0, up(q)); put(g, plate(q), q.x, W.yOf(q), .86 * (.6 + .4 * a), 0, a); }
      board(g, 215, 172, 256, 76, '#2f6f7a'); text(g, api.word('find'), 318, 172, 21, '#fff6dc', { al: 'right', edge: 3 }); put(g, plate(W.goal), 135, 172, .92 + W.target * .25);
    }
  };
};
