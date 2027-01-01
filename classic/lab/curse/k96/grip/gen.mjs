// boards for grip, second and third showing: node gen.mjs seed seconds show
import * as R from './rules.js'; import { make, cp } from '../tools/lib.mjs';
let d; const rnd = () => d.r(), ri = n => d.i(n), pick = l => d.of(l);
const X = 12, P = 11, uniq = l => new Set(l).size === l.length;
const ok0 = st => st.rails.every(r => r.bites.length && r.bites.length <= 5 && r.rests.length <= 4 && uniq(r.bites) && uniq(r.rests) && r.rests.includes(r.goal) && (r.rests.includes(r.at) || r.hold[0] || r.hold[1]) && r.at !== r.goal && !(r.hold[0] && r.hold[1]) && r.hold.every((h, b) => !h || r.bites.includes((b ? st.car : r.fix) - r.at)));
const some = (n, f) => [...new Set(Array.from({ length: n }, f))], bite = () => ri(X + P) - X;
const rail = () => { const rests = some(2, () => ri(X + 1)); return { fix: ri(P + 1), bites: some(2, bite), rests, at: rests[0], goal: rests.at(-1), hold: [0, 0] }; };
function first0() { for (;;) { const st = { X, P, car: ri(P + 1), rails: [rail(), rail()] }; if (ok0(st)) return st; } }
function mut0(n) { const q = ri(9), r = pick(n.rails); if (q < 3) r.bites[ri(r.bites.length + 1)] = bite(); else if (q < 4) r.bites.splice(ri(r.bites.length), 1); else if (q < 5) r.rests[ri(r.rests.length + 1)] = ri(X + 1); else if (q < 6) r.goal = pick(r.rests); else if (q < 7) r.at = pick(r.rests); else if (q < 8) r.fix = ri(P + 1); else n.car = ri(P + 1); r.bites = r.bites.filter(v => v !== undefined); }
const less = st => st.rails.flatMap((r, i) => ['bites', 'rests'].flatMap(k => r[k].flatMap((v, j) => { if (k === 'rests' && (v === r.at || v === r.goal)) return []; if (k === 'bites' && r.proud.includes(v)) return []; const n = cp(st); n.rails[i][k].splice(j, 1); return [n]; })));
/** a shoe: some of the bites, which the fixed jaw may hold */
const shoe = r => { const o = r.bites.filter(() => rnd() < .6); r.proud = o.length && o.length < r.bites.length ? o : [pick(r.bites)]; };
const first = (q, show) => { d = q; const st = first0(); st.rails.forEach(shoe); if (show > 2) st.mate = 1; return st; }, ok = st => ok0(st) && st.rails.every(r => r.proud.length && r.proud.every(b => r.bites.includes(b)) && r.at >= 0 && r.at <= X && (!r.hold[0] || r.proud.includes(r.fix - r.at))) && st.rails.some(r => r.proud.length < r.bites.length);
const mut = (n, q) => { d = q; const r = pick(n.rails); if (rnd() < .2) return shoe(r); if (rnd() < .3) { r.hold = pick([[0, 1], [0, 1], [1, 0], [0, 0]]); r.at = r.hold[1] ? n.car - pick(r.bites) : r.hold[0] ? r.fix - pick(r.proud) : pick(r.rests); } else mut0(n); n.rails.forEach(r => { r.proud = r.proud.filter(b => r.bites.includes(b)); if (!r.proud.length) shoe(r); }); };
await make({ R, first, mut, ok, less, turns: 1500, cap: 4000, look: st => -.05 * st.rails.reduce((z, r) => z + r.bites.length + r.rests.length, 0) });
