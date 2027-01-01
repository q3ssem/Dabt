// What every gen.mjs of the 96 shares: dice, a full search, what is asked of a board, and the climb towards one.
//   await make({ R, first, mut, ok, less, look, as, emit })      node gen.mjs seed seconds show
// first(d, show): a board by chance · mut(st, d, show): changes it in place · ok(st): is it well laid out · less(st): the boards with one part taken away · look(st, r): a small liking of its own
export const LOW = [0, 8, 9, 10], HIGH = [0, 15, 18, 20];
export const dice = seed => { let a = seed * 7919 | 0; const r = () => { a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, i = n => r() * n | 0; return { r, i, of: l => l[i(l.length)], mix: l => { const o = l.slice(); for (let k = o.length; k > 1;) { const j = i(k--); [o[k], o[j]] = [o[j], o[k]]; } return o; } }; };
export const cp = o => JSON.parse(JSON.stringify(o));
/** every state, the shortest answer, and how many states are lost */
export function scan(R, st, cap = 20000) {
  const s0 = R.fresh(st), id = new Map([[R.key(s0), 0]]), q = [s0], D = [0], P = [-1], M = [null], back = [[]], ends = []; if (R.won(st, s0)) return { n: 0, par: 0, lost: 0, sol: [], full: true };
  for (let i = 0; i < q.length; i++) { if (q.length > cap) return { n: q.length, par: ends.length ? D[ends[0]] : 0, full: false, lost: 0, sol: [] }; if (R.won(st, q[i])) { ends.push(i); continue; }
    for (const { m, s } of R.moves(st, q[i])) { const k = R.key(s); let j = id.get(k); if (j === undefined) { id.set(k, j = q.length); q.push(s); D.push(D[i] + 1); P.push(i); M.push(m); back.push([]); } back[j].push(i); } }
  const live = new Uint8Array(q.length), z = ends.slice(); for (const e of ends) live[e] = 1; for (const e of z) for (const b of back[e]) if (!live[b]) { live[b] = 1; z.push(b); }
  const r = { n: q.length, par: ends.length ? D[ends[0]] : 0, lost: q.length - z.length, sol: [], full: true }; if (r.par) for (let i = ends[0]; i; i = P[i]) r.sol.unshift(M[i]); return r;
}
/** the fewest moves, keep(a, b) says which may be used; 0 when there is no way, -1 when there is too much to look at */
export const least = (R, st, keep, cap = 60000) => { const s0 = R.fresh(st), D = new Map([[R.key(s0), 0]]), q = [s0]; for (const a of q) { const d = D.get(R.key(a)); if (R.won(st, a)) return d; if (q.length > cap) return -1; for (const { s } of R.moves(st, a)) { if (keep && !keep(a, s)) continue; const k = R.key(s); if (!D.has(k)) { D.set(k, d + 1); q.push(s); } } } return 0; };
/** the fewest moves without ever going back; 0 when that does not win, as it has to be */
export const straight = (R, st) => least(R, st, (a, b) => R.near(st, b) <= R.near(st, a));
/** how much there is to choose from on the way: the share of steps that offer fewer than three moves */
export const tight = (R, st, sol) => { let s = R.fresh(st), n = 0; for (const m of sol) { if (R.moves(st, s).length < 3) n++; s = R.apply(st, s, m); } return n / sol.length; };
export const fit = (R, st, r, show) => r.full && r.par >= LOW[show] && r.par <= HIGH[show] && r.n >= 400 && !r.lost && !straight(R, st) && (show < 2 || least(R, R.plain(st)) !== r.par) && tight(R, st, r.sol) <= .4;
export async function make({ R, first, mut, ok, less = () => [], look = () => 0, cap = 12000, turns = 700, spares = 1, as = 0, emit }) {
  // as: climb by the demands of another showing; emit(st, out): makes of what was found what was asked for
  const [seed = 1, secs = 20, real = 1] = process.argv.slice(2).map(Number), show = as || real, out = (st, r, spare = 0) => console.log(JSON.stringify({ n: r.n, spare, tight: +tight(R, st, r.sol).toFixed(2), st: { ...st, show: real, par: r.par, sol: r.sol } })), d = dice(seed * 31 + show), aim = LOW[show] + 2 + seed % (HIGH[show] - LOW[show] - 2), idle = (st, par) => less(st).filter(n => ok(n) && least(R, n) === par).length;
  const val = st => { const r = scan(R, st, cap); if (!r.full) return -9; if (!r.par) return -5 + Math.min(r.n, 400) / 400; let v = Math.min(r.par, aim) - 1.5 * Math.max(0, r.par - aim) + Math.min(r.n, 480) / 60 - 8 * r.lost / r.n + look(st, r); if (r.lost) v -= 2; if (r.par <= 3) v -= 11; else { const q = straight(R, st); if (q) v -= 11 - Math.min(6, (q - r.par) * .8); if (show > 1 && least(R, R.plain(st)) === r.par) v -= 4; v -= 3 * tight(R, st, r.sol); if (r.par >= aim - 1 && r.n >= 400) v -= .6 * Math.max(0, idle(st, r.par) - spares); } return v; };
  const step = s => { for (let t = 0; t < 80; t++) { const n = cp(s); for (let k = 1 + d.i(3); k--;) mut(n, d, show); if (ok(n)) return n; } return s; }, end = Date.now() + secs * 1000;
  while (Date.now() < end) {
    let s; do { s = first(d, show); s.show = show; } while (!ok(s)); // plain() asks which showing it is
     let v = val(s), T = 1.5, best = s, bv = v;
    for (let i = 0; i < turns && Date.now() < end; i++) { const n = step(s), u = val(n); if (u >= v || d.r() < Math.exp((u - v) / T)) { s = n; v = u; if (v > bv) { best = s; bv = v; } } T = Math.max(.1, T * .994); }
    s = best; let r = scan(R, s, cap * 2); if (!fit(R, s, r, show)) { if (process.env.WHY) console.error(r.par, r.n, r.lost, r.par && straight(R, s), bv.toFixed(1), JSON.stringify(s)); continue; }
    for (let again = true; again;) { again = false; for (const n of less(s)) { if (!ok(n)) continue; const u = scan(R, n, cap * 2); if (u.par === r.par && fit(R, n, u, show)) { s = n; r = u; again = true; break; } } }
    const spare = idle(s, r.par); if (spare > spares) { if (process.env.WHY) console.error('idle', spare); continue; }
    if (emit) emit(s, out); else out(s, r, spare);
  }
}
