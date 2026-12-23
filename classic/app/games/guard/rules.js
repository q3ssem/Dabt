// The street guard: lift the bar for what may pass, hold still for what may not, and for the red lamp.
// The rules alone: no drawing, no sound, no words.
import { spring } from '../../engines/math/1.js';
const KIND = ['car', 'van', 'bus', 'cart'];
export default {
  id: 'guard', mode: 'run', sayY: 190, max: 30, run: { secs: 70, first: 2, ups: 3 },
  create(_, api) {
    const { run, rnd, emit } = api;
    let rule, prev = null, cars = [], open = { v: 0 }, up = 0, left = 0, flip = 1, wait = 1.1, red = 0, btn = { x: 215, y: 792, w: 250, h: 64, t: api.word('raise'), s: 22 }, told = 0, n = 0;
    const rand = a => a[rnd() * a.length | 0], lv = () => run.lv;
    const D = {
      kind: () => { const k = rand(KIND); return { t: api.word('barred'), bad: c => c.k === k, d: [{ k }] }; }, col: () => { const c = rand([0, 1, 2, 3]); return { t: api.word('barred'), bad: q => q.c === c, d: [{ c }] }; }, both: () => { const k = rand(KIND), c = rand([0, 1, 2, 3]); return { t: api.word('barred'), bad: q => q.c === c && q.k === k, d: [{ k, c }], near: { k, c } }; },
      two: () => { const k = rand(KIND), c = rand([0, 1, 2, 3]); return { t: api.word('barred'), bad: q => q.c === c || q.k === k, d: [{ c }, { k }] }; }, only: () => { const k = rand(KIND), c = rand([0, 1, 2, 3]); return { t: api.word('onlyThese'), ok: 1, bad: q => q.c !== c && q.k !== k, d: [{ c }, { k }] }; }, same: () => ({ t: api.word('sameAsLast'), bad: q => prev && q.c === prev.c, d: [], same: 1 }) };
    function newRule() { const L = lv(), pool = L < 2 ? ['kind', 'col'] : L < 4 ? ['col', 'two'] : L < 7 ? ['both', 'two', 'only'] : L < 11 ? ['two', 'only', 'both'] : ['two', 'only', 'same', 'both']; let r; do r = D[rand(pool)](); while (rule && JSON.stringify(r.d) === JSON.stringify(rule.d)); if (rule) { emit('bell'); api.say(api.word('newRule')); } rule = r; flip = 0; left = (L < 8 ? 5 : 3) + (rnd() * 3 | 0); prev = null; }
    function spawn() { if (left-- <= 0) { newRule(); wait = 1; return; } let c, want = rnd() < .42; for (let i = 0; i < 40; i++) { c = { k: rand(KIND), c: rand([0, 1, 2, 3]) }; if (!!rule.bad(c) === want) break; } c.bad = !!rule.bad(c); c.p = 0; c.T = Math.max(.82, 2.25 - lv() * .085); c.stop = !c.bad && lv() > 1 && rnd() < .22 ? .46 + Math.min(.22, lv() * .015) + rnd() * .06 : 0; prev = c; cars.push(c); n++; }
    const lead = () => cars.find(c => !c.done), tell = (c, ok, t) => { c.done = 1; if (ok && c.go) run.rt((c.p - .6) * c.T); c.ok = ok; if (t) api.say(t, 1300); run.mark(ok); red = 0; };
    function lift() { const c = lead(); if (run.over || api.paused) return; btn.down = 1; setTimeout(() => { btn.down = 0; api.wake(); }, 130); if (!c || c.p < .6) { if (c && !told) { told = 1; api.say(api.word('wait'), 1600); } return emit('tap'); } up = .75; emit('lift'); c.go = 1; tell(c, !c.bad && !red, c.bad ? api.word('notAllowed') : red ? api.word('redLamp') : ''); if (c.ok) { emit('spark'); } }
    newRule();
    return {
      /* what the look may see */
      get cars() { return cars; }, get red() { return red; }, open, get flip() { return flip; }, get rule() { return rule; }, btn,
      idle: true,
      down(x, y) { if (y > 300) lift(); },
      probe() { const c = lead(); return c && !c.bad && !red && c.p > .7 && !(c.stop && c.p < c.stop + .02) ? { tap: [215, 792] } : null; },
      step(dt) { const stop = api.paused; if (!stop && !run.over) { run.tick(dt); wait -= dt; if (wait <= 0 && !cars.some(c => !c.done || c.p < 1)) { spawn(); wait = Math.max(.08, .28 - lv() * .01); } } flip = Math.min(1, flip + dt * 3); up = Math.max(0, up - dt); spring(open, up > 0 ? 1 : 0, dt, 90, 11, api.calm); for (const c of cars) { if (stop) continue; if (!c.done) { c.p += dt / c.T; if (c.stop && c.p > c.stop && !red) { red = 1; emit('redOn'); } if (c.p >= 1) { c.p = 1; if (c.bad || red) tell(c, true); else { emit('honk'); tell(c, false, api.word('missed')); } c.back = 1; } } else if (c.go) c.p += dt * 1.15; else { c.wait = (c.wait || 0) + dt; if (c.wait > .25) c.off = (c.off || 0) + dt * 2.1; } } cars = cars.filter(c => c.p < 1.7 && (c.off || 0) < 1); btn.c = red ? '#8f3a2c' : '#1f7f7c'; }
    };
  }
};
