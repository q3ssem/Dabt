// boards for breath: node gen.mjs seed seconds. One line a board, with its states, and how many of its parts could go without changing the count.
import * as R from './rules.js';
const uniq = l => new Set(l.map(String)).size === l.length;
const ok = st => st.ports.length <= 7 && st.ports.length > 3 && st.at < st.ports.length && uniq(st.ports) && st.ports.every(p => p[1].length) && st.need.every((_, k) => st.ports.some(p => p[0] === 'out' && p[2] === k)) && st.caps.every((c, j) => st.air[j] <= c && st.ports.some(p => p[1].includes(j))) && st.ports[st.at];
// pressing on: charge one latch, fire it, and only then think of the next. Nothing is put by.
const direct = st => scan(st, (s, n) => n[1] === s[1] || n[1] === st.need.length || !n.slice(2).some(Boolean)).par;
const sub = N => { const l = [...Array(N).keys()].filter(() => rnd() < .5); return l.length ? l : [ri(N)]; };
function first() { for (;;) { const N = 3, K = 3, st = { caps: Array.from({ length: N }, () => 2 + ri(3)), air: Array(N).fill(0), need: Array.from({ length: K }, () => 1 + ri(5)), ports: [['in', sub(N)], ['in', sub(N)], ...Array.from({ length: K }, (_, k) => ['out', sub(N), k])], at: 0 }; if (ok(st)) return st; } }
function mut(n) { const q = ri(7), N = n.caps.length; if (q < 2) n.caps[ri(N)] = 2 + ri(3); else if (q < 4) n.need[ri(n.need.length)] = 1 + ri(6); else if (q < 6) pick(n.ports)[1] = sub(N); else if (n.ports.length < 7 && rnd() < .5) n.ports.push(['in', sub(N)]); else { const i = ri(n.ports.length); if (n.ports[i][0] === 'in') n.ports.splice(i, 1); } }
// long runs of pulses are only counting
const look = (st, r) => { let run = 0, o = 0; for (const m of r.sol) { run = m === 'p' ? run + 1 : 0; if (run > 3) o++; } return -.6 * o; };
const less = st => [...st.ports.map((_, i) => ({ ...st, at: st.at - (st.at > i), ports: st.ports.filter((_, j) => j !== i) })), ...st.ports.flatMap((p, i) => p[1].length > 1 ? p[1].map((_, j) => { const n = cp(st); n.ports[i][1].splice(j, 1); return n; }) : [])];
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
/** does simply pressing on towards the goal get there at all? */
const plain = (st, par) => { return direct(st, par) > 0; };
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
