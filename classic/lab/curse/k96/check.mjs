// The gate of the 96: node check.mjs <kind> | node check.mjs all. Boards must be legal, winnable, proved shortest, wide, never lost, never won by going straight; and what a later showing adds must matter.
import { pathToFileURL, fileURLToPath } from 'node:url'; import { resolve, dirname } from 'node:path'; import { existsSync, readdirSync } from 'node:fs';
const here = dirname(fileURLToPath(import.meta.url)), LOW = [0, 8, 9, 10], HIGH = [0, 15, 18, 20], WIDE = 400, CAP = 2e6, CODE = /^B(0[1-9]|1[0-2])-L0[1-8]$/;
const load = (k, p) => import(pathToFileURL(resolve(here, k, p))), put = (a, b) => JSON.stringify(a) === JSON.stringify(b), filled = new Map(); let failed = 0;
/** every state there is, and the fewest moves to win; keep says which moves may be used */
function walk(R, st, test, keep) { const s0 = R.fresh(st), D = new Map([[R.key(s0), 0]]), q = [s0], back = new Map(), wins = []; let least = null, over = false;
  for (const s of q) { const k0 = R.key(s), d = D.get(k0), was = test && JSON.stringify(s); if (R.won(st, s)) { least ??= d; wins.push(k0); if (keep) return { least }; continue; }
    for (const n of R.moves(st, s)) { if (keep && !keep(s, n.s)) continue; const k = R.key(n.s); if (test) { test(k === R.key(R.apply(st, s, n.m)), 'moves وapply يختلفان'); test(k !== k0, 'حركة لا تغيّر شيئًا'); } if (!keep) { if (!back.has(k)) back.set(k, []); back.get(k).push(k0); } if (!D.has(k)) { D.set(k, d + 1); q.push(n.s); } }
    if (test) test(JSON.stringify(s) === was, 'الحالة تغيّرت في مكانها'); if (D.size > CAP) { over = true; break; } }
  const alive = new Set(wins), z = [...wins]; while (z.length) for (const k of back.get(z.pop()) || []) if (!alive.has(k)) { alive.add(k); z.push(k); } return { least, size: D.size, lost: D.size - alive.size, over }; }
async function one(kind) {
  const miss = new Set(), ok = (v, t) => { if (!v) miss.add(t); return v; }, R = await load(kind, 'rules.js'), B = (await load(kind, 'boards.js')).default, seen = new Set();
  for (const f of ['fresh', 'moves', 'apply', 'won', 'key', 'why', 'near']) ok(typeof R[f] === 'function', `rules.js: ${f}`);
  if (!miss.size) B.forEach((st, i) => { const n = `${st.stage || i}${st.spare ? ' احتياطي' : ''}`, t = (v, m) => ok(v, `${n}: ${m}`), L = st.show, face0 = JSON.stringify(st);
    if (!t(CODE.test(st.stage || ''), 'stage مثل B02-L05') || !t([1, 2, 3].includes(L), 'show من 1 إلى 3')) return;
    const W = walk(R, st, t); let s = R.fresh(st), fine = !R.won(st, s); (st.sol || []).forEach((m, j) => { fine &&= R.moves(st, s).some(x => put(x.m, m)); s = R.apply(st, s, m); fine &&= R.won(st, s) === (j === st.sol.length - 1); });
    t(fine && st.sol?.length === st.par, 'الحل المكتوب'); t(W.least === st.par, `الأقل ${W.least} والمكتوب ${st.par}`); t(W.least >= LOW[L] && W.least <= HIGH[L], `الحركات ${W.least}، والمطلوب من ${LOW[L]} إلى ${HIGH[L]}`);
    t(!W.over, 'الحالات أكثر من الحد'); t(W.size >= WIDE, `الحالات ${W.size} أقل من ${WIDE}`); t(W.over || !W.lost, `${W.lost} حالة لا فوز بعدها`);
    t(walk(R, st, null, (a, b) => R.near(st, b) <= R.near(st, a)).least == null, 'يُحل بالتقدم المباشر بلا رجوع');
    if (L > 1) { if (t(typeof R.plain === 'function', 'rules.js: plain')) { const p = R.plain(st), q = walk(R, p); t(!put(p, st), 'plain لم يحذف الإضافة'); t(q.least !== W.least, 'الإضافة لا تغيّر أقل حل'); } }
    t(JSON.stringify(st) === face0, 'اللوح تغيّر'); const { sol, par, stage, show, spare, ...face } = st, id = JSON.stringify(face); t(!seen.has(id), 'لوح مكرر'); seen.add(id);
    if (!st.spare) { t(!filled.has(st.stage), `المرحلة مأخوذة من ${filled.get(st.stage)}`); filled.set(st.stage, kind); } console.log(`${kind} ${n}: ${W.least} حركة، ${W.size} حالة`); });
  for (const x of [...miss].slice(0, 20)) console.log('  ✗', x); console.log(miss.size ? `فشل ${kind}: ${miss.size}` : `نجح ${kind}`); failed += miss.size;
}
const want = process.argv[2], kinds = want === 'all' ? readdirSync(here).filter(k => existsSync(resolve(here, k, 'boards.js'))).sort() : [want]; for (const k of kinds) await one(k);
if (want === 'all') { let n = 0; for (let d = 2; d <= 12; d++) { const got = [1, 2, 3, 4, 5, 6, 7, 8].filter(l => filled.has(`B${String(d).padStart(2, '0')}-L0${l}`)); n += got.length; console.log(`الباب ${d}: ${got.length} من 8`); } console.log(`المجموع: ${n} من 88، ومعها 8 مراحل الباب الأول`); }
process.exit(failed ? 1 : 0);
