// Proved apart from what made the stages: every written way is lawful, and a whole search finds no shorter one.
import * as R from './rules.js'; import stages from './stages.js';
/** the least number of moves by a whole search with the rules of the game */
const least = st => { const s0 = R.fresh(st), D = new Map([[R.key(s0), 0]]), q = [s0]; for (const a of q) { const e = D.get(R.key(a)); if (R.won(st, a)) return e; for (const n of R.moves(st, a)) { const k = R.key(n.s); if (!D.has(k)) { D.set(k, e + 1); q.push(n.s); } } } return null; };
/** the written way is lawful step by step, and wins at its last step and not before */
const lawful = st => { let s = R.fresh(st); if (R.won(st, s)) return false; return st.sol.every((m, k) => { if (!R.moves(st, s).some(x => JSON.stringify(x.m) === JSON.stringify(m))) return false; s = R.apply(st, s, m); return R.won(st, s) === (k === st.sol.length - 1); }); };
export default ok => { stages.forEach((st, i) => { const n = `المرحلة ${i + 1}: `; ok(lawful(st) && st.sol.length === st.par, n + 'الحل المكتوب'); const d = least(st); ok(d === st.par, `${n}الأقل ${d} والمكتوب ${st.par}`); }); ok(new Set(stages.map(s => JSON.stringify({ ...s, sol: 0 }))).size === 15, 'خمس عشرة مرحلة مختلفة'); };
