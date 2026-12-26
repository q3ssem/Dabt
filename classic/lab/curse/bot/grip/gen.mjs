// boards for grip: node gen.mjs seed seconds. One line a board, with its states, and how many of its parts could go without changing the count.
import * as R from './rules.js';
const X = 12, P = 11, uniq = l => new Set(l).size === l.length;
const ok = st => st.rails.every(r => r.bites.length && r.bites.length <= 5 && r.rests.length <= 4 && uniq(r.bites) && uniq(r.rests) && r.rests.includes(r.goal) && r.rests.includes(r.at) && r.at !== r.goal && r.hold.every((h, b) => !h || r.bites.includes((b ? st.car : r.fix) - r.at)));
const off = (st, s) => st.rails.reduce((z, r, i) => z + Math.abs(s[1 + 3 * i] - r.goal), 0), strict = st => scan(st, (s, n) => off(st, n) <= off(st, s)).par;
// pressing on: every drag of the carriage brings the loads closer. A board where even an empty return is not enough, and a load has to give way, is worth more
const direct = st => scan(st, (s, n, m) => m[0] !== 's' || off(st, n) < off(st, s)).par;
const some = (n, f) => [...new Set(Array.from({ length: n }, f))], bite = () => ri(X + P) - X;
const rail = () => { const rests = some(2, () => ri(X + 1)); return { fix: ri(P + 1), bites: some(2, bite), rests, at: rests[0], goal: rests.at(-1), hold: [0, 0] }; };
function first() { for (;;) { const st = { X, P, car: ri(P + 1), rails: [rail(), rail()] }; if (ok(st)) return st; } }
function mut(n) { const q = ri(9), r = pick(n.rails); if (q < 3) r.bites[ri(r.bites.length + 1)] = bite(); else if (q < 4) r.bites.splice(ri(r.bites.length), 1); else if (q < 5) r.rests[ri(r.rests.length + 1)] = ri(X + 1); else if (q < 6) r.goal = pick(r.rests); else if (q < 7) r.at = pick(r.rests); else if (q < 8) r.fix = ri(P + 1); else n.car = ri(P + 1); r.bites = r.bites.filter(v => v !== undefined); }
const look = (st, r) => (r.par > 7 && strict(st) !== r.par ? 2 : 0) - .15 * st.rails.reduce((z, r) => z + r.bites.length + r.rests.length, 0);
const less = st => st.rails.flatMap((r, i) => ['bites', 'rests'].flatMap(k => r[k].flatMap((v, j) => { if (k === 'rests' && (v === r.at || v === r.goal)) return []; const n = cp(st); n.rails[i][k].splice(j, 1); return [n]; })));
const [seed = 1, secs = 20] = process.argv.slice(2).map(Number); let a = seed * 7919 | 0;
const rnd = () => { a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, ri = n => rnd() * n | 0, pick = l => l[ri(l.length)], cp = o => JSON.parse(JSON.stringify(o));
const aim = 9 + (seed % 6 + 6) % 6; // the length this seed looks for, 9 to 14
/** every state: how many, the shortest win, and how many can no longer win. pass refuses moves, for trying a poorer way of playing */
function scan(st, pass, cap = 2500) {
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
  for (let i = 0; i < 1500 && Date.now() < end; i++) { const n = step(s), u = val(n); if (u >= v || rnd() < Math.exp((u - v) / T)) { s = n; v = u; if (v > bv) { best = s; bv = v; } } T = Math.max(.1, T * .9985); }
  s = best; let r = scan(s); if (!good(s, r)) continue;
  for (let again = true; again;) { again = false; for (const n of less(s)) { if (!ok(n)) continue; const u = scan(n, null, 20000); if (u.par === r.par && good(n, u)) { s = n; r = u; again = true; break; } } }
  const spare = idle(s, r.par); if (spare > 1) continue;
  console.log(JSON.stringify({ n: r.n, spare, st: { par: r.par, ...s, sol: r.sol } }));
}
