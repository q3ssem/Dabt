// The rulers of the map. The rules alone: no drawing, no sound, no words.
// The map is a net of points, W across and H down, every odd row half a step to the right: so each point has six neighbours at one distance, and a ruler is as long in all six ways it can point (0 right, then round with the clock).
// pegs: points where wood stands. hole: where all the tips must meet. rulers: { len, rail: [points in a row], stops: [places of the rail where the holder may rest], at: [place, way] }
// Nothing lies on anything: a ruler may not touch a peg, a holder or another ruler, neither at rest nor on its way. Two tips may touch in the hole and nowhere else.
// Second showing, bar: [point, point] a stop that slides between two points and stands at one of them as a peg does; it is not moved onto a ruler. Third, slim: [ruler, ruler] two holders in narrow rails: the holder of one is moved only while the mate stands by it; turning needs no one.
// s has the place of the bar after the rulers, and the mate at its end. m = ['bar'] or ['by', which]
// s = [place, way, place, way, …]. m = [ruler, 0, place] one slide of the holder with its ruler, however long, or [ruler, 1, way] one turn, however wide, either way round
export const W = 7, H = 8, A = W * H;
/** the neighbour of a point in one of the six ways, or -1 */
export const next = (c, d) => { if (c < 0) return -1; let x = c % W, y = c / W | 0; const o = y & 1; if (d === 0) x++; else if (d === 3) x--; else { y += d < 3 ? 1 : -1; x += d === 1 || d === 5 ? o : o - 1; } return x < 0 || y < 0 || x >= W || y >= H ? -1 : y * W + x; };
const far = (c, d, n) => { while (n-- && c >= 0) c = next(c, d); return c; };
export const lies = (st, i, k, d) => { const r = st.rulers[i], o = []; for (let n = 0, c = r.rail[k]; n <= r.len; n++, c = next(c, d)) o.push(c); return o; };
export const tip = (st, s, i) => lies(st, i, s[2 * i], s[2 * i + 1]).pop();
/** what stands in the way of ruler i, by point: 'peg', the number of another ruler, or nothing. In the hole the tip of another is no hindrance to a tip */
const others = (st, s, i) => { const o = new Map(st.pegs.map(c => [c, 'peg'])); if (st.bar) o.set(st.bar[s[2 * st.rulers.length]], 'bar'); st.rulers.forEach((_, j) => { if (j !== i) for (const c of lies(st, j, s[2 * j], s[2 * j + 1])) o.set(c, j); }); return o; };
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
export const fresh = st => [...st.rulers.flatMap(r => r.at), ...(st.bar ? [0] : []), ...(st.slim ? [0] : [])];
/** the ruler that lies where the bar would go, or -1 */
export const under = (st, s) => st.rulers.findIndex((_, j) => lies(st, j, s[2 * j], s[2 * j + 1]).includes(st.bar[1 - s[2 * st.rulers.length]]));
export const held = (st, s, i) => !!st.slim && st.slim.includes(i) && st.slim[s[s.length - 1]] !== i;
export const why = (st, s, m) => { const [i, how, to] = m; if (i === 'bar') return !st.bar ? 'same' : under(st, s) >= 0 ? 'under' : null; if (i === 'by') return !st.slim || how === s[s.length - 1] ? 'same' : null; if (s[2 * i + how] === to) return 'same'; if (!how && held(st, s, i)) return 'slim'; const x = stopped(st, s, m); return !x ? null : ['peg', 'bar', 'edge'].includes(x.by) ? x.by : 'ruler'; };
export const apply = (st, s, [i, how, to]) => { const n = s.slice(), k = 2 * st.rulers.length; if (i === 'bar') n[k] = 1 - s[k]; else if (i === 'by') n[n.length - 1] = how; else n[2 * i + how] = to; return n; };
export const moves = (st, s) => { const o = []; st.rulers.forEach((r, i) => { if (!held(st, s, i)) for (const k of r.stops) if (k !== s[2 * i]) o.push([i, 0, k]); for (let d = 0; d < 6; d++) if (d !== s[2 * i + 1]) o.push([i, 1, d]); }); return [...o.filter(m => !stopped(st, s, m)), ...(st.bar && under(st, s) < 0 ? [['bar']] : []), ...(st.slim ? [['by', 1 - s[s.length - 1]]] : [])].map(m => ({ m, s: apply(st, s, m) })); };
export const won = (st, s) => st.rulers.every((_, i) => tip(st, s, i) === st.hole);
export const key = s => s.join();
/** how many steps of the net each tip is from the hole */
export const near = (st, s) => st.rulers.reduce((z, _, i) => { const a = tip(st, s, i), b = st.hole, ya = a / W | 0, yb = b / W | 0, xa = a % W - (ya - (ya & 1)) / 2, xb = b % W - (yb - (yb & 1)) / 2, dx = xa - xb, dy = ya - yb; return z + Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dx + dy)); }, 0);
export const plain = st => { const { slim, ...o } = st; if (st.show > 2) return o; const { bar, ...q } = o; return q; };
