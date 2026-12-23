// The signal window: brass rings turn, each with one gap; let the light out the moment all the gaps meet.
// The rules alone: no drawing, no sound, no words.
import { inBox } from '../../engines/math/1.js';
const UP = -Math.PI / 2, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
export { UP, wrap };
export default {
  id: 'rings', mode: 'run', max: 26, run: { rounds: 12 }, sayY: 196,
  create(_, api) {
    const { run, rnd, emit } = api;
    let Q, phase, t, beam = 0, ok = 0, btn = { x: 215, y: 794, w: 200, h: 60, t: api.word('launch'), s: 23, c: '#b5493a' }, ship = 0, limit;
    const gap = (r, T) => wrap(r.a + r.w * T - UP), open = T => Q.every(r => Math.abs(gap(r, T)) < r.h);
    function next() { const L = run.lv, n = Math.min(4, 2 + (L > 3) + (L > 10)), h = Math.max(.15, .43 - L * .013); limit = 12; for (let k = 0; k < 900; k++) { const T1 = 2.2 + rnd() * 5.5; Q = Array.from({ length: n }, (_, i) => ({ a: 0, w: (.85 + rnd() * 1 + L * .05) * (rnd() < .5 ? -1 : 1), h: h + .02 * (n - 1 - i), fake: L > 4 && rnd() < .5 ? 1.7 + rnd() * 2.4 : 0 })); for (const r of Q) r.a = UP - r.w * T1 + (rnd() - .5) * r.h * .7; let w = 0, c = 0, best = 0; for (let T = 1.4; T < limit - .6; T += .02) if (open(T)) c += .02; else { if (c > Math.max(.13, .27 - L * .008)) w++; best = Math.max(best, c); c = 0; } if (w >= (k < 500 ? 2 : 1) && w < 6 && best < .6 && !open(0)) break; } t = 0; phase = 'aim'; beam = 0; ship = 0; api.wake(); }
    next();
    function fire(late) { if (phase !== 'aim') return; phase = 'end'; ok = !late && open(t); beam = 1; emit('fire', { late, ok }); if (late) api.say(api.word('timeUp'), 1200); if (ok) { ship = 1; emit('spark'); } if (!run.mark(ok)) api.later(ok ? 1200 : 1900, next); }
    return {
      /* what the look may see */
      get t() { return t; }, get ship() { return ship; }, get Q() { return Q; }, get beam() { return beam; }, get ok() { return ok; }, get phase() { return phase; }, gap, get limit() { return limit; }, btn,
      idle: true,
      down(x, y) { if (y > 300) { btn.down = inBox(x, y, btn); fire(); } },
      up() { btn.down = 0; },
      probe() { return phase === 'aim' && open(t) && open(t + .045) && open(t + .08) ? { tap: [btn.x, btn.y], rest: 10 } : null; },
      step(dt) { if (phase === 'aim' && !api.paused) { t += dt; if (t > limit) fire(1); } beam = Math.max(0, beam - dt * .9); }
    };
  }
};
