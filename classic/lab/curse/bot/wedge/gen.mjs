// boards for wedge: node gen.mjs seed seconds. One line a board, with its states, and how many of its parts could go without changing the count.
import * as R from './rules.js';
const ok = st => { const T = st.tongues, L = st.lids, u = new Set(st.wedges.filter(w => w[1] >= 0).map(w => w[1])); return st.wedges.length + L.length <= 8 && T.length <= 8 && st.need.length && L.every((l, i) => l.in < i && l.steps.length && l.steps.length <= 3 && l.steps.every(S => S.length && S.length <= 3 && new Set(S).size === S.length && S.every(t => T[t] && T[t][0] === i))) && T.every(([l], t) => L[l].steps.some(S => S.includes(t))) && st.wedges.every(([f, p]) => p < 0 ? -2 - p < L.length : T[p] && T[p][1] === f) && u.size === st.wedges.filter(w => w[1] >= 0).length; };
// pressing on: never take a wedge out of a lid that has not come to rest
const direct = st => scan(st, (s, n, [w]) => { if (w === 'p') return true; const t = s[st.lids.length + w]; return t < 0 || s[st.tongues[t][0]] === st.lids[st.tongues[t][0]].steps.length; }).par;
function first() { for (;;) { const N = 3 + ri(2), tongues = [], lids = Array.from({ length: N }, (_, i) => { const mine = Array.from({ length: 1 + ri(3) }, () => tongues.push([i, ri(2)]) - 1); return { in: ri(i + 1) - 1, steps: Array.from({ length: 1 + ri(2) }, () => mine.filter(() => rnd() < .7)) }; }), wedges = Array.from({ length: 3 + ri(2) }, () => [ri(2), -1 - ri(N + 1)]); const st = { lids, tongues, wedges, need: [N - 1] }; if (ok(st)) return st; } }
function mut(n) { const q = ri(9), i = ri(n.lids.length), l = n.lids[i], mine = [...n.tongues.keys()].filter(t => n.tongues[t][0] === i); if (!l.steps.length) return; if (q < 1) l.in = ri(i + 1) - 1; else if (q < 4) { const S = l.steps[ri(l.steps.length + 1)] ||= []; if (l.steps.includes(undefined)) return; const t = pick(mine); if (t === undefined) return; const k = S.indexOf(t); k < 0 ? S.push(t) : S.splice(k, 1); if (!S.length) l.steps.splice(l.steps.indexOf(S), 1); } else if (!n.wedges.length) n.wedges.push([ri(3), -1]); else if (q < 5) n.tongues[ri(n.tongues.length)][1] = ri(3); else if (q < 6) pick(n.wedges)[0] = ri(3); else if (q < 7) pick(n.wedges)[1] = -1 - ri(n.lids.length + 1); else if (q < 8) l.steps[ri(l.steps.length)].push(n.tongues.push([i, ri(3)]) - 1); else if (n.wedges.length < 5 && rnd() < .5) n.wedges.push([ri(3), -1]); else n.wedges.splice(ri(n.wedges.length), 1); }
const look = st => -.1 * (st.tongues.length + st.lids.length);
const drop = (st, t) => { const n = cp(st); n.tongues.splice(t, 1); for (const l of n.lids) l.steps = l.steps.map(S => S.filter(u => u !== t).map(u => u - (u > t))).filter(S => S.length); return n.lids.every(l => l.steps.length) ? n : null; };
const lid = (st, l) => { if (st.need.includes(l) || st.wedges.some(w => w[1] === -2 - l)) return null; const o = st.lids[l].in, mine = st.tongues.map((t, i) => i).filter(i => st.tongues[i][0] === l), T = i => i - mine.filter(m => m < i).length, n = cp(st); n.tongues = n.tongues.filter(t => t[0] !== l).map(([a, f]) => [a - (a > l), f]); n.lids = n.lids.filter((_, i) => i !== l).map(d => ({ in: d.in === l ? o : d.in - (d.in > l), steps: d.steps.map(S => S.map(T)) })); n.wedges = n.wedges.map(([f, p]) => [f, p < -1 && -2 - p > l ? p + 1 : p]); n.need = n.need.map(d => d - (d > l)); return n; };
const less = st => [...st.tongues.map((_, t) => drop(st, t)), ...st.lids.map((_, l) => lid(st, l)), ...st.wedges.map((_, i) => ({ ...st, wedges: st.wedges.filter((_, j) => j !== i) })), ...st.lids.flatMap((l, i) => l.steps.length > 1 ? l.steps.map((_, j) => { const n = cp(st); n.lids[i].steps.splice(j, 1); return n; }) : [])].filter(n => n && ok(n));
const [seed = 1, secs = 20] = process.argv.slice(2).map(Number); let a = seed * 7919 | 0;
const rnd = () => { a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, ri = n => rnd() * n | 0, pick = l => l[ri(l.length)], cp = o => JSON.parse(JSON.stringify(o));
const aim = 9 + (seed % 6 + 6) % 6; // the length this seed looks for, 9 to 14
/** every state: how many, the shortest win, and how many can no longer win. pass refuses moves, for trying a poorer way of playing */
function scan(st, pass, cap = 2000) {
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
const val = st => { const r = scan(st); if (!r.full) return -9; if (!r.par) return -4 + Math.min(r.n, 400) / 400; const v = Math.min(r.par, aim) - 1.5 * Math.max(0, r.par - aim) + Math.min(r.n, 450) / 100 - 6 * r.lost / r.n - (r.dead ? 2 : 0) - (r.par > 4 && plain(st, r.par) ? 5 : 0) + look(st, r); return r.par >= 8 && r.n > 380 && !r.lost ? v + 3 - .7 * Math.max(0, idle(st, r.par) - 1) : v; };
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
