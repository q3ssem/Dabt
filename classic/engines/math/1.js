// math/1: plain numbers for the rules of any game. No drawing, no sound, nothing of the page.
export const TAU = Math.PI * 2;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
export const ease = t => (t = clamp(t, 0, 1), t * t * (3 - 2 * t)), out = t => 1 - (1 - clamp(t, 0, 1)) ** 3;
export const inBox = (x, y, b, p = 6) => b.on !== false && Math.abs(x - b.x) < b.w / 2 + p && Math.abs(y - b.y) < b.h / 2 + p;
export const near = (list, x, y, r, at = o => [o.x, o.y]) => { let b = null, m = r; for (const o of list) { const [X, Y] = at(o), d = Math.hypot(x - X, y - Y); if (d < m) { m = d; b = o; } } return b; };
export const shuffle = (a, R) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = R() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
/** follow a finger with weight: o = { x, y, tx, ty, r }. still: no motion, just be there */
export function trail(o, dt, k = 17, still = false) { if (still) { o.x = o.tx; o.y = o.ty; o.r = o._x = o._y = o._w = 0; return false; } const w = k * 1.32, z = 1.34 * w; for (let i = 0; i < 2; i++) { const d = dt / 2; o._x = (o._x || 0) + ((o.tx - o.x) * w * w - (o._x || 0) * z) * d; o._y = (o._y || 0) + ((o.ty - o.y) * w * w - (o._y || 0) * z) * d; o.x += o._x * d; o.y += o._y * d; const a = clamp(-o._x * .00085, -.5, .5); o._w = (o._w || 0) + ((a - (o.r || 0)) * 150 - (o._w || 0) * 9) * d; o.r = (o.r || 0) + o._w * d; } const m = Math.hypot(o.tx - o.x, o.ty - o.y) > .25 || Math.hypot(o._x, o._y) > 4 || Math.abs(o.r) > .004 || Math.abs(o._w) > .03; if (!m) { o.x = o.tx; o.y = o.ty; o.r = o._x = o._y = o._w = 0; } return m; }
/** a spring towards a value: o = { v, s } */
export function spring(o, to, dt, k = 170, d = 17, still = false) { if (still) { o.v = to; o.s = 0; return false; } o.s = (o.s || 0) + ((to - o.v) * k - (o.s || 0) * d) * dt; o.v += o.s * dt; return Math.abs(to - o.v) > .002 || Math.abs(o.s) > .01; }
/** dice that always fall the same way for the same seed */
export const rng = s => () => { s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
