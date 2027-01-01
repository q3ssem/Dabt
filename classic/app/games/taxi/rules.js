// The taxi in the city. st: { s: where it starts, cap: seats, f: fuel at the start, tank, a: where each one waits, b: where each goes, box: which are goods, sz: seats they take, solo: who rides with nobody else, lim: steps from getting in to the door, d: barriers, mud: streets under mud, [from, to], where a step takes two of the fuel }
// What was played is a list of places. The same place twice in a row: the tank is filled there. Each station fills it once.
import CITY, { gas } from './city.js';
const N = CITY.P.length, G = CITY.g, GAS = new Map(gas.map((p, i) => [p, i])), doors = new WeakMap(), key2 = (a, b) => Math.min(a, b) * 1000 + Math.max(a, b);
const door = st => { let m = doors.get(st); if (!m) doors.set(st, m = new Map((st.d || []).map(([a, b, k]) => [key2(a, b), k]))); return m; };
const muds = new WeakMap(), mud = st => { let m = muds.get(st); if (!m) muds.set(st, m = new Set((st.mud || []).map(([a, b]) => key2(a, b)))); return m; };
/** the fuel of one step, and of a whole way */
export const cost = (st, p, q) => (st.mud && mud(st).has(key2(p, q)) ? 2 : 1), price = (st, p, W) => W.reduce((n, q) => { n += cost(st, p, q); p = q; return n; }, 0);
export const all = st => (1 << st.a.length) - 1, size = (st, i) => st.sz?.[i] || 1, load = (st, on) => st.a.reduce((n, _, i) => n + (on >> i & 1 ? size(st, i) : 0), 0);
/** the owner of a shut barrier between p and q, or -1 */
export const shut = (st, p, q, dn) => { const k = st.d ? door(st).get(key2(p, q)) : undefined; return k === undefined || dn >> k & 1 ? -1 : k; };
export const next = (st, p, dn, free) => (st.d && !free ? G[p].filter(q => shut(st, p, q, dn) < 0) : G[p]);
/** why somebody cannot get in now: full, or who will not share; null if they can */
export const bars = (st, i, on) => (on && (st.solo?.[i] || st.a.some((_, j) => on >> j & 1 && st.solo?.[j])) ? 'solo' : load(st, on) + size(st, i) > st.cap ? 'full' : null);
const settle = (st, r) => { st.b.forEach((p, i) => { if (p === r.p && r.on >> i & 1) { r.on ^= 1 << i; r.dn |= 1 << i; } }); st.a.forEach((p, i) => { if (p === r.p && !((r.on | r.dn) >> i & 1) && !bars(st, i, r.on)) { r.on |= 1 << i; r.t[i] = 0; } }); return r; };
const begin = st => settle(st, { p: st.s, on: 0, dn: 0, left: st.f, used: 0, n: 0, t: st.a.map(() => 0), late: -1 });
/** one step more; to stand still is to fill the tank */
export const go = (st, r, q) => { if (q === r.p) return { ...r, left: st.tank, used: r.used | 1 << GAS.get(q) }; const o = { ...r, p: q, left: r.left - cost(st, r.p, q), n: r.n + 1, t: r.t.map((v, i) => (r.on >> i & 1 ? v + 1 : v)) }; settle(st, o); if (st.lim && o.late < 0) o.late = st.lim.findIndex((m, i) => m && o.on >> i & 1 && o.t[i] >= m); return o; };
const seen = new WeakMap();
export function read(st, s, k = s.length - 1) { let m = seen.get(s); if (!m) seen.set(s, m = []); if (m[k]) return m[k]; let r = begin(st); for (let i = 1; i <= k; i++) r = go(st, r, s[i]); return m[k] = r; }
export const pump = (st, r) => GAS.has(r.p) && !(r.used >> GAS.get(r.p) & 1) && r.left < st.tank, spent = (r, p) => GAS.has(p) && !!(r.used >> GAS.get(p) & 1);
/** whether a kept way belongs to this shift and to this city */
export const fits = (st, s) => Array.isArray(s) && s[0] === st.s && s.every((p, i) => !i || G[s[i - 1]]?.includes(p) || (p === s[i - 1] && GAS.has(p)));
export const fresh = st => [st.s], won = (st, s) => { const r = read(st, s); return r.dn === all(st) && r.late < 0; }, apply = (st, s, q) => [...s, q], key = s => s.join();
export const moves = (st, s) => { const r = read(st, s); if (r.late >= 0) return []; const q = next(st, r.p, r.dn).filter(q => cost(st, r.p, q) <= r.left); return [...q, ...(pump(st, r) ? [r.p] : [])].map(m => ({ m, s: [...s, m] })); };
/** the cheapest open way to q; of two as cheap, the one that passes by fewer who would get in, and then the one with fewer turns */
export function route(st, r, q, free) {
  if (r.p === q) return []; const by = new Set(st.a.filter((p, i) => p !== q && !((r.on | r.dn) >> i & 1) && !bars(st, i, r.on))), at = new Map([[r.p, [0, 0, -1]]]), B = [[r.p]], done = new Set(), P = CITY.P;
  for (let d = 0; d < B.length && !done.has(q); d++) for (const p of B[d] || []) { if (done.has(p) || at.get(p)[0] !== d) continue; done.add(p); const [, n0, o0] = at.get(p); for (const t of next(st, p, r.dn, free)) { if (done.has(t)) continue; const e = d + cost(st, p, t), n = n0 + (by.has(t) ? 100 : 0) + (o0 >= 0 && (P[o0][0] === P[p][0]) !== (P[p][0] === P[t][0]) ? 1 : 0), o = at.get(t); if (!o || e < o[0]) { at.set(t, [e, n, p]); (B[e] ||= []).push(t); } else if (e === o[0] && n < o[1]) { o[1] = n; o[2] = p; } } }
  if (!at.has(q)) return null; const W = []; for (let p = q; p !== r.p; p = at.get(p)[2]) W.unshift(p); return W;
}
const far = new Map(), dist = (a, b) => { let D = far.get(b); if (!D) { D = new Int16Array(N).fill(999); D[b] = 0; const L = [b]; for (const p of L) for (const q of G[p]) if (D[q] === 999) { D[q] = D[p] + 1; L.push(q); } far.set(b, D); } return D[a]; };
/** a good way to bring everybody home from here, as a list of places: [] when all are home, null if there is none, undefined if it thought long enough. It thinks as a driver does: to one who waits, to a door, or to a station */
export function way(st, r0, most = 6000) {
  if (r0.late >= 0) return null; if (r0.dn === all(st)) return []; const rest = r => { let m = 0; st.a.forEach((a, i) => { if (r.dn >> i & 1) return; const d = r.on >> i & 1 ? dist(r.p, st.b[i]) : dist(r.p, a) + dist(a, st.b[i]); if (d > m) m = d; }); return m; };
  const Q = [], add = o => { const f = o.f | 0; (Q[f] ||= []).push(o); }, best = new Map(); add({ r: r0, from: null, W: [], f: rest(r0) }); let done = 0;
  for (let f = 0; f < 700; f++) for (; Q[f]?.length;) {
    const o = Q[f].pop(), r = o.r; if (r.dn === all(st)) { const L = []; for (let x = o; x; x = x.from) L.unshift(...x.W); return L; } if (++done > most) return undefined;
    const T = []; st.a.forEach((a, i) => { if (r.dn >> i & 1) return; if (r.on >> i & 1) T.push(st.b[i]); else if (!bars(st, i, r.on)) T.push(a); }); for (const p of gas) if (!spent(r, p) && (p !== r.p || pump(st, r))) T.push(p);
    for (const q of new Set(T)) { if (dist(r.p, q) > r.left) continue; const W = route(st, r, q); if (!W || price(st, r.p, W) > r.left) continue; let x = r; for (const p of W) x = go(st, x, p); if (x.late >= 0) continue; const V = W.slice(); if (GAS.has(q) && pump(st, x)) { x = go(st, x, q); V.push(q); } if (!V.length) continue;
      const k = `${x.p}.${x.on}.${x.dn}.${x.used}`, had = best.get(k) || best.set(k, []).get(k), t = st.lim ? x.t.map((v, i) => (st.lim[i] && x.on >> i & 1 ? v : 0)) : [], n = x.n - r0.n; if (had.some(h => h.n <= n && h.l >= x.left && h.t.every((v, i) => v <= t[i]))) continue; had.push({ n, l: x.left, t }); add({ r: x, from: o, W: V, f: Math.max(f, n + rest(x)) }); }
  }
  return null;
}
export function hint(st, s) { if (s.length <= st.sol.length && s.every((p, i) => p === (i ? st.sol[i - 1] : st.s))) return { go: st.sol[s.length - 1], way: st.sol.slice(s.length - 1) }; const W = way(st, read(st, s)); if (W) return { go: W[0], way: W }; let k = s.length - 2; for (; k > 0 && !way(st, read(st, s, k)); k--); return { back: s.length - 1 - k }; }
