// boards for gates: node gen.mjs seed seconds show
import * as R from './rules.js'; import { make, cp } from '../tools/lib.mjs';
const two = d => d.mix([0, 1, 2, 3, 4]).slice(0, 2), line = d => { const a = 1 + d.i(3); return [a, a + d.i(4 - a)]; }, stone = d => [d.i(9), d.i(4)];
const first = (d, show) => { const st = { gates: d.mix([0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 5).map(p => [p, d.i(4), ...line(d), d.i(4)]), stones: Array.from({ length: 4 }, () => stone(d)), w: d.i(4) }; if (show > 1) st.pin = two(d); if (show > 2) st.slim = two(d); return st; };
const uniq = L => new Set(L).size === L.length;
const ok = st => { const g = st.gates, S = st.stones.map(s => R.place(...s)), a = g.map(x => R.place(x[0], x[1])), b = g.map(x => R.place(x[0], x[4])); return uniq(g.map(x => x[0])) && uniq(S) && uniq(a) && uniq(b) && S.length <= 7 && ![...a, ...b].some(p => S.includes(p)) && !R.won(st, R.fresh(st)) && g.filter(x => x[1] !== x[4]).length >= 3 && new Set(g.map(x => x[2])).size > 1; };
const mut = (st, d) => { const q = d.i(st.pin ? 11 : 10), g = d.of(st.gates); if (q < 2) g[1] = d.i(4); else if (q < 4) g[4] = d.i(4); else if (q < 6) [g[2], g[3]] = line(d); else if (q < 7) g[0] = d.i(9); else if (q < 9) { if (d.r() < .5) st.stones.push(stone(d)); else st.stones.splice(d.i(st.stones.length || 1), 1); } else if (q < 10) st.w = d.i(4); else if (st.slim && d.r() < .5) st.slim = two(d); else st.pin = two(d); };
const less = st => st.stones.map((_, i) => ({ ...cp(st), stones: st.stones.filter((_, j) => j !== i) }));
await make({ R, first, mut, ok, less, turns: 500, cap: 20000 });
