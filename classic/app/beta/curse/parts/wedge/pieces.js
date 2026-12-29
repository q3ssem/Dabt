// The painted pieces of this kind, cut by lab/curse/try/cut.py: name → [x, y, width, height] in art/pieces.webp, three pixels to a point. The night is a blue wash, made once and kept
const M = {lid0: [510, 0, 252, 237], lid1: [255, 0, 252, 257], lid2: [0, 0, 252, 258], bolt0: [387, 261, 126, 89], bolt1: [516, 261, 42, 89], prop0: [818, 261, 96, 44], prop1: [294, 261, 90, 104], wedge0: [865, 0, 96, 195], head0: [561, 261, 78, 60], notch0: [0, 261, 144, 145], wedge1: [765, 0, 97, 196], head1: [642, 261, 79, 60], notch1: [147, 261, 144, 145], wedge2: [964, 0, 112, 195], head2: [724, 261, 91, 60], notch2: [1079, 0, 144, 146]}, K = 3, IMG = {}, kept = {};
export const H = 583.67;
export const load = () => Promise.all(['pieces', 'bg'].map(n => IMG[n] || new Promise((ok, no) => { const i = new Image(); i.onload = () => { IMG[n] = i; ok(); }; i.onerror = no; i.src = new URL(`./art/${n}.webp`, import.meta.url).href; })));
const wash = (n, tint, how = 'source-atop') => { const i = IMG[n], c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); g.globalCompositeOperation = how; g.fillStyle = tint; g.fillRect(0, 0, c.width, c.height); return c; };
const sheet = (n, night) => night ? kept[n] ||= wash(n, n === 'bg' ? 'rgba(12,20,66,.5)' : 'rgba(12,20,66,.3)') : IMG[n];
/** how wide and how high a piece is, in points */
export const size = n => [M[n][2] / K, M[n][3] / K];
/** a piece by its middle. w, h: its size when it is not its own; r turns it, fx and fy turn it over; shade: how far its shadow falls; cut: [x, width] a part of it only */
export const put = (g, n, x, y, { night, w, h, r = 0, fx = 1, fy = 1, a = 1, shade = 0, cut } = {}) => {
  let [X, Y, W, V] = M[n]; if (cut) { X += cut[0] * K; W = cut[1] * K; } const s = w ? w / (W / K) : 1; w ??= W / K; h ??= V / K * s;
  g.save(); g.globalAlpha *= a; g.translate(x, y);
  if (shade) { const q = g.globalAlpha; g.save(); g.translate(shade * .6, shade); g.globalAlpha = q * .36; if (r) g.rotate(r); g.scale(fx, fy); g.drawImage(kept.shade ||= wash('pieces', '#140702', 'source-in'), X, Y, W, V, -w / 2, -h / 2, w, h); g.restore(); }
  if (r) g.rotate(r); g.scale(fx, fy); g.drawImage(sheet('pieces', night), X, Y, W, V, -w / 2, -h / 2, w, h); g.restore();
};
/** what lies behind: the painting of this kind, and round it the same colours, soft and dim */
export const back = (g, b, night) => {
  const s = sheet('bg', night), c = document.createElement('canvas'); c.width = 12; c.height = 16; const q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(s, 0, 0, 12, 16); g.imageSmoothingQuality = 'high'; g.drawImage(c, 1, 1, 10, 14, b.x, b.y, b.w, b.h);
  g.fillStyle = night ? 'rgba(4,8,24,.45)' : 'rgba(50,24,8,.34)'; g.fillRect(b.x, b.y, b.w, b.h); g.save(); g.shadowColor = 'rgba(20,8,0,.7)'; g.shadowBlur = 18 * g.getTransform().a; g.fillStyle = '#2a1608'; g.fillRect(0, 0, 430, H); g.restore(); g.drawImage(s, 0, 0, 430, H);
};
/** where one thing met another: t from 1 to 0 */
export const spark = (g, x, y, t) => { const a = Math.min(1, t * 2.2), k = 1 + (1 - t) * .35; g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(k, k); g.lineCap = 'round'; for (const [c, w] of [['#fff6e0', 7], ['#c8281a', 3.6]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(0, 0, 7, 0, 7); for (let i = 0; i < 6; i++) { const q = i * Math.PI / 3 + .3; g.moveTo(Math.cos(q) * 12, Math.sin(q) * 12); g.lineTo(Math.cos(q) * 17, Math.sin(q) * 17); } g.stroke(); } g.restore(); };
/** the hint: a bright line round a thing, dark on both its sides, so that it is seen on any ground */
export const ring = (g, x, y, w, h, now, r = 12) => { const p = 2 + Math.sin(now / 170) * 2; for (const [c, l] of [['rgba(40,16,0,.75)', 7], ['#ffe14d', 3.6]]) { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); g.roundRect(x - w / 2 - p, y - h / 2 - p, w + p * 2, h + p * 2, r); g.stroke(); } };
/** seen only until the first move. ways: a finger can carry this along the line r, one arrow for each side in on. tap: a touch is enough here */
export const ways = (g, x, y, r = 0, d = 13, on = [-1, 1]) => { g.save(); g.translate(x, y); g.rotate(r); g.lineJoin = 'round'; g.fillStyle = '#ffe14d'; g.strokeStyle = '#3a2414'; g.lineWidth = 2.6; for (const z of on) { g.beginPath(); g.moveTo(z * (d + 10), 0); g.lineTo(z * d, -7.5); g.lineTo(z * d, 7.5); g.closePath(); g.stroke(); g.fill(); } g.restore(); };
export const tap = (g, x, y) => { for (const [c, w] of [['#3a2414', 6.4], ['#ffe14d', 3]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(x, y, 9, 0, 7); g.stroke(); } g.fillStyle = '#ffe14d'; g.strokeStyle = '#3a2414'; g.lineWidth = 1.6; g.beginPath(); g.arc(x, y, 3.4, 0, 7); g.fill(); g.stroke(); };
