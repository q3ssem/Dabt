// What is drawn upon the cars by code, in the hand of the cars: the arrow on the roof, and the line that hugs a car.
import { art, tint } from '../../engines/ink/2.js'; import { AHEAD, RIGHT, DIR } from './rush-sim.js';
const INK = '#2a1a12', Q = Math.PI / 2;
// the colours are those of the place: painted wood and enamel, not lamps
const PALE = '#fff3d6', FACE = { plain: null, still: null, go: '#4fa04a', no: '#c4412c', rush: '#f2b62e', turn: '#2c6d94', /* leaves by the other crossing */ far: '#8b2f86' };
/** an arrow that is painted with one stroke, for a car that looks up. t: 0 straight on, 1 to the right, -1 to the left */
function arrow(q, t, col, edge, k = 1, wide = 2.6) {
  q.save(); q.scale((t < 0 ? -1 : 1) * k, k); q.lineCap = q.lineJoin = 'round'; const stem = () => { q.beginPath(); if (t) { q.moveTo(-3.5, 5.6); q.lineTo(-3.5, .8); q.quadraticCurveTo(-3.5, -2.2, -.4, -2.2); q.lineTo(1.2, -2.2); } else { q.moveTo(0, 5.8); q.lineTo(0, -1); } }, head = () => { q.beginPath(); if (t) { q.moveTo(1, -6.6); q.quadraticCurveTo(4.6, -4.8, 6.9, -2.2); q.quadraticCurveTo(4.6, .4, 1, 2.2); } else { q.moveTo(-4.7, -.9); q.quadraticCurveTo(-2.6, -4.4, 0, -6.8); q.quadraticCurveTo(2.6, -4.4, 4.7, -.9); } q.closePath(); };
  if (edge) { q.strokeStyle = edge; q.lineWidth = 3.4 + wide; stem(); q.stroke(); q.lineWidth = wide + .2; head(); q.stroke(); } q.strokeStyle = q.fillStyle = col; q.lineWidth = 3.4; stem(); q.stroke(); q.lineWidth = .9; head(); q.fill(); q.stroke(); q.restore();
}
const made = new Map();
function sign(kind, t) {
  const id = kind + t; let c = made.get(id); if (c) return c; const col = FACE[kind]; c = document.createElement('canvas'); c.width = c.height = 144; const q = c.getContext('2d'); q.translate(72, 72); q.scale(6.4, 6.4);
  if (col) { arrow(q, t, PALE, INK, 1.12, 4.6); arrow(q, t, col, PALE, 1.12, 2); } else arrow(q, t, PALE, INK, 1.12); made.set(id, c); return c;
}
/** which way it goes, seen by the car that stands; once round the corner simply ahead */
const bend = c => (c.st !== 'in' && c.s > c.w.line + 46 ? null : c.b === AHEAD[c.a] ? 0 : c.b === RIGHT[c.a] ? 1 : -1);
export function mark(g, c, x, y, kind, r) { const t = bend(c), [dx, dy] = t === null ? DIR[c.b] : DIR[c.a].map(v => -v); stamp(g, x, y, Math.atan2(dy, dx), t || 0, kind, r); }
/** the arrow by itself. h: which way the car looks, t: which way it turns */
export function stamp(g, x, y, h, t, kind, r) { const d = r * 144 / 6.4 / 9.9 * 1.25; g.save(); g.translate(x, y); g.rotate(h + Q); g.drawImage(sign(kind, t), -d / 2, -d / 2, d, d); g.restore(); }
/** the shape of a painted car, a little wider than itself: a brush line that follows the body, with ink outside it */
export function hem(name, col) { const id = name + col; let c = made.get(id); if (c) return c; const i = art[name], P = 20; c = document.createElement('canvas'); c.width = i.width + P * 2; c.height = i.height + P * 2; const q = c.getContext('2d'); for (const [k, R] of [[INK, 11.5], [col, 8]]) { const p = tint(name, 1, [1, 3, 5].map(j => parseInt(k.slice(j, j + 2), 16)).join()); for (let j = 0; j < 28; j++) { const a = j / 28 * Math.PI * 2, r = R * (1 + .09 * Math.sin(j * 1.7)); q.drawImage(p, P + Math.cos(a) * r, P + Math.sin(a) * r); } } made.set(id, c); return c; }
/** short brush strokes behind a car in a hurry */
export function dashes(g, c, col, now, calm) { const back = (c.tail ? 42.5 : 0) + 21; g.save(); g.translate(c.x, c.y); g.rotate(c.h); for (const [i, e] of [-6.2, 0, 6.2].entries()) { const u = calm ? .4 : (now / 520 + i * .37) % 1, x = -back - u * 4, L = (i === 1 ? 11 : 8) * (1 - u * .45); for (const [w, k] of [[2.3, INK], [1.25, col]]) { g.globalAlpha = Math.min(1, (1 - u) * 2.4); g.beginPath(); g.moveTo(x + (w > 2 ? 1 : 0), e - w); g.quadraticCurveTo(x - L * .4, e - w * .8, x - L - (w > 2 ? 1.4 : 0), e); g.quadraticCurveTo(x - L * .4, e + w * .8, x + (w > 2 ? 1 : 0), e + w); g.closePath(); g.fillStyle = k; g.fill(); } } g.restore(); }
