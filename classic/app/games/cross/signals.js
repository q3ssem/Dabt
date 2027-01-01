// Gebti's signals (R71): on the kerb a lamp that is red, green or out; in the strip above the signal that burns, those to come and those that are spent.
import { art } from '../../engines/lab/4/art.js';
/** the height of the lamp on the kerb for its width */
export const TALL = 180 / 104;
export const load = () => art.lamp2 || new Promise((ok, no) => { const i = new Image(); i.onload = () => { const cut = (n, x, y, w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(i, x, y, w, h, 0, 0, w, h); art[n] = c; }; for (let k = 0; k < 3; k++) { cut('lamp' + k, k * 120 + 8, 0, 104, 180); cut('light' + k, k * 120 + 4, 184, 112, 112); } ok(); }; i.onerror = () => no(Error('signals')); i.src = 'art/signals.webp'; });
/** the lit lamp over the dark one that the still picture holds: 'go' green, anything else red */
export const lit = (g, kind, x, y, turn, w) => { const n = kind === 'go' ? 1 : 0, h = w * TALL, Y = h * (n ? .2 : -.2), c = n ? '96,255,90' : '255,84,52'; g.save(); g.translate(x, y); g.rotate(turn); const r = w * 1.15, q = g.createRadialGradient(0, Y, 0, 0, Y, r); q.addColorStop(0, `rgba(${c},.5)`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(-r, Y - r, r * 2, r * 2); g.drawImage(art['lamp' + n], -w / 2, -h / 2, w, h); g.restore(); };
