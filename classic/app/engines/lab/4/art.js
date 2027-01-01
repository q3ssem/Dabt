// lab/4: the painted parts of a puzzle: bringing them, setting them down, their shadows.
const wait = {}, made = new Map();
/** the pictures by their names, three pixels to a point */
export const art = {};
/** two ways of playing live on one page: when one is left its pictures go, and whoever kept something made of them lets it go too */
export const gone = new Set(), drop = () => { for (const o of [wait, art]) for (const n in o) delete o[n]; made.clear(); for (const f of gone) f(); };
const get = n => wait[n] ||= new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(art[n] = i); i.onerror = () => { delete wait[n]; no(Error(n)); }; i.src = `art/${n}.webp`; });
/** the small pieces come in one picture and are cut once. MAP: name → [x, y, width, height] */
const pieces = (MAP, sheet) => wait.cut ||= get(sheet).then(i => { for (const [n, [x, y, w, h]] of Object.entries(MAP)) { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(i, x, y, w, h, 0, 0, w, h); art[n] = c; } delete art[sheet]; }).catch(e => { delete wait.cut; throw e; });
/** big: pictures of their own; dual: they have a day and a night, and only the one in use comes */
export const loader = (MAP, big, dual, sheet = 'pieces') => night => Promise.all([pieces(MAP, sheet), ...big.map(get), ...dual.map(n => get(n + (night ? '_night' : '_day')))]);
/** sets a picture with its point (ax, ay) on zero; its middle, if none is given */
export const put = (g, n, ax, ay) => { const i = art[n], w = i.width / 3, h = i.height / 3; g.drawImage(i, -(ax ?? w / 2), -(ay ?? h / 2), w, h); };
export const at = (g, n, x, y, { r = 0, s = 1, sy = s, ax, ay } = {}) => { g.save(); g.translate(x, y); if (r) g.rotate(r); if (s !== 1 || sy !== 1) g.scale(s, sy); put(g, n, ax, ay); g.restore(); };
/** a soft shadow in the picture's own shape, made once */
export const cast = (g, n, x, y, { r = 0, s = 1, ax, ay, a = .4 } = {}) => {
  const i = art[n], w = i.width / 3, h = i.height / 3, P = 8; let c = made.get(n); if (!c) { c = document.createElement('canvas'); c.width = w + P * 2; c.height = h + P * 2; const q = c.getContext('2d'); q.shadowColor = '#0a0604'; q.shadowBlur = 5; q.shadowOffsetX = 4000; q.drawImage(i, P - 4000, P, w, h); made.set(n, c); }
  g.save(); g.globalAlpha *= a; g.translate(x, y); if (r) g.rotate(r); if (s !== 1) g.scale(s, s); g.drawImage(c, -(ax ?? w / 2) - P, -(ay ?? h / 2) - P); g.restore();
};
/** the wall behind, 620×1100, with the game's zero at (95, 84). It grows from its middle when the screen is wider */
export const backdrop = (g, n, b, min = 1) => { const X = 215, Y = 466, f = Math.max(min, (X - b.x) / 310, (b.x + b.w - X) / 310, (Y - b.y) / 550, (b.y + b.h - Y) / 550); g.save(); g.translate(X, Y); g.scale(f, f); g.drawImage(art[n], -310, -550, 620, 1100); g.restore(); };
