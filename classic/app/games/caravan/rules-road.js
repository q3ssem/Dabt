// The second half of the caravan's road: the mat, the hollow stones, the sand and the boards of the channel. The rules alone.
/* ---------- the mat: an end frond goes inwards, and a new row of the mat comes down ---------- */
/** s: n fronds, rows, marks [row, column, face], fold: the frond with two faces (its other face is n). a move is [side, column]: side 0 left, 1 right; the frond lands in that column */
export const plaits = s => { const o = []; for (let c = 1; c < s.n - 1; c++) o.push([0, c], [1, c]); return o; };
/** the order of the fronds after the moves, row by row; every row is a list of [frond, turned] */
export function weave(s, moves) { let p = Array.from({ length: s.n }, (_, i) => [i, 0]); const rows = [p]; for (const [side, c] of moves) { p = p.slice(); const [x, t] = side ? p.pop() : p.shift(); p.splice(c, 0, [x, x === s.fold ? t ^ 1 : t]); rows.push(p); } return rows; }
export const face = (s, [x, t]) => x === s.fold && t ? s.n : x;
/** the marks that the woven rows do not meet, as indices */
export const torn = (s, moves) => { const w = weave(s, moves); return s.marks.map((m, i) => [m, i]).filter(([[r, c, f]]) => r < moves.length && face(s, w[r + 1][c]) !== f).map(q => q[1]); };
export const woven = (s, moves) => moves.length === s.rows && !torn(s, moves).length;
/** the ways to go on to the end, up to max */
export function plait(s, moves = [], max = 2) { const out = [], go = m => { if (out.length >= max || torn(s, m).length) return; if (m.length === s.rows) return void out.push(m); for (const q of plaits(s)) go([...m, q]); }; go(moves.slice()); return out; }
/* ---------- the stones: a knock where four of them meet tells how many are hollow ---------- */
/** s: H, W, two (pairs under one beam), knocks [row, column, pulses]. unit: which stone is one with which */
export function units(s) { const u = []; for (let i = 0; i < s.H * s.W; i++) { const q = s.two.find(p => p[1] === i); u.push(q ? q[0] : i); } return u; }
export const round = (s, [r, c]) => { const u = units(s), a = r * s.W + c; return [...new Set([a, a + 1, a + s.W, a + s.W + 1].map(i => u[i]))]; };
/** on: a set of the units marked hollow. do they agree with every knock? */
export const agrees = (s, on) => s.knocks.every(k => round(s, k).filter(u => on.has(u)).length === k[2]);
export function hollows(s, max = 2) { const u = [...new Set(units(s))], R = s.knocks.map(k => [round(s, k), k[2]]), a = {}, out = []; const go = i => { if (out.length >= max) return; if (i === u.length) return void out.push(u.filter(x => a[x])); for (const v of [0, 1]) { a[u[i]] = v; if (R.every(([q, n]) => { if (!q.includes(u[i])) return true; let lo = 0, hi = 0; for (const x of q) { if (a[x] === undefined) hi++; else { lo += a[x]; hi += a[x]; } } return lo <= n && n <= hi; })) go(i + 1); a[u[i]] = undefined; } }; go(0); return out; }
/* ---------- the sand: a heap goes down one handful after the other, each to the lowest neighbour that is lower, until none is ---------- */
/** s: rows of cells, base, out (for each cell where its grooves lead, the deepest first), bar [from, to]: a sill of two steps, heaps: handfuls in each, want: handfuls on each cell at the end */
export function run(s, h, x) { const road = [x]; for (;;) { let b = -1; for (const y of s.out[x]) if (h[x] - h[y] >= (s.bar?.[0] === x && s.bar[1] === y ? 2 : 1) && (b < 0 || h[y] < h[b])) b = y; if (b < 0) return road; road.push(x = b); } }
/** acts: [heap, cell] in their order. gives the heights */
export function poured(s, acts) { const h = s.base.slice(); for (const [j, x] of acts) for (let k = s.heaps[j]; k; k--) h[run(s, h, x).at(-1)]++; return h; }
export const rests = (s, h) => h.every((v, i) => v - s.base[i] === s.want[i]);
/** every way that ends in the wanted shape, up to max; heaps of one size count as one. the sand never goes away, so a cell over its mark ends the search */
export function pours(s, from = [], max = 99) { const out = [], go = p => { if (out.length >= max) return; const h = poured(s, p); if (h.some((v, i) => v - s.base[i] > s.want[i])) return; if (p.length === s.heaps.length) return void out.push(p); const seen = new Set; s.heaps.forEach((n, j) => { if (seen.has(n) || p.some(q => q[0] === j)) return; seen.add(n); for (const x of s.rows[0]) go([...p, [j, x]]); }); }; go(from.slice()); return out; }
/* ---------- the channel: boards with windows slide, and carry the silt that sits in them ---------- */
/** s: cols 5, boards [windows of 0..2], home (where each board stands), silt (columns in the pit), exit, drain [board, place] that must stay open.
    a state is { p: places of the boards, q: for each lump its [level, column] or null when it is out }; level 0 is the pit, level b+1 is in board b */
export const begin = s => ({ p: s.home.slice(), q: s.silt.map(c => [0, c]) });
export const shut = (s, b, v) => s.drain?.[0] === b && s.drain[1] === v;
const taken = (a, l, c) => a.q.some(x => x && x[0] === l && x[1] === c);
/** may the board go there? it passes every place on its way */
export function slides(s, a, b, to) { if (to < 0 || to > 2 || to === a.p[b]) return false; const d = Math.sign(to - a.p[b]); for (let v = a.p[b] + d; ; v += d) { if (shut(s, b, v)) return false; if (v === to) return true; } }
export function push(s, a, b, to) { const d = to - a.p[b]; return { p: a.p.map((v, i) => i === b ? to : v), q: a.q.map(x => x && x[0] === b + 1 ? [x[0], x[1] + d] : x) }; }
/** may a lump go up (1) or down (-1)? */
export function climbs(s, a, i, d) { const x = a.q[i]; if (!x) return false; const [l, c] = x, n = s.boards.length; if (d < 0) return l > 1 && s.boards[l - 2].includes(c - a.p[l - 2]) && !taken(a, l - 1, c); return l === n ? c === s.exit : s.boards[l].includes(c - a.p[l]) && !taken(a, l + 1, c); }
export const climb = (s, a, i, d) => ({ p: a.p, q: a.q.map((x, k) => k !== i ? x : d > 0 && x[0] === s.boards.length ? null : [x[0] + d, x[1]]) });
export const clean = (s, a) => a.q.every(x => !x) && a.p.every((v, i) => v === s.home[i]);
const name = a => a.p.join('') + '|' + a.q.map(x => x ? x.join('') : 'x').sort().join();
/** the shortest way to the end from here: moves ['b', board, place] or ['s', lump, up or down], or null. size: how many states were seen */
export function service(s, a = begin(s)) { const seen = new Map([[name(a), null]]), q = [a]; for (let h = 0; h < q.length; h++) { const x = q[h]; if (clean(s, x)) { const r = []; let k = name(x); while (seen.get(k)) { const [p, m] = seen.get(k); r.unshift(m); k = p; } r.size = seen.size; return r; }
  const put = (y, m) => { const k = name(y); if (!seen.has(k)) { seen.set(k, [name(x), m]); q.push(y); } }; s.boards.forEach((_, b) => { for (let v = 0; v < 3; v++) if (slides(s, x, b, v)) put(push(s, x, b, v), ['b', b, v]); }); x.q.forEach((_, i) => { for (const d of [1, -1]) if (climbs(s, x, i, d)) put(climb(s, x, i, d), ['s', i, d]); }); } return null; }
