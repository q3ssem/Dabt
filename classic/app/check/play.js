// Plays a game's rules without a screen: a clock that stands still between steps, dice that can be thrown again, and a hand that follows the game's own probe().
const settle = async () => { for (let i = 0; i < 6; i++) await null; };
/** one round or one stage. o: { lv, stage, seconds, wild: touches at random instead of the right answer, hand: W => { tap } or { drag } when probe() is not enough } */
export async function play(rules, o = {}) {
  let seed = (o.seed || 7) + (o.lv || 0) * 31 + (o.stage || 0) * 17, T = 1000, n = 0; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, timers = [], real = { now: performance.now, set: globalThis.setTimeout, clear: globalThis.clearTimeout, rnd: Math.random };
  performance.now = () => T; Math.random = rnd; globalThis.setTimeout = (f, ms = 0, ...a) => { timers.push({ at: T + ms, f: () => f(...a), n: ++n }); return n; }; globalThis.clearTimeout = id => { const i = timers.findIndex(t => t.n === id); if (i >= 0) timers.splice(i, 1); };
  const R = { good: 0, bad: 0, over: false, stars: 0, lost: false, touches: 0, lv: 0, events: new Set() }, c = rules.run || {};
  try {
    const run = { lv: o.lv || 1, from: o.lv || 1, i: 0, n: c.rounds || 0, secs: c.secs || 0, left: c.secs || 0, good: 0, bad: 0, streak: 0, marks: [], T: [], over: false, rt() {}, mark(ok) { if (run.over) return true; run.i++; run.marks.push(ok); if (ok) { run.good++; run.streak++; } else { run.bad++; run.streak = 0; } if (o.climb && ok && run.lv < (rules.max || 99)) run.lv++; if (run.n && run.i >= run.n) run.finish(); return run.over; }, tick(dt) { if (run.over || !run.secs) return run.over; run.left -= dt; if (run.left <= 0) run.finish(); return run.over; }, finish(v = {}) { run.over = true; if (v.lv) run.lv = v.lv; } };
    const later = (ms, f) => globalThis.setTimeout(f, ms), bits = { add() {}, draw: () => false }, quiet = new Proxy({}, { get: () => () => {} });
    const api = { run: rules.mode === 'stages' ? null : run, rnd, emit: k => { R.events.add(k); }, word: (k, ...a) => typeof o.text?.[k] === 'function' ? o.text[k](...a) : o.text?.[k] ?? '', say() {}, hud() {}, hush() {}, later, wait: ms => new Promise(r => later(ms, r)), win: s => { R.stars = s; R.over = true; }, lose: () => { R.lost = R.over = true; }, first: 0, calm: false, night: false, paused: false, bits, snd: quiet, buzz() {}, wake() {}, get lv() { return run.lv; } };
    const W = rules.create(rules.mode === 'stages' ? rules.stages[o.stage || 0] : null, api, o.stage || 0); if (o.body) Object.assign(W.body ||= {}, o.body); W.begin?.(); await settle();
    const id = W.multi ? 1 : undefined; const frames = async k => { while (k-- > 0) { T += 1000 / 60; for (;;) { const i = timers.reduce((b, t, j) => t.at <= T && (b < 0 || t.at < timers[b].at) ? j : b, -1); if (i < 0) break; timers.splice(i, 1)[0].f(); await settle(); } W.step?.(1 / 60, false, T); } await settle(); };
    for (let f = 0; f < (o.seconds || 420) * 60 && !R.over && !run.over;) {
      await frames(o.every || 12); f += o.every || 12; const a = o.wild ? { tap: [20 + rnd() * 390, 130 + rnd() * 700] } : o.hand ? o.hand(W) : W.probe?.(); if (!a) continue;
      if (a.tap) { R.touches++; W.down?.(...a.tap, id); await frames(o.hold ?? 3); W.up?.(...a.tap, id); f += o.hold ?? 3; } else if (a.drag) { R.touches++; const [x, y] = a.drag[0], [u, v] = a.drag.at(-1); W.down?.(x, y, id); await frames(2); for (let i = 1; i < 5; i++) { W.move?.(x + (u - x) * i / 4, y + (v - y) * i / 4, id); await frames(3); } await frames(o.linger || 0); W.up?.(u, v, id); f += 14 + (o.linger || 0); }
    }
    R.good = run.good; R.bad = run.bad; R.lv = run.lv; R.over ||= run.over; await frames(30); W.close?.();
  } finally { performance.now = real.now; Math.random = real.rnd; globalThis.setTimeout = real.set; globalThis.clearTimeout = real.clear; }
  return R;
}
/** every kind of level is played with the right answers and then with a wild hand: right is always counted right, and nothing ever breaks */
export async function rounds(rules, ok, { levels = [1, 2, 4, 7, 10, 14, 18, 22, 26, 30], least = 3, slack = 0, ...o } = {}) {
  for (const lv of levels.filter(l => l <= (rules.max || 99))) {
    const r = await play(rules, { lv, ...o }).catch(e => ({ broke: e })); ok(!r.broke, `المستوى ${lv}: تعطّل اللعب: ${r.broke?.stack?.split('\n').slice(0, 2).join(' ')}`); if (r.broke) continue;
    ok(r.good >= least, `المستوى ${lv}: ${r.good} إجابة فقط`); ok(r.bad <= slack, `المستوى ${lv}: جواب صحيح حُسب خطأ ${r.bad} مرة`); ok(r.over, `المستوى ${lv}: الجولة لا تنتهي`);
    const w = await play(rules, { lv, ...o, wild: 1, seconds: 40 }).catch(e => ({ broke: e })); ok(!w.broke, `المستوى ${lv}: لمس عشوائي عطّل اللعبة: ${w.broke?.stack?.split('\n').slice(0, 2).join(' ')}`);
  }
}
/** every stage is finished by the game's own answer, and a wild hand never breaks it */
export async function stages(rules, ok, { of = 30, only, stars = 1, ...o } = {}) {
  ok(rules.stages.length === of, `عدد المراحل ${rules.stages.length} لا ${of}`); ok(new Set(rules.stages.map(s => JSON.stringify(s))).size === of, 'مرحلة مكررة');
  for (const stage of only || rules.stages.keys()) { const r = await play(rules, { stage, seconds: 240, ...o }).catch(e => ({ broke: e })); ok(!r.broke, `المرحلة ${stage + 1}: تعطّل اللعب: ${r.broke?.stack?.split('\n').slice(0, 2).join(' ')}`); if (!r.broke) ok(r.stars >= stars, `المرحلة ${stage + 1}: الحل لا يفوز (${r.stars}، ${r.touches} لمسة)`); }
  for (const stage of [0, 9, 19, of - 1]) { const w = await play(rules, { stage, ...o, wild: 1, seconds: 30 }).catch(e => ({ broke: e })); ok(!w.broke, `المرحلة ${stage + 1}: لمس عشوائي عطّلها: ${w.broke?.stack?.split('\n').slice(0, 2).join(' ')}`); }
}
/** a game's rules held still, for a check that looks into one round: { W, go } where go() lets what was waiting happen. o: { lv, stage, seed, text } */
export function hold(rules, { lv = 1, stage = 0, seed = 7, text = {} } = {}) { let s = seed * 31 + lv, out = []; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647, api = { run: rules.mode === 'stages' ? null : { lv, over: false, mark: () => true, rt() {}, tick() {}, finish() {} }, rnd, emit() {}, word: (k, ...a) => typeof text[k] === 'function' ? text[k](...a) : text[k] ?? '', say() {}, hud() {}, wake() {}, buzz() {}, win() { api.won = true; }, later: (ms, f) => out.push(f), wait: () => new Promise(() => {}), calm: true, paused: false }; for (let i = 0; i < 5; i++) rnd(); return { W: rules.create(rules.stages?.[stage] ?? null, api, stage), api, rnd, go: () => out.splice(0).forEach(f => f()) }; }
