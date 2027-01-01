// boards for comb: node gen.mjs seed seconds show
import * as R from './rules.js'; import { make, cp } from '../tools/lib.mjs';
const N = 6, jaw = (d, back) => { const a = d.i(N - 1), k = 2 + d.i(3), o = Array.from({ length: N }, (_, i) => i >= a && i < a + k ? 1 : 0); if (d.r() < .5) o[d.i(N)] ^= 1; if (back) { const q = o.map((v, i) => i); o[d.of(q)] = -1; } return o; };
const walk = (st, s, d, k) => { while (k--) { const L = R.moves({ ...st, by: undefined, want: [] }, [...s, 0, 0]); if (!L.length) break; s = d.of(L).s.slice(0, N); } return s; };
const wants = (st, d) => { const a = walk(st, st.at, d, 12), b = walk(st, a, d, 12); st.want = [a, b]; };
const first = (d, show) => { const st = { at: Array.from({ length: N }, () => d.i(4)), jaws: Array.from({ length: show > 1 ? 4 : 5 }, () => jaw(d)) }; if (show > 1) st.jaws.push(jaw(d, true)); wants(st, d); if (show > 2) st.by = d.mix([0, 1, 2, 3, 4]).slice(0, 2); return st; };
const ok = st => st.jaws.every((j, i) => j.filter(Boolean).length >= 2 && j.filter(Boolean).length <= 4 && st.jaws.every((q, k) => k === i || String(q) !== String(j))) && st.jaws.length >= 4 && st.at.every((_, i) => st.jaws.some(j => j[i])) && String(st.want[0]) !== String(st.want[1]) && String(st.at) !== String(st.want[0]) && (st.show < 2 || true);
const mut = (st, d, show) => { const q = d.i(6), last = st.jaws.length - 1; if (q < 2) { const i = d.i(st.jaws.length); st.jaws[i] = jaw(d, show > 1 && i === last); wants(st, d); } else if (q < 3) { st.at[d.i(N)] = d.i(4); wants(st, d); } else if (q < 5 || !st.by) { const k = d.i(2); st.want[k] = walk(st, st.want[k], d, 1 + d.i(3)); } else st.by = d.mix([0, 1, 2, 3, 4]).slice(0, 2); };
const less = st => st.jaws.length > 4 && !st.by ? st.jaws.map((_, i) => ({ ...cp(st), jaws: st.jaws.filter((_, j) => j !== i) })).filter((n, i) => !st.jaws.some(j => j.includes(-1)) || i < st.jaws.length - 1) : [];
await make({ R, first, mut, ok, less, turns: 400 });
