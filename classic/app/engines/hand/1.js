// hand/1: what the hand-painted games share: their pictures, a painted ground over the living sky, the wooden board and button, and red that takes any colour.
import { pic, put, text } from '../paint/1/play.js';
const load = src => { const i = new Image(); i.src = src; return i.decode().then(() => i); };
/** the pictures of a game, art/<name>.webp, and the shared board and button, before its first drawing */
export async function art(...names) { const o = {}, W = self.door.after(Promise.all([...names.map(async n => { o[n] = await load(self.door.url(`art/${n}.webp`)); }), ...['board', 'button'].map(async n => { UI[n] ||= await load(self.door.url(new URL(`./1/${n}.webp`, import.meta.url).href)); })])); await W; return o; }
const UI = {}, W = 1400 / 2.625, H = 2446 / 2.625, L = -135.63 / 2.625;
/** the painted ground on the 430 x 932 stage: beyond its edges it goes on as in a mirror */
export function ground(g, img, X) { for (let i = Math.floor((X.L - L) / W); L + i * W < X.R; i++) for (let j = 0; j * H < X.B; j++) { g.save(); g.translate(L + i * W + (i & 1 ? W : 0), j * H + (j & 1 ? H : 0)); g.scale(i & 1 ? -1 : 1, j & 1 ? -1 : 1); g.drawImage(img, 0, 0, W + .4, H + .4); g.restore(); } if (X.T < 0 && !X.sky) { g.save(); g.scale(1, -1); g.beginPath(); g.rect(X.L, 0, X.R - X.L, -X.T); g.clip(); for (let i = Math.floor((X.L - L) / W); L + i * W < X.R; i++) { g.save(); g.translate(L + i * W + (i & 1 ? W : 0), 0); g.scale(i & 1 ? -1 : 1, 1); g.drawImage(img, 0, 0, W + .4, H); g.restore(); } g.restore(); } }
const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
/** the red of a picture in another colour, its light and shade kept; all that is not red stays */
export function tint(img, c) { const q = document.createElement('canvas'); q.width = img.width; q.height = img.height; const g = q.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0); const d = g.getImageData(0, 0, q.width, q.height), p = d.data, [R, G, B] = rgb(c); for (let i = 0; i < p.length; i += 4) { const r = p[i], m = Math.max(p[i + 1], p[i + 2]), k = Math.min(1, Math.max(0, (r - m * 1.35) / 40)); if (!k) continue; const v = r / 205, w = Math.max(0, Math.min(p[i + 1], p[i + 2]) - 45) / 210; p[i] += ((R * v) * (1 - w) + 255 * w - r) * k; p[i + 1] += ((G * v) * (1 - w) + 255 * w - p[i + 1]) * k; p[i + 2] += ((B * v) * (1 - w) + 255 * w - p[i + 2]) * k; } g.putImageData(d, 0, 0); return q; }
/** a kept picture of w by h points, ready for put() */
export const sprite = (key, img, w, h, c) => pic('hand ' + key + (c || ''), w, h, g => g.drawImage(c ? tint(img, c) : img, -w / 2, -h / 2, w, h), 1);
/* a wide thing that keeps its ends: the ends are drawn as they are, the middle is stretched */
const wide = (key, img, w, h, c, e) => pic(`hand ${key}${w | 0},${h | 0}${c}`, w + 4, h + 4, g => { const q = tint(img, c), s = h / q.height, a = e * s; g.drawImage(q, 0, 0, e, q.height, -w / 2, -h / 2, a, h); g.drawImage(q, e, 0, q.width - 2 * e, q.height, -w / 2 + a - .3, -h / 2, w - 2 * a + .6, h); g.drawImage(q, q.width - e, 0, e, q.height, w / 2 - a, -h / 2, a, h); }, 1);
const under = (g, w, h, r) => { g.fillStyle = 'rgba(28,14,10,.34)'; g.beginPath(); g.roundRect(-w / 2 + 1, -h / 2 + 5, w - 2, h, r); g.fill(); };
export function board(g, x, y, w, h, c) { g.save(); g.translate(x, y); under(g, w, h, 10); put(g, wide('board', UI.board, w, h, c, 80), 0, 0); g.restore(); }
/** a button in the world: b = { x, y, w, h, t, on, c, down } */
export function button(g, b) { g.save(); g.translate(b.x, b.y + (b.down ? 3 : 0)); if (b.on === false) g.globalAlpha *= .45; if (!b.down) under(g, b.w, b.h, b.h / 2); put(g, wide('button', UI.button, b.w, b.h, b.c || '#1f7f7c', 140), 0, 0); if (b.t) text(g, b.t, 0, -1, b.s || 20, '#fff8e4', { edge: 3 }); g.restore(); }
