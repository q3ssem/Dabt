// The watchful driver: one thumb steers along a winding road, the eyes hunt for one sign among many.
// The painted look of R23: a living picture in layers. It reads the rules and changes nothing in them.
// Everything is painted once into kept sheets when the round opens; a frame only lays them down.
import { put, text, place, pic, shape, PAINTS } from '../../engines/paint/1/play.js';
import { view } from '../../engines/paint/1/core.js';
import { line, fade, INK, shade, glow, sheet, rng } from '../../engines/paint/1/kit.js';
import { sky } from '../../engines/paint/1/scene.js';
import { art, board } from '../../engines/hand/1.js';
import { H, NEAR, CAR, t2y } from './rules.js';
/* the side of the road: how wide it stands where k is 1, the box of its picture, and the pixel its foot stands on */
const OFTEN = { palm_1: [140, [5, 19, 331, 511], 169], palm_2: [140, [5, 152, 331, 511], 44], palm_3: [140, [5, 103, 331, 511], 150], tree_1: [150, [5, 13, 379, 368], 180], tree_2: [140, [5, 68, 377, 368], 150], bush_1: [72, [6, 10, 187, 150], 97], bush_2: [70, [10, 6, 182, 151], 97], bush_3: [74, [5, 7, 186, 150], 97], rock_1: [70, [6, 40, 211, 150], 108], rock_2: [76, [10, 6, 205, 148], 108], rock_3: [72, [6, 66, 208, 151], 108] };
const SELDOM = { wall: [150, [49, 6, 406, 223], 227], well: [84, [5, 63, 247, 271], 126], stall: [138, [5, 43, 378, 355], 190], camel: [122, [39, 6, 333, 332], 170], goats: [116, [9, 6, 303, 175], 156], tent: [172, [5, 112, 415, 284], 205], pump: [46, [29, 6, 163, 355], 108], lamp: [38, [26, 6, 94, 451], 60] };
const VERGE = { edge_1: [88, [4, 21, 248, 99], 126], edge_2: [88, [4, 32, 247, 88], 126], edge_3: [88, [4, 19, 248, 101], 126], edge_4: [88, [3, 20, 248, 100], 126] };
const POST = { post: [13.3, [5, 6, 62, 367], 30] }, PUFF = { dust_1: [44, [23, 45, 159, 108], 91], dust_2: [50, [13, 58, 165, 91], 89], dust_3: [48, [18, 31, 167, 104], 92] };
const STRIPS = { far: [205, .05], mid: [208, .11], near: [252, .2] }; // top, and how much of the bend it answers
const A = await art('bg', 'road', 'line', 'car', 'car_lit', 'car_right', 'car_right_lit', 'luggage', 'plate', ...Object.keys(STRIPS), ...[OFTEN, SELDOM, VERGE, POST, PUFF].flatMap(Object.keys));
/* the two ends of a strip hold half-clear towers and peaks where it was joined: they stay out, and it goes on as in a mirror */
const PX = 2.625, SKYLINE = -280, END = 220, GROUND = 888 / PX, PASS = .62 * 1.16, DASHES = 13 / 1.16; // the ground passes PASS of the road's length for each step of s
const CPX = 576 / 118, FOOT = 547; // the car: pixels to a point, and the row its wheels stand on
const WINDOWS = [[1285, 80], [1368, 77], [1206, 103], [805, 118], [835, 128], [860, 128], [1415, 140]];
const u2t = u => u ** 1.15, t2u = t => t ** (1 / 1.15), depth = t => .22 + .95 * t ** 1.75, paintOn = (w, h, k, f) => sheet(w, h, k, g => { g.imageSmoothingQuality = 'high'; f(g); });

/* ---------- the road's cloth: calmed, with its worn tracks and its line, in four sizes so that the far end stays quiet ---------- */
const TILE = 1024, LAP = TILE / 4 * DASHES, SPARE = 320;
const cloth = () => { const full = paintOn(TILE, TILE + SPARE, 1, g => { for (const y of [0, TILE]) g.drawImage(A.road, 0, y, TILE, TILE); g.fillStyle = 'rgba(206,168,124,.2)'; g.fillRect(0, 0, TILE, TILE + SPARE); for (const x of [-.52, .5]) { const l = g.createLinearGradient(TILE * (.5 + x / 2 - .08), 0, TILE * (.5 + x / 2 + .08), 0); l.addColorStop(0, 'rgba(40,26,20,0)'); l.addColorStop(.5, 'rgba(40,26,20,.17)'); l.addColorStop(1, 'rgba(40,26,20,0)'); g.fillStyle = l; g.fillRect(0, 0, TILE, TILE + SPARE); } for (let i = 0; i * 256 < TILE + SPARE; i++) { g.save(); g.translate(TILE / 2, i * 256 + 80); g.scale(i & 1 ? -1 : 1, i & 2 ? -1 : 1); g.drawImage(A.line, 8, 4, 57, 303, -15, -72, 30, 144); g.restore(); } }); const all = [full]; for (let i = 1; i < 5; i++) all.push(paintOn(TILE >> i, TILE + SPARE >> i, 1, g => g.drawImage(all[i - 1], 0, 0, TILE >> i, TILE + SPARE >> i))); return all; };
/* the three far strips, a little paler the farther they stand, and the lit windows of the town for the night */
const strip = (n, pale) => paintOn(2400, A[n].height, 1, g => { g.drawImage(A[n], 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(250,226,190,${pale})`; g.fillRect(0, 0, 2400, 400); });
const once = f => { let v; return () => v ||= f(); }, CLOTH = once(cloth), FAR = once(() => ({ far: strip('far', .2), mid: strip('mid', .07), near: strip('near', 0) }));
const LIGHTS = once(() => paintOn(2400, 296, .5, g => { for (const [x, y] of WINDOWS) { glow(g, x, y, 34, '#ffb04e', .5); g.fillStyle = 'rgba(255,196,104,.8)'; g.beginPath(); g.roundRect(x - 5, y - 9, 10, 18, [5, 5, 1, 1]); g.fill(); } }));
const spot = (c, a) => once(() => paintOn(96, 96, 1, g => c ? glow(g, 48, 48, 48, c, a) : shade(g, 48, 48, 48, 48, 1))), DARK = spot(), WARM = spot('#ffcf86', .8), RED = spot('#ff5a36', .8);
/* two soft beams that widen as they leave the car */
const BEAM = once(() => paintOn(240, 260, 1, g => { g.globalCompositeOperation = 'lighter'; for (const x of [-1, 1]) for (let i = 0; i < 26; i++) { const q = i / 25, y = 236 - q * 200, r = 24 + q * 34; g.save(); g.translate(120 + x * (30 + q * 16), y); g.scale(1, .62); glow(g, 0, 0, r, '#ffdc9c', .11 * (1 - q) ** 1.2 + .01); g.restore(); } }));

/* ---------- kept pictures of all that stands on the ground, whole and small, for the size of this screen ---------- */
let kept = {}, keptAt = '';
const stand = (n, [w, [x0, y0, x1, y1], foot]) => { const a = x0 - 3, b = y0 - 3, pw = x1 - x0 + 6, ph = y1 - y0 + 6, h = w * ph / pw, k = Math.min(3, view.k * view.s * 1.17, pw / w), make = q => paintOn(w, h, k * q, g => g.drawImage(A[n], a, b, pw, ph, 0, 0, w, h)); return kept[n] = { w, h, x: (foot - a) * w / pw, y: h - 3 * w / pw, big: make(1), small: make(.42) }; };
const plate = q => pic(`dp${q.k}${q.c}`, 74, 74, g => { g.drawImage(A.plate, 10, 6, 300, 309, -36, -37, 72, 74); shape(g, q.k, 0, 0, 17.5, PAINTS[q.c], 2.4); }, 1), body = n => pic('car ' + n, 640 / CPX, 573 / CPX, g => { g.imageSmoothingQuality = 'high'; g.drawImage(A[n], -320 / CPX, -286.5 / CPX, 640 / CPX, 573 / CPX); }, 1), bags = () => pic('bags', 413 / CPX, 200 / CPX, g => { g.imageSmoothingQuality = 'high'; g.drawImage(A.luggage, -206.5 / CPX, -100 / CPX, 413 / CPX, 200 / CPX); }, 1);
const SIGNS = ['circle', 'square', 'tri', 'star', 'moon', 'drop', 'cross', 'hex'];
function ready() { const at = [view.w, view.h, view.k].join(); if (at === keptAt) return; keptAt = at; kept = {}; for (const l of [OFTEN, SELDOM, VERGE, POST, PUFF]) for (const n in l) stand(n, l[n]); for (const n of ['car', 'car_lit', 'car_right', 'car_right_lit']) body(n); bags(); for (const k of SIGNS) for (let c = 0; c < PAINTS.length; c++) plate({ k, c }); CLOTH(); FAR(); LIGHTS(); DARK(); WARM(); RED(); BEAM(); }
const set = (g, n, x, y, k, a = 1) => { const s = kept[n]; if (a < 1) g.globalAlpha = a; g.drawImage(k < .42 ? s.small : s.big, x - s.x * k, y - s.y * k, s.w * k, s.h * k); if (a < 1) g.globalAlpha = 1; };
const dark = (g, x, y, rx, ry, a) => { g.globalAlpha = a; g.drawImage(DARK(), x - rx, y - ry, rx * 2, ry * 2); g.globalAlpha = 1; };
/** the painted ground from the skyline down: beyond its edges it goes on as in a mirror */
function ground(g, X) { const w = 1400 / PX, h = 1558 / PX, x0 = -135.63 / PX; for (let i = Math.floor((X.L - x0) / w); x0 + i * w < X.R; i++) for (let j = 0; GROUND + j * h < X.B; j++) { g.save(); g.translate(x0 + i * w + (i & 1 ? w : 0), GROUND + (j + (j & 1)) * h); g.scale(i & 1 ? -1 : 1, j & 1 ? -1 : 1); g.drawImage(A.bg, 0, 0, w + .4, h + .4); g.restore(); } }

export default (api, W) => {
  const { bits, run } = api, P = place((g, X) => { sky(g, X, H + 4, { sun: [330, 215, 28] }); ground(g, X); }, { lamps: () => [[215, 610, 230, .62], [215, 800, 200, .4]], glowUp: false });
  /* the drawing has its own dice, so the signs of the round come as they always came */
  const R = rng(performance.now() * 10 | 0), KIND = new WeakMap(), often = Object.keys(OFTEN), seldom = Object.keys(SELDOM); let rare = '', last = '';
  const kind = q => { let n = KIND.get(q); if (n) return n; const from = R() < .34 && !W.trees.some(o => KIND.get(o) in SELDOM) ? seldom : often; do n = from[R() * from.length | 0]; while (n === rare || n === last); if (from === seldom) rare = n; last = n; KIND.set(q, n); return n; };
  /* the way ahead bends: the strips slide the other way */
  const bend = () => W.road(W.tc)[0] - W.road(.28)[0]; let slide = bend(), turn = 0, was = 0, blend = 1, tilt = 0, lag = W.car, puffs = [], puffed = 0, haze = null;
  const strips = g => { const S = FAR(), w = (2400 - 2 * END) / PX; for (const n in STRIPS) { const [y, k] = STRIPS[n], h = S[n].height, x0 = SKYLINE + END / PX + (api.calm ? 0 : slide * k); for (let i = Math.floor((view.L - x0) / w); x0 + i * w < view.R; i++) { g.save(); g.translate(x0 + (i + (i & 1)) * w, y); g.scale(i & 1 ? -1 : 1, 1); g.drawImage(S[n], END, 0, 2400 - 2 * END, h, 0, 0, w + .3, h / PX); g.restore(); } } };
  function road(g) {
    const N = 44, L = [], Q = []; for (let i = 0; i <= N; i++) { const t = i / N * 1.25, [x, w] = W.road(t), y = t2y(t); L.push([x - w, y]); Q.push([x + w, y]); }
    const path = e => { g.beginPath(); L.forEach((p, i) => g.lineTo(p[0] - e * (.12 + .88 * (i / N) ** 1.75), p[1])); for (let i = N; i >= 0; i--) g.lineTo(Q[i][0] + e * (.12 + .88 * (i / N) ** 1.75), Q[i][1]); g.closePath(); };
    path(7); g.fillStyle = '#d3a56a'; g.fill(); path(0); g.fillStyle = '#6d6054'; g.fill();
    /* laid row by row: every row is as wide as the road there, so the cloth bends with it and passes under the car at the pace of the line */
    const C = CLOTH(), px = view.k * view.s, end = Math.min(view.B, t2y(1.25)); for (let y = H; y < end; y += 2.5) { const t = ((y + 1.25 - H) / (NEAR - H)) ** (1 / 1.75), [x, w] = W.road(t), u0 = t2u(((y - H) / (NEAR - H)) ** (1 / 1.75)), u1 = t2u(((y + 2.5 - H) / (NEAR - H)) ** (1 / 1.75)), z = Math.min(4, Math.max(0, Math.round(Math.log2(TILE / (2 * w * px))))), v = (((u0 - PASS * W.s) * LAP) % TILE + TILE) % TILE; g.drawImage(C[z], 0, v / 2 ** z, TILE >> z, Math.min(SPARE - 2, (u1 - u0) * LAP) / 2 ** z, x - w, y, w * 2, 2.9); }
    if (!haze) { haze = g.createLinearGradient(0, H, 0, 700); haze.addColorStop(0, 'rgba(255,226,186,.42)'); haze.addColorStop(.45, 'rgba(255,226,186,.14)'); haze.addColorStop(1, 'rgba(255,226,186,0)'); } path(0); g.fillStyle = haze; g.fill(); line(g, 1.8, fade(INK, .55));
    /* grass and stones on both edges, fast to the ground */
    const gap = .05, p = W.s * PASS; for (let n = Math.ceil((p - 1.14) / gap); n * gap < p - .13; n++) for (const s of [-1, 1]) { const h = Math.imul(n * 2 + (s > 0), 0x9e3779b1) >>> 0, r = (h >>> 8 & 255) / 255; if ((h >>> 24) % 7 < 3) continue; const t = u2t(p - (n + (h >>> 4 & 15) / 20) * gap), [x, w] = W.road(t), k = depth(t); set(g, 'edge_' + (1 + (h >>> 18 & 3)), x + s * (w + (8 + r * 20) * k), t2y(t) + 6 * k, k * (.55 + r * .75), Math.min(1, Math.max(0, (t - .06) * 12))); }
  }
  function car(g, now, dt, out) {
    tilt += (W.lean - tilt) * Math.min(1, dt * 10); const calm = api.calm, night = api.night, to = turn ? tilt * turn < .005 ? 0 : turn : Math.abs(tilt) > .0105 ? Math.sign(tilt) : 0; if (to !== turn && blend >= 1) { was = turn; turn = to; blend = 0; } blend = Math.min(1, blend + dt / .12);
    lag += (W.car - lag) * Math.min(1, dt * 11); const drag = calm ? 0 : Math.max(-2, Math.min(2, (lag - W.car) * .16)), hop = calm ? 0 : Math.sin(now / 95 + 1) * .55;
    const one = (d, a) => { if (a <= 0) return; g.save(); if (a < 1) g.globalAlpha = a; if (d < 0) g.scale(-1, 1); put(g, body((d ? 'car_right' : 'car') + (night ? '_lit' : '')), 0, (286.5 - FOOT) / CPX); put(g, bags(), ((d ? 334 : 320) - 320) / CPX + drag * (d < 0 ? -1 : 1), (62 - 90 - FOOT) / CPX + hop); g.restore(); };
    g.save(); g.translate(W.car, CAR + (calm ? 0 : Math.sin(now / 60) * .7)); dark(g, 0, -3, 74, 15, .62); g.rotate(W.lean + (out && !calm ? Math.sin(now / 28) * .02 : 0)); if (blend < 1) one(was, Math.min(1, 2 - 2 * blend)); one(turn, Math.min(1, 2 * blend)); g.restore();
  }
  function lamps(g) { /* the night's own lights, laid over the dusk */
    g.globalCompositeOperation = 'lighter'; const w = 2400 / PX, x = SKYLINE + (api.calm ? 0 : slide * STRIPS.mid[1]); g.globalAlpha = .8; g.drawImage(LIGHTS(), x, STRIPS.mid[0], w, 296 / PX);
    const [ax] = W.road(W.tc - .3), y1 = CAR - 300, lean = (ax - W.car) / 260; g.save(); g.transform(1, 0, -lean, 1, W.car, CAR - 78); g.globalAlpha = .75; g.drawImage(BEAM(), -120, y1 - CAR + 78 + 20, 240, 240); g.restore();
    const eye = turn ? [[81, 360], [483, 362]] : [[97, 343], [546, 345]]; g.globalAlpha = .7; for (const [a, b] of eye) g.drawImage(RED(), W.car + (a - 320) * (turn < 0 ? -1 : 1) / CPX - 17, CAR + (b - FOOT) / CPX - 17, 34, 34);
    for (const q of W.trees) if (KIND.get(q) === 'lamp' && q.t < 1.12) { const [x, y, k] = W.where(q), r = 62 * k; g.globalAlpha = .9; g.drawImage(WARM(), x - r, y - 209 * k - r, r * 2, r * 2); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  return {
    fit: ready,
    on: {
      dust({ car }) { const now = performance.now(); if (api.calm || now - puffed < 65) return; puffed = now; puffs.push({ n: 'dust_' + (1 + (R() * 3 | 0)), x: car + (R() < .5 ? -1 : 1) * (38 + R() * 14), y: CAR + 3, vx: (R() - .5) * 50, vy: 14 + R() * 20, k: .95 + R() * .45, t: 0 }); },
      spark({ X, Y, k }) { bits.add(X, Y - 82 * k, 14, { v: 110, r: 3, star: 1, life: .8, col: ['#ffe28a', '#fff'] }); }
    },
    back(g) { P.back(g); },
    draw(g, _, now, dt) {
      const stop = api.paused, [cx, w] = W.road(W.tc), out = Math.abs(W.car - cx) > w - 26 && !run.over && !stop; slide += (bend() - slide) * Math.min(1, dt * 5);
      strips(g); road(g);
      const signs = W.signs.filter(q => q.t <= 1.12).sort((a, b) => a.t - b.t), seen = q => Math.min(1, (q.t - .1) * 9);
      for (const q of [...W.trees.map(o => ({ t: o.t, tree: o })), ...signs].sort((a, b) => a.t - b.t)) { if (q.t > 1.12) continue; const [x, y, k] = W.where(q.tree || q); if (q.tree) { const n = kind(q.tree), s = kept[n], a = Math.min(1, (q.t - .04) * 14); dark(g, x + 3 * k, y - k, Math.min(s.w * .55, 62) * k, 9 * k, .42 * a); set(g, n, x, y, k, a); } else { dark(g, x + 2 * k, y, 15 * k, 5 * k, .4 * seen(q)); set(g, 'post', x, y + 5 * k, k, seen(q)); } }
      car(g, now, dt, out);
      puffs = puffs.filter(p => (p.t += (stop ? 0 : dt) / .62) < 1); for (const p of puffs) set(g, p.n, p.x + p.vx * p.t, p.y + p.vy * p.t, p.k * (.55 + p.t * .9), Math.min(1, (1 - p.t) * 1.6));
      P.light(g, now); if (api.night) lamps(g); bits.draw(g, dt);
      /* the signs come last, by day and by night: nothing ever stands before one of them */
      for (const q of signs) if (!q.hit) { const [x, y, k] = W.where(q); put(g, plate(q), x, y - 82 * k, k, 0, seen(q)); }
      board(g, 215, 172, 256, 76, '#2f6f7a'); text(g, api.word('find'), 318, 172, 21, '#fff6dc', { al: 'right', edge: 3 }); put(g, plate(W.goal), 135, 172, .92 + W.target * .25);
    }
  };
};
