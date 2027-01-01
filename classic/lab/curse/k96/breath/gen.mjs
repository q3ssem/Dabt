// boards for breath, second and third showing: node gen.mjs seed seconds show
import * as R from './rules.js'; import { make, cp, scan, fit, least } from '../tools/lib.mjs';
let d; const rnd = () => d.r(), ri = n => d.i(n), pick = l => d.of(l);
const uniq = l => new Set(l.map(String)).size === l.length;
const ok0 = st => st.ports.length <= 7 && st.ports.length > 3 && st.at < st.ports.length && uniq(st.ports) && st.ports.every(p => p[1].length) && st.need.every((_, k) => st.ports.some(p => p[0] === 'out' && p[2] === k)) && st.caps.every((c, j) => st.air[j] <= c && st.ports.some(p => p[1].includes(j))) && st.ports[st.at];
const sub = N => { const l = [...Array(N).keys()].filter(() => rnd() < .5); return l.length ? l : [ri(N)]; };
function first0() { for (;;) { const N = 3, K = 3, st = { caps: Array.from({ length: N }, () => 2 + ri(3)), air: Array(N).fill(0), need: Array.from({ length: K }, () => 1 + ri(5)), ports: [['in', sub(N)], ['in', sub(N)], ...Array.from({ length: K }, (_, k) => ['out', sub(N), k])], at: 0 }; if (ok0(st)) return st; } }
function mut0(n) { const q = ri(7), N = n.caps.length; if (q < 2) n.caps[ri(N)] = 2 + ri(3); else if (q < 4) n.need[ri(n.need.length)] = 1 + ri(6); else if (q < 6) pick(n.ports)[1] = sub(N); else if (n.ports.length < 7 && rnd() < .5) n.ports.push(['in', sub(N)]); else { const i = ri(n.ports.length); if (n.ports[i][0] === 'in') n.ports.splice(i, 1); } }
// long runs of pulses are only counting
const look = (st, r) => { let run = 0, o = 0; for (const m of r.sol) { run = m === 'p' ? run + 1 : 0; if (run > 3) o++; } return -.6 * o; };
const less = st => [...st.ports.map((_, i) => ({ ...st, at: st.at - (st.at > i), ports: st.ports.filter((_, j) => j !== i) })), ...st.ports.flatMap((p, i) => p[1].length > 1 ? p[1].map((_, j) => { const n = cp(st); n.ports[i][1].splice(j, 1); return n; }) : [])];
const flap = n => { const a = ri(3); return [a, (a + 1 + ri(2)) % 3, ri(n.ports.length)]; }, first = (q, show) => { d = q; const st = first0(); st.flap = flap(st); return st; };
const ok = st => ok0(st) && st.flap[2] < st.ports.length && st.ports.length <= 6, mut = (n, q) => { d = q; if (rnd() < .2) n.flap = flap(n); else mut0(n); };
// the third showing: on a board of the second, or near one, the mate is given the pockets he can come to; kept when his hand changes the way and still does not make it straight
const third = (st, out) => { let best = null; const near = [st, ...Array.from({ length: 60 }, () => { const n = cp(st); mut(n, d); return n; })]; for (const b of near) { if (!ok(b)) continue; const p = least(R, { ...b, show: 2 }); for (const reach of [[0], [1], [2], [0, 1], [0, 2], [1, 2]]) { const n = { ...cp(b), show: 3, mate: 1, reach }, r = scan(R, n, 30000); if (r.par && r.par !== p && fit(R, n, r, 3) && (!best || r.par > best[1].par)) best = [n, r]; } } if (best) out(best[0], best[1]); };
await make({ R, first, mut, ok, less, turns: 600, cap: 5000, look, ...(process.argv[4] > 2 ? { as: 2, emit: third } : {}) });
