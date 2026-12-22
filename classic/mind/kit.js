// The drawing kit: brown ink, washes that turn with the light, wood, brass, cloth and paper grain.
export const INK = '#3a281e';
const P = new Map(), rgb = c => { let v = P.get(c); if (!v) P.set(c, v = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16))); return v; };
export const blend = (a, b, t) => '#' + rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
/** lighter towards sunlit cream, darker towards warm brown */
export const tone = (c, t) => t > 0 ? blend(c, '#fff4d8', t) : blend(c, '#2a1610', -t);
export const fade = (c, a) => `rgba(${rgb(c).join()},${a})`;
export const rng = s => () => { s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const wash = (g, c, x, y, w, h, k = 1) => { const l = g.createLinearGradient(x, y, x + w * .55, y + h); l.addColorStop(0, tone(c, .26 * k)); l.addColorStop(.42, c); l.addColorStop(1, tone(c, -.32 * k)); return l; };
export const line = (g, w = 2.2, c = INK) => { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; g.stroke(); };
export const rr = (g, x, y, w, h, r = 4) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
export function box(g, x, y, w, h, r, c, lw = 2.2) { rr(g, x, y, w, h, r); g.fillStyle = wash(g, c, x, y, w, h); g.fill(); if (lw) line(g, lw); }
export function poly(g, p, c, lw = 2.2) { g.beginPath(); p.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.closePath(); if (c) { const X = p.map(q => q[0]), Y = p.map(q => q[1]), x = Math.min(...X), y = Math.min(...Y); g.fillStyle = typeof c === 'string' && c[0] === '#' ? wash(g, c, x, y, Math.max(...X) - x, Math.max(...Y) - y) : c; g.fill(); } if (lw) line(g, lw); }
export function disc(g, x, y, rx, ry, c, lw = 2) { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fillStyle = wash(g, c, x - rx, y - ry, rx * 2, ry * 2); g.fill(); if (lw) line(g, lw); }
export function shade(g, x, y, rx, ry, a = .4) { g.save(); g.translate(x, y); g.scale(rx, ry); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, `rgba(28,14,10,${a})`); q.addColorStop(1, 'rgba(28,14,10,0)'); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); }
export function glow(g, x, y, r, c, a = 1) { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, fade(c, a)); q.addColorStop(.35, fade(c, a * .42)); q.addColorStop(1, fade(c, 0)); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
export function wood(g, x, y, w, h, c, { r = 3, up = h > w, n = Math.round(w * h / 420), seed = x * 7 + y * 13, lw = 2.2 } = {}) {
  const R = rng(seed | 0); rr(g, x, y, w, h, r); g.fillStyle = wash(g, c, x, y, w, h); g.fill(); g.save(); g.clip();
  for (let i = 0; i < n; i++) { const a = x + R() * w, b = y + R() * h, l = 14 + R() * 60, q = (R() - .5) * 4; g.strokeStyle = R() < .6 ? fade(tone(c, -.6), .2) : fade(tone(c, .5), .22); g.lineWidth = .7 + R() * .9; g.beginPath(); g.moveTo(a, b); if (up) g.bezierCurveTo(a + q, b + l * .3, a - q, b + l * .7, a + q * .4, b + l); else g.bezierCurveTo(a + l * .3, b + q, a + l * .7, b - q, a + l, b + q * .4); g.stroke(); }
  if (w * h > 4200) for (let i = 0; i < 2; i++) if (R() < .6) { const a = x + w * (.2 + R() * .6), b = y + h * (.2 + R() * .6); g.strokeStyle = fade(tone(c, -.6), .28); g.lineWidth = 1; for (const k of [2, 4.4]) { g.beginPath(); g.ellipse(a, b, up ? k * .7 : k * 1.8, up ? k * 1.8 : k * .7, 0, 0, 7); g.stroke(); } }
  g.restore(); rr(g, x + 1.6, y + 1.6, w - 3.2, h - 3.2, Math.max(0, r - 1)); g.strokeStyle = fade(tone(c, .6), .35); g.lineWidth = 1; g.stroke(); if (lw) { rr(g, x, y, w, h, r); line(g, lw); }
}
/** a sunk panel in a door or a chest */
export function panel(g, x, y, w, h, c, r = 3) { rr(g, x, y, w, h, r); g.fillStyle = tone(c, -.12); g.fill(); g.strokeStyle = fade(tone(c, -.7), .7); g.lineWidth = 1.6; g.stroke(); g.beginPath(); g.moveTo(x + 2, y + h - 2); g.lineTo(x + w - 2, y + h - 2); g.lineTo(x + w - 2, y + 2); g.strokeStyle = fade(tone(c, .7), .5); g.lineWidth = 1.2; g.stroke(); }
export function knob(g, x, y, r = 4.5, c = '#d9a441') { g.beginPath(); g.arc(x + 1, y + 1.8, r, 0, 7); g.fillStyle = 'rgba(28,14,10,.45)'; g.fill(); disc(g, x, y, r, r, c, 1.5); g.beginPath(); g.arc(x - r * .32, y - r * .34, r * .28, 0, 7); g.fillStyle = 'rgba(255,252,232,.9)'; g.fill(); }
/** the dark inside of anything that opens */
export function hollow(g, x, y, w, h, r = 3, c = '#2a1812') { rr(g, x, y, w, h, r); const l = g.createLinearGradient(0, y, 0, y + h); l.addColorStop(0, tone(c, -.55)); l.addColorStop(.7, c); l.addColorStop(1, tone(c, .14)); g.fillStyle = l; g.fill(); line(g, 2); }
export function tiles(g, x, y, w, h, s, paint) { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); for (let j = 0; j * s < h; j++) for (let i = 0; i * s < w; i++) { g.save(); g.translate(x + i * s, y + j * s); paint(g, s, i, j); g.restore(); } g.restore(); }
let gr = null; const grain = () => { if (gr) return gr; const n = 220, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), d = g.createImageData(n, n), R = rng(5), L = k => { const q = Array.from({ length: k * k }, R), s = t => t * t * (3 - 2 * t); return (x, y) => { const u = x / n * k, v = y / n * k, i = u | 0, j = v | 0, f = s(u - i), h = s(v - j), p = (a, b) => q[(b % k) * k + a % k]; return (p(i, j) * (1 - f) + p(i + 1, j) * f) * (1 - h) + (p(i, j + 1) * (1 - f) + p(i + 1, j + 1) * f) * h; }; }, a = L(5), b = L(17), e = L(60); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const v = (a(x, y) * .5 + b(x, y) * .3 + e(x, y) * .2 + (R() - .5) * .2) * 255, o = (y * n + x) * 4; d.data[o] = d.data[o + 1] = d.data[o + 2] = v; d.data[o + 3] = 255; } g.putImageData(d, 0, 0); return gr = c; };
/** paper under everything */
export function paper(g, x, y, w, h, a = .8) { g.save(); g.globalCompositeOperation = 'soft-light'; g.globalAlpha = a; g.fillStyle = g.createPattern(grain(), 'repeat'); g.fillRect(x, y, w, h); g.globalAlpha = a * .7; g.scale(2.7, 2.7); g.fillRect(x / 2.7, y / 2.7, w / 2.7, h / 2.7); g.restore(); }
export const sheet = (w, h, k, paint) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * k); c.height = Math.ceil(h * k); const g = c.getContext('2d'); g.scale(k, k); paint(g); c.w = w; c.h = h; return c; };
export const shuffle = (a, R = Math.random) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = R() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
