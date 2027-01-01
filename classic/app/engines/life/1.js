// Quiet life round the streets: a cat that sleeps, a cloth in the wind, a boat on its rope, a dove that sits on a roof and now and then flies over to another roof of its own block; and once in a while a flock that crosses the sky. Never more than three in sight, never over a street.
// The crossing (both modes) and the taxi share it. With less motion asked for, everything lies still. Also here: the car that belongs to a place, and the officer.
import MAP from './1/extra.js'; import { WHO, FOLK, TOWNS } from './1/folk.js'; import { art, tint } from '../ink/2.js'; import { gone } from '../lab/4/art.js';
let wait = null; gone.add(() => { wait = null; });
const cells = (file, name, cols, n, s) => new Promise((ok, no) => { const i = new Image(); i.onload = () => { for (let k = 0; k < n; k++) { const c = document.createElement('canvas'); c.width = c.height = s; c.getContext('2d').drawImage(i, k % cols * s, Math.floor(k / cols) * s, s, s, 0, 0, s, s); art[name + k] = c; } ok(); }; i.onerror = () => no(Error(file)); i.src = new URL(`./1/${file}.webp`, import.meta.url).href; });
export const load = () => wait ||= Promise.all([cells('folk', 'folk', 8, 64, 128), cells('birds', 'bird', 4, 16, 104), extra()]).catch(e => { wait = null; throw e; });
const extra = () => new Promise((ok, no) => { const i = new Image(); i.onload = () => { for (const [n, [x, y, w, h]] of Object.entries(MAP)) { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(i, x, y, w, h, 0, 0, w, h); art[n] = c; } ok(); }; i.onerror = () => no(Error('extra')); i.src = new URL('./1/extra.webp', import.meta.url).href; });
// kind, x, y, and for a dove the half width and half height of its round; for the others how they are turned. In units of the picture, 430 wide
export const CROSS = {
  1: [['cat', 347, 76, .3], ['awning', 316, 40, 0], ['dove', 330, 500, 42, 84]],
  2: [['cat', 75, 425, -.4], ['boat', 384, 608, -.12, 0], ['dove', 88, 150, 40, 72]],
  3: [['cat', 345, 48, .2], ['boat', 325, 425, .5, 1], ['dove', 88, 150, 40, 72]], // the oasis will be painted anew: look at these three again then
  4: [['cat', 128, 206, .5], ['awning', 38, 612, 0], ['dove', 340, 140, 42, 62]],
  5: [['cat', 95, 131, 0], ['dove', 335, 145, 42, 62]],
  6: [['cat', 133, 222, 1.2], ['dove', 90, 500, 40, 72]],
  // the Ramadan places
  r1: [['cat', 105, 428, .3], ['dove', 345, 130, 40, 60]], r2: [['cat', 300, 470, -.3], ['dove', 110, 130, 36, 50]], r3: [['cat', 395, 200, .4], ['dove', 74, 150, 50, 62]], r4: [['cat', 310, 590, .2], ['dove', 110, 430, 34, 60]], r5: [['cat', 100, 560, -.2], ['dove', 330, 130, 40, 60]],
  // two crossings: by the river, and the gold market
  t1: [['cat', 296, 336, .3], ['dove', 336, 300, 32, 46]], t2: [['cat', 302, 90, .2], ['dove', 100, 300, 34, 46]],
};
export const TALL = {
  port: [['boat', 27, 300, .05, 0], ['cat', 245, 190, .3], ['dove', 245, 330, 64, 30], ['boat', 24, 905, -.05, 2], ['dove', 225, 890, 50, 60], ['cat', 225, 1880, -.4], ['dove', 300, 1720, 40, 40]],
  works: [['cat', 270, 400, .4], ['dove', 205, 400, 66, 50], ['cat', 190, 1298, 1.57], ['dove', 220, 1290, 70, 40], ['cat', 205, 1862, .2]],
  farms: [['cat', 268, 268, .2], ['dove', 262, 250, 40, 70], ['dove', 190, 1300, 50, 40], ['dove', 240, 1665, 26, 40]],
  woods: [['cat', 180, 240, .3], ['dove', 212, 230, 70, 46], ['boat', 250, 640, .7, 2], ['cat', 235, 1900, -.3], ['dove', 245, 1900, 50, 32]],
  towers: [['cat', 280, 232, .2], ['dove', 212, 245, 70, 50], ['cat', 212, 815, 0], ['dove', 212, 800, 66, 60], ['awning', 283, 1252, .27], ['dove', 200, 1440, 60, 60], ['dove', 212, 1930, 66, 50]],
  coast: [['boat', 400, 300, .1, 0], ['cat', 130, 215, .2], ['dove', 178, 282, 40, 52], ['boat', 400, 1480, -.1, 1], ['dove', 165, 870, 30, 70], ['cat', 228, 1950, .3], ['dove', 165, 1855, 30, 50]],
};
for (const k in FOLK) CROSS[k].folk = FOLK[k]; for (const k in TOWNS) TALL[k].folk = TOWNS[k];
const SIZE = { cat: [10, 12], awning: [46, 54], boat: [30.8, 35], dove: [15.5, 18.5], folk: [32, 38] }, INK = '20,12,8', Q = Math.PI / 2, ROUND = 19, FLY = 3.6, TAU = Math.PI * 2; // a dove has its wings as wide as a quarter of a car
const set = (g, n, x, y, w, r, far, night, a = .36) => { const i = art[n], h = w * i.height / i.width, put = (p, X, Y, al) => { g.save(); g.globalAlpha *= al; g.translate(X, Y); g.rotate(r); g.drawImage(p, -w / 2, -h / 2, w, h); g.restore(); }; put(tint(n, 1, INK), x + far * .6, y + far, a); put(night ? tint(n, .3, '16,20,66') : i, x, y, 1); };
/** one after another, slowly. now: milliseconds; still: nothing moves; big: the measure of the taxi; from, to: what is in sight */
const seen = (list, from, to) => list.filter(q => { const m = q[0] === 'dove' ? q[4] + 12 : 26; return q[2] + m > from && q[2] - m < to; }).slice(0, 3);
const flight = (q, t) => { const s = (t + q[1] * .13 + q[2] * .07) % ROUND; return s < FLY ? s / FLY : -1; }, trip = (q, t) => Math.floor((t + q[1] * .13 + q[2] * .07) / ROUND);
/** the eight pictures of a dove: 0 sits, 1 ducks, 2 wings up, 3 and 5 spread, 4 down, 6 glides, 7 comes down. It ducks, beats hard at the start, glides, beats again and sets its feet on the roof */
const wing = f => (f < .03 ? 1 : f < .46 || (f > .8 && f < .93) ? [2, 3, 4, 5][Math.floor(f * FLY / .06) % 4] : f >= .93 ? 7 : 6);
/** somebody who walks: where, which way, and the step. At each end they stand a little */
const stroll = (q, t) => { const [, x0, y0, x1, y1] = q, L = Math.hypot(x1 - x0, y1 - y0), go = L / 9, s = (t + x0 * .37) % (2 * go + 5), back = s > go + 2.5, u = back ? Math.min(1, (s - go - 2.5) / go) : Math.min(1, s / go), e = back ? 1 - u : u, on = u < 1; return { x: x0 + (x1 - x0) * e, y: y0 + (y1 - y0) * e, r: Math.atan2(y1 - y0, x1 - x0) + Q + (back ? Math.PI : 0), k: on ? Math.floor(t * 3.4) % 2 : 0, on }; };
const folk = (list, from, to) => (list.folk || []).filter(q => Math.min(q[2], q[4] ?? 1e9) - 24 < to && Math.max(q[2], q[4] ?? -1e9) + 24 > from);
function people(g, list, t, still, big, night, from, to) {
  const w = SIZE.folk[big]; for (const q of folk(list, from, to)) { const row = WHO[q[0]] * 4; if (q.length < 5) { const k = still ? 0 : Math.floor(t / (q[0] === 'elder' ? .9 : q[0] === 'kids' ? .5 : .34) + q[1]) % 4; set(g, 'folk' + (row + k), q[1], q[2], w, q[3], 1.8, night, .34); continue; }
    // the man sets the same foot before in all his pictures, so his other step is the picture turned over
    const s = still ? { x: q[1], y: q[2], r: Math.atan2(q[4] - q[2], q[3] - q[1]) + Q, k: 0 } : stroll(q, t), n = 'folk' + (row + (q[0] === 'man' ? 0 : s.on ? s.k : q[0] === 'porter' ? 3 : 0)); if (q[0] === 'man' && s.k) { g.save(); g.translate(s.x, s.y); g.rotate(s.r); g.scale(-1, 1); set(g, n, 0, 0, w, 0, 1.8, night, .34); g.restore(); } else set(g, n, s.x, s.y, w, s.r, 1.8, night, .34); }
}
export function draw(g, list, now, { night, still, big = 0, from = -1e9, to = 1e9 }) {
  if (!art.cat0) return; const t = still ? 0 : now / 1000; people(g, list, t, still, big, night, from, to);
  for (const q of seen(list, from, to)) { const [k, x, y, a, b] = q, w = SIZE[k][big];
    if (k === 'cat') set(g, 'cat' + Math.floor(t / .6) % 4, x, y, w, a, 1.2, night); else if (k === 'awning') set(g, 'awning' + Math.floor(t / .45) % 4, x, y, w, a, 4, night, .3);
    else if (k === 'boat') set(g, 'boat' + b, x + Math.sin(t * .6) * .9, y + Math.sin(t * .8 + 1) * 1.1, w, a + Math.sin(t * .7) * .045, 1.6, night, .3);
    else { // from one roof to the other in a bow, and the next time back. Up it goes steeply, its shadow parts from it, and it comes down slowly
      const f = night || still ? -1 : flight(q, t), n = trip(q, t), side = n & 1 ? 1 : -1, done = f < 0 ? 1 : f < .06 ? 0 : (v => v * v * (3 - 2 * v))((f - .06) / .94), at = e => [x + side * a * Math.sin(e * Math.PI), y - side * b * Math.cos(e * Math.PI)], [X, Y] = at(done), [X1, Y1] = at(Math.min(1, done + .02)), [X0, Y0] = at(Math.max(0, done - .02)), up = f < 0 ? 0 : Math.min(1, done * 3.4) * Math.min(1, (1 - done) * 2.4), u = up * up * (3 - 2 * up), turn = Math.atan2(Y1 - Y0, X1 - X0) + Q;
      set(g, 'bird' + (f < 0 ? 0 : wing(f)), X, Y - u * 7, w * (1 + u * .16), f < 0 ? side * 1.2 + n : turn, 1 + u * 15, night, .36 - u * .16); } }
}
/* the flock: small birds high over the roofs, from one side of the glass to the other, and gone. Where it enters is taken from what is in sight when it comes, so that it flies over the town and not with the glass */
const EVERY = 48, PASS = 7.5, FIRST = 11; let sky = null; const some = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }, when = now => { const t = now / 1000 - FIRST; return t < 0 ? [-1, t] : [Math.floor(t / EVERY), t % EVERY]; };
/** v: what is in sight, { x, y, w, h }, in the units of the pen. sea: gulls come, and elsewhere doves and sparrows by turns */
export function flock(g, now, v, { night, still, big = 0, sea = false }) {
  if (night || still || !art.cat0) return; const [n, t] = when(now); if (n < 0 || t > PASS) return; if (!sky || sky.n !== n) { if (t > 1.5) return; const d = some(n) < .5 ? 1 : -1, a = (some(n + .3) - .5) * .9, L = Math.hypot(v.w, v.h * .5) + 90, cx = v.x + v.w / 2, cy = v.y + v.h * (.3 + .4 * some(n + .6)); sky = { n, a: d > 0 ? a : Math.PI - a, x: cx - d * Math.cos(a) * L / 2, y: cy - Math.sin(a) * L / 2, L, m: 9 + Math.floor(some(n + .9) * 7) }; }
  const row = sea ? 8 : sky.n & 1 ? 12 : 2, w = SIZE.dove[big] * (sea ? 1.25 : 1), run = sky.L * t / PASS, c = Math.cos(sky.a), z = Math.sin(sky.a); for (let i = 0; i < sky.m; i++) { const r = Math.ceil(i / 2), e = i & 1 ? 1 : -1, A = run - r * w * 1.15 - some(i + n) * w * .9 + Math.sin(t * 1.3 + i) * 2.4, B = e * r * w * (.72 + .3 * some(i * 3 + n)) + Math.sin(t * .9 + i * 2.1) * 3.4 + Math.sin(t * .7) * 7, k = (t * 7.5 + i * 1.7) % 9; set(g, 'bird' + (row + (k < 6 ? Math.floor(k) % 4 : 1)), sky.x + c * A - z * B, sky.y + z * A + c * B, w * (.92 + .16 * some(i + .5)), sky.a + Q + Math.sin(t * .9 + i) * .07, 22, 0, .34); }
}
/** milliseconds until the flock comes, 0 while it is there */
export const sky_ = (now, { night, still }) => { if (night || still) return Infinity; const [n, t] = when(now); return n < 0 ? -t * 1000 : t <= PASS ? 0 : (EVERY - t) * 1000; };
/** how long the eye can wait for the next picture, in milliseconds: 0 while a dove is on its way, and nothing (Infinity) where all is still */
export function rest(list, now, { night, still, from = -1e9, to = 1e9 }) { if (still || !art.cat0) return Infinity; let m = Infinity; for (const q of folk(list, from, to)) m = Math.min(m, q.length > 4 ? 90 : 170); for (const q of seen(list, from, to)) m = Math.min(m, q[0] === 'boat' ? 110 : q[0] === 'dove' ? (night ? Infinity : flight(q, now / 1000) >= 0 ? 0 : 400) : 220); return m; }
/** wakes a page that draws only when something changes */
export function pulse(wake) { let h = 0; return ms => { if (ms === 0) return true; if (!h && ms < 1e9 && !document.hidden) h = setTimeout(() => { h = 0; wake(); }, ms); return false; }; }
/** the officer on his corner, turned to the crossing. pose: stand, raise, salute. w: as wide as his picture */
export const officer = (g, pose, x, y, w, night) => { if (art.o_stand) set(g, 'o_' + pose, x, y, w, Q * 2.5, 1.8, night, .4); };
/** the small bus of every other place is here the van that belongs to it: its picture's name */
export const van = place => 'v' + (typeof place === 'string' ? place.slice(1) : place || 1);
