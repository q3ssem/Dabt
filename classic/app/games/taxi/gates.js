// Where a street ends and goes nowhere, it ends at something: a barred quay at the port, a wooden gate at the farms and in the woods. They are there to be seen only; no rule knows of them.
import PLANS from './plans.js'; import { open, default as CITY } from './city.js'; import * as ink from '../../engines/ink/1.js';
const U = 430 / 1440, FAR = [33, 0, 26, 30];
const ends = new Map();
/** the blind ends of a town: where they are and which way the street looks there */
const blind = city => { let L = ends.get(city); if (L) return L; const Q = PLANS[city - 1], n = new Map(); for (const [a, b, l] of Q.E) for (const [p, s] of [[a, [l[0], l[1], l[2], l[3]]], [b, [l[l.length - 2], l[l.length - 1], l[l.length - 4], l[l.length - 3]]]]) (n.get(p) || n.set(p, []).get(p)).push(s); L = [...n].filter(([p, v]) => v.length === 1 && !open.has(CITY.base[city - 1] + p)).map(([, [[x, y, u, v]]]) => { const a = Math.atan2(y - v, x - u), d = FAR[city - 1] || 30; return [x * U + Math.cos(a) * d, y * U + Math.sin(a) * d, a]; }); ends.set(city, L); return L; };
const box = (x, y, w, h) => ink.box(x, y, w, h, 2);
/** a field gate of two leaves between two round posts. It stands across the street: its breadth is down the picture */
const gate = (w, dark) => ink.keep(`gate${w}${dark}`, 34, w + 26, g => {
  const c = dark ? '#7a4a28' : '#a86c3a', H = w / 2, rail = (P, seed, dir = 'v') => ink.wood(g, P, { c, dir, size: 6, seed, ink: 1.5 });
  for (const s of [-1, 1]) { const y = s < 0 ? -H : 1.5, l = H - 1.5; ink.pen(g, [[-4, y + 3], [5, y + l - 3]], { w: 3.4, c: '#6a3c1c', shut: false, seed: 5 + s }); rail(box(-7.5, y, 5, l), 3 + s); rail(box(3, y, 5, l), 7 + s); for (const k of [.06, .5, .9]) rail(box(-8, y + (l - 4) * k, 16.5, 4), 11 + s + k * 10, 'h'); }
  for (const s of [-1, 1]) { ink.soft(g, ink.oval(0, s * (H + 5), 7), { x: 1.5, y: 2.5, blur: 4 }); ink.wood(g, ink.oval(0, s * (H + 5), 7), { c: dark ? '#6b4022' : '#8f5a30', size: 20, seed: 21 + s, ink: 1.8 }); ink.nail(g, 0, s * (H + 5), 2.6, '#d9a441'); }
  ink.nail(g, -5, 0, 2.6, '#c9c2b4');
});
/** the end of a quay: a low wall in red and white, an iron bollard at each side, and a ring for the sea */
const quay = w => ink.keep(`quay${w}`, 40, w + 26, g => {
  const H = w / 2, n = 6, l = w / n; for (let i = 0; i < n; i++) ink.wash(g, box(-6, -H + i * l, 11, l), i & 1 ? '#f2e6cc' : '#c8432f', { ink: 1.5, seed: 30 + i, a: .25 });
  for (const s of [-1, 1]) { const P = ink.oval(0, s * (H + 4), 7.5); ink.soft(g, P, { x: 1.5, y: 2.5, blur: 4 }); ink.wash(g, P, '#4a4f5c', { ink: 1.8, seed: 41 + s, a: .3 }); ink.nail(g, 0, s * (H + 4), 3, '#f0b83a'); }
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.beginPath(); g.arc(0, 0, 8.2, a, a + Math.PI / 4); g.lineWidth = 5; g.strokeStyle = i & 1 ? '#fff3dc' : '#d8432f'; g.stroke(); } for (const r of [5.6, 10.8]) ink.pen(g, ink.oval(0, 0, r), { w: 1.4, seed: r });
});
/** from, to: what is in sight, in lines of the town */
export function gates(g, t, P0, night, from, to) { const w = Math.round(PLANS[t].w * U) + 4; for (const [x, y, a] of blind(t + 1)) { const Y = y + P0; if (Y < from - 50 || Y > to + 50) continue; const c = t === 0 ? quay(w) : gate(w, t === 3); g.save(); g.translate(2, 3.5); ink.set(g, shade(c), x, Y, { r: a, a: .36 }); g.restore(); ink.set(g, c, x, Y, { r: a }); if (night) { ink.set(g, shade(c, '16,20,66'), x, Y, { r: a, a: .26 }); for (const s of [-1, 1]) ink.glow(g, x - Math.sin(a) * s * (w / 2 + 5), Y + Math.cos(a) * s * (w / 2 + 5), 20, .5); } } }
const flat = new Map(), shade = (c, col = '30,14,6') => { const k = flat.get(c)?.[col]; if (k) return k; const o = document.createElement('canvas'); o.width = c.width; o.height = c.height; o.W = c.W; o.H = c.H; const q = o.getContext('2d'); q.drawImage(c, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = `rgb(${col})`; q.fillRect(0, 0, o.width, o.height); flat.set(c, { ...flat.get(c), [col]: o }); return o; };
