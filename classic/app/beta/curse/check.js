// The written answer is legal by the very rules of the game, wins at its last move and not before, and a full search finds none shorter.
import * as R from './rules.js'; import stages from './stages.js';
/** the length of the shortest answer, and how many states were looked at */
export function least(st) { const s0 = R.fresh(st), D = new Map([[R.key(s0), 0]]), q = [s0]; for (const a of q) { const e = D.get(R.key(a)); if (R.won(st, a)) return [e, D.size]; for (const n of R.moves(st, a)) { const k = R.key(n.s); if (!D.has(k)) { D.set(k, e + 1); q.push(n.s); } } } return [null, D.size]; }
export default ok => {
  stages.forEach((st, i) => { const name = `المرحلة ${i + 1}`; let s = R.fresh(st), fine = !R.won(st, s); st.sol.forEach((m, k) => { if (!fine) return; fine = R.moves(st, s).some(x => JSON.stringify(x.m) === JSON.stringify(m)); if (!fine) return; s = R.apply(st, s, m); fine = R.won(st, s) === (k === st.sol.length - 1); });
    ok(fine && st.sol.length === st.par, `${name}: الحل المكتوب`); const [d] = least(st); ok(d === st.par, `${name}: الأقل ${d} والمكتوب ${st.par}`);
    ok(st.sol.some(m => m[0] === 0) && st.sol.some(m => m[0] === 1) && st.sol.filter(m => m[0] === 'w').length > 2, `${name}: يحتاج الاثنين والماء`); });
};
