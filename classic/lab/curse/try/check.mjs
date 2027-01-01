// Without a screen: node check.mjs [kind ...]. For every kind and every board:
//   the rules in parts/<kind> answer as those they were taken from, at every state reached; and every move of the written answer is made by a finger, from the points way() gives, all of them inside the glass
//   the kinds of k96 are checked in the same way; an older kind whose rules grew there must still answer its old boards as before
//   a wild finger, 3000 touches a board, never breaks it, and never makes a move the rules refuse
import KINDS, { K96 } from './kinds.js'; import { readFileSync, existsSync } from 'node:fs';
const quiet = new Proxy({}, { get: () => () => {} }); globalThis.self = globalThis; self.door = { settings: {}, url: u => u, on() {} }; globalThis.document = { documentElement: { style: { setProperty() {} } } };
const APP = '../../../app/beta/curse/parts/', want = process.argv.slice(2), text = u => readFileSync(new URL(u, import.meta.url), 'utf8'); let bad = 0; const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
for (const [kind, from] of [...KINDS, ...K96.map(k => [k, 'k96'])]) {
  if (want.length && !want.includes(kind)) continue; const k96 = existsSync(new URL(`../k96/${kind}/rules.js`, import.meta.url)) ? 'k96' : from; const R0 = await import(`../${from}/${kind}/rules.js`), R = await import(`${APP}${kind}/rules.js`), D = (await import(`${APP}${kind}/look-modern.js`)).default, T = (await import(`${APP}${kind}/text.js`)).default, B = (await import(`../${from}/${kind}/boards.js`)).default, miss = new Set(), ok = (v, t) => { if (!v) miss.add(t); }; let touches = 0;
  ok(text(`${APP}${kind}/rules.js`) === text(`../${k96}/${kind}/rules.js`), 'القواعد ليست النسخة نفسها'); for (const k of ['name', 'unit', 'won', 'help']) ok(T[k], `text.js: ${k}`);
  B.forEach((st, n) => {
    const face = JSON.stringify(st); let a = R0.fresh(st), b = R.fresh(st); for (const m of st.sol) { ok(same(R0.moves(st, a), R.moves(st, b)), `${n}: الحركات تختلف`); a = R0.apply(st, a, m); b = R.apply(st, b, m); ok(same(a, b) && R0.won(st, a) === R.won(st, b), `${n}: النتيجة تختلف`); } ok(R.won(st, b), `${n}: الحل لا يفوز`);
    const api = { snd: quiet, say(t) { ok(t && typeof t === 'string', `${n}: سبب بلا كلام`); }, wake() {}, bump() {}, puff() {}, calm: { matches: false }, rnd: Math.random, st, s: R.fresh(st), night: false, over: false, busy: false, count: 0, commit(s) { ok(R.moves(st, api.s).some(x => R.key(x.s) === R.key(s)), `${n}: حركة لا تقبلها القواعد`); api.s = s; api.count++; if (R.won(st, s)) api.over = true; }, finish() { api.over = true; } };
    const V = D.make(api), run = k => { while (k--) V.tick(1 / 60, 0); }; V.sync(true); run(60);
    st.sol.forEach((m, i) => { const want = R.key(R.apply(st, api.s, m)), was = api.count, W = V.way(m); for (const [x, y] of W) ok(x >= 0 && x <= 430 && y >= D.top && y <= D.bottom, `${n}: الحركة ${i + 1} خارج الزجاج`); V.down(...W[0]); run(2); for (const p of W.slice(1)) { V.move(...p); run(3); } V.up(...W[W.length - 1]); run(240); ok(api.count === was + 1 && R.key(api.s) === want, `${n}: لا لمسة تصل إلى الحركة ${i + 1}`); if (R.key(api.s) !== want) api.s = R.apply(st, api.s, m), V.sync(false); touches++; });
    ok(api.over, `${n}: لا فوز باللمس`); let q = n * 77 + 5; const rnd = () => (q = q * 16807 % 2147483647) / 2147483647, any = () => [rnd() * 430, D.top + rnd() * (D.bottom - D.top)];
    api.s = R.fresh(st); api.over = false; V.sync(true); for (let i = 0; i < 3000; i++) { V.down(...any()); run(1); if (rnd() < .6) for (let j = 0; j < 3; j++) { V.move(...any()); run(1); } V.up(...any()); run(rnd() < .2 ? 1 : 40); if (rnd() < .02) V.rush(); if (api.over || rnd() < .004) { V.rush(); api.s = R.fresh(st); api.over = false; V.sync(true); } }
    ok(JSON.stringify(st) === face, `${n}: اللوح تغيّر`);
  });
  bad += miss.size; console.log(`${miss.size ? 'فشل' : 'نجح'}  ${kind}: ${B.length} ألواح، ${touches} حركة باللمس`); [...miss].slice(0, 8).forEach(m => console.log('   ' + m));
}
process.exit(bad ? 1 : 0);
