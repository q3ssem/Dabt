// boards for pin: node gen.mjs seed seconds. One line a board, with its states, and how many of its parts could go without changing the count.
import * as R from './rules.js';
const D = 4, cell = () => [ri(D), ri(4)], uniq = l => new Set(l.map(String)).size === l.length;
const ok = st => st.pins.length > 1 && st.pins[0].teeth.length && st.pins.every((p, i) => p.teeth.length && p.walls.length && p.teeth.length <= 3 && uniq(p.teeth) && uniq(p.walls) && p.at[0] < R.top(st, i) && R.fits(st, i, ...p.at)) && st.ties.length <= 4 && st.ties.every(([i, d, f, j, k]) => i !== j && i < st.pins.length && j < st.pins.length && k >= 1 && k <= R.top(st, j) && d <= R.top(st, i) && R.fits(st, i, d, f)) && uniq(st.ties.map(t => [t[3], t[4]]));
const direct = st => scan(st, (s, n) => n[0] >= s[0]).par;
const tie = n => { const i = ri(n), j = (i + 1 + ri(n - 1)) % n; return [i, ri(D), ri(4), j, 1 + ri(D)]; };
const pin = () => ({ teeth: Array.from({ length: 1 + ri(2) }, () => [ri(3), ri(4)]), walls: Array.from({ length: 4 }, cell), at: [ri(2), ri(4)] });
function first() { for (;;) { const st = { D, pins: [pin(), pin(), pin()], ties: [tie(3), tie(3)] }; if (ok(st)) return st; } }
function mut(n) { const q = ri(10), p = pick(n.pins); if (q < 3) p.walls.push(cell()); else if (q < 5) p.walls.splice(ri(p.walls.length), 1); else if (q < 6) p.teeth[ri(p.teeth.length + 1)] = [ri(3), ri(4)]; else if (q < 7) p.teeth.splice(ri(p.teeth.length), 1); else if (q < 9) { if (n.ties.length < 4 && rnd() < .4) n.ties.push(tie(n.pins.length)); else n.ties[ri(n.ties.length || 1)] = tie(n.pins.length); } else p.at = [ri(3), ri(4)]; p.teeth = p.teeth.filter(Boolean); }
const look = st => -.05 * st.pins.reduce((z, p) => z + p.walls.length, 0);
const less = st => [...st.ties.map((_, i) => ({ ...st, ties: st.ties.filter((_, j) => j !== i) })), ...st.pins.flatMap((p, i) => ['teeth', 'walls'].flatMap(k => p[k].map((_, j) => { const n = cp(st); n.pins[i][k].splice(j, 1); return n; }))), ...st.pins.flatMap((_, i) => i && !st.ties.some(t => t[0] === i || t[3] === i) ? [{ ...cp(st), pins: st.pins.filter((_, j) => j !== i), ties: st.ties.map(t => [t[0] - (t[0] > i), t[1], t[2], t[3] - (t[3] > i), t[4]]) }] : [])];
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
const val = st => { const r = scan(st); if (!r.full) return -9; if (!r.par) return -4 + Math.min(r.n, 400) / 400; const v = Math.min(r.par, aim) - 1.5 * Math.max(0, r.par - aim) + Math.min(r.n, 450) / 100 - 6 * r.lost / r.n - (r.dead ? 2 : 0) - (r.par > 4 && plain(st, r.par) ? 5 : 0) + look(st, r); return r.par >= aim && r.n > 380 && !r.lost ? v + 3 - .7 * Math.max(0, idle(st, r.par) - 1) : v; };
const step = s => { for (let t = 0; t < 80; t++) { const n = cp(s); for (let k = 1 + ri(3); k--;) mut(n); if (ok(n)) return n; } return s; };
const end = Date.now() + secs * 1000;
while (Date.now() < end) {
  let s = first(), v = val(s), T = 1.5, best = s, bv = v;
  for (let i = 0; i < 900 && Date.now() < end; i++) { const n = step(s), u = val(n); if (u >= v || rnd() < Math.exp((u - v) / T)) { s = n; v = u; if (v > bv) { best = s; bv = v; } } T = Math.max(.1, T * .9985); }
  s = best; let r = scan(s); if (!good(s, r)) continue;
  for (let again = true; again;) { again = false; for (const n of less(s)) { if (!ok(n)) continue; const u = scan(n, null, 20000); if (u.par === r.par && good(n, u)) { s = n; r = u; again = true; break; } } }
  const spare = idle(s, r.par); if (spare > 1) continue;
  console.log(JSON.stringify({ n: r.n, spare, st: { par: r.par, ...s, sol: r.sol } }));
}
