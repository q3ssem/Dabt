// Quiet life round the streets: a cat that sleeps, a cloth in the wind, a boat on its rope, a dove that sits and now and then flies one round over the roofs of its own block. Never more than three in sight, never over a street.
// The crossing (both modes) and the taxi share it. With less motion asked for, everything lies still. Also here: the car that belongs to a place, and the officer.
import MAP from './1/extra.js'; import { art, tint } from '../ink/2.js'; import { gone } from '../lab/4/art.js';
let wait = null; gone.add(() => { wait = null; });
export const load = () => wait ||= new Promise((ok, no) => { const i = new Image(); i.onload = () => { for (const [n, [x, y, w, h]] of Object.entries(MAP)) { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(i, x, y, w, h, 0, 0, w, h); art[n] = c; } ok(); }; i.onerror = () => { wait = null; no(Error('extra')); }; i.src = new URL('./1/extra.webp', import.meta.url).href; });
// kind, x, y, and for a dove the half width and half height of its round; for the others how they are turned. In units of the picture, 430 wide
export const CROSS = {
  1: [['cat', 347, 76, .3], ['awning', 316, 40, 0], ['dove', 330, 500, 42, 84]],
  2: [['cat', 75, 425, -.4], ['boat', 384, 608, -.12, 0], ['dove', 88, 150, 40, 72]],
  3: [['cat', 345, 48, .2], ['boat', 325, 425, .5, 1], ['dove', 88, 150, 40, 72]], // the oasis will be painted anew: look at these three again then
  4: [['cat', 128, 206, .5], ['awning', 38, 612, 0], ['dove', 340, 140, 42, 62]],
  5: [['cat', 95, 131, 0], ['dove', 335, 145, 42, 62]],
  6: [['cat', 133, 222, 1.2], ['dove', 90, 500, 40, 72]],
};
export const TALL = {
  port: [['boat', 27, 300, .05, 0], ['cat', 245, 190, .3], ['dove', 245, 330, 64, 30], ['boat', 24, 905, -.05, 2], ['dove', 225, 890, 50, 60], ['cat', 225, 1880, -.4], ['awning', 245, 1812, 0], ['dove', 300, 1720, 40, 40]],
  works: [['cat', 270, 400, .4], ['dove', 205, 400, 66, 50], ['cat', 190, 1298, 1.57], ['dove', 220, 1290, 70, 40], ['cat', 205, 1862, .2]],
  farms: [['cat', 268, 268, .2], ['dove', 262, 250, 40, 70], ['dove', 190, 1300, 50, 40], ['dove', 240, 1665, 26, 40]],
  woods: [['cat', 180, 240, .3], ['dove', 212, 230, 70, 46], ['boat', 250, 640, .7, 2], ['cat', 235, 1900, -.3], ['dove', 245, 1900, 50, 32]],
  towers: [['cat', 280, 232, .2], ['dove', 212, 245, 70, 50], ['cat', 212, 815, 0], ['dove', 212, 800, 66, 60], ['awning', 283, 1252, .27], ['dove', 200, 1440, 60, 60], ['dove', 212, 1930, 66, 50]],
  coast: [['boat', 400, 300, .1, 0], ['cat', 130, 215, .2], ['dove', 178, 282, 40, 52], ['boat', 400, 1480, -.1, 1], ['dove', 165, 870, 30, 70], ['cat', 228, 1950, .3], ['dove', 165, 1855, 30, 50]],
};
const SIZE = { cat: [17, 20], awning: [46, 54], boat: [30.8, 35], dove: [22, 26] }, INK = '20,12,8', Q = Math.PI / 2, ROUND = 26, FLY = 6.4, TAU = Math.PI * 2;
const set = (g, n, x, y, w, r, far, night, a = .36) => { const i = art[n], h = w * i.height / i.width, put = (p, X, Y, al) => { g.save(); g.globalAlpha *= al; g.translate(X, Y); g.rotate(r); g.drawImage(p, -w / 2, -h / 2, w, h); g.restore(); }; put(tint(n, 1, INK), x + far * .6, y + far, a); put(night ? tint(n, .3, '16,20,66') : i, x, y, 1); };
/** one after another, slowly. now: milliseconds; still: nothing moves; big: the measure of the taxi; from, to: what is in sight */
const seen = (list, from, to) => list.filter(q => { const m = q[0] === 'dove' ? q[4] + 12 : 26; return q[2] + m > from && q[2] - m < to; }).slice(0, 3);
const flight = (q, t) => { const s = (t + q[1] * .13 + q[2] * .07) % ROUND; return s < FLY ? s / FLY : -1; };
export function draw(g, list, now, { night, still, big = 0, from = -1e9, to = 1e9 }) {
  if (!art.cat0) return; const t = still ? 0 : now / 1000;
  for (const q of seen(list, from, to)) { const [k, x, y, a, b] = q, w = SIZE[k][big];
    if (k === 'cat') set(g, 'cat' + Math.floor(t / .6) % 4, x, y, w, a, 1.2, night); else if (k === 'awning') set(g, 'awning' + Math.floor(t / .45) % 4, x, y, w, a, 4, night, .3);
    else if (k === 'boat') set(g, 'boat' + b, x + Math.sin(t * .6) * .9, y + Math.sin(t * .8 + 1) * 1.1, w, a + Math.sin(t * .7) * .045, 1.6, night, .3);
    else { const f = night || still ? -1 : flight(q, t), e = f < 0 ? 0 : f * f * (3 - 2 * f), u = e * TAU, up = f < 0 ? 0 : Math.sin(Math.min(1, Math.min(f, 1 - f) * 5) * Q), X = x + Math.sin(u) * a, Y = y - Math.cos(u) * b, r = Math.atan2(Math.sin(u) * b, Math.cos(u) * a) + Q; set(g, 'dove' + (f < 0 ? 2 : [0, 1, 2, 3][Math.floor(f * FLY / .15) % 4]), X, Y, w * (1 + up * .12), r, 1 + up * 7, night, .36 - up * .14); } }
}
/** how long the eye can wait for the next picture, in milliseconds: 0 while a dove is on its way, and nothing (Infinity) where all is still */
export function rest(list, now, { night, still, from = -1e9, to = 1e9 }) { if (still || !art.cat0) return Infinity; let m = Infinity; for (const q of seen(list, from, to)) m = Math.min(m, q[0] === 'boat' ? 110 : q[0] === 'dove' ? (night ? Infinity : flight(q, now / 1000) >= 0 ? 0 : 400) : 220); return m; }
/** wakes a page that draws only when something changes */
export function pulse(wake) { let h = 0; return ms => { if (ms === 0) return true; if (!h && ms < 1e9 && !document.hidden) h = setTimeout(() => { h = 0; wake(); }, ms); return false; }; }
/** the officer on his corner, turned to the crossing. pose: stand, raise, salute. w: as wide as his picture */
export const officer = (g, pose, x, y, w, night) => { if (art.o_stand) set(g, 'o_' + pose, x, y, w, Q * 2.5, 1.8, night, .4); };
/** the small bus of every other place is here the van that belongs to it: its picture's name */
export const van = place => 'v' + (place || 1);
