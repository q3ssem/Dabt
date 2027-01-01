// boards for press: node gen.mjs seed seconds show
import * as R from './rules.js'; import { make, cp } from '../tools/lib.mjs';
const N = 4, T = 4, some = d => [0, 1, 2, 3].filter(() => d.r() < .25).slice(0, 2), bolt = d => [d.i(N), 1 + d.i(3), d.i(T)];
const first = (d, show) => { const st = { load: Array.from({ length: N }, () => Array.from({ length: 4 }, () => some(d))), bolts: [bolt(d), bolt(d), bolt(d)], at: Array.from({ length: N }, () => d.i(4)), props: d.mix([0, 1, 2, 3, 4]).slice(0, 2), free: [0, 1, 2, 3] }; if (show > 1) st.clip = [d.i(N), d.i(N + 1)]; if (show > 2) st.side = d.mix([0, 1, 2, 3, 4]).slice(0, 2); return st; };
const uniq = L => new Set(L.map(String)).size === L.length;
const ok = st => { const s = R.fresh(st); return uniq(st.props) && st.bolts.length >= 1 && st.bolts.length <= 5 && uniq(st.bolts.map(b => b.slice(0, 2))) && st.at.every((v, p) => !v || R.stands(st, s, p) || R.stands(st, s, p + 1)) && [0, 1, 2, 3].every(t => st.load.filter(l => l.some(c => c.includes(t))).length >= 2) && !R.won(st, s) && (!st.side || st.side[0] !== st.side[1]); };
const mut = (st, d) => { const q = d.i(st.clip ? 11 : 9); if (q < 4) { const l = d.of(st.load); l[d.i(4)] = some(d); } else if (q < 6) st.bolts[d.i(st.bolts.length + 1)] = bolt(d); else if (q < 7) st.bolts.splice(d.i(st.bolts.length), 1); else if (q < 8) st.at[d.i(N)] = d.i(4); else if (q < 9) st.props = d.mix([0, 1, 2, 3, 4]).slice(0, 2); else if (st.side && d.r() < .5) st.side = d.mix([0, 1, 2, 3, 4]).slice(0, 2); else st.clip = [d.i(N), d.i(N + 1)]; };
const less = st => [...st.bolts.map((_, i) => ({ ...cp(st), bolts: st.bolts.filter((_, j) => j !== i) }))];
await make({ R, first, mut, ok, less, turns: 600, cap: 7000, look: st => -.06 * st.load.flat(2).length });
