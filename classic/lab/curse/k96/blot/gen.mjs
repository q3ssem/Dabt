// boards for blot: node gen.mjs seed seconds show
import * as R from './rules.js'; import { make } from '../tools/lib.mjs';
const N = 7, bits = (d, n, p) => { let b = 0; for (let i = 0; i < n; i++) if (d.r() < p) b |= 1 << i; return b; }, mix = (L, d) => d.mix(L);
const first = (d, show) => { const L = [1, 1, 2, 2, 0, 0, 0], st = { plates: mix(L, d), takes: Array.from({ length: N }, () => 1 + d.i(3)), want: mix(L, d), faces: [0, 1, 2].map(() => [1 + d.i(3), bits(d, N, .5)]) }; if (show > 1) st.mid = d.i(N); if (show > 2) st.slim = d.mix([...Array(N).keys()]).slice(0, 2); return st; };
const can = (st, p, x) => !x || p === st.mid || st.takes[p] >> x - 1 & 1, size = b => b.toString(2).replace(/0/g, '').length;
const ok = st => st.faces.every(f => f[0] && size(f[1]) >= 2 && size(f[1]) <= 5) && new Set(st.faces.map(String)).size === 3 && st.plates.every((x, p) => can(st, p, x) && can(st, p, st.want[p])) && st.plates.every((_, p) => st.faces.some(f => f[1] >> p & 1)) && String(st.plates) !== String(st.want) && (st.mid === undefined || !st.want[st.mid]) && (!st.slim || !st.slim.includes(st.mid));
const swap = (L, d) => { const i = d.i(N), j = d.i(N);[L[i], L[j]] = [L[j], L[i]]; };
const mut = (st, d) => { const q = d.i(st.mid === undefined ? 9 : 11), f = d.of(st.faces); if (q < 3) f[1] ^= 1 << d.i(N); else if (q < 4) f[0] = 1 + d.i(3); else if (q < 6) st.takes[d.i(N)] = 1 + d.i(3); else if (q < 7) swap(st.plates, d); else if (q < 9) swap(st.want, d); else if (st.slim && d.r() < .5) st.slim = d.mix([...Array(N).keys()]).slice(0, 2); else st.mid = d.i(N); };
await make({ R, first, mut, ok, look: st => -.05 * st.faces.reduce((z, f) => z + size(f[1]), 0), turns: 500, cap: 12000 });
