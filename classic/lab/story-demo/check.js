// Every stage of every door: the written answer is legal, wins at its last move and not before, and a full search finds none shorter.
import { DOORS } from './rules.js';
const least = (R, st) => { const s0 = R.fresh(st), D = new Map([[R.key(s0), 0]]), q = [s0]; for (const a of q) { const e = D.get(R.key(a)); if (R.won(st, a)) return e; for (const n of R.moves(st, a)) { const k = R.key(n.s); if (!D.has(k)) { D.set(k, e + 1); q.push(n.s); } } } return null; };
export default async ok => {
  for (const d of DOORS) { const S = (await import(`./parts/${d.id}/stages.js`)).default; ok(S.length === d.stages.length, `${d.id}: عدد المراحل`);
    for (const [i, k] of d.stages.entries()) { const R = await import(`./parts/${k}/rules.js`), st = S[i]; let s = R.fresh(st), early = R.won(st, s); st.sol.forEach((m, n) => { s = R.apply(st, s, m); if (n < st.sol.length - 1) early ||= R.won(st, s); }); ok(!early && R.won(st, s), `${d.id}.${i}: الحل المكتوب`); ok(least(R, st) === st.par, `${d.id}.${i}: الأقل`); } }
};
