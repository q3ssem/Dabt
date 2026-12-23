// lab/2: the painted parts of a puzzle: loading them, putting them down, and their shadows.
const wait = {}, made = new Map();
/** the loaded pictures by name, three dots to a point */
export const art = {};
const get = n => wait[n] ||= new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(art[n] = i); i.onerror = () => { delete wait[n]; no(Error(n)); }; i.src = `art/${n}.webp`; });
/** small pictures share one sheet and are cut once, as it loads */
const cut = (file, map) => wait['cut_' + file] ||= get(file).then(i => { for (const [n, [x, y, w, h]] of Object.entries(map)) { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(i, x, y, w, h, 0, 0, w, h); art[n] = c; } delete art[file]; }).catch(e => { delete wait['cut_' + file]; throw e; });
/** a loader for one puzzle. sheets: { file: { name: [x, y, w, h] } }, big: pictures of their own, dual: those with a day and a night, of which only the wanted one is loaded */
export const loader = (sheets, big, dual) => night => Promise.all([...Object.entries(sheets).map(([n, map]) => cut(n, map)), ...big.map(get), ...dual.map(n => get(n + (night ? '_night' : '_day')))]);
/** puts a picture with its point (ax, ay) at zero, its middle unless told */
export const put = (g, n, ax, ay) => { const i = art[n], w = i.width / 3, h = i.height / 3; g.drawImage(i, -(ax ?? w / 2), -(ay ?? h / 2), w, h); };
export const at = (g, n, x, y, { r = 0, s = 1, sy = s, ax, ay } = {}) => { g.save(); g.translate(x, y); if (r) g.rotate(r); if (s !== 1 || sy !== 1) g.scale(s, sy); put(g, n, ax, ay); g.restore(); };
/** a soft shadow in the picture's own shape, counted once */
export const cast = (g, n, x, y, { r = 0, s = 1, ax, ay, a = .4 } = {}) => {
  const i = art[n], w = i.width / 3, h = i.height / 3, P = 8; let c = made.get(n); if (!c) { c = document.createElement('canvas'); c.width = w + P * 2; c.height = h + P * 2; const q = c.getContext('2d'); q.shadowColor = '#0a0604'; q.shadowBlur = 5; q.shadowOffsetX = 4000; q.drawImage(i, P - 4000, P, w, h); made.set(n, c); }
  g.save(); g.globalAlpha *= a; g.translate(x, y); if (r) g.rotate(r); if (s !== 1) g.scale(s, s); g.drawImage(c, -(ax ?? w / 2) - P, -(ay ?? h / 2) - P); g.restore();
};
/** a ground of 620×1100 with the puzzle's zero at (95, 84). It grows from its middle on a wider screen */
export const backdrop = (g, n, b, min = 1) => { const X = 215, Y = 466, f = Math.max(min, (X - b.x) / 310, (b.x + b.w - X) / 310, (Y - b.y) / 550, (b.y + b.h - Y) / 550); g.save(); g.translate(X, Y); g.scale(f, f); g.drawImage(art[n], -310, -550, 620, 1100); g.restore(); };
