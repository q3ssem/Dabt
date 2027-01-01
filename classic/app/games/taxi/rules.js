// The taxi on the squares of the market. A shutter between two squares opens for good when its owner is home.
// st: { n, m, s, w: blocks, e: walls [a, b], d: shutters [a, b, who], a: who waits where, b: their houses, cap, par }
// or, where the streets are no squares, g: the places next to each place, in the stead of n, m, w and e
const bits = x => { let c = 0; for (; x; x &= x - 1) c++; return c; };
const links = new WeakMap();
const table = st => { let t = links.get(st); if (!t) { const W = new Set(st.w), no = new Set((st.e || []).map(([a, b]) => Math.min(a, b) + '.' + Math.max(a, b))), door = new Map((st.d || []).map(([a, b, k]) => [Math.min(a, b) + '.' + Math.max(a, b), k])); t = st.g ? st.g.map((l, p) => l.map(q => { const id = Math.min(p, q) + '.' + Math.max(p, q); return [q, door.has(id) ? door.get(id) : -1]; })) : Array.from({ length: st.n * st.m }, (_, p) => { if (W.has(p)) return []; const x = p % st.n, y = (p / st.n) | 0, o = []; for (const [u, v] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) { const X = x + u, Y = y + v, q = Y * st.n + X; if (X < 0 || Y < 0 || X >= st.n || Y >= st.m || W.has(q)) continue; const id = Math.min(p, q) + '.' + Math.max(p, q); if (!no.has(id)) o.push([q, door.has(id) ? door.get(id) : -1]); } return o; }); links.set(st, t); } return t; };
/** the squares that can be entered from p, when those in dn are home. free: as if every shutter were open */
export const next = (st, p, dn, free) => table(st)[p].filter(([, k]) => k < 0 || free || (dn >> k) & 1).map(x => x[0]);
/** the owner of a shut shutter between p and q, or -1 */
export const shut = (st, p, q, dn) => { const l = table(st)[p].find(x => x[0] === q); return l && l[1] >= 0 && !((dn >> l[1]) & 1) ? l[1] : -1; };
export function enter(st, p, on, dn) { const h = st.b.indexOf(p); if (h >= 0 && (on >> h) & 1) { on ^= 1 << h; dn |= 1 << h; } const u = st.a.indexOf(p); if (u >= 0 && !(((on | dn) >> u) & 1) && bits(on) < st.cap) on |= 1 << u; return [on, dn]; }
export function read(st, s, k = s.length - 1) { let on = 0, dn = 0;[on, dn] = enter(st, s[0], 0, 0); for (let i = 1; i <= k; i++) [on, dn] = enter(st, s[i], on, dn); return { p: s[k], on, dn, left: st.par - k }; }
export const all = st => (1 << st.a.length) - 1;
export const fresh = st => [st.s];
export const won = (st, s) => read(st, s).dn === all(st);
export const apply = (st, s, q) => [...s, q];
export const moves = (st, s) => { const r = read(st, s); return r.left > 0 ? next(st, r.p, r.dn).map(q => ({ m: q, s: [...s, q] })) : []; };
export const key = s => s.join();
/** the shortest way to bring everybody home from here, within the fuel; null if there is none */
export function way(st, r, free) {
  const id = (p, o, d) => (p * 64 + o) * 64 + d, from = new Map([[id(r.p, r.on, r.dn), null]]); let L = [[r.p, r.on, r.dn]]; if (r.dn === all(st)) return [];
  for (let t = 1; t <= r.left; t++) { const N = []; for (const [p, o, d] of L) for (const q of next(st, p, d, free)) { const [x, y] = enter(st, q, o, d), k = id(q, x, y); if (from.has(k)) continue; from.set(k, id(p, o, d)); if (y === all(st)) { const W = []; let c = k; for (; from.get(c) !== null;) W.unshift((c / 4096) | 0), c = from.get(c); return W; } N.push([q, x, y]); } if (!N.length) return null; L = N; }
  return null;
}
export function hint(st, s) { const W = way(st, read(st, s)); if (W) return { go: W[0], way: W }; let k = s.length - 2; for (; k > 0 && !way(st, read(st, s, k)); k--); return { back: s.length - 1 - k }; }
