// The gate for every kind handed in here: node check.mjs <kind>, or ../kinds/<kind>. Boards must be legal, winnable, proved shortest, and wide enough to be thought about.
import { pathToFileURL } from 'node:url';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url)), kind = process.argv[2], load = p => import(pathToFileURL(resolve(here, kind, p)));
const R = await load('rules.js'), B = (await load('boards.js')).default, LOW = 8, HIGH = 15, WIDE = 400, CAP = 2e6;
let bad = 0; const ok = (y, t) => { if (!y) { bad++; console.log('  ✗', t); } };
for (const f of ['fresh', 'moves', 'apply', 'won', 'key']) ok(typeof R[f] === 'function', `rules.js: ${f}`);
if (bad) process.exit(1);
ok(B.length >= 3, 'ثلاثة ألواح على الأقل: لوح لكل ظهور');
const seen = new Set();
B.forEach((st, i) => {
  const frozen = JSON.stringify(st), s0 = R.fresh(st), D = new Map([[R.key(s0), 0]]), q = [s0]; let least = null, dead = 0;
  for (const s of q) { const d = D.get(R.key(s)), was = JSON.stringify(s); if (R.won(st, s)) { least ??= d; continue; }
    const M = R.moves(st, s); if (!M.length) dead++;
    for (const n of M) { const k = R.key(n.s); ok(k === R.key(R.apply(st, s, n.m)), `${i}: moves وapply يختلفان`); ok(k !== R.key(s), `${i}: حركة لا تغيّر شيئًا`); if (!D.has(k)) { D.set(k, d + 1); q.push(n.s); } }
    ok(JSON.stringify(s) === was, `${i}: الحالة تغيّرت في مكانها`); if (bad > 20 || D.size > CAP) break; }
  let s = R.fresh(st), fine = !R.won(st, s); (st.sol || []).forEach((m, n) => { fine &&= R.moves(st, s).some(x => JSON.stringify(x.m) === JSON.stringify(m)); s = R.apply(st, s, m); fine &&= R.won(st, s) === (n === st.sol.length - 1); });
  ok(fine && st.sol?.length === st.par, `${i}: الحل المكتوب`); ok(least === st.par, `${i}: الأقل ${least} والمكتوب ${st.par}`); ok(least >= LOW && least <= HIGH, `${i}: الحركات بين ${LOW} و${HIGH}`);
  ok(D.size >= WIDE, `${i}: الحالات ${D.size} أقل من ${WIDE}`); ok(D.size <= CAP, `${i}: الحالات أكثر من الحد`); ok(!dead, `${i}: ${dead} حالة مسدودة بلا رجعة`); ok(JSON.stringify(st) === frozen, `${i}: اللوح تغيّر`);
  const { sol, par, tip, ...face } = st, id = JSON.stringify(face); ok(!seen.has(id), `${i}: لوح مكرر`); seen.add(id);
  console.log(`${kind} ${i}: ${least} حركة، ${D.size} حالة`);
});
console.log(bad ? `فشل: ${bad}` : 'نجح'); process.exit(bad ? 1 : 0);
