// boards for walk: node gen.mjs seed seconds. One line a board, with its states, and how many of its parts could go without changing the count.
import * as R from './rules.js';
const W = 5, H = 6, A = W * H, same = ([a, b], [c, d]) => a === c && b === d || a === d && b === c, all = [];
for (let c = 0; c < A; c++) { if (c % W < W - 1) all.push([c, c + 1]); if (c + W < A) all.push([c, c + W]); }
const ok = st => { const g = st.gates.length; if (g < 3 || g > 8 || st.wait.length > 3 || st.at === st.goal || st.wait.includes(st.goal)) return false; return far(st) > 0; };
const edges = st => [...st.ways, ...st.gates];
const far = st => { const D = new Map([[st.at, 0]]), q = [st.at]; for (const c of q) for (const n of R.near(st, c)) if (!D.has(n)) { D.set(n, D.get(c) + 1); q.push(n); } return D.get(st.goal) || 0; };
const direct = (st, par) => { const d = far(st); return d === par ? d : 0; };
const gate = L => [ri(L), 2 + ri(4)];
function first() { for (;;) { const L = 14 + ri(5), ways = [], id = [...Array(A).keys()], root = c => id[c] === c ? c : id[c] = root(id[c]); for (const e of all.slice().sort(() => rnd() - .5)) if (root(e[0]) !== root(e[1])) { id[root(e[0])] = root(e[1]); ways.push(e); } for (let k = 3; k--;) { const e = pick(all); if (!ways.some(w => same(w, e))) ways.push(e); }
  const gates = []; for (let k = 6; k--;) { const [e] = ways.splice(ri(ways.length), 1); gates.push([...(rnd() < .5 ? e : [e[1], e[0]]), ...gate(L)]); } const st = { L, ways, gates, wait: [ri(A), ri(A)], at: ri(A), t: 0, goal: ri(A) }; if (ok(st)) return st; } }
function mut(n) { const q = ri(9); if (q < 3) { const g = pick(n.gates); [g[2], g[3]] = gate(n.L); } else if (q < 4) { const g = pick(n.gates); [g[0], g[1]] = [g[1], g[0]]; } else if (q < 5) { const [g] = n.gates.splice(ri(n.gates.length), 1), [w] = n.ways.splice(ri(n.ways.length), 1); n.ways.push([g[0], g[1]]); n.gates.push([...w, g[2], g[3]]); } else if (q < 6) { const e = pick(all); if (!edges(n).some(w => same(w, e))) { n.ways.splice(ri(n.ways.length), 1); n.ways.push(e); } } else if (q < 7) n.wait[ri(n.wait.length)] = ri(A); else if (q < 8) n.goal = ri(A); else n.at = ri(A); }
// pacing to and fro is dull: count it against the board
const look = (st, r) => { let c = st.at, b = -1, o = 0; for (const m of r.sol) { const d = m === 'w' ? c : m; if (d === b && m !== 'w') o++; b = c; c = d; } return -Math.max(0, o - 1) * 1.5 + (r.sol.includes('w') ? 1 : 0); };
// a crossing goes by becoming a free path
const less = st => [...st.gates.map((g, i) => ({ ...st, ways: [...st.ways, [g[0], g[1]]], gates: st.gates.filter((_, j) => j !== i) })), ...st.wait.map((_, i) => ({ ...st, wait: st.wait.filter((_, j) => j !== i) }))];
const [seed = 1, secs = 20] = process.argv.slice(2).map(Number); let a = seed * 7919 | 0;
const rnd = () => { a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, ri = n => rnd() * n | 0, pick = l => l[ri(l.length)], cp = o => JSON.parse(JSON.stringify(o));
const aim = 9 + (seed % 6 + 6) % 6; // the length this seed looks for, 9 to 14
/** every state: how many, the shortest win, and how many can no longer win. pass refuses moves, for trying a poorer way of playing */
function scan(st, pass, cap = 30000) {
  const s0 = R.fresh(st), id = new Map([[R.key(s0), 0]]), q = [s0], D = [0], P = [-1], M = [null], back = [[]], ends = []; let dead = 0;
  for (let i = 0; i < q.length && q.length < cap; i++) { if (R.won(st, q[i])) { ends.push(i); continue; } const L = R.moves(st, q[i]); if (!L.length) dead++;
    for (const { m, s } of L) { if (pass && !pass(q[i], s, m)) continue; const k = R.key(s); let j = id.get(k); if (j === undefined) { id.set(k, j = q.length); q.push(s); D.push(D[i] + 1); P.push(i); M.push(m); back.push([]); } back[j].push(i); } }
  const live = new Uint8Array(q.length), z = ends.slice(); for (const e of ends) live[e] = 1; for (const e of z) for (const b of back[e]) if (!live[b]) { live[b] = 1; z.push(b); }
  const r = { n: q.length, par: ends.length ? D[ends[0]] : 0, dead, lost: q.length - z.length, sol: [], full: q.length < cap }; if (r.par) for (let i = ends[0]; i; i = P[i]) r.sol.unshift(M[i]); return r;
}
/** does simply pressing on towards the goal do as well? */
const plain = (st, par) => { const p = direct(st, par); return p > 0 && p <= par; };
const good = (st, r) => ok(st) && r.full && r.par >= 8 && r.par <= 15 && r.n >= 400 && !r.dead && !r.lost && !plain(st, r.par);
/** the parts that could go without changing the count */
const least = st => { let q = [R.fresh(st)], d = 0; const D = new Set([R.key(q[0])]); for (; q.length && D.size < 30000; d++) { const o = []; for (const c of q) { if (R.won(st, c)) return d; for (const { s } of R.moves(st, c)) { const k = R.key(s); if (!D.has(k)) { D.add(k); o.push(s); } } } q = o; } return 0; };
const idle = (st, par) => less(st).filter(n => least(n) === par).length;
const val = st => { const r = scan(st); if (!r.full) return -9; if (!r.par) return -4 + Math.min(r.n, 400) / 400; const v = Math.min(r.par, aim) - 1.5 * Math.max(0, r.par - aim) + Math.min(r.n, 450) / 100 - 6 * r.lost / r.n - (r.dead ? 2 : 0) - (r.par > 4 && plain(st, r.par) ? 2.5 : 0) + look(st, r); return r.par >= 8 && r.n > 380 && !r.lost ? v + 3 - .7 * Math.max(0, idle(st, r.par) - 1) : v; };
const step = s => { for (let t = 0; t < 80; t++) { const n = cp(s); for (let k = 1 + ri(3); k--;) mut(n); if (ok(n)) return n; } return s; };
const end = Date.now() + secs * 1000;
while (Date.now() < end) {
  let s = first(), v = val(s), T = 1.5, best = s, bv = v;
  for (let i = 0; i < 2500 && Date.now() < end; i++) { const n = step(s), u = val(n); if (u >= v || rnd() < Math.exp((u - v) / T)) { s = n; v = u; if (v > bv) { best = s; bv = v; } } T = Math.max(.1, T * .9985); }
  s = best; let r = scan(s); if (!good(s, r)) continue;
  for (let again = true; again;) { again = false; for (const n of less(s)) { if (!ok(n)) continue; const u = scan(n); if (u.par === r.par && good(n, u)) { s = n; r = u; again = true; break; } } }
  const spare = idle(s, r.par); if (spare > 1) continue;
  console.log(JSON.stringify({ n: r.n, spare, st: { par: r.par, ...s, sol: r.sol } }));
}
