// The rulers of the map. The rules alone: no drawing, no sound, no words.
// The map is a net of points, W across and H down, every odd row half a step to the right: so each point has six neighbours at one distance, and a ruler is as long in all six ways it can point (0 right, then round with the clock).
// pegs: points where wood stands. hole: where all the tips must meet. rulers: { len, rail: [points in a row], stops: [places of the rail where the holder may rest], at: [place, way] }
// Nothing lies on anything: a ruler may not touch a peg, a holder or another ruler, neither at rest nor on its way. Two tips may touch in the hole and nowhere else.
// s = [place, way, place, way, …]. m = [ruler, 0, place] one slide of the holder with its ruler, however long, or [ruler, 1, way] one turn, however wide, either way round
export const W = 7, H = 8, A = W * H;
/** the neighbour of a point in one of the six ways, or -1 */
export const next = (c, d) => { if (c < 0) return -1; let x = c % W, y = c / W | 0; const o = y & 1; if (d === 0) x++; else if (d === 3) x--; else { y += d < 3 ? 1 : -1; x += d === 1 || d === 5 ? o : o - 1; } return x < 0 || y < 0 || x >= W || y >= H ? -1 : y * W + x; };
const far = (c, d, n) => { while (n-- && c >= 0) c = next(c, d); return c; };
export const lies = (st, i, k, d) => { const r = st.rulers[i], o = []; for (let n = 0, c = r.rail[k]; n <= r.len; n++, c = next(c, d)) o.push(c); return o; };
export const tip = (st, s, i) => lies(st, i, s[2 * i], s[2 * i + 1]).pop();
/** what stands in the way of ruler i, by point: 'peg', the number of another ruler, or nothing. In the hole the tip of another is no hindrance to a tip */
const others = (st, s, i) => { const o = new Map(st.pegs.map(c => [c, 'peg'])); st.rulers.forEach((_, j) => { if (j !== i) for (const c of lies(st, j, s[2 * j], s[2 * j + 1])) o.set(c, j); }); return o; };
const met = (st, s, i, c) => c === st.hole && st.rulers.every((_, j) => j === i || !lies(st, j, s[2 * j], s[2 * j + 1]).includes(c) || tip(st, s, j) === c);
const hit = (st, s, i, O, cells, ends) => { for (const c of cells) if (c < 0) return { c, by: 'edge' }; for (const c of cells) if (O.has(c) && !(ends.includes(c) && met(st, s, i, c))) return { c, by: O.get(c) }; return null; };
/** the points a ruler passes over in one step of a turn */
const sweep = (st, i, k, d, e) => { const o = [], r = st.rulers[i]; for (let a = 0; a <= r.len; a++) for (let b = 0; a + b <= r.len; b++) o.push(far(far(r.rail[k], d, a), e, b)); return o; };
/** null when the move is free, or { c, by }: the point where it is stopped, and by what */
export const stopped = (st, s, [i, how, to]) => {
  const k = s[2 * i], d = s[2 * i + 1], O = others(st, s, i), end = (q, w) => lies(st, i, q, w).pop();
  if (!how) { for (let q = k, z = Math.sign(to - k); q !== to;) { q += z; const L = lies(st, i, q, d), x = hit(st, s, i, O, L, [L[L.length - 1]]); if (x) return x; } return null; }
  let first = null; for (const z of [1, 5]) { let w = d, x = null; while (w !== to && !x) { const v = (w + z) % 6; x = hit(st, s, i, O, sweep(st, i, k, w, v), [end(k, w), end(k, v)]); w = v; } if (!x) return null; first ||= x; } return first;
};
export const fresh = st => st.rulers.flatMap(r => r.at);
export const apply = (st, s, [i, how, to]) => { const n = s.slice(); n[2 * i + how] = to; return n; };
export const moves = (st, s) => { const o = []; st.rulers.forEach((r, i) => { for (const k of r.stops) if (k !== s[2 * i]) o.push([i, 0, k]); for (let d = 0; d < 6; d++) if (d !== s[2 * i + 1]) o.push([i, 1, d]); }); return o.filter(m => !stopped(st, s, m)).map(m => ({ m, s: apply(st, s, m) })); };
export const won = (st, s) => st.rulers.every((_, i) => tip(st, s, i) === st.hole);
export const key = s => s.join();
