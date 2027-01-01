// boards for walk, second and third showing: node gen.mjs seed seconds show
import * as R from './rules.js'; import { make, cp } from '../tools/lib.mjs';
let d; const rnd = () => d.r(), ri = n => d.i(n), pick = l => d.of(l);
const W = 5, H = 6, A = W * H, same = ([a, b], [c, d]) => a === c && b === d || a === d && b === c, all = [];
for (let c = 0; c < A; c++) { if (c % W < W - 1) all.push([c, c + 1]); if (c + W < A) all.push([c, c + W]); }
const ok0 = st => { const g = st.gates.length; if (g < 2 || g > 3 || st.wait.length > 3 || st.at === st.goal || st.wait.includes(st.goal)) return false; return far(st) > 0; };
const edges = st => [...st.ways, ...st.gates];
const far = st => { const D = new Map([[st.at, 0]]), q = [st.at]; for (const c of q) for (const n of R.next(st, c)) if (!D.has(n)) { D.set(n, D.get(c) + 1); q.push(n); } return D.get(st.goal) || 0; };
const gate = L => [ri(L), 2 + ri(4)];
function first0() { for (;;) { const L = 14 + ri(5), ways = [], id = [...Array(A).keys()], root = c => id[c] === c ? c : id[c] = root(id[c]); for (const e of all.slice().sort(() => rnd() - .5)) if (root(e[0]) !== root(e[1])) { id[root(e[0])] = root(e[1]); ways.push(e); } for (let k = 3; k--;) { const e = pick(all); if (!ways.some(w => same(w, e))) ways.push(e); }
  const gates = []; for (let k = 3; k--;) { const [e] = ways.splice(ri(ways.length), 1); gates.push([...(rnd() < .5 ? e : [e[1], e[0]]), ...gate(L)]); } const st = { L, ways, gates, wait: [ri(A), ri(A)], at: ri(A), t: 0, goal: ri(A) }; if (ok0(st)) return st; } }
function mut0(n) { const q = ri(9); if (q < 3) { const g = pick(n.gates); [g[2], g[3]] = gate(n.L); } else if (q < 4) { const g = pick(n.gates); [g[0], g[1]] = [g[1], g[0]]; } else if (q < 5) { const [g] = n.gates.splice(ri(n.gates.length), 1), [w] = n.ways.splice(ri(n.ways.length), 1); n.ways.push([g[0], g[1]]); n.gates.push([...w, g[2], g[3]]); } else if (q < 6) { const e = pick(all); if (!edges(n).some(w => same(w, e))) { n.ways.splice(ri(n.ways.length), 1); n.ways.push(e); } } else if (q < 7) n.wait[ri(n.wait.length)] = ri(A); else if (q < 8) n.goal = ri(A); else n.at = ri(A); }
// pacing to and fro is dull: count it against the board
const look = (st, r) => { let c = st.at, b = -1, o = 0; for (const m of r.sol) { const d = m === 'w' ? c : m; if (d === b && m !== 'w') o++; b = c; c = d; } return -Math.max(0, o - 1) * 1.5 + (r.sol.includes('w') ? 1 : 0); };
// a crossing goes by becoming a free path
const less = st => [...st.gates.map((g, i) => ({ ...st, ways: [...st.ways, [g[0], g[1]]], gates: st.gates.filter((_, j) => j !== i) })), ...st.wait.map((_, i) => ({ ...st, wait: st.wait.filter((_, j) => j !== i) }))];
const land = L => [ri(A), ri(L), 2 + ri(5)], first = (q, show) => { d = q; const st = first0(); st.land = land(st.L); if (show > 2) st.post = 1; return st; };
const ok = st => ok0(st) && st.land[0] !== st.at && st.land[1] < st.L && R.next(st, st.land[0]).length > 1, mut = (n, q) => { d = q; if (rnd() < .2) n.land = rnd() < .5 ? [n.land[0], ...land(n.L).slice(1)] : land(n.L); else mut0(n); };
await make({ R, first, mut, ok, less, turns: 600, cap: 3000, look, spares: 1 });
