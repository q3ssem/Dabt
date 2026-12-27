// The painted board of the tide, cut by lab/curse/board_cut.py. A ground is a pattern that never ends; at night it is washed with blue once and kept
const M = { wheel: ['items', 0, 0, 147, 170], disc: ['items', 278, 0, 160, 129], wedge: ['items', 440, 0, 159, 127], halo: ['items', 0, 172, 205, 207], bar: ['gauge', 0, 0, 998, 111], knob: ['gauge', 0, 113, 103, 105] }, IMG = {}, kept = {};
export const loadBoard = () => Promise.all(['tops', 'walls', 'water', 'items', 'gauge'].map(n => IMG[n] || new Promise((ok, no) => { const i = new Image(); i.onload = () => { IMG[n] = i; ok(); }; i.onerror = no; i.src = new URL(`./art/${n}.webp`, import.meta.url).href; })));
const wash = (n, x, y, w, h, tints) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(IMG[n], x, y, w, h, 0, 0, w, h); g.globalCompositeOperation = 'source-atop'; for (const t of tints) if (t) { g.fillStyle = t; g.fillRect(0, 0, w, h); } return c; }, DARK = 'rgba(12,20,66,.5)';
// for every height: which ground, which wall, and a tint that tells one height of sand from the next
const TOP = [[0, 'rgba(66,104,110,.5)'], [0, 'rgba(150,84,30,.3)'], [0, 'rgba(255,240,196,.32)'], [1, ''], [2, ''], [3, '']], WALL = [0, 0, 0, 1, 2, 3];
const pat = (g, key, make, k) => { let p = kept[key]; if (!p) { p = kept[key] = g.createPattern(make(), 'repeat'); p.setTransform(new DOMMatrix().scale(k)); } g.fillStyle = p; };
export const ground = (g, h, night) => pat(g, 't' + h + night, () => wash('tops', TOP[h][0] * 400, 0, 400, 400, [TOP[h][1], night && DARK]), .4);
export const water = (g, night) => pat(g, 'w' + night, () => wash('water', 0, 0, 480, 480, [night && 'rgba(6,24,56,.62)']), .36);
/** the wall under a cell: its upper part, as high as the cell stands */
export const wall = (g, h, x, y, w, high, night) => { const c = kept['s' + night] ||= wash('walls', 0, 0, 672, 400, [night && DARK]), s = ((x * 2) % 672 + 672) % 672, n = Math.min(w * 2, 672 - s); g.drawImage(c, s, WALL[h] * 100, n, high * 2, x, y, n / 2, high); if (n < w * 2 - .5) g.drawImage(c, 0, WALL[h] * 100, w * 2 - n, high * 2, x + n / 2, y, w - n / 2, high); };
const sheet = (n, night) => night ? kept['p' + n] ||= wash(n, 0, 0, IMG[n].width, IMG[n].height, ['rgba(12,20,66,.3)']) : IMG[n];
/** a piece by its middle, w wide */
export const piece = (g, name, x, y, w, night) => { const [n, a, b, c, d] = M[name], h = w * d / c; g.drawImage(sheet(n, night), a, b, c, d, x - w / 2, y - h / 2, w, h); };
/** the wheel: its foot stands still and its rim turns */
export const wheel = (g, x, y, w, turn, night) => { const s = sheet('items', night), k = w / 147; g.drawImage(s, 30, 112, 90, 58, x + (30 - 73.5) * k, y + (112 - 74) * k, 90 * k, 58 * k); g.save(); g.translate(x, y); g.rotate(turn); g.beginPath(); g.arc(0, 0, 74 * k, 0, 7); g.arc(0, 0, .1, 0, 7); g.clip(); g.drawImage(s, 0, 0, 147, 126, -73.5 * k, -74 * k, 147 * k, 126 * k); g.restore(); };
