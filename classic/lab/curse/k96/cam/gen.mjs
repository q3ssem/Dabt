// boards for cam: node gen.mjs seed seconds show
import * as R from './rules.js'; import { make, cp } from '../tools/lib.mjs';
const L = process.argv[4] === '2' ? 6 : 5, cell = d => [d.i(3) - 1, d.i(L)], bit = d => d.i(2);
const first = (d, show) => ({ rails: Array.from({ length: 5 }, () => Array.from({ length: 2 + d.i(2) }, () => cell(d))), at: [0, 1, 2, 3, 4].map(() => bit(d)), up: Array.from({ length: L }, () => bit(d)), hold: d.i(5), rest: [d.i(5), bit(d)], ...(show > 1 ? { back: [d.i(5), bit(d)] } : {}), ...(show > 2 ? { eye: d.i(5) } : {}) });
const ok = st => st.rails.every(r => r.length && r.length <= 3 && r.some(c => c[0]) && new Set(r.map(c => c[1])).size === r.length) && st.up.every((_, l) => st.rails.some(r => r.some(c => c[1] === l))) && !st.up.every(Boolean) && st.rails.flat().filter(c => !c[0]).length <= 6;
const mut = (st, d) => { const q = d.i(10), r = st.rails[d.i(st.rails.length)]; if (q < 3) r[d.i(r.length)] = cell(d); else if (q < 4) { if (r.length < 3) r.splice(d.i(r.length + 1), 0, cell(d)); } else if (q < 5) r.splice(d.i(r.length), 1); else if (q < 6) st.at[d.i(5)] ^= 1; else if (q < 7) st.up[d.i(L)] ^= 1; else if (q < 8) st.hold = d.i(5); else if (q < 9 || !st.back) st.rest = [d.i(5), bit(d)]; else st.back = [d.i(5), bit(d)]; };
const less = st => st.rails.flatMap((r, i) => r.map((_, j) => { const n = cp(st); n.rails[i].splice(j, 1); return n; }));
await make({ R, first, mut, ok, less });
