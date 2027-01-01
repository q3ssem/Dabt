// The whole city: the six towns side by side, five strips between them, and the roads that join them. One map of places for the rules, for the picture and for the maker of the shifts.
// All in pixels of Gebti's pictures. A town is 1440 wide, a strip 560, and all are 7200 tall.
import PLANS from './plans.js';
export const COL = 2000, GAP = 560, TOWN_W = 1440, WIDTH = 6 * COL - GAP, TALL = 7200, NAMES = ['port', 'works', 'farms', 'woods', 'towers', 'coast'];
// strip, height, and what stands at the end of a short lane up or down from its middle. gas: a fuel station; the others are shops
const LINKS = [[0, 1800, [-1, 'gas']], [0, 4200, [1, 'bread']], [0, 5400], [1, 1800, [-1, 'flowers']], [1, 2800], [1, 5400, [-1, 'gas']], [2, 600, [1, 'fruit']], [2, 1800, [-1, 'gas']], [2, 4200], [3, 1800, [-1, 'chairs']], [3, 4200, [1, 'gas']], [3, 6600], [4, 600, [1, 'gas']], [4, 3000, [-1, 'bread']], [4, 5400, [-1, 'flowers']]];
const P = [], g = [], home = {}, wait = {}, E = new Map(), town = [], width = [], base = [], joined = new Set();
const edge = (a, b, l) => { E.set(a + '.' + b, l); E.set(b + '.' + a, l.slice().reverse()); g[a].push(b); g[b].push(a); }, cut = (a, b) => { E.delete(a + '.' + b); E.delete(b + '.' + a); g[a] = g[a].filter(x => x !== b); g[b] = g[b].filter(x => x !== a); }, node = (x, y, t, w) => { P.push([x, y]); g.push([]); town.push(t); width.push(w); return P.length - 1; };
PLANS.forEach((Q, t) => { const o = P.length, X = t * COL; base.push(o); Q.P.forEach(([x, y]) => node(X + x, y, t, Q.w)); for (const [k, [x, y]] of Object.entries(Q.home)) home[o + +k] = [X + x, y]; for (const [k, [x, y]] of Object.entries(Q.wait)) wait[o + +k] = [X + x, y]; for (const [a, b, l] of Q.E) { const s = []; for (let i = 0; i < l.length; i += 2) s.push([X + l[i], l[i + 1]]); s[0] = P[o + a]; s[s.length - 1] = P[o + b]; edge(o + a, o + b, s); } });
/** the outermost street of a town at a height, on one side: a place that is there already, or a new one set into it */
const reach = (t, right, h) => {
  const s = right ? 1 : -1; let m = null; for (const [k, l] of E) { const [a, b] = k.split('.').map(Number); if (a > b || town[a] !== t || town[b] !== t) continue; for (let i = 1; i < l.length; i++) { const [x0, y0] = l[i - 1], [x1, y1] = l[i]; if ((y0 - h) * (y1 - h) > 0 || y0 === y1) continue; const u = (h - y0) / (y1 - y0), x = x0 + (x1 - x0) * u; if (!m || x * s > m.x * s) m = { x, a, b, l, i }; } }
  let near = -1, d = 131; P.forEach(([x, y], i) => { if (town[i] !== t || Math.abs(y - h) >= d || Math.abs(x - m.x) > 130) return; d = Math.abs(y - h); near = i; }); if (near >= 0) return near;
  const n = node(Math.round(m.x), h, t, PLANS[t].w); cut(m.a, m.b); edge(m.a, n, [...m.l.slice(0, m.i), P[n]]); edge(n, m.b, [P[n], ...m.l.slice(m.i)]); return n;
};
export const links = [], places = [];
for (const [k, h, spot] of LINKS) {
  const A = k === 1 && h === 2800 ? reach(1, true, 2800) : reach(k, true, h), B = k === 1 && h === 2800 ? base[2] + 13 : reach(k + 1, false, h), x0 = k * COL + TOWN_W, cx = x0 + GAP / 2, M = node(cx, h, -1, 134); joined.add(A).add(B);
  const way = (n, s) => { const [x, y] = P[n], a = x + s * 60, b = s > 0 ? Math.max(a + 120, x0 + 90) : Math.min(a - 120, x0 + GAP - 90), L = [[x, y]]; for (let i = 0; i <= 12; i++) { const u = i / 12, e = u * u * (3 - 2 * u); L.push([a + (b - a) * u, y + (h - y) * e]); } L.push([cx, h]); return L; };
  edge(A, M, way(A, 1)); edge(M, B, way(B, -1).reverse()); const o = { k, h, A, B, M }; if (spot) { const S = node(cx, h + spot[0] * 385, -1, 134); edge(M, S, [[cx, h], P[S]]); wait[S] = home[S] = [cx, h + spot[0] * 600]; o.S = S; o.kind = spot[1]; places.push({ p: S, kind: spot[1], at: wait[S] }); } links.push(o);
}
/** the blind ends that stay blind, by town */
export const open = joined, gas = places.filter(q => q.kind === 'gas').map(q => q.p), shops = places.filter(q => q.kind !== 'gas').map(q => q.p), kindOf = p => places.find(q => q.p === p)?.kind;
export default { P, g, home, wait, E, town, width, base };
